// Tìm kiếm – bài 2 của đồ án (tuần tự, nhị phân). Viết 06/12/2026 theo
// Documents/ke-hoach/THIET_KE_TIM_KIEM_DE_QUY.md (phương án A) và KE_HOACH_TIM_KIEM_DE_QUY.md Task 4.
//
// ĐÃ CÓ:
//   - 2 thuật toán từng bước trên CPU (js/dsa/cpu/search.js): tìm kiếm tuần tự, tìm kiếm nhị phân.
//   - Chọn thuật toán, số phần tử (8 … 65.536), mẫu dữ liệu; nút "Số có trong mảng" / "Số không có";
//     kéo tam giác dưới mảng (≤ 128 ô) để chọn số cần tìm x.
//   - Chạy / Tiếp / Lùi / Làm lại, tốc độ tới 256×, tua bằng thanh dưới khung vẽ: mọi bước được ghi lại
//     (tuần tự tối đa n + 1 bước, nhị phân ≤ 2·(⌊log₂ n⌋ + 1) + 2 bước) nên tua tới / lùi bước nào cũng được.
//   - Ô đang dò nhấc lên, màu hổ phách; ô đã loại (ngoài [lo..hi] hoặc đã dò qua) nhạt đi và hạ xuống;
//     tìm thấy: ô xanh nảy lên. Nhãn viên i hoặc lo / mid / hi, ngoặc [lo..hi], bong bóng "a[7] = 40 > 25".
//   - ≤ 64 ô: khối bo góc (render/block.js) có số trên đầu và chỉ số dưới chân; nhiều hơn: cột mảnh.
//
// CÁCH VẼ (giống bài Sắp xếp): thuật toán chạy trên CPU; mỗi bước dựng lại CẢNH một lần, thư viện NetV.js [3]
// vẽ mọi hình (WebGL 2), Canvas 2D vẽ chữ (render/cpu-part.js), PixiJS chỉ vẽ tam giác kéo được.
import { Graphics } from '../pixi.js';
import { COLOR, reducedMotion } from '../core/theme.js';
import { barLayout } from '../core/hit-test.js';
import { makeDraggable } from '../core/drag.js';
import { createDoubleTap } from '../core/interaction.js';
import { closeValueInput, firstDescent, openValueInput, parseIntIn, parseList, sortedSlot } from '../core/value-input.js';
import { createPlayback } from '../core/playback.js';
import { MARK_FLOATS, createHybridRenderer, createScene, writeRectMark } from '../render/hybrid.js';
import { mixColor, writeBlock } from '../render/block.js';
import { createCpuPart } from '../render/cpu-part.js';
import { createNetVPart } from '../render/netv-part.js';
import { CODE, SEARCHES, STEP_SEARCHES, worstCompares } from '../dsa/cpu/search.js';

const SIZES = [8, 16, 32, 64, 128, 256, 1024, 4096, 16384, 65536];
const LABEL_MAX = 64; // ≤ 64 ô: khối, số, chỉ số
const DRAG_MAX = 128; // ô hẹp hơn thì khó kéo tam giác
const VALUE_MAX = 999; // số người học gõ vào ô (máy sinh tới max(99, 3n))
const X_MAX = 1000;
const VALUE_MIN_W = 14;
const SPACE_TOP = 96; // chú thích + bong bóng + số trên đầu ô cao nhất
const SPACE_BOTTOM = 112; // chỉ số + nhãn viên + ngoặc + tam giác
const PROBE_LIFT = 12;
const OUT_DROP = 6;
const FOUND_ARC = 18;
const DEPTH_MAX = 6;
const RADIUS_MAX = 8;
const BASE_RATE = 2; // bước mỗi giây ở 1×
const MOVE_SECONDS = 0.3;
const easeOut = (x) => 1 - (1 - x) ** 3;

const PRESETS = [
  { value: 'random', label: 'Ngẫu nhiên đã sắp' },
  { value: 'even', label: 'Cách đều' },
  { value: 'few', label: 'Nhiều số trùng' },
  { value: 'unsorted', label: 'Chưa sắp (chỉ tuần tự)' },
];
const TAG = { probe: 'So sánh', range: 'Đoạn còn xét', found: 'Tìm thấy', miss: 'Không có' };

