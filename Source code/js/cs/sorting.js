// Sắp xếp – bài 1 của đồ án (xem Documents/ke-hoach/KE_HOACH_DSA.md).
//
// ĐÃ CÓ:
//   - 9 thuật toán trên CPU (js/dsa/cpu/): bản chạy nhanh (sort.js) và bản từng bước (steps.js).
//   - Chọn thuật toán → Chạy / Tiếp / Lùi / Làm lại, tốc độ tới 256×; tua bằng thanh dưới khung vẽ.
//   - Mỗi bước: tô màu cặp đang so sánh (hổ phách), đổi chỗ / ghi (san hô), pivot (san hô đậm),
//     ô đã đúng chỗ (xanh mòng két), đoạn đang xử lý (ngoài đoạn thì mờ); nhãn i / j / p dưới cột;
//     mã giả tô dòng đang chạy; thẻ giải thích bằng lời; bộ đếm so sánh, đổi chỗ / ghi, cặp sai thứ tự.
//   - Chuyển động: cột nhảy vòng cung sang chỗ mới khi đổi chỗ (cả khi kéo-thả ở bước 0), chiều cao đổi
//     mượt khi ghi (merge, counting, radix), cột mọc lên khi có dữ liệu mới, sóng xanh khi xong.
//   - n ≤ 64 vẽ theo kiểu Bài mẫu (js/_template/lesson-template.js): mỗi cột là một KHỐI (mặt trên bo tròn,
//     mép dưới đậm hơn tạo chiều sâu), cặp đang so sánh được nhấc lên, bong bóng "92 > 21" trên cặp đó,
//     nhãn i / j / p dạng viên, ngoặc dưới chân cột cho đoạn đang xử lý và phần đã đúng chỗ.
//     n > 64 vẽ cột phẳng (một hình chữ nhật mỗi cột) để đo cho Ch4 không bị ảnh hưởng.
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
// CÁCH VẼ (sửa 05/12/2026): thuật toán chỉ chạy trên CPU; hoạt cảnh vẽ bằng BỘ VẼ LAI dùng THƯ VIỆN
// NetV.js [3] (js/render/hybrid.js):
//   - mỗi bước của thuật toán → dựng lại CẢNH một lần (buildScene): mỗi cột là một hình chữ nhật đi từ vị trí
//     cũ (x0) tới vị trí mới (x1); chữ (giá trị, chỉ số, i / j / p) là texts;
//   - phần GPU (render/netv-part.js): thư viện NetV.js vẽ MỌI hình – cột phẳng là một nút 'rect'; khối là
//     3 nút 'rect' (mép dưới, thân, dải trên) + 2 nút 'circle' (góc bo); ngoặc là 3 nút 'rect' mảnh.
//     WebGL 2 vẽ tất cả bằng một lệnh drawArraysInstanced (bên trong thư viện);
//   - phần CPU (render/cpu-part.js, Canvas 2D) vẽ toàn bộ chữ, kể cả nền bo tròn của bong bóng và nhãn viên;
//   - khi cột đang trượt (đổi chỗ), mỗi khung CPU tính vị trí lúc t của các cột đang trượt rồi đưa cho NetV.js
//     (thư viện không nội suy trên GPU); cảnh không dựng lại;
//   - bảng bên trái hiện thời gian mỗi khung của phần NetV.js, phần chữ và cả khung (cho Ch4).
// PixiJS chỉ còn vẽ chú thích khi rê chuột.
import { Graphics, Text } from '../pixi.js';
import { COLOR, LABEL_STYLE, reducedMotion } from '../core/theme.js';
import { countInversions } from '../core/stats.js';
import { barIndexAt, barLayout, valueAtY } from '../core/hit-test.js';
import { createDoubleTap, dragAction } from '../core/interaction.js';
import { closeValueInput, openValueInput, parseIntIn, parseList } from '../core/value-input.js';
import { createPlayback } from '../core/playback.js';
import { MARK_FLOATS, createHybridRenderer, createScene, writeRectMark } from '../render/hybrid.js';
import { mixColor, writeBlock } from '../render/block.js';
import { createCpuPart } from '../render/cpu-part.js';
import { createNetVPart } from '../render/netv-part.js';
import { SORTS } from '../dsa/cpu/sort.js';
import { CODE, STEP_SORTS, applyStep } from '../dsa/cpu/steps.js';

