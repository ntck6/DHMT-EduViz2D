// Sắp xếp – bài 1 của đồ án (xem Documents/ke-hoach/KE_HOACH_DSA.md).
//
// ĐÃ CÓ:
//   - 9 thuật toán trên CPU (js/dsa/cpu/): bản chạy nhanh (sort.js) và bản từng bước (steps.js).
//   - Chọn thuật toán → Chạy / Tiếp / Lùi / Làm lại, tốc độ tới 256×; tua bằng thanh dưới khung vẽ.
//   - Mỗi bước: tô màu cặp đang so sánh (hổ phách), đổi chỗ / ghi (san hô), pivot (san hô đậm),
//     ô đã đúng chỗ (xanh mòng két), đoạn đang xử lý (ngoài đoạn thì mờ); nhãn i / j / p dưới cột;
//     mã giả tô dòng đang chạy; thẻ giải thích bằng lời; bộ đếm so sánh, đổi chỗ / ghi, cặp sai thứ tự.
//   - Chuyển động: cột trượt khi đổi chỗ, chiều cao đổi mượt khi ghi, mọc lên khi có dữ liệu mới,
//     sóng xanh khi xong.
//   - Ở bước 0 (chưa chạy) người học sửa được dữ liệu:
//       • chuột trái kéo một cột thả lên cột khác để đổi chỗ (≤ 128 cột);
//       • chuột phải kéo lên / xuống để đổi chiều cao, rê ngang để vẽ nhiều cột;
//       • màn hình cảm ứng chọn chế độ ở bảng điều khiển.
//   - Số trên đầu cột và chỉ số dưới chân cột khi ≤ 64 cột; nhiều hơn thì rê chuột để xem.
//
// HAI CÁCH CHẠY (tự chọn theo cỡ dữ liệu):
//   - Ghi lại (n ≤ 256 và ≤ 200 000 bước): chạy hết thuật toán một lần, lưu mọi bước + ảnh chụp
//     mảng sau mỗi 256 bước → tua tới / lùi bất kỳ bước nào.
//   - Trực tiếp (n lớn): lấy bước từ generator ngay khi chạy, nhiều bước mỗi khung hình, không lùi được.
//
// CÁCH VẼ (KE_HOACH_DSA.md, sửa tối 01/12/2026): thuật toán chỉ chạy trên CPU; hoạt cảnh vẽ bằng BỘ VẼ LAI
// theo [2] Stardust (js/render/hybrid.js):
//   - mỗi bước của thuật toán → dựng lại CẢNH một lần (buildScene): mỗi cột là một hình chữ nhật đi từ vị trí
//     cũ (x0) tới vị trí mới (x1); chữ (giá trị, chỉ số, i / j / p) là texts;
//   - phần GPU (render/gpu-part.js, WebGL 2) vẽ gpuShare phần cột bằng MỘT lệnh drawArraysInstanced;
//   - phần CPU (render/cpu-part.js, Canvas 2D) vẽ phần cột còn lại + toàn bộ chữ;
//   - khi cột đang trượt (đổi chỗ), mỗi khung CHỈ đổi t (uniform uT) – không dựng lại cảnh, không tải lại
//     buffer (ý chính của [2] mục 4);
//   - thanh trượt gpuShare: 0 = Canvas 2D vẽ hết (mốc CPU), 1 = cách lai của [2]; bảng bên trái hiện thời gian
//     mỗi khung của phần GPU, phần CPU và cả khung.
// PixiJS chỉ còn vẽ chú thích khi rê chuột.
import { Graphics, Text } from '../pixi.js';
import { COLOR, LABEL_STYLE, reducedMotion } from '../core/theme.js';
import { countInversions } from '../core/stats.js';
import { barIndexAt, barLayout, valueAtY } from '../core/hit-test.js';
import { dragAction } from '../core/interaction.js';
import { createPlayback } from '../core/playback.js';
import { MARK_FLOATS, createHybridRenderer, createScene, writeRectMark } from '../render/hybrid.js';
import { createCpuPart } from '../render/cpu-part.js';
import { createGpuPart } from '../render/gpu-part.js';
import { SORTS } from '../dsa/cpu/sort.js';
import { CODE, STEP_SORTS, applyStep } from '../dsa/cpu/steps.js';

