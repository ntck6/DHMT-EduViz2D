// Khung ứng dụng: dựng menu, nạp bài học, chạy vòng lặp vẽ, đổi chủ đề sáng / tối.
// Thành viên viết bài học không cần sửa file này.
import { Container, Graphics, Text } from './pixi.js';
import { lessons } from './lessons.js';
import { createStage } from './core/stage.js';
import { createControls } from './core/controls.js';
import { createPanel } from './core/panel.js';
import { createFpsMeter } from './core/fps.js';
import { createNetVLayer } from './core/netv-layer.js';
import { create2DLayer } from './core/canvas2d-layer.js';
import { downloadBlob, exportPNG, startRecording } from './core/export.js';
import { COLOR, LABEL_STYLE, setCanvasTheme } from './core/theme.js';
import { icon } from './core/icons.js';

const MAX_FRAME_MS = 250; // tránh nhảy cóc khi quay lại tab sau một lúc rời đi
const showDev = new URLSearchParams(location.search).has('dev');
const visibleLessons = lessons.filter((lesson) => showDev || !lesson.devOnly);
const $ = (id) => document.getElementById(id);

const menu = $('menu');
const titleEl = $('lesson-title');
const taskEl = $('lesson-task');
const fpsEl = $('fps');
const host = $('stage');
const controls = createControls($('controls'), $('transport'));
const panel = createPanel({
  badgesEl: $('badges'), countersEl: $('counters'), timelineEl: $('timeline'),
  explainEl: $('explain'), codeEl: $('code'),
});
const fps = createFpsMeter();

// Biểu tượng cho các nút trên thanh trên.
$('brand-mark').innerHTML = icon('logo');
$('export-png').insertAdjacentHTML('afterbegin', icon('image'));
$('record').insertAdjacentHTML('afterbegin', icon('video'));
$('fullscreen').innerHTML = icon('maximize');

const app = await createStage(host);

// Dòng chú thích bước ở góc trên trái khung vẽ (ví dụ "Bước 3 · dò ô 7"). Vẽ bằng PixiJS
// nên có trong ảnh PNG và video; bài học gọi setCaption(text) nhận qua mount, '' để ẩn.
const captionLayer = new Container();
const captionBox = new Graphics();
const captionText = new Text({ text: '', style: { ...LABEL_STYLE, fontSize: 13 } });
captionText.position.set(16, 12);
captionLayer.addChild(captionBox, captionText);
app.stage.addChild(captionLayer);

function setCaption(text = '') {
  captionText.text = text;
  captionText.style.fill = COLOR.label;
  // Khung vẽ hẹp (điện thoại) thì xuống dòng thay vì tràn ra ngoài.
  captionText.style.wordWrap = true;
  captionText.style.wordWrapWidth = Math.max(160, app.screen.width - 48);
  captionBox.clear();
  captionLayer.visible = text !== '';
  if (!text) return;
  captionBox
    .roundRect(8, 6, captionText.width + 16, captionText.height + 12, 8)
    .fill({ color: COLOR.surface, alpha: 0.94 })
    .stroke({ width: 1, color: COLOR.grid });
}
setCaption('');

let current = null; // bài đang chạy: { update, resize, destroy }
let currentId = null;
let root = null; // Container riêng của bài đang chạy
let layers = []; // các lớp vẽ bài đang dùng (lớp NetV.js, lớp Canvas 2D)
let width = 0;
let height = 0;
let loadToken = 0;

function renderMenu(activeId) {
  menu.replaceChildren();
  let group = null;
  for (const lesson of visibleLessons) {
    if (lesson.group !== group) {
      group = lesson.group;
      const heading = document.createElement('p');
      heading.className = 'menu-group';
      heading.textContent = group;
      menu.append(heading);
    }
    const link = document.createElement('a');
    link.href = `#${lesson.id}`;
    link.innerHTML = `<span class="menu-icon">${icon(lesson.icon ?? 'book')}</span>`;
    const title = document.createElement('span');
    title.className = 'menu-title';
    title.textContent = lesson.title;
    const note = document.createElement('small');
    note.textContent = lesson.status === 'todo' ? `${lesson.summary ?? ''} · đang làm` : lesson.summary ?? '';
    link.append(title, note);
    if (lesson.id === activeId) link.setAttribute('aria-current', 'page');
    menu.append(link);
  }
  // Tiến độ: số bài đã chạy được trên tổng số bài nộp.
  const real = lessons.filter((lesson) => !lesson.devOnly);
  const done = real.filter((lesson) => lesson.status === 'done').length;
  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.innerHTML = `Tiến độ <b>${done} / ${real.length}</b> bài<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${real.length}" aria-valuenow="${done}" aria-label="Tiến độ"><span style="width:${(100 * done) / real.length}%"></span></div>`;
  menu.append(progress);
}

