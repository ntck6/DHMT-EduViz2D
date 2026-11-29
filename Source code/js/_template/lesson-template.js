// BÀI MẪU – sao chép file này khi bắt đầu một bài mới.
// Chỉ hiện trong menu khi mở trang với ?dev (ví dụ http://localhost:5173/?dev#template).
//
// Bài mẫu: tìm kiếm nhị phân / tuần tự trên một mảng nhỏ đã sắp xếp, chạy từng bước.
// Dùng đủ các helper của khung:
//   generator    thuật toán yield từng bước { type, i, ... }; bài học chỉ việc phát lại
//   draw.js      addLabel (chữ), drawArrow (mũi tên chỉ ô đang dò)
//   drag.js      makeDraggable: kéo tam giác dưới mảng để chọn giá trị cần tìm
//   playback.js  createPlayback: Play / Pause / Reset / Step + tốc độ
//   controls     slider, checkbox, select, readout, note
//   setCaption   dòng chú thích bước trên khung vẽ (có trong ảnh PNG và video)
//
// Hợp đồng của một bài học:
//   export function mount({ root, app, controls, width, height, setCaption }) {
//     // root: Container riêng của bài, mọi thứ vẽ thì addChild vào đây.
//     //       Khung tự xóa root khi chuyển bài, không cần tự destroy.
//     // controls: bảng điều khiển bên phải (xem core/controls.js).
//     // width, height: kích thước khung vẽ (điểm ảnh).
//     return {
//       update(dt) {},            // gọi mỗi khung hình, dt tính bằng giây
//       resize(width, height) {}, // khi khung vẽ đổi kích thước
//       destroy() {},             // tùy chọn: chỉ cần khi có timer, listener ngoài PixiJS
//     };
//   }
import { Container, Graphics } from '../pixi.js';
import { COLOR } from '../core/theme.js';
import { addLabel, drawArrow } from '../core/draw.js';
import { makeDraggable } from '../core/drag.js';
import { createPlayback } from '../core/playback.js';

const STEP_SECONDS = 0.6; // mỗi bước hiện bao lâu khi bấm Play (tốc độ 1×)
const MARGIN = 40;

// 1. Thuật toán viết bằng generator, không dùng PixiJS. Bài thật đặt phần này trong
//    js/dsa/cpu/ và kiểm tra bằng node --test.
function* binarySearchSteps(a, q) {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    yield { type: 'probe', i: mid, lo, hi };
    if (a[mid] === q) { yield { type: 'found', i: mid }; return; }
    if (a[mid] < q) lo = mid + 1;
    else hi = mid - 1;
  }
  yield { type: 'missing' };
}

function* linearSearchSteps(a, q) {
  for (let i = 0; i < a.length; i++) {
    yield { type: 'probe', i, lo: i, hi: a.length - 1 };
    if (a[i] === q) { yield { type: 'found', i }; return; }
  }
  yield { type: 'missing' };
}

const ALGOS = { binary: binarySearchSteps, linear: linearSearchSteps };

function makeArray(n) {
  // Giá trị tăng dần, bước ngẫu nhiên 1–4 để mảng không đều.
  const a = [];
  let v = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { a.push(v); v += 1 + Math.floor(Math.random() * 4); }
  return a;
}