const SIZES = [8, 16, 32, 64, 128, 256, 1024, 4096, 16384, 65536];
const MAX_DRAG_COUNT = 128; // cột hẹp hơn thì khó cầm, chỉ cho vẽ dữ liệu
const LABEL_MAX = 64; // ≤ 64 cột: ghi số trên đầu cột, chỉ số và nhãn i / j / p dưới chân cột
const LABEL_SPACE_TOP = 44; // chỗ cho số trên đầu cột cao nhất và dòng chú thích bước ở góc trên
const LABEL_SPACE_BOTTOM = 40; // chỉ số + nhãn con trỏ
const RECORD_MAX_N = 256;
const RECORD_MAX_STEPS = 200_000;
const SNAPSHOT_EVERY = 256;
const BASE_RATE = 3; // bước mỗi giây ở tốc độ 1×
const ANIMATE_UNDER = 14; // chậm hơn ngần này bước/giây thì cột trượt mượt; nhanh hơn thì nhảy thẳng
const SLIDE_SECONDS = 0.25; // thời gian một lần trượt khi đổi chỗ
const easeOut = (x) => 1 - (1 - x) ** 3;

const PRESETS = [
  { value: 'random', label: 'Ngẫu nhiên' },
  { value: 'sorted', label: 'Đã sắp' },
  { value: 'reversed', label: 'Đảo ngược' },
  { value: 'nearly', label: 'Gần sắp xếp' },
  { value: 'few', label: 'Nhiều số trùng' },
];

// Giá trị là số nguyên 3…100 (cột cao = giá trị / 100) để Counting / Radix sort dùng được và số dễ đọc.
function makeValues(preset, n) {
  const ramp = Float32Array.from({ length: n }, (_, i) => Math.max(3, Math.round(3 + (97 * (i + 1)) / n)));
  if (preset === 'sorted') return ramp;
  if (preset === 'reversed') return ramp.reverse();
  if (preset === 'nearly') {
    for (let k = 0; k < Math.max(1, Math.floor(n / 20)); k++) {
      const i = Math.floor(Math.random() * (n - 1));
      [ramp[i], ramp[i + 1]] = [ramp[i + 1], ramp[i]];
    }
    return ramp;
  }
  if (preset === 'few') return Float32Array.from({ length: n }, () => [20, 45, 70, 95][Math.floor(Math.random() * 4)]);
  return Float32Array.from({ length: n }, () => 3 + Math.floor(Math.random() * 98));
}

const isPow2 = (n) => (n & (n - 1)) === 0;
const STEP_TAG = { cmp: 'So sánh', swap: 'Đổi chỗ', write: 'Ghi', pivot: 'Pivot', range: 'Đoạn', sorted: 'Đúng chỗ', read: 'Đọc', phase: 'Giai đoạn' };

function stepTitle(s, a) {
  switch (s.t) {
    // title: giá trị đang so sánh không nằm trên cột (merge: L[i] đã chép ra mảng phụ).
    case 'cmp': return s.title ?? `a[${s.i}] = ${a[s.i]} và a[${s.j}] = ${a[s.j]}`;
    case 'swap': return `Đổi a[${s.i}] ↔ a[${s.j}]`;
    case 'write': return `a[${s.i}] = ${s.v}`;
    case 'pivot': return `Pivot = a[${s.i}] = ${a[s.i]}`;
    case 'range': return `Đoạn a[${s.lo}..${s.hi}]`;
    case 'sorted': return `a[${s.i}] = ${a[s.i]} đã đúng chỗ`;
    case 'read': return `Đọc a[${s.i}] = ${a[s.i]}`;
    default: return 'Sang giai đoạn mới';
  }
}