// Bài học gọi hàm này (nhận qua mount) để có lớp chứa thư viện NetV.js (phần GPU của bộ vẽ Lai), nằm dưới cùng.
function addNetVLayer() {
  const layer = createNetVLayer(host);
  layer.resize(width, height);
  layers.push(layer);
  return layer;
}

// Lớp Canvas 2D (phần CPU của bộ vẽ Lai – chữ): nằm trên lớp NetV.js, dưới canvas PixiJS.
function add2DLayer() {
  const layer = create2DLayer(host, app.canvas);
  layer.resize(width, height);
  layers.push(layer);
  return layer;
}

async function openLesson() {
  const lesson = visibleLessons.find((item) => item.id === location.hash.slice(1)) ?? visibleLessons[0];
  const token = ++loadToken;
  renderMenu(lesson.id);
  titleEl.textContent = lesson.title;
  taskEl.textContent = `Tác vụ 2D · ${lesson.task}`;
  $('crumb-group').textContent = lesson.group;
  $('crumb-lesson').textContent = lesson.title;
  document.title = `${lesson.title} – EduViz2D`;

  const module = await lesson.load();
  if (token !== loadToken) return; // người dùng đã chọn bài khác trong lúc tải

  // Dọn bài cũ: bài tự dọn phần riêng (nếu có), khung xóa mọi thứ đã vẽ.
  current?.destroy?.();
  root?.destroy({ children: true });
  layers.forEach((layer) => layer.destroy());
  layers = [];
  controls.clear();
  panel.clear();
  setCaption('');

  root = new Container();
  app.stage.addChildAt(root, 0); // dưới dòng chú thích
  width = app.screen.width;
  height = app.screen.height;
  currentId = lesson.id;
  current = module.mount({ root, app, host, controls, panel, width, height, createNetVLayer: addNetVLayer, create2DLayer: add2DLayer, setCaption }) ?? {};
}

app.ticker.add((ticker) => {
  // deltaMS bị PixiJS chặn khi máy chậm, nên dùng elapsedMS là thời gian thật.
  fpsEl.textContent = `${fps.tick(ticker.elapsedMS)} FPS`;
  if (!current) return;
  if (app.screen.width !== width || app.screen.height !== height) {
    width = app.screen.width;
    height = app.screen.height;
    layers.forEach((layer) => layer.resize(width, height));
    current.resize?.(width, height);
  }
  current.update?.(Math.min(ticker.elapsedMS, MAX_FRAME_MS) / 1000);
});

// ---- Chủ đề sáng / tối ---------------------------------------------------------
// Lưu lựa chọn (localStorage có thể bị chặn nên bọc try/catch). Màu của khung vẽ nằm trong
// từng hình PixiJS đã vẽ, nên sau khi đổi bảng màu thì nạp lại bài đang mở.
const themeButton = $('theme');
function showThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.innerHTML = icon(dark ? 'sun' : 'moon');
  const label = dark ? 'Đổi sang chủ đề sáng' : 'Đổi sang chủ đề tối';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('eduviz-theme', next); } catch { /* không lưu được thì thôi */ }
  setCanvasTheme(next);
  showThemeButton();
  openLesson();
});
showThemeButton();

// ---- Xuất ảnh, quay video, toàn màn hình ----------------------------------------
$('export-png').addEventListener('click', () => {
  app.renderer.render(app.stage); // vẽ lại ngay để ảnh có khung hình mới nhất
  exportPNG(host, `eduviz2d-${currentId}.png`);
});

// Quay video WebM khung vẽ (bấm lần nữa để dừng và tải về).
const recordButton = $('record');
const recordLabel = recordButton.querySelector('.label');
let recording = null;
let recordTimer = 0;
function setRecordButton(on) {
  recordButton.classList.toggle('recording', on);
  recordButton.querySelector('svg').outerHTML = icon(on ? 'stop' : 'video');
  recordButton.setAttribute('aria-pressed', String(on));
}
recordButton.addEventListener('click', async () => {
  if (!recording) {
    if (!window.MediaRecorder) { recordLabel.textContent = 'Không hỗ trợ'; return; }
    recording = startRecording(host);
    setRecordButton(true);
    const showTime = () => {
      const s = Math.floor(recording.seconds);
      recordLabel.textContent = `Dừng ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    showTime();
    recordTimer = setInterval(showTime, 500);
    return;
  }
  clearInterval(recordTimer);
  const blob = await recording.stop();
  recording = null;
  setRecordButton(false);
  recordLabel.textContent = 'Quay video';
  downloadBlob(blob, `eduviz2d-${currentId}.webm`);
});

$('fullscreen').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else host.requestFullscreen();
});

// Menu chuột phải của trình duyệt được tắt ngay trong index.html (xem lý do ở đó).

addEventListener('hashchange', openLesson);
openLesson();