export function mount({ root, controls, width, height, setCaption }) {
  // 2. Trạng thái của bài.
  const state = { n: 16, algo: 'binary', values: [], targetIndex: 5, showRange: true };
  let steps = null; // generator đang chạy
  let last = null; // bước vừa phát
  let probes = 0;
  let stepNo = 0;
  let timer = 0;
  let size = { width, height };

  // 3. Các lớp vẽ: lớp dưới vẽ trước. Tách lớp tĩnh (ô và số) và lớp động
  //    (ô đang dò) để mỗi bước chỉ vẽ lại lớp động.
  const cells = new Graphics();
  const labels = new Container();
  const marks = new Graphics();
  const handle = new Graphics().poly([0, 0, -10, 16, 10, 16]).fill(COLOR.primary);
  root.addChild(cells, labels, marks, handle);

  function layout() {
    const cell = Math.min(48, (size.width - 2 * MARGIN) / state.n);
    const left = (size.width - cell * state.n) / 2;
    const top = size.height / 2 - cell / 2;
    return { cell, left, top };
  }

  const target = () => state.values[state.targetIndex];

  // 4. Hàm vẽ.
  function drawStatic() {
    const { cell, left, top } = layout();
    cells.clear();
    labels.removeChildren().forEach((child) => child.destroy());
    state.values.forEach((v, i) => {
      cells.rect(left + i * cell, top, cell, cell).stroke({ width: 1, color: COLOR.axis });
      addLabel(labels, String(v), left + (i + 0.5) * cell, top + cell / 2, 0.5, 0.5);
      addLabel(labels, String(i), left + (i + 0.5) * cell, top - 6, 0.5, 1);
    });
    handle.position.set(left + (state.targetIndex + 0.5) * cell, top + cell + 6);
  }

  function drawDynamic() {
    const { cell, left, top } = layout();
    marks.clear();
    if (last?.type === 'probe' && state.showRange) {
      marks.rect(left + last.lo * cell, top, (last.hi - last.lo + 1) * cell, cell).fill({ color: COLOR.primary, alpha: 0.12 });
    }
    if (last && last.i !== undefined) {
      const color = last.type === 'found' ? COLOR.green : COLOR.accent;
      marks.rect(left + last.i * cell + 2, top + 2, cell - 4, cell - 4).stroke({ width: 3, color });
      drawArrow(marks, { x: left + (last.i + 0.5) * cell, y: top - 48 }, 0, 26, color);
    }
    showTarget(String(target()));
    showProbes(String(probes));
    showResult(last?.type === 'found' ? `tìm thấy ở ô ${last.i}` : last?.type === 'missing' ? 'không có' : '…');
    setCaption(caption());
  }

  // Chú thích bước: viết đủ để chỉ nhìn ảnh / video cũng hiểu đang ở đâu.
  function caption() {
    const name = state.algo === 'binary' ? 'Tìm kiếm nhị phân' : 'Tìm kiếm tuần tự';
    const head = `${name} · tìm ${target()} · n = ${state.n}`;
    if (!last) return `${head} · bấm Play hoặc Step`;
    const v = state.values;
    if (last.type === 'found') return `${head} · Bước ${stepNo}: a[${last.i}] = ${target()} → tìm thấy sau ${probes} lần dò`;
    if (last.type === 'missing') return `${head} · Bước ${stepNo}: không có trong mảng (${probes} lần dò)`;
    const cmp = v[last.i] === target() ? '=' : v[last.i] < target() ? '<' : '>';
    const range = state.algo === 'binary' ? ` · lo = ${last.lo}, hi = ${last.hi}` : '';
    return `${head} · Bước ${stepNo}: dò a[${last.i}] = ${v[last.i]} ${cmp} ${target()}${range}`;
  }

  function restart() {
    steps = ALGOS[state.algo](state.values, target());
    last = null;
    probes = 0;
    stepNo = 0;
    timer = 0;
    drawDynamic();
  }

  function advance() {
    if (!steps) restart();
    const next = steps.next();
    if (next.done) { playback.pause(); return; }
    last = next.value;
    stepNo++;
    if (last.type === 'probe') probes++;
    if (last.type !== 'probe') playback.pause();
    drawDynamic();
  }

  function newArray() {
    state.values = makeArray(state.n);
    state.targetIndex = Math.min(state.targetIndex, state.n - 1);
    drawStatic();
    restart();
  }

  // 5. Kéo-thả: pos là điểm ảnh, đổi thành chỉ số ô gần nhất.
  makeDraggable(handle, {
    onDrag: (pos) => {
      const { cell, left } = layout();
      state.targetIndex = Math.min(state.n - 1, Math.max(0, Math.floor((pos.x - left) / cell)));
      drawStatic();
      restart();
    },
  });

  // 6. Bảng điều khiển.
  controls.heading('Dữ liệu');
  controls.select('Thuật toán', [
    { value: 'binary', label: 'Tìm kiếm nhị phân – O(log n)' },
    { value: 'linear', label: 'Tìm kiếm tuần tự – O(n)' },
  ], state.algo, (value) => { state.algo = value; restart(); });
  controls.slider({ label: 'Số phần tử n', min: 4, max: 32, step: 1, value: state.n, onChange: (v) => { state.n = v; newArray(); } });
  controls.button('Mảng mới', newArray);

  const playback = createPlayback(controls, {
    onPlay: () => { if (last && last.type !== 'probe') restart(); },
    onReset: restart,
    onStep: advance,
    speed: { min: 0.25, max: 4 },
  });

  controls.heading('Hiển thị');
  controls.checkbox('Tô vùng còn xét [lo, hi]', state.showRange, (value) => { state.showRange = value; drawDynamic(); });
  const showTarget = controls.readout('Giá trị cần tìm');
  const showProbes = controls.readout('Số lần dò');
  const showResult = controls.readout('Kết quả');
  controls.note('Kéo tam giác xanh dưới mảng để chọn giá trị cần tìm.');

  newArray();

  // 7. Trả về các hàm khung sẽ gọi.
  return {
    update(dt) {
      if (!playback.playing) return;
      timer += dt * playback.speed;
      if (timer < STEP_SECONDS) return;
      timer = 0;
      advance();
    },
    resize(nextWidth, nextHeight) {
      size = { width: nextWidth, height: nextHeight };
      drawStatic();
      drawDynamic();
    },
  };
}
