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
// VIỆC CÒN LẠI (KE_HOACH_DSA.md): chế độ GPU (C, dsa/gpu/sort.js) và lai CPU+GPU (B, dsa/hybrid/sort.js);
// trang đo thời gian từng công đoạn cho Ch.4.
import { Container, Graphics, Text } from '../pixi.js';
import { COLOR, LABEL_STYLE, MONO_STYLE, reducedMotion } from '../core/theme.js';
import { easeOutBack, spring, stepSpring } from '../core/fx.js';
import { countInversions } from '../core/stats.js';
import { barIndexAt, barLayout, valueAtY } from '../core/hit-test.js';
import { dragAction } from '../core/interaction.js';
import { createPlayback } from '../core/playback.js';
import { ortho2D } from '../webgl/matrix.js';
import { FLOATS_PER_RECT, createInstancedRects, writeRect } from '../webgl/instanced-rects.js';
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

export function mount({ root, app, controls, panel, width, height, createGLLayer, setCaption }) {
  const layer = createGLLayer();
  const rects = createInstancedRects(layer.gl);
  let size = { width, height };
  let preset = 'random';
  let algo = 'bubble';
  let initial = makeValues(preset, 32); // dữ liệu ở bước 0
  let values = initial.slice(); // dữ liệu đang hiện (sau k bước)
  let data = new Float32Array(0);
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

  // ---- Chuyển động ----
  let clock = 0;
  let appearAt = 0;
  let doneAt = -1;
  let offsets = []; // lò xo độ lệch ngang (px) của từng cột sau khi đổi chỗ
  let heights = []; // lò xo chiều cao (0…1) – ghi giá trị thì cột cao / thấp dần
  let lastPanelAt = -1;

  const n = () => values.length;
  const recording = () => mode === 'record';
  const atStart = () => k === 0 && !live;
  const finished = () => (recording() ? k === steps.length : liveDone);

  function layout() {
    const box = barLayout({ ...size, count: n() });
    if (n() > LABEL_MAX) return { ...box, top: box.top + 30, plotH: Math.max(1, box.plotH - 30) };
    return { ...box, top: box.top + LABEL_SPACE_TOP, plotH: Math.max(1, box.plotH - LABEL_SPACE_TOP - LABEL_SPACE_BOTTOM) };
  }

  // ---- Chữ: giá trị trên đầu cột, chỉ số và nhãn con trỏ dưới chân cột ----
  const labelLayer = new Container();
  const pointerLayer = new Container();
  root.addChild(labelLayer, pointerLayer);
  let valueTexts = [];
  let indexTexts = [];
  const pointerTexts = [0, 1, 2].map(() => {
    const t = new Text({ text: '', style: { ...MONO_STYLE, fontSize: 13, fontWeight: '700' } });
    t.anchor.set(0.5, 0);
    t.visible = false;
    pointerLayer.addChild(t);
    return t;
  });

  function buildLabels() {
    labelLayer.removeChildren().forEach((child) => child.destroy());
    valueTexts = [];
    indexTexts = [];
    if (n() > LABEL_MAX) return;
    const box = layout();
    const fontSize = Math.max(9, Math.min(15, box.barW * 0.42));
    for (let i = 0; i < n(); i++) {
      const v = new Text({ text: '', style: { ...MONO_STYLE, fontSize, fontWeight: '700' } });
      v.anchor.set(0.5, 1);
      const idx = new Text({ text: String(i), style: { ...LABEL_STYLE, fontSize: Math.max(9, fontSize - 2), fill: COLOR.axis } });
      idx.anchor.set(0.5, 0);
      labelLayer.addChild(v, idx);
      valueTexts.push(v);
      indexTexts.push(idx);
    }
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

  // ---- Vẽ cột bằng WebGL thuần (1 lệnh vẽ cho mọi cột) ----
  function drawBars() {
    const box = layout();
    const count = n();
    const total = count + (dragging ? 1 : 0);
    if (data.length < total * FLOATS_PER_RECT) data = new Float32Array(total * FLOATS_PER_RECT);
    const gap = box.barW > 4 ? Math.min(4, box.barW * 0.18) : 0;
    const target = dragging ? barIndexAt(box, dragging.x) : -1;
    const inRange = (i) => !range || (i >= range.lo && i <= range.hi);

    for (let i = 0; i < count; i++) {
      const p = reducedMotion() ? 1 : Math.min(1, Math.max(0, (clock - appearAt - Math.min(i * 0.015, (0.6 * i) / count)) / 0.45));
      const hv = heights[i] ? heights[i].x : values[i] / 100;
      const h = Math.min(hv * easeOutBack(p), 1.02) * box.plotH;
      const x = box.left + i * box.barW + (offsets[i]?.x ?? 0);
      const alpha = inRange(i) || sortedMark[i] ? 1 : 0.35; // ngoài đoạn đang xử lý thì mờ
      writeRect(data, i, x + gap / 2, box.top + box.plotH - h, box.barW - gap, h, barColor(i, target), alpha);
      if (valueTexts[i]) {
        valueTexts[i].text = String(values[i]);
        valueTexts[i].position.set(x + box.barW / 2, box.top + box.plotH - h - 4);
        valueTexts[i].alpha = p * (alpha < 1 ? 0.5 : 1);
        valueTexts[i].style.fill = i === hover && atStart() ? COLOR.accentInk : COLOR.label;
        indexTexts[i].position.set(box.left + i * box.barW + box.barW / 2, box.top + box.plotH + 4);
      }
    }
    if (dragging) {
      const h = (values[dragging.from] / 100) * box.plotH;
      writeRect(data, count, dragging.x - box.barW / 2, box.top + box.plotH - h - 10, box.barW - gap, h, COLOR.accent, 0.9);
    }
    rects.update(data, total);
    layer.clear();
    rects.draw(ortho2D(size.width, size.height));

    // Nhãn con trỏ i / j / p dưới chỉ số (giống video Quick Sort).
    const marks = [];
    // Tên con trỏ lấy từ bước (khớp biến trong mã giả: Quick sort là j và p, Heap là cha / con…).
    if (last && (last.t === 'cmp' || last.t === 'swap')) {
      const [a, b] = last.names ?? ['i', 'j'];
      const color = last.t === 'cmp' ? COLOR.orange : COLOR.accent;
      marks.push([a, last.i, color], [b, last.j, color]);
    }
    if (pivot >= 0 && !(last?.names?.includes('p') && (last.i === pivot || last.j === pivot))) marks.push(['p', pivot, COLOR.accentInk]);
    pointerTexts.forEach((t) => { t.visible = false; });
    if (count <= LABEL_MAX) {
      const used = new Map();
      marks.forEach(([name, idx, color], m) => {
        const t = pointerTexts[m];
        t.text = name;
        const row = used.get(idx) ?? 0;
        used.set(idx, row + 1);
        t.visible = true;
        t.style.fill = color;
        t.position.set(box.left + idx * box.barW + box.barW / 2 + (offsets[idx]?.x ?? 0), box.top + box.plotH + 20 + row * 14);
      });
    }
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
    syncSprings();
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
    const box = layout();
    if (s.t === 'swap' && animate && !reducedMotion() && offsets[s.i] && offsets[s.j]) {
      offsets[s.i].x += (s.j - s.i) * box.barW; // cột mới ở i trượt từ chỗ j sang
      offsets[s.j].x += (s.i - s.j) * box.barW;
    }
    applyVisual(s, values, sortedMark, st);
    pivot = st.pivot;
    range = st.range;
    if (s.t === 'swap' && heights[s.i]) { const h = heights[s.i]; heights[s.i] = heights[s.j]; heights[s.j] = h; }
    if (!animate) { if (heights[s.i]) heights[s.i].x = values[s.i] / 100; if (s.j !== undefined && heights[s.j]) heights[s.j].x = values[s.j] / 100; }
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

  function syncSprings() {
    offsets = Array.from({ length: n() }, () => spring(0));
    heights = n() <= RECORD_MAX_N ? Array.from(values, (v) => spring(v / 100)) : [];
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
    for (let i = from; i !== index + step; i += step) { values[i] = value; if (heights[i]) heights[i].x = value / 100; }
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
        if (offsets[target]) offsets[target].x = dragging.x - box.barW / 2 - (box.left + target * box.barW);
        if (offsets[from]) offsets[from].x = (target - from) * box.barW;
        if (heights[from]) { const h = heights[from]; heights[from] = heights[target]; heights[target] = h; }
        changed = true;
      }
      dragging = null;
    }
    painting = null;
    if (changed) { initial = values.slice(); prepare(); } // dữ liệu mới → ghi lại các bước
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
    syncSprings();
    appearAt = clock;
    buildLabels();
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
    onPlay: () => { if (finished()) { if (recording()) seek(0); else { resetRunState(); syncSprings(); } } acc = 0; },
    onReset: () => { if (recording()) seek(0); else { resetRunState(); syncSprings(); refreshPanel(true); drawBars(); } },
    onStep: () => { stepForward(true); refreshPanel(true); drawBars(); },
    onBack: () => { if (recording()) seek(k - 1); },
    speed: { min: 0.25, max: 256 },
  });

  setData(preset);

  return {
    update(dt) {
      clock += dt;
      let moving = clock - appearAt < 1.2 || (doneAt >= 0 && clock - doneAt < 0.8);
      if (playback.playing) {
        // Mảng lớn có nhiều bước hơn hẳn → tăng nhịp theo n (n = 32: 3 bước/giây ở 1×; n = 1024: 96 bước/giây).
        const rate = BASE_RATE * playback.speed * Math.max(1, n() / 32);
        acc += dt * rate;
        const animate = rate <= ANIMATE_UNDER;
        // Giới hạn số bước mỗi khung hình để máy yếu không đứng hình.
        let budget = Math.min(Math.floor(acc), 20000);
        acc -= budget;
        while (budget-- > 0 && !finished()) stepForward(animate);
        refreshPanel(finished());
        moving = true;
      }
      for (const s of offsets) {
        if (s.x !== 0 || s.v !== 0) { stepSpring(s, 0, dt, { stiffness: 260, damping: 24 }); moving = true; }
      }
      for (let i = 0; i < heights.length; i++) {
        const goal = values[i] / 100;
        if (heights[i].x !== goal || heights[i].v !== 0) { stepSpring(heights[i], goal, dt, { stiffness: 200, damping: 22 }); moving = true; }
      }
      if (moving) drawBars();
    },
    resize(nextWidth, nextHeight) {
      size = { width: nextWidth, height: nextHeight };
      buildLabels();
      drawBars();
    },
  };
}
