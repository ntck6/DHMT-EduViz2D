// BÀI MẪU – sao chép file này khi bắt đầu một bài mới.
// Chỉ hiện trong menu khi mở trang với ?dev (ví dụ http://localhost:5173/?dev#template).
//
// Bài mẫu: tìm kiếm nhị phân / tuần tự trên một mảng nhỏ đã sắp xếp, chạy từng bước.
// Cách làm nên theo ở mọi bài:
//   1. Thuật toán là generator, không dùng PixiJS → chạy hết một lần, lưu mọi bước vào mảng
//      `steps`. Nhờ vậy tua tới / lùi bước nào cũng được (thanh bước, nút Lùi, phím ←).
//   2. Mỗi bước mang đủ thông tin để vẽ VÀ để giải thích: dòng mã đang chạy, biến, câu nói.
//   3. show(k) chỉ đặt ĐÍCH cho hình (ô nào nhấc lên, ô nào mờ, con trỏ ở đâu) và cập nhật các ô
//      xung quanh (panel). update(dt) đưa hình tới đích bằng lò xo (core/fx.js) rồi vẽ lại.
//
// Ngôn ngữ hình ảnh (học từ các video trực quan hóa giải thuật):
//   - mỗi phần tử là một KHỐI có mặt bên và bóng đổ; ô đang dò được nhấc lên;
//   - bong bóng so sánh "a[mid] = 9 < 16" bật ra trên ô đang dò;
//   - nửa bị loại chìm xuống, mờ đi và phủ sọc chéo;
//   - nhãn lo / mid / hi là các viên thuốc màu dưới mảng, nối bằng một ngoặc cửa sổ;
//   - tìm thấy: khối nảy lên, đổi màu và tỏa gợn sóng; không có: cả mảng rung nhẹ;
//   - mảng mới: các khối rơi vào lần lượt.
//
// Helper dùng trong bài:
//   panel        badges, counters, code + line + vars, explain, timeline (core/panel.js)
//   playback     Làm lại / Lùi / Chạy / Tiếp + tốc độ ở thanh dưới khung vẽ (core/playback.js)
//   fx           spring, block, hatch, addRipple / drawRipples (core/fx.js)
//   drag.js      makeDraggable: kéo tam giác dưới mảng để chọn giá trị cần tìm
//   controls     select, slider, button, readout, note (bảng "Tùy chỉnh")
//   setCaption   dòng chú thích trên khung vẽ (có trong ảnh PNG và video)
import { Container, Graphics, Text } from '../pixi.js';
import { COLOR, LABEL_STYLE, MONO_STYLE, reducedMotion } from '../core/theme.js';
import { addRipple, block, drawRipples, easeOutBack, hatch, spring, stepSpring } from '../core/fx.js';
import { makeDraggable } from '../core/drag.js';
import { createPlayback } from '../core/playback.js';

const STEP_SECONDS = 1.1; // mỗi bước hiện bao lâu khi bấm Chạy (tốc độ 1×)
const MARGIN = 48;
const DEPTH = 8; // độ dày mặt bên của khối
const LIFT = 16; // ô đang dò được nhấc lên bao nhiêu px

// ---- 1. Thuật toán (bài thật đặt phần này trong js/dsa/cpu/ và kiểm tra bằng node --test) ----
const CODE = {
  binary: [
    'binarySearch(a, x):                  // a đã sắp tăng dần',
    '    lo ← 0, hi ← n − 1',
    '    while lo ≤ hi:',
    '        mid ← ⌊(lo + hi) / 2⌋',
    '        if a[mid] = x: return mid',
    '        if a[mid] < x: lo ← mid + 1      // bỏ nửa trái',
    '        else:          hi ← mid − 1      // bỏ nửa phải',
    '    return −1                            // không có',
  ],
  linear: [
    'linearSearch(a, x):',
    '    for i ← 0 to n − 1:',
    '        if a[i] = x: return i',
    '    return −1                            // không có',
  ],
};