const SIZES = [8, 16, 32, 64, 128, 256, 1024, 4096, 16384, 65536];
const MAX_DRAG_COUNT = 128; // cột hẹp hơn thì khó cầm, chỉ cho vẽ dữ liệu
const LABEL_MAX = 64; // ≤ 64 cột: vẽ kiểu khối, chỉ số, nhãn i / j / p, bong bóng, ngoặc
const VALUE_MIN_W = 14; // cột hẹp hơn (px) thì không ghi số trên đầu cột (chữ đè nhau) – rê chuột để xem
// Cột hẹp thì chỉ ghi chỉ số cách quãng (0, 4, 8 … hoặc 0, 8, 16 …) cho khỏi đè nhau.
const indexEvery = (barW) => (barW >= 16 ? 1 : barW >= 10 ? 4 : 8);
const LABEL_SPACE_TOP = 94; // chỗ cho dòng chú thích bước, bong bóng so sánh và số trên đầu cột cao nhất
const LABEL_SPACE_BOTTOM = 74; // chỉ số + nhãn viên i / j / p + ngoặc đoạn
const DEPTH_MAX = 6; // độ dày mép dưới của khối (px), như DEPTH của Bài mẫu
const RADIUS_MAX = 8; // bán kính góc bo mặt trên khối
const CMP_LIFT = 10; // cặp đang so sánh được nhấc lên (px)
const SWAP_ARC = [30, 16]; // độ nảy của hai cột khi đổi chỗ: cột đi sang phải nảy cao hơn để không chồng lên nhau
const RECORD_MAX_N = 256;
const RECORD_MAX_STEPS = 200_000;
const SNAPSHOT_EVERY = 256;
const BASE_RATE = 3; // bước mỗi giây ở tốc độ 1×
const ANIMATE_UNDER = 14; // chậm hơn ngần này bước/giây thì cột trượt mượt; nhanh hơn thì nhảy thẳng
const SLIDE_SECONDS = 0.25; // thời gian một lần trượt khi đổi chỗ
const easeOut = (x) => 1 - (1 - x) ** 3;
// Pha màu: k = 0 giữ nguyên a, k = 1 thành b (dùng cho mép dưới đậm hơn và cột ngoài đoạn nhạt đi).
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

