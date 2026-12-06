// Đệ quy – bài 3 của đồ án: 4 thuật toán xếp từ dễ đến khó, mỗi cái một kiểu đệ quy (06/12/2026, theo
// Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 3):
//   Giai thừa n! (đệ quy đơn) · Fibonacci (bài toán con trùng nhau, có / không nhớ) · Tháp Hà Nội (chia để trị)
//   · N quân hậu (quay lui).
//
// Khung vẽ chia 3 phần, cùng chạy theo một bước:
//   - trái trên (62 %): MẶT RIÊNG của thuật toán – file js/cs/recursion/*-view.js;
//   - phải trên (38 %): NGĂN XẾP LỜI GỌI, dùng chung (recursion/frame.js) – thẻ ghi phép tính đang chờ;
//   - dưới (30 %): CÂY ĐỆ QUY, dùng chung – giá trị trả về bay từ nút con lên nút cha.
// Màu chung: san hô = đang chạy, cam = đang chờ (đi xuống), xanh = đã trả về (đi lên), xám = chưa gọi.
// Mọi bước được ghi lại → tua tới / lùi bước nào cũng được; trạng thái ở bước k tính lại bằng callState.
//
// Một VIEW (mặt riêng) là object:
//   id, name, size: { label, value, options: [{ value, label }] }, sizeText(size),
//   toggle?: { label, value, note?, enabled(size) }   công tắc (Fibonacci: "Có nhớ"; N quân hậu: "Tìm mọi lời giải")
//   code(toggle) → dòng mã giả, codeTitle (chuỗi hoặc hàm của toggle), badges(toggle) → [[nhãn, giá trị]],
//   steps(size, toggle) → mảng bước, treeDepth(size) → độ sâu cây được vẽ, capacity(size) → { rects, circles, links? },
//   left(ctx, vùng, info)    vẽ khung trái;  info = { steps, k, size, toggle, cs, callOf, last, anim }
//   card(call, info) → chữ thẻ ngăn xếp · node(call, info) → chữ trong nút · value?(call, info) → chữ dưới nút
//   doneColor?(call, info) · vars?(call, info) · start(size, toggle) → { title, text }
//   explain(bước, info) → { tag, title, text, tone? } hoặc null (dùng lời giải thích chung cho call / return)
//   counters(info) → bộ đếm riêng · summary(info) → { title, text } khi xong.
//
// CÁCH VẼ như các bài khác: thư viện NetV.js [3] vẽ mọi hình (WebGL 2), Canvas 2D vẽ chữ, PixiJS chỉ làm giao diện.
import { COLOR, reducedMotion } from '../core/theme.js';
import { createPlayback } from '../core/playback.js';
import { MARK_FLOATS, createHybridRenderer, createScene } from '../render/hybrid.js';
import { createCpuPart } from '../render/cpu-part.js';
import { createNetVPart } from '../render/netv-part.js';
import { callState } from '../dsa/cpu/recursion.js';
import { createDoubleTap } from '../core/interaction.js';
import { closeValueInput, openValueInput, parseIntIn } from '../core/value-input.js';
import { frameCapacity, frameLayout, treeSlots, writeStack, writeTree } from './recursion/frame.js';
import { factView } from './recursion/fact-view.js';
import { fibView } from './recursion/fib-view.js';
import { hanoiView } from './recursion/hanoi-view.js';
import { queensView } from './recursion/queens-view.js';

const VIEWS = [factView, fibView, hanoiView, queensView]; // từ dễ đến khó
const BASE_RATE = 2; // bước mỗi giây ở 1×
const MOVE_SECONDS = 0.45;
const easeOut = (x) => 1 - (1 - x) ** 3;