// Số nguyên dương; lớn nhất khoảng 3n (ít nhất 99) để mảng lớn vẫn ít số trùng.
function makeValues(preset, n) {
  const max = Math.max(99, 3 * n);
  const rand = () => 1 + Math.floor(Math.random() * max);
  if (preset === 'even') return Array.from({ length: n }, (_, i) => 2 + 3 * i);
  if (preset === 'few') {
    const pool = [10, 25, 40, 55, 70, 85].map((v) => Math.round((v * max) / 99));
    return Array.from({ length: n }, () => pool[Math.floor(Math.random() * pool.length)]).sort((a, b) => a - b);
  }
  const a = Array.from({ length: n }, rand);
  return preset === 'unsorted' ? a : a.sort((p, q) => p - q);
}

// Một số không có trong mảng: chen giữa hai số liền nhau cách nhau ≥ 2, nếu không có thì lấy max + 1.
function missingValue(a) {
  const sorted = a.slice().sort((p, q) => p - q);
  const gaps = [];
  for (let i = 0; i + 1 < sorted.length; i++) if (sorted[i + 1] - sorted[i] >= 2) gaps.push(i);
  if (!gaps.length) return sorted.at(-1) + 1;
  const i = gaps[Math.floor(Math.random() * gaps.length)];
  return sorted[i] + 1 + Math.floor(Math.random() * (sorted[i + 1] - sorted[i] - 1));
}