export function mount({ root, app, controls, panel, width, height, createGLLayer, create2DLayer, setCaption }) {
  // Bộ vẽ Lai: canvas WebGL (phần GPU) nằm dưới, canvas 2D (phần CPU) nằm trên, PixiJS (chú thích) trên cùng.
  const glLayer = createGLLayer();
  const layer2d = create2DLayer();
  const renderer = createHybridRenderer({ gl: glLayer.gl, gpuPart: createGpuPart(glLayer.gl), cpuPart: createCpuPart(layer2d.ctx) });
  let scene = createScene({ rects: 64 });
  let gpuShare = 1; // phần cột giao GPU vẽ
  let size = { width, height };
  let preset = 'random';
  let algo = 'bubble';
  let initial = makeValues(preset, 32); // dữ liệu ở bước 0
  let values = initial.slice(); // dữ liệu đang hiện (sau k bước)
  let touchMode = 'move'; // màn hình cảm ứng không có chuột phải: người dùng tự chọn kéo để làm gì
  let dragging = null; // { from, x }
  let painting = null; // { last }
  let hover = -1;

  // ---- Trạng thái chạy thuật toán ----
  let mode = 'record'; // 'record' (tua được) hoặc 'live' (n lớn)
  let steps = []; // các bước đã ghi
  let cmpAt = null; // số lần so sánh sau k bước (Int32Array, dài steps.length + 1)
  let moveAt = null; // số lần đổi chỗ / ghi sau k bước
  let snapshots = []; // [{ values, sorted, pivot, range }] sau mỗi SNAPSHOT_EVERY bước
  let k = 0; // số bước đã áp
  let sortedMark = new Uint8Array(32);
  let pivot = -1;
  let range = null; // { lo, hi }
  let last = null; // bước vừa áp (để tô màu)
  let live = null; // generator khi chạy trực tiếp
  let liveDone = false;
  let counts = { cmp: 0, move: 0 };
  let acc = 0; // số bước còn nợ khi chạy (phần lẻ)
  let timeline = null;

  // ---- Chuyển động: cột trượt từ x0 tới x1 theo t (t do uniform uT đưa vào shader) ----
  let clock = 0;
  let doneAt = -1;
  let slide = null; // Map: chỉ số cột → độ lệch ngang (px) lúc t = 0
  let slideAt = 0;
  let slideFor = SLIDE_SECONDS;
  let lastPanelAt = -1;
  let lastStatsAt = -1;
  const slideT = () => (slide ? easeOut(Math.min(1, (clock - slideAt) / slideFor)) : 1);
  function startSlide(map, seconds = SLIDE_SECONDS) {
    if (reducedMotion()) { slide = null; return; }
    slide = map;
    slideAt = clock;
    slideFor = seconds;
  }

  const n = () => values.length;
  const recording = () => mode === 'record';
  const atStart = () => k === 0 && !live;
  const finished = () => (recording() ? k === steps.length : liveDone);

  function layout() {
    const box = barLayout({ ...size, count: n() });
    if (n() > LABEL_MAX) return { ...box, top: box.top + 30, plotH: Math.max(1, box.plotH - 30) };
    return { ...box, top: box.top + LABEL_SPACE_TOP, plotH: Math.max(1, box.plotH - LABEL_SPACE_TOP - LABEL_SPACE_BOTTOM) };
  }

  // ---- Màu của cột i ở bước hiện tại ----
  function barColor(i, target) {
    if (dragging?.from === i) return COLOR.muted;
    if (i === target) return COLOR.orange;
    if (last) {
      if ((last.t === 'cmp' || last.t === 'read') && (i === last.i || i === last.j)) return COLOR.orange;
      if ((last.t === 'swap' || last.t === 'write') && (i === last.i || i === last.j)) return COLOR.accent;
    }
    if (i === pivot) return COLOR.accentInk;
    if (sortedMark[i]) return doneAt < 0 || clock - doneAt >= (i / n()) * 0.6 ? COLOR.green : COLOR.primary;
    if (i === hover && !dragging && atStart()) return COLOR.cyan;
    return COLOR.primary;
  }

  // ---- Dựng cảnh cho bộ vẽ Lai (gọi khi có bước mới / dữ liệu đổi), rồi vẽ ----
  function buildScene() {
    const box = layout();
    const count = n();
    const total = count + (dragging ? 1 : 0);
    if (scene.rects.length < total * MARK_FLOATS.rects) scene = createScene({ rects: Math.max(total, (scene.rects.length / MARK_FLOATS.rects) * 2) });
    const texts = [];
    const gap = box.barW > 4 ? Math.min(4, box.barW * 0.18) : 0;
    const target = dragging ? barIndexAt(box, dragging.x) : -1;
    const inRange = (i) => !range || (i >= range.lo && i <= range.hi);
    const labels = count <= LABEL_MAX;
    const fontSize = Math.max(9, Math.min(15, box.barW * 0.42));
    const base = box.top + box.plotH;

    for (let i = 0; i < count; i++) {
      const h = Math.min(values[i] / 100, 1.02) * box.plotH;
      const x1 = box.left + i * box.barW;
      const x0 = x1 + (slide?.get(i) ?? 0); // vị trí lúc t = 0 (trước khi trượt)
      const alpha = inRange(i) || sortedMark[i] ? 1 : 0.35; // ngoài đoạn đang xử lý thì mờ
      writeRectMark(scene.rects, i, x0 + gap / 2, base - h, x1 + gap / 2, base - h, box.barW - gap, h, barColor(i, target), alpha);
      if (labels) {
        texts.push({ x: x0 + box.barW / 2, x1: x1 + box.barW / 2, y: base - h - 4, text: String(values[i]), font: 'mono', size: fontSize, baseline: 'bottom', alpha: alpha < 1 ? 0.5 : 1, color: i === hover && atStart() ? COLOR.accentInk : COLOR.label });
        texts.push({ x: x1 + box.barW / 2, y: base + 4, text: String(i), font: 'label', weight: 400, size: Math.max(9, fontSize - 2), baseline: 'top', color: COLOR.axis });
      }
    }
    if (dragging) {
      const h = (values[dragging.from] / 100) * box.plotH;
      const x = dragging.x - box.barW / 2;
      writeRectMark(scene.rects, count, x, base - h - 10, x, base - h - 10, box.barW - gap, h, COLOR.accent, 0.9);
    }

    // Nhãn con trỏ i / j / p dưới chỉ số (giống video Quick Sort). Tên lấy từ bước (khớp biến trong mã giả).
    if (labels) {
      const marks = [];
      if (last && (last.t === 'cmp' || last.t === 'swap')) {
        const [a, b] = last.names ?? ['i', 'j'];
        const color = last.t === 'cmp' ? COLOR.orange : COLOR.accent;
        marks.push([a, last.i, color], [b, last.j, color]);
      }
      if (pivot >= 0 && !(last?.names?.includes('p') && (last.i === pivot || last.j === pivot))) marks.push(['p', pivot, COLOR.accentInk]);
      const used = new Map();
      for (const [name, idx, color] of marks) {
        const row = used.get(idx) ?? 0;
        used.set(idx, row + 1);
        const x1 = box.left + idx * box.barW + box.barW / 2;
        texts.push({ x: x1 + (slide?.get(idx) ?? 0), x1, y: base + 20 + row * 14, text: name, font: 'mono', size: 13, baseline: 'top', color });
      }
    }
    scene.texts = texts;
    renderer.setScene(scene, { rects: total });
  }

  function drawBars() {
    buildScene();
    renderer.draw(slideT());
  }

  // Bảng thời gian vẽ (cho Ch.4): cập nhật ~4 lần / giây.
  function showStats(force = false) {
    if (!force && clock - lastStatsAt < 0.25) return;
    lastStatsAt = clock;
    const tm = renderer.times();
    const gpuBars = Math.round(gpuShare * n());
    shareNote(`GPU vẽ ${gpuBars.toLocaleString('vi-VN')} / ${n().toLocaleString('vi-VN')} cột · CPU vẽ ${(n() - gpuBars).toLocaleString('vi-VN')} cột + chữ`);
    timeNote(`${tm.frame.toFixed(2)} ms/khung (GPU ${tm.gpu.toFixed(2)} · CPU ${tm.cpu.toFixed(2)}) · dựng cảnh ${tm.setup.toFixed(2)} ms`);
  }

  // ---- Chạy thuật toán: ghi lại hoặc trực tiếp ----
  function resetRunState() {
    values = initial.slice();
    sortedMark = new Uint8Array(n());
    pivot = -1;
    range = null;
    last = null;
    k = 0;
    counts = { cmp: 0, move: 0 };
    acc = 0;
    doneAt = -1;
    live = null;
    liveDone = false;
  }

  function applyVisual(s, a, marks, st) {
    applyStep(a, s);
    if (s.t === 'sorted') marks[s.i] = 1;
    else if (s.t === 'pivot') st.pivot = s.i;
    else if (s.t === 'range') st.range = { lo: s.lo, hi: s.hi };
    if (s.t === 'sorted' && s.i === st.pivot) st.pivot = -1;
  }

  function record() {
    steps = [];
    snapshots = [];
    const gen = STEP_SORTS[algo](Array.from(initial));
    const a = Array.from(initial);
    const marks = new Uint8Array(a.length);
    const st = { pivot: -1, range: null };
    const cmps = [0];
    const moves = [0];
    snapshots.push({ values: a.slice(), sorted: marks.slice(), pivot: -1, range: null });
    for (const s of gen) {
      steps.push(s);
      applyVisual(s, a, marks, st);
      cmps.push(cmps.at(-1) + (s.t === 'cmp' ? 1 : 0));
      moves.push(moves.at(-1) + (s.t === 'swap' || s.t === 'write' ? 1 : 0));
      if (steps.length % SNAPSHOT_EVERY === 0) snapshots.push({ values: a.slice(), sorted: marks.slice(), pivot: st.pivot, range: st.range });
      if (steps.length > RECORD_MAX_STEPS) return false;
    }
    cmpAt = Int32Array.from(cmps);
    moveAt = Int32Array.from(moves);
    return true;
  }

  function prepare() {
    resetRunState();
    mode = n() <= RECORD_MAX_N && record() ? 'record' : 'live';
    if (mode === 'live') { steps = []; snapshots = []; }
    timeline = recording()
      ? panel.timeline({ count: steps.length + 1, index: 0, onSeek: (i) => { playback.pause(); seek(i); } })
      : panel.timeline({ count: 0 });
    showAlgoInfo();
    refreshPanel(true);
    drawBars();
  }

  // Tới đúng bước target (chỉ chế độ ghi lại): lấy ảnh chụp gần nhất rồi áp tiếp.
  function seek(target, { animate = false } = {}) {
    target = Math.max(0, Math.min(steps.length, target));
    if (animate && target === k + 1) { stepForward(true); return; }
    const snap = snapshots[Math.floor(target / SNAPSHOT_EVERY)];
    const a = Array.from(snap.values);
    const marks = snap.sorted.slice();
    const st = { pivot: snap.pivot, range: snap.range };
    for (let s = Math.floor(target / SNAPSHOT_EVERY) * SNAPSHOT_EVERY; s < target; s++) applyVisual(steps[s], a, marks, st);
    values = Float32Array.from(a);
    sortedMark = marks;
    pivot = st.pivot;
    range = st.range;
    k = target;
    last = k > 0 ? steps[k - 1] : null;
    counts = { cmp: cmpAt[k], move: moveAt[k] };
    slide = null;
    if (k === steps.length && doneAt < 0) doneAt = clock - 1; // tua thẳng tới cuối: xanh ngay
    if (k < steps.length) doneAt = -1;
    refreshPanel(true);
    drawBars();
  }

  // Tiến 1 bước. animate: cho cột trượt / đổi chiều cao mượt (khi chạy chậm hoặc bấm Tiếp).
  function stepForward(animate) {
    let s;
    if (recording()) {
      if (k >= steps.length) return false;
      s = steps[k];
    } else {
      live ??= STEP_SORTS[algo](Array.from(initial));
      const next = live.next();
      if (next.done) { liveDone = true; onFinish(); return false; }
      s = next.value;
    }
    const st = { pivot, range };
    if (s.t === 'swap') {
      // Đổi chỗ: cột mới ở i trượt từ chỗ j sang và ngược lại – GPU nội suy theo t, không tải lại buffer.
      const barW = layout().barW;
      if (animate) startSlide(new Map([[s.i, (s.j - s.i) * barW], [s.j, (s.i - s.j) * barW]]), slideFor);
      else slide = null;
    }
    applyVisual(s, values, sortedMark, st);
    pivot = st.pivot;
    range = st.range;
    if (s.t === 'cmp') counts.cmp++;
    if (s.t === 'swap' || s.t === 'write') counts.move++;
    last = s;
    k++;
    if (finished()) onFinish();
    return true;
  }

  function onFinish() {
    if (doneAt < 0) doneAt = clock;
    last = null;
    range = null;
    pivot = -1;
    sortedMark.fill(1);
    playback.pause();
    refreshPanel(true);
  }

  // ---- Thẻ giải thích, mã giả, bộ đếm ----
  function showAlgoInfo() {
    const meta = SORTS.find((s) => s.id === algo);
    panel.badges([['Trung bình', meta.avg], ['Xấu nhất', meta.worst], ['Bộ nhớ', meta.space], ['Ổn định', meta.stable ? 'có' : 'không']]);
    panel.code(CODE[algo], `Mã giả · ${meta.name}`);
  }

  function refreshPanel(force = false) {
    // Chạy nhanh thì cập nhật chữ tối đa ~12 lần / giây cho đỡ tốn công và đỡ nhấp nháy.
    if (!force && clock - lastPanelAt < 0.08) return;
    lastPanelAt = clock;
    const meta = SORTS.find((s) => s.id === algo);
    const count = n();
    const inv = count <= 4096 ? countInversions(values) : null;
    panel.counters({
      'So sánh': counts.cmp.toLocaleString('vi-VN'),
      [algo === 'counting' || algo === 'radix' || algo === 'merge' ? 'Ghi' : 'Đổi chỗ']: counts.move.toLocaleString('vi-VN'),
      ...(inv === null ? {} : { 'Cặp sai thứ tự': inv.toLocaleString('vi-VN') }),
    });
    panel.line(last?.line ?? 0, last?.via);
    const [nameI, nameJ] = last?.names ?? ['i', 'j'];
    panel.vars(last?.vars ? { ...last.vars, lo: range?.lo, hi: range?.hi } : last ? Object.fromEntries(Object.entries({ [nameI]: last.i, [nameJ === nameI ? `${nameJ}₂` : nameJ]: last.j, v: last.v, lo: range?.lo, hi: range?.hi }).filter(([, v]) => v !== undefined)) : {});
    timeline?.set(k);
    const total = recording() ? steps.length : null;
    const nextOk = !finished();
    const nav = {
      onPrev: recording() && k > 0 ? () => { playback.pause(); seek(k - 1); } : null,
      onNext: nextOk ? () => { playback.pause(); stepForward(true); refreshPanel(true); drawBars(); } : null,
      nextLabel: nextOk ? 'Bước tiếp' : 'Xong',
    };

    if (finished()) {
      const nlogn = Math.round(count * Math.log2(Math.max(2, count)));
      const n2 = Math.round((count * (count - 1)) / 2);
      panel.explain({
        step: total, total, tag: 'Xong', tone: 'found', ...nav,
        title: `${meta.name}: ${counts.cmp.toLocaleString('vi-VN')} so sánh, ${counts.move.toLocaleString('vi-VN')} ${algo === 'counting' || algo === 'radix' || algo === 'merge' ? 'lần ghi' : 'lần đổi chỗ'}`,
        text: `Với n = ${count}: n·log₂n ≈ ${nlogn.toLocaleString('vi-VN')}, n(n−1)/2 = ${n2.toLocaleString('vi-VN')}. Thử thuật toán khác trên cùng dữ liệu để so sánh.`,
        note: meta.note,
      });
      setCaption(`${meta.name} · n = ${count} · xong: ${counts.cmp} so sánh, ${counts.move} ${algo === 'merge' || algo === 'counting' || algo === 'radix' ? 'ghi' : 'đổi chỗ'}`);
      return;
    }
    if (!last) {
      panel.explain({
        step: recording() ? 1 : undefined, total: recording() ? total + 1 : undefined, tag: 'Bắt đầu', ...nav,
        title: meta.name,
        text: `${meta.note}. Bấm Chạy (Space) để xem cả quá trình, hoặc Tiếp (→) để đi từng bước.`,
        list: atStart() ? ['Trước khi chạy: kéo cột (chuột trái) để đổi chỗ, chuột phải để đổi chiều cao.', ...(recording() ? [] : [`n > ${RECORD_MAX_N}: chạy trực tiếp, không lùi được.`])] : undefined,
      });
      setCaption(`${meta.name} · n = ${count} · chưa chạy`);
      return;
    }
    panel.explain({
      step: recording() ? k + 1 : k, total: recording() ? total + 1 : undefined, tag: STEP_TAG[last.t], ...nav,
      title: stepTitle(last, values),
      text: last.msg ?? '',
    });
    setCaption(`${meta.name} · bước ${k.toLocaleString('vi-VN')}${total ? `/${total.toLocaleString('vi-VN')}` : ''}: ${stepTitle(last, values)}`);
  }

  // ---- Chú thích khi rê chuột ----
  const tooltipBackground = new Graphics();
  const tooltip = new Text({ text: '', style: { ...LABEL_STYLE, fontSize: 13 } });
  root.addChild(tooltipBackground, tooltip);
  function showTooltip(x, y) {
    tooltipBackground.clear();
    tooltip.visible = hover >= 0 && !dragging && n() > LABEL_MAX;
    if (!tooltip.visible) return;
    tooltip.text = `a[${hover}] = ${values[hover]}`;
    const tx = Math.min(x + 12, size.width - tooltip.width - 8);
    const ty = Math.max(y - 28, 4);
    tooltip.position.set(tx, ty);
    tooltipBackground.roundRect(tx - 6, ty - 3, tooltip.width + 12, tooltip.height + 6, 6).fill({ color: COLOR.surface, alpha: 0.95 }).stroke({ width: 1, color: COLOR.grid });
  }

  // ---- Sửa dữ liệu bằng chuột (chỉ ở bước 0) ----
  root.eventMode = 'static';
  root.hitArea = app.screen;

  function paintTo(index, y) {
    const value = Math.max(3, Math.round(valueAtY(layout(), y) * 100));
    const from = painting.last < 0 ? index : painting.last;
    const step = index >= from ? 1 : -1;
    for (let i = from; i !== index + step; i += step) values[i] = value;
    painting.last = index;
  }

  root.on('pointerdown', (event) => {
    if (dragging || painting) return;
    if (!atStart()) { flashLocked(); return; }
    const { x, y } = event.global;
    const index = barIndexAt(layout(), x);
    if (index < 0) return;
    let action = dragAction(event, touchMode);
    if (!action) return;
    if (action === 'move' && n() > MAX_DRAG_COUNT) action = 'value';
    if (action === 'value') { painting = { last: -1 }; paintTo(index, y); } else dragging = { from: index, x };
    drawBars();
  });

  root.on('globalpointermove', (event) => {
    const { x, y } = event.global;
    const index = barIndexAt(layout(), x);
    if (painting && index >= 0) paintTo(index, y);
    if (dragging) dragging.x = Math.min(Math.max(x, layout().left), layout().left + layout().plotW - 1);
    if (index !== hover || painting || dragging) { hover = index; drawBars(); }
    showTooltip(x, y);
  });

  function endPointer() {
    let changed = Boolean(painting);
    if (dragging) {
      const target = barIndexAt(layout(), dragging.x);
      if (target >= 0 && target !== dragging.from) {
        const from = dragging.from;
        [values[from], values[target]] = [values[target], values[from]];
        const box = layout();
        startSlide(new Map([[target, dragging.x - box.barW / 2 - (box.left + target * box.barW)], [from, (target - from) * box.barW]]));
        changed = true;
      }
      dragging = null;
    }
    painting = null;
    if (changed) { const keep = slide; initial = values.slice(); prepare(); slide = keep; } // dữ liệu mới → ghi lại các bước
    drawBars();
  }
  root.on('pointerup', endPointer);
  root.on('pointerupoutside', endPointer);
  root.on('pointercancel', endPointer);

  function flashLocked() {
    panel.explain({ tag: 'Đang chạy', title: 'Muốn sửa dữ liệu?', text: 'Bấm Làm lại (R) để về bước 0, rồi kéo cột để đổi chỗ hoặc đổi chiều cao.' });
  }

  // ---- Bảng tùy chỉnh ----
  function setData(nextPreset, count = n()) {
    preset = nextPreset;
    let next = makeValues(preset, count);
    if (algo === 'bitonic' && !isPow2(count)) next = makeValues(preset, 2 ** Math.round(Math.log2(count)));
    initial = next;
    values = initial.slice();
    hover = -1;
    slide = null;
    modeNote(count > MAX_DRAG_COUNT ? `Trên ${MAX_DRAG_COUNT} cột: cột quá hẹp để cầm, chuột trái cũng đổi chiều cao.` : '');
    labelNote(count > LABEL_MAX ? `Trên ${LABEL_MAX} cột: rê chuột lên cột để xem giá trị.` : '');
    playback?.pause();
    prepare();
  }

  controls.heading('Thuật toán');
  controls.select('Cách sắp xếp', SORTS.map((s) => ({ value: s.id, label: `${s.name} – ${s.avg}` })), algo, (value) => {
    algo = value;
    playback.pause();
    prepare();
  });
  controls.heading('Cách vẽ: bộ vẽ Lai (Stardust)');
  controls.slider({
    label: 'Phần cột giao GPU vẽ (gpuShare)', min: 0, max: 100, step: 5, value: gpuShare * 100, unit: '%',
    onInput: (v) => { gpuShare = v / 100; renderer.setGpuShare(gpuShare); renderer.draw(slideT()); showStats(true); },
  });
  const shareNote = controls.readout('');
  const timeNote = controls.readout('Thời gian vẽ: ');
  controls.note('0%: Canvas 2D (CPU) vẽ mọi cột. 100%: WebGL (GPU) vẽ mọi cột bằng một lệnh, Canvas 2D chỉ vẽ chữ – cách lai của Stardust. Cột trượt khi đổi chỗ chỉ đổi tham số t, không gửi lại dữ liệu lên GPU.');
  controls.heading('Dữ liệu');
  controls.select('Số phần tử', SIZES.map((v) => ({ value: String(v), label: v.toLocaleString('vi-VN') })), String(n()), (value) => setData(preset, Number(value)));
  controls.select('Mẫu dữ liệu', PRESETS, preset, (value) => setData(value));
  controls.button('Tạo lại', () => setData(preset));
  const labelNote = controls.readout('');
  controls.heading('Thao tác chuột (ở bước 0)');
  controls.note('Chuột trái: kéo một cột thả lên cột khác để đổi chỗ.');
  controls.note('Chuột phải: kéo lên / xuống để đổi chiều cao, rê ngang để vẽ nhiều cột.');
  controls.select('Khi chạm và kéo (màn hình cảm ứng)', [
    { value: 'move', label: 'Đổi chỗ' },
    { value: 'value', label: 'Đổi chiều cao' },
  ], touchMode, (value) => { touchMode = value; });
  const modeNote = controls.readout('');
  controls.heading('Màu');
  controls.note('Hổ phách: đang so sánh · San hô: vừa đổi chỗ / ghi · San hô đậm: pivot · Xanh mòng két đậm: đã đúng chỗ · Mờ: ngoài đoạn đang xử lý.');

  const playback = createPlayback(controls, {
    onPlay: () => { if (finished()) { if (recording()) seek(0); else { resetRunState(); slide = null; } } acc = 0; },
    onReset: () => { if (recording()) seek(0); else { resetRunState(); slide = null; refreshPanel(true); drawBars(); } },
    onStep: () => { stepForward(true); refreshPanel(true); drawBars(); },
    onBack: () => { if (recording()) seek(k - 1); },
    speed: { min: 0.25, max: 256 },
  });

  setData(preset);

  return {
    update(dt) {
      clock += dt;
      let rebuild = doneAt >= 0 && clock - doneAt < 0.8; // sóng xanh khi xong: màu đổi theo thời gian
      if (playback.playing) {
        // Mảng lớn có nhiều bước hơn hẳn → tăng nhịp theo n (n = 32: 3 bước/giây ở 1×; n = 1024: 96 bước/giây).
        const rate = BASE_RATE * playback.speed * Math.max(1, n() / 32);
        acc += dt * rate;
        const animate = rate <= ANIMATE_UNDER;
        slideFor = Math.min(SLIDE_SECONDS, 0.9 / rate);
        // Giới hạn số bước mỗi khung hình để máy yếu không đứng hình.
        let budget = Math.min(Math.floor(acc), 20000);
        acc -= budget;
        if (budget > 0) rebuild = true;
        while (budget-- > 0 && !finished()) stepForward(animate);
        refreshPanel(finished());
      }
      if (slide && clock - slideAt >= slideFor) { slide = null; rebuild = true; } // trượt xong: chốt x0 = x1
      // Có bước mới → dựng lại cảnh (tải buffer một lần). Đang trượt → chỉ đổi t. Mỗi khung đều vẽ để đo.
      if (rebuild) buildScene();
      renderer.draw(slideT());
      showStats();
    },
    resize(nextWidth, nextHeight) {
      size = { width: nextWidth, height: nextHeight };
      drawBars();
    },
    destroy() {
      renderer.destroy();
    },
  };
}