export function mount({ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }) {
  const renderer = createHybridRenderer({ gpuPart: createNetVPart(createNetVLayer()), cpuPart: createCpuPart(create2DLayer().ctx) });
  let scene = createScene({ rects: 64, circles: 64, links: 64 });
  let size = { width, height };
  let view = VIEWS[0];
  const sizes = Object.fromEntries(VIEWS.map((v) => [v.id, v.size.value]));
  const toggles = Object.fromEntries(VIEWS.map((v) => [v.id, v.toggle?.value ?? false]));
  let first = -1; // N quân hậu: cột hậu hàng 0 người học đặt sẵn (−1: không)
  let steps = [];
  let allCalls = new Map(); // id → bước call (cả lần chạy)
  let tree = null;
  let maxDepthAll = 1;
  let k = 0;
  let acc = 0;
  let clock = 0;
  let moveAt = -1;
  let timeline = null;
  let lastPanelAt = -1;
  let lastStatsAt = -1;
  const callOf = (id) => allCalls.get(id);
  const finished = () => k === steps.length;
  const tNow = () => (moveAt < 0 ? 1 : easeOut(Math.min(1, (clock - moveAt) / MOVE_SECONDS)));
  const sizeNow = () => sizes[view.id];
  const toggleNow = () => Boolean(view.toggle && toggles[view.id] && view.toggle.enabled(sizeNow()));
  function info(cs = callState(steps, k)) {
    return { steps, k, size: sizeNow(), toggle: toggleNow(), first: view.cellAt ? first : -1, cs, callOf, last: k > 0 ? steps[k - 1] : null, anim: moveAt >= 0 };
  }

  // ---- Dựng cảnh ----
  function buildScene() {
    const L = frameLayout(size);
    const inf = info();
    const vc = view.capacity(inf.size, inf.toggle);
    const fc = frameCapacity(tree, maxDepthAll);
    const need = { rects: vc.rects + fc.rects, circles: (vc.circles ?? 0) + fc.circles, links: (vc.links ?? 0) + fc.links };
    if (scene.rects.length < need.rects * MARK_FLOATS.rects || scene.circles.length < need.circles * MARK_FLOATS.circles || scene.links.length < need.links * MARK_FLOATS.links) {
      scene = createScene({ rects: Math.max(need.rects, 64), circles: Math.max(need.circles, 64), links: Math.max(need.links, 64) });
    }
    scene.circleAfter.fill(-1);
    const ctx = { scene, at: { nr: 0, nc: 0 }, texts: [], nl: 0, callOf };
    view.left(ctx, L.left, inf);
    writeStack(ctx, L.stack, inf.cs, { card: (id) => view.card(callOf(id), inf), maxDepth: maxDepthAll, fall: inf.anim && inf.last?.t === 'call' });
    writeTree(ctx, L.tree, inf.cs, tree, {
      node: (id) => view.node(callOf(id), inf),
      value: view.value ? (id) => view.value(callOf(id), inf) : undefined,
      doneColor: view.doneColor ? (id) => view.doneColor(callOf(id), inf) : undefined,
      last: inf.last,
      fly: inf.anim,
    });
    scene.texts = ctx.texts;
    renderer.setScene(scene, { rects: ctx.at.nr, circles: ctx.at.nc, links: ctx.nl });
  }

  function draw() {
    buildScene();
    renderer.draw(tNow());
  }

  function seek(j, { animate = false } = {}) {
    k = Math.max(0, Math.min(steps.length, j));
    moveAt = animate && !reducedMotion() ? clock : -1;
    if (finished()) playback.pause();
    refreshPanel(true);
    draw();
  }

  function prepare() {
    steps = view.steps(sizeNow(), toggleNow(), view.cellAt ? first : -1);
    allCalls = new Map(steps.filter((s) => s.t === 'call').map((s) => [s.id, s]));
    maxDepthAll = Math.max(1, ...[...allCalls.values()].map((c) => c.depth));
    tree = treeSlots(steps, view.treeDepth(sizeNow(), toggleNow()));
    k = 0;
    acc = 0;
    moveAt = -1;
    timeline = panel.timeline({ count: steps.length + 1, index: 0, onSeek: (i) => { playback.pause(); seek(i); } });
    panel.badges(view.badges(toggleNow()));
    panel.code(view.code(toggleNow()), typeof view.codeTitle === 'function' ? view.codeTitle(toggleNow()) : view.codeTitle);
    refreshPanel(true);
    draw();
  }

  // Lời giải thích chung cho bước call / return (view không tự nói).
  function explainDefault(s, inf) {
    const c = callOf(s.id);
    const card = view.card(c, inf);
    if (s.t === 'call') {
      const parent = c.parent >= 0 ? callOf(c.parent) : null;
      return { tag: 'Gọi', title: `Gọi ${c.label}`, text: parent ? `${parent.label} phải dừng lại chờ: nó cần kết quả của ${c.label}. Thẻ mới đặt lên đỉnh ngăn xếp.` : 'Lời gọi đầu tiên – thẻ đầu tiên của ngăn xếp.' };
    }
    if (s.t === 'return') {
      const parent = c.parent >= 0 ? callOf(c.parent) : null;
      const tag = s.memo ? 'Lấy từ bảng nhớ' : s.base ? 'Trường hợp dừng' : 'Trả về';
      const why = s.memo ? 'Đã tính trước đó nên lấy thẳng từ bảng, không gọi tiếp. ' : s.base ? 'Đây là trường hợp dừng: biết ngay kết quả, không gọi tiếp. ' : `${card}. `;
      return { tag, tone: s.base ? 'found' : undefined, title: `${c.label} trả về ${s.value}`, text: `${why}${parent ? `Giá trị ${s.value} bay lên lời gọi cha ${parent.label}; thẻ của ${c.label} rút khỏi ngăn xếp.` : 'Đây là kết quả cuối cùng.'}` };
    }
    return { tag: 'Bước', title: '', text: '' };
  }

  // ---- Bảng bên phải ----
  function refreshPanel(force = false) {
    if (!force && clock - lastPanelAt < 0.08) return;
    lastPanelAt = clock;
    const inf = info();
    const { cs, last: s } = inf;
    panel.counters({ 'Lời gọi': cs.called, 'Độ sâu': cs.stack.length, 'Sâu nhất': cs.maxDepth, ...view.counters(inf) });
    panel.line(s?.line ?? 0, s?.via);
    const top = cs.stack.at(-1);
    panel.vars(top === undefined ? {} : view.vars ? view.vars(callOf(top), inf) : callOf(top).args);
    timeline?.set(k);
    const nav = {
      onPrev: k > 0 ? () => { playback.pause(); seek(k - 1); } : null,
      onNext: !finished() ? () => { playback.pause(); seek(k + 1, { animate: true }); } : null,
      nextLabel: finished() ? 'Xong' : 'Bước tiếp',
    };
    const head = { step: k + 1, total: steps.length + 1, ...nav };
    let ex;
    if (!s) {
      ex = { tag: 'Bắt đầu', ...view.start(inf.size, inf.toggle, inf.first), list: ['Trái: hình của bài toán.', 'Phải: ngăn xếp lời gọi – thẻ trên cùng là lời gọi đang chạy, thẻ ghi phép tính đang chờ.', 'Dưới: cây đệ quy – mỗi nút là một lời gọi; san hô: đang chạy, cam: đang chờ, xanh: đã trả về.'] };
    } else if (finished()) {
      ex = { tag: 'Xong', tone: 'found', ...view.summary(inf) };
    } else {
      ex = view.explain(s, inf) ?? explainDefault(s, inf);
    }
    panel.explain({ ...head, ...ex });
    setCaption(`${view.name} · ${view.sizeText(inf.size)} · bước ${k}/${steps.length}: ${ex.title}`);
  }

  // ---- Bảng điều khiển ----
  controls.heading('Thuật toán');
  controls.select('Bài đệ quy', VIEWS.map((v, i) => ({ value: v.id, label: `${i + 1}. ${v.name}` })), view.id, (id) => {
    view = VIEWS.find((v) => v.id === id);
    showViewControls();
    playback.pause();
    prepare();
  });
  const sizeEls = new Map();
  const toggleEls = new Map();
  for (const v of VIEWS) {
    sizeEls.set(v.id, controls.select(v.size.label, v.size.options.map((o) => ({ value: String(o.value), label: o.label })), String(v.size.value), (value) => setSize(v, Number(value))));
    if (v.toggle) {
      toggleEls.set(v.id, controls.checkbox(v.toggle.label, v.toggle.value, (on) => {
        toggles[v.id] = on;
        playback.pause();
        prepare();
      }));
    }
  }
  function setSize(v, value) {
    closeValueInput();
    sizes[v.id] = value;
    sizeEls.get(v.id).querySelector('select').value = String(value);
    if (v.cellAt) first = -1; // N đổi → bỏ hậu đặt sẵn
    syncToggle(v);
    playback.pause();
    prepare();
  }
  function syncToggle(v) {
    const el = toggleEls.get(v.id);
    if (!el) return;
    const ok = v.toggle.enabled(sizes[v.id]);
    const input = el.querySelector('input');
    input.disabled = !ok;
    input.checked = ok && toggles[v.id]; // N quân hậu N > 6: ô tắt và bỏ dấu, để không hiểu nhầm là đang tìm mọi lời giải
    el.title = ok ? '' : v.toggle.note ?? '';
  }
  function showViewControls() {
    for (const [id, el] of sizeEls) el.hidden = id !== view.id;
    for (const [id, el] of toggleEls) el.hidden = id !== view.id;
    syncToggle(view);
  }
  controls.note('Bấm đúp hình bên trái để gõ n / số đĩa / N. N quân hậu: ở bước 0, bấm một ô hàng 0 để đặt sẵn hậu đầu.');
  controls.heading('Đi nhanh');
  controls.button('Chạy hết lời gọi này', () => {
    // Nhảy tới ngay sau lúc lời gọi trên cùng trả về: bỏ qua phần bên trong đã hiểu.
    const top = callState(steps, k).stack.at(-1);
    if (top === undefined) return;
    const j = steps.findIndex((s, i) => i >= k && s.t === 'return' && s.id === top);
    if (j < 0) return;
    playback.pause();
    seek(j + 1, { animate: true });
  });
  controls.note('Bỏ qua phần bên trong của lời gọi đang chạy (thẻ trên cùng), dừng ngay khi nó trả về.');
  controls.heading('Cách vẽ: thư viện NetV.js');
  const shareNote = controls.readout('');
  const timeNote = controls.readout('Thời gian vẽ: ');
  controls.heading('Màu');
  controls.note('San hô: lời gọi đang chạy · Cam: đang chờ trên ngăn xếp · Xanh: đã trả về · Xám: chưa gọi · Vòng đậm: trường hợp dừng.');

  const playback = createPlayback(controls, {
    onPlay: () => { if (finished()) seek(0); acc = 0; },
    onReset: () => seek(0),
    onStep: () => seek(k + 1, { animate: true }),
    onBack: () => seek(k - 1),
    speed: { min: 0.25, max: 64 },
  });

  // ---- Chuột ở hình bên trái: bấm đúp → gõ n / số đĩa / N; N quân hậu: bấm ô hàng 0 → đặt sẵn / bỏ hậu đầu ----
  root.eventMode = 'static';
  root.hitArea = app.screen;
  const isDouble = createDoubleTap();
  root.on('pointerdown', (event) => {
    const { x, y } = event.global;
    const R = frameLayout(size).left;
    if (x < R.left || x > R.right || y < R.top || y > R.bottom) return;
    const dbl = isDouble(x, y, performance.now());
    const cell = view.cellAt?.(R, sizeNow(), x, y);
    if (cell) {
      if (cell.row !== 0 || k !== 0) return; // chỉ ở bước 0 (đang xem giữa chừng thì bấm bàn cờ không làm mất bước)
      first = first === cell.col ? -1 : cell.col; // bấm đúp = đặt rồi bỏ → như cũ
      playback.pause();
      prepare();
      return;
    }
    if (!dbl) return;
    const opts = view.size.options.map((o) => o.value);
    const min = Math.min(...opts);
    const max = Math.max(...opts);
    const v = view;
    openValueInput({
      canvas: app.canvas, x, y, value: sizeNow(),
      hint: `${v.size.label}: số nguyên ${min}–${max} · Enter lưu, Esc bỏ`,
      onCommit: (text) => {
        const r = parseIntIn(text, min, max);
        if (r.error) return r.error;
        if (!opts.includes(r.value)) return `chọn một trong: ${opts.join(', ')}`;
        if (v === view) setSize(v, r.value);
        return null;
      },
    });
  });

  showViewControls();
  prepare();

  return {
    update(dt) {
      clock += dt;
      let rebuild = false;
      if (playback.playing) {
        const rate = BASE_RATE * playback.speed;
        acc += dt * rate;
        const budget = Math.min(Math.floor(acc), 1000);
        if (budget > 0) {
          acc -= budget;
          k = Math.min(steps.length, k + budget);
          moveAt = budget === 1 && rate <= 6 && !reducedMotion() ? clock : -1;
          rebuild = true;
          if (finished()) playback.pause();
          refreshPanel(finished());
        }
      }
      if (moveAt >= 0 && clock - moveAt >= MOVE_SECONDS) { moveAt = -1; rebuild = true; }
      if (rebuild) buildScene();
      renderer.draw(tNow());
      if (clock - lastStatsAt >= 0.25) {
        lastStatsAt = clock;
        const tm = renderer.times();
        shareNote('NetV.js (WebGL 2) vẽ hình, thẻ, cây · Canvas 2D vẽ chữ');
        timeNote(`${tm.frame.toFixed(2)} ms/khung (NetV.js ${tm.gpu.toFixed(2)} · chữ ${tm.cpu.toFixed(2)})`);
      }
    },
    resize(w, h) {
      size = { width: w, height: h };
      draw();
    },
    destroy() {
      renderer.destroy();
    },
  };
}