function* binarySearchSteps(a, x) {
  let lo = 0;
  let hi = a.length - 1;
  yield { type: 'start', lo, hi, line: 2 };
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) { yield { type: 'found', i: mid, lo, hi, line: 5 }; return; }
    if (a[mid] < x) { yield { type: 'probe', i: mid, lo, hi, cmp: '<', line: 6, next: [mid + 1, hi] }; lo = mid + 1; }
    else { yield { type: 'probe', i: mid, lo, hi, cmp: '>', line: 7, next: [lo, mid - 1] }; hi = mid - 1; }
  }
  yield { type: 'missing', lo, hi, line: 8 };
}

function* linearSearchSteps(a, x) {
  yield { type: 'start', lo: 0, hi: a.length - 1, line: 2 };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === x) { yield { type: 'found', i, lo: i, hi: a.length - 1, line: 3 }; return; }
    yield { type: 'probe', i, lo: i, hi: a.length - 1, cmp: '≠', line: 3, next: [i + 1, a.length - 1] };
  }
  yield { type: 'missing', lo: a.length, hi: a.length - 1, line: 4 };
}

const ALGOS = {
  binary: { name: 'Tìm kiếm nhị phân', steps: binarySearchSteps, time: 'O(log n)' },
  linear: { name: 'Tìm kiếm tuần tự', steps: linearSearchSteps, time: 'O(n)' },
};

function makeArray(n) {
  // Giá trị tăng dần, bước ngẫu nhiên 1–4 để mảng không đều.
  const a = [];
  let v = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { a.push(v); v += 1 + Math.floor(Math.random() * 4); }
  return a;
}

// ---- 2. Lời giải thích cho từng bước (viết như đang nói với người học) ----
function describe(step, a, x, algo) {
  const v = step.i === undefined ? null : a[step.i];
  if (step.type === 'start') {
    return algo === 'binary'
      ? { tag: 'Bắt đầu', title: 'Cửa sổ là cả mảng', text: `Tìm ${x}. Đặt lo = 0 và hi = ${a.length - 1}: lúc đầu số cần tìm có thể ở bất kỳ ô nào.`, note: 'Chỉ dùng được khi mảng đã sắp xếp tăng dần.' }
      : { tag: 'Bắt đầu', title: 'Đi từ đầu mảng', text: `Tìm ${x}. Xét lần lượt từng ô từ trái sang phải cho tới khi gặp.` };
  }
  if (step.type === 'found') return { tag: 'Tìm thấy', tone: 'found', title: `a[${step.i}] = ${x}`, text: `Ô ${step.i} chứa đúng ${x}. Trả về ${step.i}.` };
  if (step.type === 'missing') return { tag: 'Không có', title: 'Cửa sổ rỗng', text: `Không còn ô nào để xét: ${x} không có trong mảng. Trả về −1.` };
  if (algo === 'linear') return { tag: 'So sánh', title: `a[${step.i}] = ${v} ≠ ${x}`, text: `Chưa phải, sang ô ${step.i + 1}.` };
  const [nlo, nhi] = step.next;
  const left = Math.max(0, nhi - nlo + 1);
  return step.cmp === '<'
    ? { tag: 'So sánh', title: `a[${step.i}] = ${v} < ${x}`, text: `Giữa cửa sổ là ${v}, nhỏ hơn ${x}, nên ${x} chỉ có thể nằm bên phải. Bỏ nửa trái: lo = ${nlo}.`, note: left ? `Còn ${left} ô để xét.` : undefined }
    : { tag: 'So sánh', title: `a[${step.i}] = ${v} > ${x}`, text: `Giữa cửa sổ là ${v}, lớn hơn ${x}, nên ${x} chỉ có thể nằm bên trái. Bỏ nửa phải: hi = ${nhi}.`, note: left ? `Còn ${left} ô để xét.` : undefined };
}