export function mount({ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }) {
  const renderer = createHybridRenderer({ gpuPart: createNetVPart(createNetVLayer()), cpuPart: createCpuPart(create2DLayer().ctx) });
  let scene = createScene({ rects: 64, circles: 16 });
  let size = { width, height };
  let algo = 'binary';
  let preset = 'random';
  let values = makeValues(preset, 32);
  let x = values[0];
  let autoSorted = false; // nhị phân trên mảng chưa sắp: bài đã sắp lại mảng
  let typed = null; // dãy người học tự nhập / sửa (giữ đúng thứ tự gõ, cho tìm tuần tự)

  // ---- Các bước (ghi lại hết) và trạng thái ở bước k ----
  let steps = [];
  let cmpAt = new Int32Array(1); // số lần so sánh sau k bước
  let rangeAt = [null]; // đoạn [lo..hi] sau k bước (nhị phân)
  let k = 0;
  let acc = 0;
  let timeline = null;
  let clock = 0;
  let moveAt = -1; // lúc bắt đầu chuyển động của bước vừa tới (−1: không chuyển động)
  let lastPanelAt = -1;
  let lastStatsAt = -1;

  const n = () => values.length;
  const meta = () => SEARCHES.find((s) => s.id === algo);
  const last = () => (k > 0 ? steps[k - 1] : null);
  const finished = () => k === steps.length;
  const tNow = () => (moveAt < 0 ? 1 : easeOut(Math.min(1, (clock - moveAt) / MOVE_SECONDS)));

  function record() {
    steps = [...STEP_SEARCHES[algo](values, x)];
    cmpAt = new Int32Array(steps.length + 1);
    rangeAt = [null];
    let range = null;
    steps.forEach((s, i) => {
      cmpAt[i + 1] = cmpAt[i] + (s.t === 'probe' ? 1 : 0);
      if (s.t === 'range') range = { lo: s.lo, hi: s.hi };
      rangeAt.push(range);
    });
  }

  // Trạng thái hiển thị ở bước j (0..steps.length) – chỉ phụ thuộc danh sách bước, không phụ thuộc đường đi.
  function stateAt(j) {
    const s = j > 0 ? steps[j - 1] : null;
    const range = rangeAt[j];
    let probe = -1;
    let found = -1;
    let passed = -1; // tuần tự: các ô 0..passed đã dò, không phải x
    for (let q = j - 1; q >= 0; q--) { if (steps[q].t === 'probe') { probe = steps[q].i; break; } }
    if (s?.t === 'found') found = s.i;
    if (algo === 'sequential') passed = s?.t === 'miss' ? n() - 1 : probe - 1;
    if (s?.t === 'range' || s?.t === 'miss') probe = -1; // đoạn mới / hết: ô vừa dò hạ xuống
    return { s, range, probe, found, passed, miss: s?.t === 'miss' };
  }

  // Ô i có bị loại ở trạng thái st không.
  function out(st, i) {
    if (st.miss) return true;
    if (algo === 'sequential') return i <= st.passed;
    return st.range ? i < st.range.lo || i > st.range.hi : false;
  }

  function layout() {
    const box = barLayout({ ...size, count: n(), margin: 24 });
    return { ...box, top: box.top + SPACE_TOP, plotH: Math.max(1, box.plotH - SPACE_TOP - SPACE_BOTTOM) };
  }

  // ---- Dựng cảnh ----
  function buildScene() {
    const box = layout();
    const count = n();
    const rich = count <= LABEL_MAX;
    const needRects = rich ? count * 3 + 6 : count + 6;
    const needCircles = rich ? count * 2 : 0;
    if (scene.rects.length < needRects * MARK_FLOATS.rects || scene.circles.length < needCircles * MARK_FLOATS.circles) {
      scene = createScene({ rects: Math.max(needRects, 64), circles: Math.max(needCircles, 16) });
    }
    scene.circleAfter.fill(-1);
    const at = { nr: 0, nc: 0 };
    const texts = [];
    const now = stateAt(k);
    const before = moveAt >= 0 && k > 0 ? stateAt(k - 1) : now;
    const maxV = values.reduce((m, v) => (v > m ? v : m), 1);
    const gap = rich ? Math.min(6, box.barW * 0.18) : box.barW > 4 ? Math.min(3, box.barW * 0.18) : 0;
    const w = Math.max(box.barW - gap, 0.5);
    const depth = rich ? Math.min(DEPTH_MAX, Math.max(3, w * 0.12)) : 0;
    const base = box.top + box.plotH;
    const fontSize = Math.max(9, Math.min(15, box.barW * 0.42));
    const heightOf = (v) => Math.max(4, (v / maxV) * box.plotH);
    const shift = (st, i) => (st.found === i ? 0 : st.probe === i ? -PROBE_LIFT : out(st, i) ? OUT_DROP : 0);
    const cx = (i) => box.left + i * box.barW + box.barW / 2;

    const top = [];
    for (let i = 0; i < count; i++) {
      const x0 = box.left + i * box.barW + gap / 2;
      const H = heightOf(values[i]);
      const d0 = shift(before, i);
      const d1 = shift(now, i);
      const isOut = out(now, i);
      let face = now.found === i ? COLOR.green : now.probe === i ? COLOR.orange : COLOR.primary;
      if (isOut && now.found !== i) face = mixColor(face, COLOR.muted, 0.65);
      const arc = now.found === i && k > 0 && moveAt >= 0 ? FOUND_ARC : 0;
      const b = { x0, x1: x0, top0: base + d0 - H, top1: base + d1 - H, w, h0: H, h1: H, face, depth, radius: RADIUS_MAX, arc };
      if (now.probe === i || now.found === i) top.push(b); // ô đang dò / tìm thấy vẽ sau cùng
      else writeBlock(scene, at, b);
      if (rich) {
        if (box.barW >= VALUE_MIN_W) texts.push({ x: cx(i), y: base + d0 - H - 4, y1: base + d1 - H - 4, arc, text: String(values[i]), font: 'mono', size: fontSize, baseline: 'bottom', alpha: isOut ? 0.5 : 1, color: COLOR.label });
        if (box.barW >= 16 || i % (box.barW >= 10 ? 4 : 8) === 0) texts.push({ x: cx(i), y: base + OUT_DROP + 5, text: String(i), font: 'label', weight: 400, size: Math.max(9, fontSize - 3), baseline: 'top', color: COLOR.axis });
      }
    }
    for (const b of top) writeBlock(scene, at, b);

    // Ngoặc [lo..hi] (nhị phân, chưa xong).
    const R = scene.rects;
    if (algo === 'binary' && now.range && now.range.lo <= now.range.hi && now.found < 0) {
      const { lo, hi } = now.range;
      const xa = box.left + lo * box.barW + gap / 2;
      const xb = box.left + (hi + 1) * box.barW - gap / 2;
      const y = base + 66;
      writeRectMark(R, at.nr++, xa, y, xa, y, Math.max(2, xb - xa), 2, COLOR.accent);
      writeRectMark(R, at.nr++, xa, y - 6, xa, y - 6, 2, 8, COLOR.accent);
      writeRectMark(R, at.nr++, Math.max(xa, xb - 2), y - 6, Math.max(xa, xb - 2), y - 6, 2, 8, COLOR.accent);
      const label = `a[${lo}..${hi}]`;
      if (xb - xa >= label.length * 6.5 + 8) texts.push({ x: (xa + xb) / 2, y: y + 6, text: label, font: 'label', weight: 600, size: 11, baseline: 'top', color: COLOR.accent });
    }

    // Nhãn viên: i (tuần tự) hoặc lo / mid / hi (nhị phân).
    const marks = [];
    const soft = [COLOR.orangeSoft, COLOR.orange, COLOR.label];
    const blue = [COLOR.accentSoft, COLOR.accent, COLOR.accentInk];
    if (algo === 'sequential' && now.probe >= 0) marks.push(['i', now.probe, soft]);
    if (algo === 'sequential' && now.found >= 0) marks.push(['i', now.found, [COLOR.greenSoft, COLOR.green, COLOR.label]]);
    if (algo === 'binary' && now.range && now.range.lo <= now.range.hi && now.found < 0) {
      marks.push(['lo', now.range.lo, blue], ['hi', now.range.hi, blue]);
      if (now.probe >= 0) marks.push(['mid', now.probe, soft]);
    }
    if (algo === 'binary' && now.found >= 0) marks.push(['mid', now.found, [COLOR.greenSoft, COLOR.green, COLOR.label]]);
    // Nhãn gần nhau (cùng ô, hoặc ô hẹp ở mảng lớn) xếp xuống hàng dưới để không chồng lên nhau.
    const placed = [];
    for (const [name, idx, [fill, stroke, ink]] of marks) {
      const row = placed.filter((p) => Math.abs(p - cx(idx)) < 40).length;
      placed.push(cx(idx));
      texts.push({ x: cx(idx), y: base + 34 + row * 22, text: name, font: 'mono', size: 12, color: ink, box: { fill, stroke, padX: 7, padY: 3 } });
    }

    // Bong bóng: nội dung bước so sánh vừa rồi, trên ô đang dò.
    const s = now.s;
    let bubble = null;
    if (s?.t === 'probe') bubble = { text: s.msg.replace(/ → .*/, ''), at: s.i, color: COLOR.orange };
    else if (s?.t === 'found') bubble = { text: `tìm thấy x = ${x} ở a[${s.i}]`, at: s.i, color: COLOR.green };
    if (bubble) {
      const half = (bubble.text.length * 8.5 + 22) / 2;
      const bx = Math.min(Math.max(cx(bubble.at), half + 6), size.width - half - 6);
      // Đặt trên ô cao nhất nằm dưới bong bóng để không đè số trên đầu các ô bên cạnh.
      const from = Math.max(0, Math.floor((bx - half - box.left) / box.barW));
      const to = Math.min(count - 1, Math.floor((bx + half - box.left) / box.barW));
      let H = heightOf(values[bubble.at]) + PROBE_LIFT;
      if (rich) for (let i = from; i <= to; i++) H = Math.max(H, heightOf(values[i]));
      texts.push({ x: bx, y: base - H - fontSize - 26, text: bubble.text, font: 'mono', size: 14, color: COLOR.label, box: { fill: COLOR.surface, stroke: bubble.color, lineWidth: 2, padX: 11, padY: 6, tail: true, tailX: cx(bubble.at) } });
    }
    if (now.miss) texts.push({ x: size.width / 2, y: box.top - 40, text: `Không có x = ${x} trong mảng`, font: 'mono', size: 14, color: COLOR.label, box: { fill: COLOR.surface, stroke: COLOR.muted, lineWidth: 2, padX: 11, padY: 6 } });
    texts.push({ x: box.left + 60, y: 58, text: `x = ${x}`, font: 'mono', size: 15, color: COLOR.accentInk, box: { fill: COLOR.accentSoft, stroke: COLOR.accent, padX: 9, padY: 4 } });

    scene.texts = texts;
    renderer.setScene(scene, { rects: at.nr, circles: at.nc });
    drawHandle(box);
  }

  // ---- Tam giác chọn x (PixiJS), chỉ khi ≤ DRAG_MAX ô ----
  const handle = new Graphics();
  handle.eventMode = 'static';
  handle.cursor = 'grab';
  root.addChild(handle);
  let handleIndex = 0;
  function drawHandle(box = layout()) {
    handle.visible = n() <= DRAG_MAX;
    if (!handle.visible) return;
    // Số trùng: giữ tam giác ở ô người học kéo tới, chỉ nhảy về ô đầu tiên có x khi ô hiện tại không còn là x.
    const has = values[handleIndex] === x ? handleIndex : values.indexOf(x);
    if (has >= 0) handleIndex = has;
    handle.clear().poly([0, 0, -11, 16, 11, 16]).fill(has >= 0 ? COLOR.accent : COLOR.muted);
    handle.position.set(box.left + handleIndex * box.barW + box.barW / 2, box.top + box.plotH + 84);
  }
  makeDraggable(handle, {
    onDrag: (pos) => {
      const box = layout();
      const i = Math.min(n() - 1, Math.max(0, Math.floor((pos.x - box.left) / box.barW)));
      if (i === handleIndex && values[i] === x) return;
      handleIndex = i;
      setTarget(values[i]);
    },
  });

  // ---- Bấm đúp: ô → sửa giá trị; tam giác → gõ x. Sửa giữa chừng thì về bước 0. ----
  const isDouble = createDoubleTap();
  root.eventMode = 'static';
  root.hitArea = app.screen;
  function editCell(i, box) {
    const maxV = values.reduce((m, v) => (v > m ? v : m), 1);
    const H = Math.max(4, (values[i] / maxV) * box.plotH);
    openValueInput({
      canvas: app.canvas,
      x: box.left + (i + 0.5) * box.barW,
      y: box.top + box.plotH - H - 26,
      value: values[i],
      hint: algo === 'binary' ? `a[${i}]: từ ${i > 0 ? values[i - 1] : 1} đến ${i + 1 < n() ? values[i + 1] : VALUE_MAX} (mảng tăng dần)` : `a[${i}]: số nguyên 1–${VALUE_MAX}`,
      onCommit: (text) => {
        const r = parseIntIn(text, 1, VALUE_MAX);
        if (r.error) return r.error;
        if (algo === 'binary') {
          const [lo, hi] = sortedSlot(values, i);
          if (r.value < lo || r.value > hi) {
            return `Tìm nhị phân cần mảng tăng dần: a[${i}] phải từ ${Math.max(1, lo)} đến ${Math.min(VALUE_MAX, hi)}`;
          }
        }
        typed = values.slice();
        typed[i] = r.value;
        if (preset === 'unsorted') preset = 'random'; // dữ liệu giờ là của người học
        useValues(typed);
        prepare();
        return null;
      },
    });
  }
  function editTarget() {
    openValueInput({
      canvas: app.canvas,
      x: handle.position.x,
      y: handle.position.y + 40,
      value: x,
      hint: `x: số nguyên 0–${X_MAX}`,
      onCommit: (text) => {
        const r = parseIntIn(text, 0, X_MAX);
        if (r.error) return r.error;
        setTarget(r.value);
        return null;
      },
    });
  }
  root.on('pointerdown', (event) => {
    const { x: px, y: py } = event.global;
    if (!isDouble(px, py, performance.now())) return;
    const box = layout();
    const onHandle = handle.visible && Math.abs(px - handle.position.x) <= 16 && py >= handle.position.y - 6 && py <= handle.position.y + 24;
    if (onHandle) { editTarget(); return; }
    if (n() > LABEL_MAX) return;
    const i = Math.floor((px - box.left) / box.barW);
    if (i < 0 || i >= n() || py < box.top - 40 || py > box.top + box.plotH + 40) return;
    editCell(i, box);
  });

  // ---- Đi bước ----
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
    record();
    k = 0;
    acc = 0;
    moveAt = -1;
    timeline = panel.timeline({ count: steps.length + 1, index: 0, onSeek: (i) => { playback.pause(); seek(i); } });
    showAlgoInfo();
    refreshPanel(true);
    draw();
  }

  function setTarget(v) {
    x = v;
    playback?.pause();
    prepare();
  }

  // Dữ liệu cho thuật toán đang chọn: nhị phân cần mảng đã sắp → mẫu "chưa sắp" được sắp lại.
  function setData(nextPreset = preset, count = n()) {
    preset = nextPreset === 'custom' ? 'random' : nextPreset;
    typed = null;
    useValues(makeValues(preset, count));
    x = values[Math.floor(Math.random() * count)];
    prepare();
  }
  // Mảng mới ở bước 0 (giữ x). Nhị phân mà mảng chưa tăng dần → sắp lại + ghi chú.
  function useValues(next) {
    closeValueInput();
    values = next.slice();
    autoSorted = false;
    if (algo === 'binary' && firstDescent(values) >= 0) {
      values.sort((p, q) => p - q);
      autoSorted = true;
    }
    syncSize();
    playback?.pause();
  }

  // ---- Bảng bên phải ----
  function showAlgoInfo() {
    const m = meta();
    panel.badges([['Trung bình', m.avg], ['Xấu nhất', m.worst], ['Bộ nhớ', m.space], ['Cần mảng đã sắp', m.sorted ? 'có' : 'không']]);
    panel.code(CODE[algo], `Mã giả · ${m.name}`);
  }

  function refreshPanel(force = false) {
    if (!force && clock - lastPanelAt < 0.08) return;
    lastPanelAt = clock;
    const m = meta();
    const s = last();
    const st = stateAt(k);
    panel.counters({ 'So sánh': cmpAt[k].toLocaleString('vi-VN'), 'Xấu nhất': worstCompares(algo, n()).toLocaleString('vi-VN') });
    panel.line(s?.line ?? 0, s?.via);
    if (algo === 'sequential') panel.vars({ x, ...(st.probe >= 0 ? { i: st.probe } : st.found >= 0 ? { i: st.found } : {}) });
    else panel.vars({ x, ...(st.range ? { lo: st.range.lo, hi: st.range.hi } : {}), ...(s?.t === 'probe' || s?.t === 'found' ? { mid: s.i } : {}) });
    timeline?.set(k);
    const total = steps.length + 1;
    const nav = {
      onPrev: k > 0 ? () => { playback.pause(); seek(k - 1); } : null,
      onNext: !finished() ? () => { playback.pause(); seek(k + 1, { animate: true }); } : null,
      nextLabel: finished() ? 'Xong' : 'Bước tiếp',
    };
    const short = algo === 'binary' ? 'Nhị phân' : 'Tuần tự';
    const note = autoSorted ? 'Tìm kiếm nhị phân cần mảng đã sắp, bài đã sắp lại mảng.' : undefined;
    if (!s) {
      panel.explain({
        step: 1, total, tag: autoSorted ? 'Lưu ý' : 'Bắt đầu', ...nav, note,
        title: `${m.name}: tìm x = ${x}`,
        text: algo === 'binary'
          ? 'Mỗi lần so sánh ô giữa đoạn [lo..hi] với x rồi bỏ một nửa. Bấm Chạy (Space) hoặc Tiếp (→).'
          : 'Dò lần lượt từng ô từ trái sang phải tới khi gặp x. Bấm Chạy (Space) hoặc Tiếp (→).',
        list: n() <= DRAG_MAX ? ['Kéo tam giác dưới mảng để chọn số cần tìm.'] : undefined,
      });
      setCaption(`${short} · n = ${n()} · tìm x = ${x}`);
      return;
    }
    let title;
    let text = '';
    if (s.t === 'probe') { title = s.msg; text = algo === 'binary' ? `Đoạn còn xét a[${s.lo}..${s.hi}], mid = ⌊(${s.lo} + ${s.hi}) / 2⌋ = ${s.i}.` : ''; }
    else if (s.t === 'range') { title = s.lo <= s.hi ? `Đoạn còn xét: a[${s.lo}..${s.hi}] (${s.hi - s.lo + 1} ô)` : `lo = ${s.lo} > hi = ${s.hi}: hết đoạn`; }
    else if (s.t === 'found') { title = `Tìm thấy x = ${x} ở a[${s.i}] sau ${cmpAt[k]} lần so sánh`; text = `Xấu nhất với n = ${n()}: ${worstCompares(algo, n())} lần.`; }
    else { title = `Không có x = ${x}: ${cmpAt[k]} lần so sánh`; text = `Xấu nhất với n = ${n()}: ${worstCompares(algo, n())} lần.`; }
    panel.explain({ step: k + 1, total, tag: TAG[s.t], tone: s.t === 'found' ? 'found' : undefined, ...nav, title, text, note });
    setCaption(`${short} · n = ${n().toLocaleString('vi-VN')} · bước ${k}/${steps.length}: ${title}`);
  }

  controls.heading('Thuật toán');
  controls.select('Cách tìm', SEARCHES.map((s) => ({ value: s.id, label: `${s.name} – ${s.worst}` })), algo, (value) => {
    algo = value;
    if (preset === 'unsorted') { setData(preset); return; } // tuần tự: mảng chưa sắp thật
    if (typed) useValues(typed); // dãy tự nhập: tuần tự dùng đúng thứ tự gõ, nhị phân sắp lại
    playback.pause();
    prepare();
  });
  controls.heading('Cách vẽ: thư viện NetV.js');
  const shareNote = controls.readout('');
  const timeNote = controls.readout('Thời gian vẽ: ');
  controls.heading('Dữ liệu');
  const sizeSel = controls.select('Số phần tử', [...SIZES.map((v) => ({ value: String(v), label: v.toLocaleString('vi-VN') })), { value: 'custom', label: 'Tự nhập…' }], String(n()), (value) => {
    sizeEl.hidden = value !== 'custom';
    if (value !== 'custom') setData(preset, Number(value));
  });
  const sizeEl = controls.textInput('Số phần tử n (2–65.536)', 'ví dụ 20', (text) => {
    const r = parseIntIn(text, 2, 65536);
    if (r.error) return r.error;
    setData(preset, r.value);
    return null;
  });
  controls.select('Mẫu dữ liệu', PRESETS, preset, (value) => setData(value));
  controls.button('Tạo lại', () => setData(preset));
  controls.textInput(`Nhập dãy (số nguyên 1–${VALUE_MAX})`, 'ví dụ 3, 8, 12, 20', (text) => {
    const r = parseList(text, { min: 1, max: VALUE_MAX });
    if (r.error) return r.error;
    if (r.values.length > 65536) return 'Tối đa 65.536 số';
    if (algo === 'binary') {
      const bad = firstDescent(r.values);
      if (bad >= 0) return `Tìm nhị phân cần dãy tăng dần: số thứ ${bad + 1} (${r.values[bad]}) nhỏ hơn số trước nó (${r.values[bad - 1]}). Sắp lại dãy, hoặc chọn Tìm tuần tự.`;
    }
    typed = r.values;
    useValues(typed);
    if (!values.includes(x)) x = values[0];
    prepare();
    return null;
  });
  // Ô chọn n khớp với n thật (n tự nhập / dãy tự nhập → "Tự nhập…").
  function syncSize() {
    if (!sizeSel) return;
    const custom = !SIZES.includes(n());
    sizeSel.querySelector('select').value = custom ? 'custom' : String(n());
    sizeEl.hidden = !custom;
    if (custom) sizeEl.querySelector('input').value = String(n());
  }
  controls.heading('Số cần tìm x');
  controls.button('Số có trong mảng', () => setTarget(values[Math.floor(Math.random() * n())]));
  controls.button('Số không có', () => setTarget(missingValue(values)));
  controls.textInput(`Gõ x (0–${X_MAX})`, 'ví dụ 42', (text) => {
    const r = parseIntIn(text, 0, X_MAX);
    if (r.error) return r.error;
    setTarget(r.value);
    return null;
  });
  controls.note(`≤ ${DRAG_MAX} ô: kéo tam giác dưới mảng để chọn x. Bấm đúp tam giác để gõ x, bấm đúp một ô (≤ ${LABEL_MAX} ô) để sửa giá trị.`);
  controls.heading('Màu');
  controls.note('Hổ phách: ô đang so sánh · Xanh mòng két: tìm thấy · Mờ, hạ xuống: ô đã bị loại.');

  const playback = createPlayback(controls, {
    onPlay: () => { if (finished()) seek(0); acc = 0; },
    onReset: () => seek(0),
    onStep: () => seek(k + 1, { animate: true }),
    onBack: () => seek(k - 1),
    speed: { min: 0.25, max: 256 },
  });

  setData(preset, 32);

  return {
    update(dt) {
      clock += dt;
      let rebuild = false;
      if (playback.playing) {
        // Tuần tự trên mảng lớn có tới n bước → nhịp tăng theo n; nhị phân chỉ ≈ 2·log₂ n bước.
        const rate = BASE_RATE * playback.speed * (algo === 'sequential' ? Math.max(1, n() / 32) : 1);
        acc += dt * rate;
        const budget = Math.min(Math.floor(acc), 20000);
        if (budget > 0) {
          acc -= budget;
          k = Math.min(steps.length, k + budget);
          moveAt = rate <= 12 && !reducedMotion() ? clock : -1;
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
        shareNote(`NetV.js (WebGL 2) vẽ ${n().toLocaleString('vi-VN')} ô · Canvas 2D vẽ chữ`);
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