export function mount({ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }) {
  // Bộ vẽ Lai: NetV.js (WebGL 2, vẽ cột) nằm dưới, canvas 2D (chữ) nằm trên, PixiJS (chú thích) trên cùng.
  const netvLayer = createNetVLayer();
  const layer2d = create2DLayer();
  const renderer = createHybridRenderer({ gpuPart: createNetVPart(netvLayer), cpuPart: createCpuPart(layer2d.ctx) });
  let scene = createScene({ rects: 64 });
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

  // ---- Chuyển động: cột trượt từ x0 tới x1 theo t (netv-part.js dời cột tới vị trí lúc t mỗi khung) ----
  let clock = 0;
  let doneAt = -1;
  // anim: chuyển động của bước hiện tại, t đi từ 0 tới 1 trong slideFor giây.
  //   dx:   chỉ số cột → độ lệch ngang (px) lúc t = 0 (đổi chỗ);
  //   from: chỉ số cột → giá trị cũ lúc t = 0 (ghi, dữ liệu mới mọc lên);
  //   hop:  chỉ số cột → độ nảy (px) giữa chừng.
  let anim = null;
  let slideAt = 0;
  let slideFor = SLIDE_SECONDS;
  let lastPanelAt = -1;
  let lastStatsAt = -1;
  const slideT = () => (anim ? easeOut(Math.min(1, (clock - slideAt) / slideFor)) : 1);
  function startSlide(dx, seconds = SLIDE_SECONDS, { from, hop } = {}) {
    if (reducedMotion()) { anim = null; return; }
    anim = { dx, from, hop };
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

  // ---- Dựng cảnh cho bộ vẽ Lai (gọi khi có bước mới / dữ liệu đổi) ----
  // Nội dung bong bóng trên cặp đang xét, theo loại bước (giống bong bóng "33 > 31" của Bài mẫu).
  function bubbleOf(s) {
    if (!s) return null;
    const rel = (p, q) => (p > q ? '>' : p < q ? '<' : '=');
    if (s.t === 'cmp') {
      // merge: hai giá trị đã chép ra mảng phụ L, R → lấy từ title "L[i] = x và R[j] = y".
      const pair = s.title ? s.title.match(/=\s*(-?[\d.]+).*=\s*(-?[\d.]+)/) : null;
      const [p, q] = pair ? [Number(pair[1]), Number(pair[2])] : [values[s.i], values[s.j]];
      return { text: `${p} ${rel(p, q)} ${q}`, at: [s.i, s.j], color: COLOR.orange };
    }
    if (s.t === 'swap') return { text: `${values[s.j]} ⇄ ${values[s.i]}`, at: [s.i, s.j], color: COLOR.accent };
    if (s.t === 'write') return { text: `a[${s.i}] ← ${s.v}`, at: [s.i], color: COLOR.accent };
    if (s.t === 'read') return { text: `đọc ${values[s.i]}`, at: [s.i], color: COLOR.orange };
    if (s.t === 'pivot') return { text: `pivot ${values[s.i]}`, at: [s.i], color: COLOR.accentInk };
    return null;
  }

  function buildScene() {
    const box = layout();
    const count = n();
    const rich = count <= LABEL_MAX; // vẽ khối, bong bóng, nhãn viên, ngoặc như Bài mẫu
    const ghost = dragging ? 1 : 0;
    // Số hình tối đa: khối = 3 hình chữ nhật + 2 hình tròn; ngoặc = 3 hình chữ nhật, mỗi đoạn liền ≤ 1 ngoặc.
    const needRects = rich ? (count + ghost) * 3 + 3 * (count + 2) : count + ghost;
    const needCircles = rich ? (count + ghost) * 2 : 0;
    if (scene.rects.length < needRects * MARK_FLOATS.rects || scene.circles.length < needCircles * MARK_FLOATS.circles) {
      scene = createScene({ rects: Math.max(needRects, 64), circles: Math.max(needCircles, 16) });
    }
    const R = scene.rects;
    const at = { nr: 0, nc: 0 }; // số hình chữ nhật, hình tròn đã ghi (render/block.js tăng)
    const texts = [];
    const gap = rich ? Math.min(6, box.barW * 0.18) : box.barW > 4 ? Math.min(4, box.barW * 0.18) : 0;
    const w = box.barW - gap;
    const depth = rich ? Math.min(DEPTH_MAX, Math.max(3, w * 0.12)) : 0;
    const target = dragging ? barIndexAt(box, dragging.x) : -1;
    const inRange = (i) => !range || (i >= range.lo && i <= range.hi);
    const fontSize = Math.max(9, Math.min(15, box.barW * 0.42));
    const base = box.top + box.plotH;
    const heightOf = (v) => Math.min(v / 100, 1.02) * box.plotH;

    // Một cột: mép trái đi từ x0 tới x1, tổng chiều cao H0 → H1, nhấc lên `up` px, nảy `arc` px giữa chừng.
    // Vẽ bằng khối bo góc dùng chung (render/block.js); cột thưa (không rich) thì depth = 0 → 1 hình chữ nhật.
    function bar(x0, x1, H0, H1, face, up, arc) {
      const B = base - up;
      writeBlock(scene, at, { x0, x1, top0: B - H0, top1: B - H1, w, h0: H0, h1: H1, face, depth, radius: RADIUS_MAX, arc });
    }

    function bracket(lo, hi, color, label) {
      const xa = box.left + lo * box.barW + gap / 2;
      const xb = box.left + (hi + 1) * box.barW - gap / 2;
      const y = base + 50;
      writeRectMark(R, at.nr++, xa, y, xa, y, xb - xa, 2, color);
      writeRectMark(R, at.nr++, xa, y - 6, xa, y - 6, 2, 8, color);
      writeRectMark(R, at.nr++, xb - 2, y - 6, xb - 2, y - 6, 2, 8, color);
      if (label && xb - xa >= label.length * 6.5 + 8) texts.push({ x: (xa + xb) / 2, y: y + 6, text: label, font: 'label', weight: 600, size: 11, baseline: 'top', color });
    }

    const picked = last && (last.t === 'cmp' || last.t === 'read') ? new Set([last.i, last.j]) : null;
    scene.circleAfter.fill(-1);
    const flying = [];
    for (let i = 0; i < count; i++) {
      const x1 = box.left + i * box.barW + gap / 2;
      const x0 = x1 + (anim?.dx?.get(i) ?? 0); // vị trí lúc t = 0 (trước khi trượt)
      const H1 = heightOf(values[i]);
      const H0 = anim?.from?.has(i) ? heightOf(anim.from.get(i)) : H1;
      const arc = anim?.hop?.get(i) ?? 0;
      const up = rich && picked?.has(i) ? CMP_LIFT : 0;
      const dim = !(inRange(i) || sortedMark[i]); // ngoài đoạn đang xử lý: nhạt đi (pha màu, không dùng alpha
      let face = barColor(i, target); //            vì các mảnh của khối chồng lên nhau)
      if (dim) face = mixColor(face, COLOR.muted, 0.65);
      // Cột đang trượt / nảy vẽ SAU cùng để nằm trên các cột nó bay qua.
      if (rich && (x0 !== x1 || arc)) flying.push([arc, x0, x1, H0, H1, face, up]);
      else bar(x0, x1, H0, H1, face, up, arc);
      if (rich) {
        const cx = x1 + w / 2;
        // Đang kéo: số của cột đích bị cột kéo che (chữ nằm ở lớp Canvas 2D, luôn trên lớp NetV.js) → ẩn đi.
        if (box.barW >= VALUE_MIN_W && i !== target) texts.push({ x: x0 + w / 2, x1: cx, y: base - up - H0 - 4, y1: base - up - H1 - 4, arc, text: String(values[i]), font: 'mono', size: fontSize, baseline: 'bottom', alpha: dim ? 0.5 : 1, color: i === hover && atStart() ? COLOR.accentInk : COLOR.label });
        if (i % indexEvery(box.barW) === 0) texts.push({ x: cx, y: base + 5, text: String(i), font: 'label', weight: 400, size: Math.max(9, fontSize - 3), baseline: 'top', color: COLOR.axis });
      }
    }
    flying.sort((a, b) => a[0] - b[0]); // cột nảy cao hơn nằm trên
    for (const [arc, x0, x1, H0, H1, face, up] of flying) bar(x0, x1, H0, H1, face, up, arc);
    if (dragging) {
      const H = heightOf(values[dragging.from]);
      const x = dragging.x - w / 2;
      bar(x, x, H, H, COLOR.accent, 14, 0);
      if (rich && box.barW >= VALUE_MIN_W) texts.push({ x: dragging.x, y: base - 14 - H - 4, text: String(values[dragging.from]), font: 'mono', size: fontSize, baseline: 'bottom', color: COLOR.accentInk });
    }

    if (rich) {
      // Ngoặc: đoạn đang xử lý (san hô) và các đoạn đã đúng chỗ (xanh), không chồng lên nhau.
      if (range && !finished()) bracket(range.lo, range.hi, COLOR.accent, `a[${range.lo}..${range.hi}]`);
      let runStart = -1;
      for (let i = 0; i <= count; i++) {
        const ok = i < count && sortedMark[i] && (!range || finished() || i < range.lo || i > range.hi);
        if (ok && runStart < 0) runStart = i;
        if (!ok && runStart >= 0) {
          if (i - runStart >= 2) bracket(runStart, i - 1, COLOR.green, 'đã đúng chỗ');
          runStart = -1;
        }
      }

      // Nhãn viên i / j / p dưới chỉ số (tên lấy từ bước, khớp biến trong mã giả).
      const marks = [];
      if (last && (last.t === 'cmp' || last.t === 'swap')) {
        const [a, b] = last.names ?? ['i', 'j'];
        const tone = last.t === 'cmp' ? [COLOR.orangeSoft, COLOR.orange, COLOR.label] : [COLOR.accentSoft, COLOR.accent, COLOR.accentInk];
        marks.push([a, last.i, tone], [b, last.j, tone]);
      } else if (last && (last.t === 'write' || last.t === 'read') && last.names) {
        marks.push([last.names[0], last.i, [COLOR.accentSoft, COLOR.accent, COLOR.accentInk]]);
      }
      if (pivot >= 0 && !(last?.names?.includes('p') && (last.i === pivot || last.j === pivot))) marks.push(['p', pivot, [COLOR.accent, COLOR.accent, COLOR.onAccent]]);
      // Cùng một cột → nhãn sau xuống hàng dưới (như cũ). Hai cột sát nhau (cột hẹp) mà nhãn chồng ngang
      // → đẩy hai nhãn ra hai bên cho vừa khít (không xuống hàng vì hàng dưới là ngoặc đoạn).
      const used = new Map();
      const items = marks.map(([name, idx, tone]) => {
        const row = used.get(idx) ?? 0;
        used.set(idx, row + 1);
        const cx = box.left + idx * box.barW + box.barW / 2;
        return { name, idx, tone, row, cx, x: cx, half: (name.length * 7.3 + 14) / 2 + 1 };
      });
      for (const row of new Set(items.map((m) => m.row))) {
        const line = items.filter((m) => m.row === row).sort((p, q) => p.cx - q.cx);
        for (let q = 1; q < line.length; q++) {
          const [l, r] = [line[q - 1], line[q]];
          const overlap = l.x + l.half - (r.x - r.half);
          if (overlap > 0) { l.x -= overlap / 2; r.x += overlap / 2; }
        }
      }
      for (const { name, idx, tone: [fill, stroke, ink], row, x } of items) {
        const from = x + (anim?.dx?.get(idx) ?? 0);
        texts.push({ x: from, x1: x, y: base + 30 + row * 22, text: name, font: 'mono', size: 12, color: ink, box: { fill, stroke, padX: 7, padY: 3 } });
      }

      // Bong bóng trên cặp đang xét, nằm trên cột cao hơn.
      const bub = finished() ? null : bubbleOf(last);
      if (bub) {
        // Hai ô xa nhau (quick sort: j và pivot) → bong bóng chỉ vào ô đầu, không nằm giữa che cột khác.
        const near = Math.abs(bub.at[0] - bub.at.at(-1)) <= 2;
        const xs = bub.at.map((i) => box.left + i * box.barW + box.barW / 2);
        const cx = near ? xs.reduce((sum, v) => sum + v, 0) / xs.length : xs[0];
        // Giữ bong bóng trong khung (cột ở mép), đuôi vẫn chỉ đúng cột. Bề rộng ước theo chữ mono 14 px.
        const half = (bub.text.length * 8.5 + 22) / 2;
        const bx = Math.min(Math.max(cx, half + 6), size.width - half - 6);
        // Đặt cao hơn mọi cột nằm dưới bong bóng (kể cả số trên đầu cột).
        const lo = Math.max(0, Math.floor((bx - half - box.left) / box.barW));
        const hi = Math.min(count - 1, Math.floor((bx + half - box.left) / box.barW));
        let top = Math.min(...bub.at.map((i) => base - heightOf(values[i]) - (picked?.has(i) ? CMP_LIFT : 0)));
        for (let i = lo; i <= hi; i++) top = Math.min(top, base - heightOf(values[i]) - (picked?.has(i) ? CMP_LIFT : 0));
        texts.push({ x: bx, y: top - fontSize - 34, text: bub.text, font: 'mono', size: 14, color: COLOR.label, box: { fill: COLOR.surface, stroke: bub.color, lineWidth: 2, padX: 11, padY: 6, tail: true, tailX: cx } });
      }
    }
    scene.texts = texts;
    renderer.setScene(scene, { rects: at.nr, circles: at.nc });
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
    shareNote(`NetV.js (WebGL 2) vẽ ${n().toLocaleString('vi-VN')} cột · Canvas 2D vẽ chữ`);
    timeNote(`${tm.frame.toFixed(2)} ms/khung (NetV.js ${tm.gpu.toFixed(2)} · chữ ${tm.cpu.toFixed(2)}) · nạp cảnh ${tm.setup.toFixed(2)} ms`);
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
    anim = null;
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
      // Đổi chỗ: cột mới ở i trượt từ chỗ j sang và ngược lại. Mỗi khung CPU tính vị trí lúc t rồi gọi
      // node.position() của NetV.js (netv-part.js); cảnh không dựng lại trong lúc trượt.
      const barW = layout().barW;
      const [up, down] = s.i < s.j ? [s.j, s.i] : [s.i, s.j]; // cột đi sang phải nảy cao hơn
      if (animate) startSlide(new Map([[s.i, (s.j - s.i) * barW], [s.j, (s.i - s.j) * barW]]), slideFor, { hop: new Map([[up, SWAP_ARC[0]], [down, SWAP_ARC[1]]]) });
      else anim = null;
    } else if (s.t === 'write') {
      // Ghi: chiều cao đổi mượt từ giá trị cũ sang giá trị mới.
      if (animate) startSlide(new Map(), slideFor, { from: new Map([[s.i, values[s.i]]]) });
      else anim = null;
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
    tooltip.visible = hover >= 0 && !dragging && layout().barW < VALUE_MIN_W; // không có số trên đầu cột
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

  // Bấm đúp một cột (n ≤ 64) → gõ giá trị 1–100. Đang chạy giữa chừng thì về bước 0 rồi mới sửa.
  const isDouble = createDoubleTap();
  function editBar(index) {
    const box = layout();
    const v = initial[index];
    openValueInput({
      canvas: app.canvas,
      x: box.left + (index + 0.5) * box.barW,
      y: box.top + box.plotH * (1 - Math.min(v / 100, 1)) - 22,
      value: v,
      hint: `a[${index}]: số nguyên 1–100 · Enter lưu, Esc bỏ`,
      onCommit: (text) => {
        const r = parseIntIn(text, 1, 100);
        if (r.error) return r.error;
        const next = initial.slice();
        next[index] = r.value;
        useValues(next, { grow: [index] });
        return null;
      },
    });
  }

  root.on('pointerdown', (event) => {
    if (dragging || painting) return;
    const { x, y } = event.global;
    const index = barIndexAt(layout(), x);
    if (index >= 0 && n() <= LABEL_MAX && isDouble(x, y, performance.now())) { editBar(index); return; }
    if (!atStart()) { flashLocked(); return; }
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
        startSlide(new Map([[target, dragging.x - box.barW / 2 - (box.left + target * box.barW)], [from, (target - from) * box.barW]]), SLIDE_SECONDS, { hop: new Map([[from, SWAP_ARC[1]]]) });
        changed = true;
      }
      dragging = null;
    }
    painting = null;
    if (changed) { const keep = anim; initial = values.slice(); prepare(); anim = keep; } // dữ liệu mới → ghi lại các bước
    drawBars();
  }
  root.on('pointerup', endPointer);
  root.on('pointerupoutside', endPointer);
  root.on('pointercancel', endPointer);

  function flashLocked() {
    panel.explain({ tag: 'Đang chạy', title: 'Muốn sửa dữ liệu?', text: 'Bấm Làm lại (R) để về bước 0, rồi kéo cột để đổi chỗ hoặc đổi chiều cao. Bấm đúp một cột thì sửa được ngay (bài tự về bước 0).' });
  }

  // ---- Bảng tùy chỉnh ----
  function setData(nextPreset, count = n()) {
    preset = nextPreset;
    let next = makeValues(preset, count);
    if (algo === 'bitonic' && !isPow2(count)) {
      next = makeValues(preset, 2 ** Math.round(Math.log2(count)));
      dataNote.textContent = `Bitonic sort cần n là lũy thừa của 2 → dùng n = ${next.length} thay cho ${count}.`;
    } else dataNote.textContent = '';
    useValues(next);
  }

  // Dữ liệu mới ở bước 0. grow: chỉ số các cột mọc lại từ đáy (mặc định: mọi cột).
  function useValues(next, { grow } = {}) {
    closeValueInput();
    initial = Float32Array.from(next);
    values = initial.slice();
    syncSize();
    hover = -1;
    anim = null;
    modeNote(n() > MAX_DRAG_COUNT ? `Trên ${MAX_DRAG_COUNT} cột: cột quá hẹp để cầm, chuột trái cũng đổi chiều cao.` : '');
    labelNote(n() > 32 ? 'Cột hẹp không ghi số trên đầu cột: rê chuột lên cột để xem giá trị.' : '');
    playback?.pause();
    prepare();
    // Dữ liệu mới: các khối mọc lên từ đáy (như Bài mẫu cho ô rơi vào).
    if (n() <= LABEL_MAX) { startSlide(new Map(), 0.5, { from: new Map((grow ?? Array.from(values, (_, i) => i)).map((i) => [i, 0])) }); drawBars(); }
  }

  controls.heading('Thuật toán');
  controls.select('Cách sắp xếp', SORTS.map((s) => ({ value: s.id, label: `${s.name} – ${s.avg}` })), algo, (value) => {
    algo = value;
    playback.pause();
    if (algo === 'bitonic' && !isPow2(n())) { setData(preset === 'custom' ? 'random' : preset, n()); return; } // n tự nhập không phải 2^k
    dataNote.textContent = '';
    prepare();
  });
  controls.heading('Cách vẽ: thư viện NetV.js');
  const shareNote = controls.readout('');
  const timeNote = controls.readout('Thời gian vẽ: ');
  controls.note('Thư viện NetV.js vẽ mọi cột bằng WebGL 2 (mỗi cột là một nút hình chữ nhật, cả mảng một lệnh vẽ); Canvas 2D vẽ chữ – cách lai của NetV.js. Khi đổi chỗ, mỗi khung CPU tính vị trí mới của các cột đang trượt rồi đưa cho NetV.js.');
  controls.heading('Dữ liệu');
  const sizeSel = controls.select('Số phần tử', [...SIZES.map((v) => ({ value: String(v), label: v.toLocaleString('vi-VN') })), { value: 'custom', label: 'Tự nhập…' }], String(n()), (value) => {
    sizeEl.hidden = value !== 'custom';
    if (value !== 'custom') setData(preset === 'custom' ? 'random' : preset, Number(value));
  });
  const sizeEl = controls.textInput('Số phần tử n (2–65.536)', 'ví dụ 20', (text) => {
    const r = parseIntIn(text, 2, 65536);
    if (r.error) return r.error;
    setData(preset === 'custom' ? 'random' : preset, r.value);
    return null;
  });
  controls.select('Mẫu dữ liệu', PRESETS, preset, (value) => setData(value));
  controls.button('Tạo lại', () => setData(preset === 'custom' ? 'random' : preset));
  controls.textInput('Nhập dãy (số nguyên 1–100)', 'ví dụ 5, 12, 8, 3', (text) => {
    const r = parseList(text, { min: 1, max: 100 });
    if (r.error) return r.error;
    if (r.values.length > 65536) return 'Tối đa 65.536 số';
    if (algo === 'bitonic' && !isPow2(r.values.length)) return `Bitonic sort cần số phần tử là lũy thừa của 2 (4, 8, 16, …): dãy có ${r.values.length} số`;
    preset = 'custom';
    dataNote.textContent = '';
    useValues(r.values);
    return null;
  });
  const dataNote = controls.note('');
  controls.note(`Bấm đúp một cột (n ≤ ${LABEL_MAX}) để gõ giá trị.`);
  // Ô chọn n khớp với n thật (n tự nhập / dãy tự nhập → "Tự nhập…").
  function syncSize() {
    if (!sizeSel) return;
    const custom = !SIZES.includes(n());
    sizeSel.querySelector('select').value = custom ? 'custom' : String(n());
    sizeEl.hidden = !custom;
    if (custom) sizeEl.querySelector('input').value = String(n());
  }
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
    onPlay: () => { if (finished()) { if (recording()) seek(0); else { resetRunState(); anim = null; } } acc = 0; },
    onReset: () => { if (recording()) seek(0); else { resetRunState(); anim = null; refreshPanel(true); drawBars(); } },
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
      if (anim && clock - slideAt >= slideFor) { anim = null; rebuild = true; } // chuyển động xong: chốt trạng thái cuối
      // Có bước mới → dựng lại cảnh (đưa phần thay đổi vào NetV.js). Đang trượt → chỉ dời cột theo t. Mỗi khung đều vẽ để đo.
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