function shortLabel(step) {
  if (step.type === 'start') return 'Bắt đầu';
  if (step.type === 'found') return 'Tìm thấy';
  if (step.type === 'missing') return 'Không có';
  return `Dò a[${step.i}]`;
}

// Viên thuốc chữ (nhãn lo / mid / hi, ô "cần tìm"): nền bo tròn + chữ, vẽ lại nền mỗi khung hình.
function makePill(parent, text, style = MONO_STYLE) {
  const c = new Container();
  const bg = new Graphics();
  const t = new Text({ text, style: { ...style, fontSize: 12, fontWeight: '700' } });
  t.anchor.set(0.5);
  c.addChild(bg, t);
  parent.addChild(c);
  return {
    c, t,
    draw(fill, ink, stroke) {
      t.style.fill = ink;
      const w = t.width + 16;
      bg.clear().roundRect(-w / 2, -11, w, 22, 11).fill(fill);
      if (stroke !== undefined) bg.stroke({ width: 1.5, color: stroke });
    },
  };
}

export function mount({ root, controls, panel, width, height, setCaption }) {
  const state = { n: 14, algo: 'binary', values: [], targetIndex: 9, query: null, showRange: true };
  let steps = [];
  let k = 0; // bước đang xem
  let timer = 0;
  let clock = 0; // giây kể từ khi mở bài, dùng cho hiệu ứng rơi vào
  let appearAt = 0;
  let shake = 0; // > 0: mảng đang rung (không có)
  let size = { width, height };
  let timeline = null;

  // ---- 3. Trạng thái hình: mỗi ô có lò xo độ nhấc và độ mờ; con trỏ và bong bóng cũng là lò xo ----
  let cellAnim = [];
  const ptr = { mid: spring(0), lo: spring(0), hi: spring(0), pop: spring(1) };
  const goal = { mid: -1, lo: 0, hi: 0, lift: [], dim: [] };
  const ripples = [];

  // ---- 4. Các lớp vẽ (lớp dưới vẽ trước) ----
  const g = new Graphics(); // khối, ngoặc cửa sổ
  const fxLayer = new Graphics(); // gợn sóng
  const texts = new Container(); // số trong khối, chỉ số
  const pills = new Container();
  const bubble = new Container();
  const bubbleBg = new Graphics();
  const bubbleText = new Text({ text: '', style: { ...MONO_STYLE, fontSize: 14, fontWeight: '700' } });
  bubbleText.anchor.set(0.5);
  bubble.addChild(bubbleBg, bubbleText);
  const card = new Container();
  const cardBg = new Graphics();
  const cardLabel = new Text({ text: 'CẦN TÌM', style: { ...LABEL_STYLE, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 } });
  const cardValue = new Text({ text: '', style: { ...MONO_STYLE, fontSize: 22, fontWeight: '700' } });
  cardLabel.anchor.set(0.5, 0);
  cardValue.anchor.set(0.5, 0);
  card.addChild(cardBg, cardLabel, cardValue);
  const handle = new Graphics();
  root.addChild(g, fxLayer, texts, pills, card, bubble, handle);
  const loPill = makePill(pills, 'lo');
  const hiPill = makePill(pills, 'hi');
  const midPill = makePill(pills, 'mid');

  let valueTexts = [];
  let indexTexts = [];

  function layout() {
    const cell = Math.min(60, (size.width - 2 * MARGIN) / state.n);
    const gap = Math.max(4, cell * 0.14);
    const w = cell - gap;
    const left = (size.width - cell * state.n) / 2 + gap / 2;
    const top = Math.round(size.height / 2 - w / 2 + 10);
    return { cell, w, left, top };
  }
  const cellX = (i) => { const { cell, w, left } = layout(); return left + i * cell + w / 2; };
  const clampIndex = (i) => Math.max(0, Math.min(state.n - 1, i));
  // Giá trị cần tìm: số người dùng chọn bằng tam giác, hoặc state.query khi bấm "Tìm số không có".
  const target = () => state.query ?? state.values[state.targetIndex];

  function buildTexts() {
    texts.removeChildren().forEach((child) => child.destroy());
    const { w } = layout();
    valueTexts = state.values.map((v) => {
      const t = new Text({ text: String(v), style: { ...MONO_STYLE, fontSize: Math.max(12, Math.min(19, w * 0.36)), fontWeight: '700' } });
      t.anchor.set(0.5);
      texts.addChild(t);
      return t;
    });
    indexTexts = state.values.map((_, i) => {
      const t = new Text({ text: String(i), style: { ...LABEL_STYLE, fontSize: 11, fill: COLOR.axis } });
      t.anchor.set(0.5, 1);
      texts.addChild(t);
      return t;
    });
  }

  // ---- 5. Vẽ một khung hình từ trạng thái lò xo hiện tại ----
  function drawFrame(dt = 0) {
    const { cell, w, top } = layout();
    const step = steps[k];
    const found = step?.type === 'found' ? step.i : -1;
    const shakeX = shake > 0 ? Math.sin(shake * 55) * 7 * (shake / 0.45) : 0;
    g.clear();
    fxLayer.clear();

    state.values.forEach((_, i) => {
      const a = cellAnim[i];
      // Rơi vào lần lượt khi có mảng mới (mỗi ô trễ 35 ms).
      const p = reducedMotion() ? 1 : Math.min(1, Math.max(0, (clock - appearAt - i * 0.035) / 0.4));
      const drop = (1 - easeOutBack(p)) * -40;
      const dim = a.dim.x; // 0 = còn xét, 1 = đã loại
      const alpha = Math.min(1, p * 1.5) * (1 - 0.55 * dim);
      const x = cellX(i) - w / 2 + shakeX;
      const y = top - a.lift.x + dim * 6 + drop; // ô bị loại chìm xuống một chút
      const isMid = i === goal.mid;
      const face = i === found ? COLOR.green : isMid ? COLOR.accentSoft : COLOR.cell;
      const side = i === found ? COLOR.primary : isMid ? COLOR.accent : COLOR.cellSide;
      const edge = i === found ? COLOR.green : isMid ? COLOR.accent : COLOR.axis;
      block(g, x, y, w, w, { face, side, edge, edgeWidth: isMid || i === found ? 2.5 : 1.2, depth: DEPTH, alpha, lift: a.lift.x - dim * 6, shadow: COLOR.shadow });
      if (dim > 0.05) hatch(g, x, y, w, w, { color: COLOR.accent, alpha: 0.32 * dim, spacing: Math.max(5, w / 7) });

      valueTexts[i].position.set(x + w / 2, y + w / 2);
      valueTexts[i].alpha = alpha;
      valueTexts[i].style.fill = i === found ? COLOR.onAccent : isMid ? COLOR.accentInk : COLOR.label;
      indexTexts[i].position.set(x + w / 2, y - 6);
      indexTexts[i].alpha = alpha * 0.9;
    });

    // Ngoặc cửa sổ [lo, hi] và các viên thuốc lo / mid / hi dưới mảng.
    const baseY = top + w + DEPTH + 18;
    const showWindow = state.showRange && goal.hi >= goal.lo && found < 0 && state.algo === 'binary';
    loPill.c.visible = hiPill.c.visible = showWindow;
    if (showWindow) {
      const lx = ptr.lo.x + shakeX;
      const hx = ptr.hi.x + shakeX;
      g.moveTo(lx - w / 2, baseY - 12).lineTo(lx - w / 2, baseY - 6).lineTo(hx + w / 2, baseY - 6).lineTo(hx + w / 2, baseY - 12)
        .stroke({ width: 2, color: COLOR.accent, alpha: 0.6 });
      loPill.draw(COLOR.accentSoft, COLOR.accentInk);
      hiPill.draw(COLOR.accentSoft, COLOR.accentInk);
      const same = Math.abs(hx - lx) < cell * 0.6;
      loPill.c.position.set(lx, baseY + 8);
      hiPill.c.position.set(hx, baseY + 8 + (same ? 26 : 0));
    }
    midPill.c.visible = goal.mid >= 0 && found < 0;
    if (midPill.c.visible) {
      midPill.t.text = state.algo === 'binary' ? 'mid' : 'i';
      midPill.draw(COLOR.accent, COLOR.onAccent);
      midPill.c.position.set(ptr.mid.x + shakeX, baseY + 8 + (showWindow ? 26 : 0) + (showWindow && Math.abs(ptr.mid.x - ptr.hi.x) < cell * 0.6 && Math.abs(ptr.hi.x - ptr.lo.x) < cell * 0.6 ? 26 : 0));
    }

    // Bong bóng so sánh bật ra trên ô đang dò (lò xo "pop" từ nhỏ tới đủ cỡ).
    const v = step?.i !== undefined ? state.values[step.i] : null;
    bubble.visible = v !== null;
    if (bubble.visible) {
      const ok = step.type === 'found';
      bubbleText.text = ok ? `${v} = ${target()}` : `${v} ${step.cmp} ${target()}`;
      bubbleText.style.fill = ok ? COLOR.onAccent : COLOR.accentInk;
      const bw = bubbleText.width + 22;
      const bh = 30;
      bubbleBg.clear()
        .roundRect(-bw / 2, -bh, bw, bh, 15).fill(ok ? COLOR.green : COLOR.surface).stroke({ width: 2, color: ok ? COLOR.green : COLOR.accent })
        .poly([-7, -1, 7, -1, 0, 8]).fill(ok ? COLOR.green : COLOR.accent);
      bubbleText.position.set(0, -bh / 2);
      const s = Math.max(0.01, ptr.pop.x);
      bubble.scale.set(s);
      const lift = cellAnim[step.i]?.lift.x ?? 0;
      bubble.position.set(ptr.mid.x + shakeX, top - lift - 26);
    }

    // Ô "cần tìm" phía trên mảng.
    cardValue.text = String(target());
    cardLabel.style.fill = found >= 0 ? COLOR.green : step?.type === 'missing' ? COLOR.accent : COLOR.axis;
    cardLabel.text = found >= 0 ? `TÌM THẤY Ở Ô ${found}` : step?.type === 'missing' ? 'KHÔNG CÓ TRONG MẢNG' : 'CẦN TÌM';
    // Đo chữ SAU khi đổi nội dung để thẻ luôn ôm vừa chữ.
    const cw = Math.max(104, cardValue.width, cardLabel.width) + 32;
    cardBg.clear().roundRect(-cw / 2, 0, cw, 58, 12).fill(COLOR.surface)
      .stroke({ width: 1.5, color: found >= 0 ? COLOR.green : step?.type === 'missing' ? COLOR.accent : COLOR.grid });
    cardLabel.position.set(0, 9);
    cardValue.position.set(0, 24);
    card.position.set(size.width / 2, Math.max(44, top - 150));

    // Tam giác chọn giá trị (kéo được).
    handle.clear().poly([0, 0, -11, 16, 11, 16]).fill(state.query === null ? COLOR.accent : COLOR.muted);
    handle.position.set(cellX(state.targetIndex) + shakeX, baseY + 70);

    drawRipples(fxLayer, ripples, dt, COLOR.green);
  }

  // ---- 6. Hiện bước k: đặt đích cho hình + cập nhật mọi ô xung quanh ----
  function show(next) {
    const prev = k;
    k = Math.max(0, Math.min(steps.length - 1, next));
    const step = steps[k];
    const a = state.values;
    const x = target();
    // Cửa sổ SAU khi chạy dòng đang tô (ví dụ lo = mid + 1): nửa vừa bị loại mờ dần ngay ở bước này,
    // và nhãn lo / hi, dải biến, bộ đếm "Còn xét" cùng chỉ một trạng thái.
    const [lo, hi] = step.type === 'probe' ? step.next : step.type === 'missing' ? [1, 0] : [step.lo, step.hi];
    goal.lo = lo;
    goal.hi = hi;
    const newMid = step.i ?? -1;
    if (newMid !== goal.mid || prev !== k) ptr.pop.x = 0.2; // bong bóng bật lại khi sang ô mới
    goal.mid = newMid;
    cellAnim.forEach((c, i) => {
      c.liftGoal = i === step.i ? (step.type === 'found' ? LIFT + 6 : LIFT) : 0;
      // Ô đang dò luôn rõ ở bước này (dù đã ra ngoài cửa sổ mới); bước sau nó mới mờ đi.
      c.dimGoal = step.type === 'found' ? (i === step.i ? 0 : 0.7) : i === step.i || (i >= lo && i <= hi) ? 0 : 1;
    });
    if (step.type === 'found' && prev !== k) {
      cellAnim[step.i].lift.v += 260; // nảy lên
      const { w, top } = layout();
      addRipple(ripples, cellX(step.i), top - LIFT + w / 2, { from: w * 0.5, to: w * 2.2 });
      addRipple(ripples, cellX(step.i), top - LIFT + w / 2, { from: w * 0.5, to: w * 2.2, delay: 0.25 });
    }
    if (step.type === 'missing' && prev !== k && !reducedMotion()) shake = 0.45;

    const probes = steps.slice(0, k + 1).filter((s) => s.type === 'probe' || s.type === 'found').length;
    panel.counters({ 'Lần dò': probes, 'Còn xét': Math.max(0, hi - lo + 1) });
    panel.line(step.line);
    panel.vars(state.algo === 'binary'
      ? { x, lo, hi, mid: step.i ?? '–' }
      : { x, i: step.i ?? (step.type === 'missing' ? a.length : 0) });
    const info = describe(step, a, x, state.algo);
    panel.explain({
      step: k + 1, total: steps.length, ...info,
      onPrev: k > 0 ? () => show(k - 1) : null,
      onNext: k < steps.length - 1 ? () => show(k + 1) : null,
      nextLabel: k < steps.length - 1 ? 'Bước tiếp' : 'Hết',
    });
    timeline?.set(k);
    setCaption(`${ALGOS[state.algo].name} · tìm ${x} · Bước ${k + 1}/${steps.length}: ${info.title}`);
  }

  function rebuild({ drop = false } = {}) {
    steps = [...ALGOS[state.algo].steps(state.values, target())];
    panel.badges([['Thời gian', ALGOS[state.algo].time], ['Bộ nhớ', 'O(1)']]);
    panel.code(CODE[state.algo], state.algo === 'binary' ? 'Mã giả · nhị phân' : 'Mã giả · tuần tự');
    timeline = panel.timeline({ labels: steps.map(shortLabel), index: 0, onSeek: (i) => { playback.pause(); show(i); } });
    if (drop || cellAnim.length !== state.n) {
      cellAnim = state.values.map(() => ({ lift: spring(0), dim: spring(0), liftGoal: 0, dimGoal: 0 }));
      buildTexts();
      if (drop) appearAt = clock;
    }
    const mid0 = cellX(state.n >> 1);
    if (drop) { ptr.mid.x = mid0; ptr.lo.x = cellX(0); ptr.hi.x = cellX(state.n - 1); }
    goal.mid = -2; // buộc bong bóng bật lại
    k = -1;
    show(0);
    showWorst();
  }

  function newArray() {
    state.values = makeArray(state.n);
    state.targetIndex = Math.min(state.targetIndex, state.n - 1);
    state.query = null;
    rebuild({ drop: true });
  }

  // ---- 7. Kéo-thả: kéo tam giác để chọn giá trị cần tìm ----
  makeDraggable(handle, {
    onDrag: (pos) => {
      const { cell, left } = layout();
      const index = clampIndex(Math.floor((pos.x - left + cell * 0.07) / cell));
      if (index === state.targetIndex && state.query === null) return;
      state.targetIndex = index;
      state.query = null;
      rebuild();
    },
  });

  // ---- 8. Bảng tùy chỉnh ----
  controls.heading('Thuật toán');
  controls.select('Cách tìm', [
    { value: 'binary', label: 'Tìm kiếm nhị phân – O(log n)' },
    { value: 'linear', label: 'Tìm kiếm tuần tự – O(n)' },
  ], state.algo, (value) => { state.algo = value; rebuild(); });
  controls.heading('Dữ liệu');
  controls.slider({ label: 'Số phần tử n', min: 4, max: 20, step: 1, value: state.n, onInput: () => {}, onChange: (v) => { state.n = v; newArray(); } });
  controls.button('Mảng mới', newArray);
  controls.button('Tìm số không có', () => {
    // Chọn một số nằm giữa hai ô liên tiếp để thấy trường hợp "không có" (cửa sổ co về rỗng).
    const gaps = state.values.map((v, i) => i).filter((i) => i + 1 < state.n && state.values[i + 1] - state.values[i] >= 2);
    if (!gaps.length) return;
    const i = gaps[Math.floor(Math.random() * gaps.length)];
    state.query = state.values[i] + 1;
    rebuild();
  });
  controls.checkbox('Hiện cửa sổ [lo, hi]', state.showRange, (value) => { state.showRange = value; });
  controls.heading('Vì sao nhanh');
  const worstEls = [10, 1000, 1_000_000, 1_000_000_000].map((n) => [n, controls.readout(`n = ${n.toLocaleString('vi-VN')}`)]);
  function showWorst() {
    for (const [n, set] of worstEls) set(state.algo === 'binary' ? `≤ ${Math.floor(Math.log2(n)) + 1} lần dò` : `≤ ${n.toLocaleString('vi-VN')} lần`);
  }
  controls.note('Kéo tam giác san hô dưới mảng để chọn giá trị cần tìm.');

  const playback = createPlayback(controls, {
    onPlay: () => { if (k >= steps.length - 1) show(0); timer = STEP_SECONDS * 0.6; },
    onReset: () => show(0),
    onStep: () => show(k + 1),
    onBack: () => show(k - 1),
    speed: { min: 0.25, max: 4 },
  });

  newArray();

  // ---- 9. Các hàm khung sẽ gọi ----
  return {
    update(dt) {
      clock += dt;
      if (shake > 0) shake = Math.max(0, shake - dt);
      // Lò xo: nhấc lên có nảy nhẹ; mờ đi thì êm (damping lớn); con trỏ trượt nhanh và dừng mềm.
      cellAnim.forEach((c) => {
        stepSpring(c.lift, c.liftGoal, dt, { stiffness: 260, damping: 16 });
        stepSpring(c.dim, c.dimGoal, dt, { stiffness: 90, damping: 19 });
      });
      if (goal.mid >= 0) stepSpring(ptr.mid, cellX(goal.mid), dt, { stiffness: 200, damping: 22 });
      stepSpring(ptr.lo, cellX(clampIndex(goal.lo)), dt, { stiffness: 160, damping: 22 });
      stepSpring(ptr.hi, cellX(clampIndex(goal.hi)), dt, { stiffness: 160, damping: 22 });
      stepSpring(ptr.pop, 1, dt, { stiffness: 320, damping: 14 });
      drawFrame(dt);

      if (!playback.playing) return;
      timer += dt * playback.speed;
      if (timer < STEP_SECONDS) return;
      timer = 0;
      if (k >= steps.length - 1) { playback.pause(); return; }
      show(k + 1);
    },
    resize(nextWidth, nextHeight) {
      size = { width: nextWidth, height: nextHeight };
      buildTexts();
      if (goal.mid >= 0) ptr.mid.x = cellX(goal.mid);
      ptr.lo.x = cellX(clampIndex(goal.lo));
      ptr.hi.x = cellX(clampIndex(goal.hi));
      drawFrame();
    },
  };
}
