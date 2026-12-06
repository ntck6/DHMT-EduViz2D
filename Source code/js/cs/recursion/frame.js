// Phần DÙNG CHUNG của bài Đệ quy (js/cs/recursion.js): bố cục khung, ngăn xếp lời gọi, cây đệ quy.
// Viết 06/12/2026 theo Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 3. Cả 4 thuật toán (giai thừa, Fibonacci,
// Tháp Hà Nội, N quân hậu) vẽ ngăn xếp và cây bằng đúng các hàm này, nên người học chỉ phải làm quen một lần.
//
// Quy ước màu (giống nhau ở thẻ ngăn xếp, nút cây, cạnh cây):
//   san hô (COLOR.accent)  lời gọi ĐANG CHẠY (thẻ trên cùng)
//   cam    (COLOR.orange)  đang CHỜ trên ngăn xếp (đi xuống)
//   xanh   (COLOR.green)   đã TRẢ VỀ (đi lên)
//   xám    (COLOR.muted)   chưa gọi
// ctx = { scene, at: { nr, nc }, texts, nl, callOf(id) }: cảnh của js/render/hybrid.js, số hình đã ghi (các hàm tăng at, nl)
// và bước call của mọi lời gọi trong cả lần chạy (kể cả lời gọi chưa tới – cây vẽ sẵn nút xám).
import { COLOR } from '../../core/theme.js';
import { writeCircleMark, writeLinkMark, writeRectMark } from '../../render/hybrid.js';
import { writeBlock } from '../../render/block.js';

const TOP = 64; // chỗ cho dòng chú thích bước (PixiJS) ở đầu khung

/** Khung trái 62 % (mặt riêng của thuật toán), phải 38 % (ngăn xếp), dải dưới 30 % (cây). */
export function frameLayout({ width: W, height: H }) {
  const split = Math.round(H * 0.7);
  const leftW = W * 0.62;
  return {
    left: { left: 16, right: leftW - 8, top: TOP, bottom: split - 34 },
    stack: { left: leftW + 8, right: W - 16, top: TOP + 22, bottom: split - 34 },
    tree: { left: 16, right: W - 16, top: split + 26, bottom: H - 34 }, // chừa chỗ cho nhãn giá trị dưới nút
  };
}

/**
 * Vị trí ngang của mỗi nút trên cây: thứ tự giữa (⌊nửa⌋ đầu các con → nút → các con còn lại), chỉ lấy lời gọi có
 * độ sâu ≤ depthMax. → { slot: Map(id → số thứ tự), slots, depth (độ sâu lớn nhất được vẽ), cut (có cắt bớt) }
 */
export function treeSlots(steps, depthMax = 5) {
  const kids = new Map();
  let deepest = 0;
  for (const s of steps) {
    if (s.t !== 'call') continue;
    deepest = Math.max(deepest, s.depth);
    if (s.parent >= 0) (kids.get(s.parent) ?? kids.set(s.parent, []).get(s.parent)).push(s);
  }
  const depth = Math.min(deepest, depthMax);
  const slot = new Map();
  let next = 0;
  const visit = (id, d) => {
    if (d > depth) return;
    const list = kids.get(id) ?? [];
    const half = Math.floor(list.length / 2); // 1 con: con nằm bên phải cha (cây giai thừa đi xuống chéo sang phải)
    list.slice(0, half).forEach((c) => visit(c.id, d + 1));
    slot.set(id, next++);
    list.slice(half).forEach((c) => visit(c.id, d + 1));
  };
  if (steps.some((s) => s.t === 'call')) visit(0, 1);
  return { slot, slots: Math.max(1, next), depth, cut: deepest > depth };
}

/** Số hình frame cần (để bài cấp đủ chỗ trong cảnh). */
export function frameCapacity(tree, maxDepth) {
  return { rects: 2 * (maxDepth + 2) + 2, circles: 2 * tree.slots + 4, links: tree.slots };
}

/**
 * Ngăn xếp lời gọi: thẻ dưới cùng là lời gọi đầu tiên, thẻ trên cùng là lời gọi đang chạy.
 * card(id) → chữ trên thẻ; maxDepth: độ sâu lớn nhất cả lần chạy (để chia chiều cao thẻ);
 * fall: thẻ trên cùng vừa được gọi → rơi từ trên xuống.
 */
export function writeStack(ctx, R, cs, { card, maxDepth, fall = false }) {
  const { scene, at, texts } = ctx;
  const ch = Math.max(16, Math.min(34, (R.bottom - R.top) / (maxDepth + 0.5)));
  const w = R.right - R.left;
  texts.push({ x: (R.left + R.right) / 2, y: R.bottom + 8, text: 'Ngăn xếp lời gọi (đáy ở dưới)', font: 'label', weight: 600, size: 13, baseline: 'top', color: COLOR.axis });
  writeRectMark(scene.rects, at.nr++, R.left, R.bottom, R.left, R.bottom, w, 2, COLOR.grid);
  cs.stack.forEach((id, i) => {
    const y1 = R.bottom - (i + 1) * ch;
    const isTop = i === cs.stack.length - 1;
    const y0 = isTop && fall ? R.top - ch : y1;
    writeBlock(scene, at, { x0: R.left, x1: R.left, top0: y0 + 2, top1: y1 + 2, w, h0: ch - 4, h1: ch - 4, face: isTop ? COLOR.orangeSoft : COLOR.cell, depth: 0, radius: 0 });
    writeRectMark(scene.rects, at.nr++, R.left, y0 + 2, R.left, y1 + 2, 4, ch - 4, isTop ? COLOR.accent : COLOR.orange);
    texts.push({ x: (R.left + R.right) / 2, y: y0 + ch / 2, y1: y1 + ch / 2, text: card(id), font: 'mono', size: Math.min(13, ch * 0.45), weight: isTop ? 700 : 400, color: COLOR.label });
  });
}

/**
 * Cây đệ quy. node(id) → chữ trong nút (ngắn); value(id) → chữ dưới nút khi đã trả về (hoặc null);
 * doneColor(id) → màu nút đã trả về (mặc định xanh); last: bước vừa áp; fly: cho giá trị trả về bay lên nút cha.
 */
const SLOT_MAX = 90; // px tối đa giữa hai nút kề nhau trên cây

export function writeTree(ctx, R, cs, tree, { node, value = () => null, doneColor = () => COLOR.green, last = null, fly = false, title = 'Cây đệ quy' }) {
  const { scene, at, texts } = ctx;
  const { slot, slots, depth, cut } = tree;
  const levelH = depth > 1 ? (R.bottom - R.top) / (depth - 1) : 0;
  // Cây nhỏ (giai thừa: một chuỗi) không kéo dài hết bề ngang: mỗi ô tối đa SLOT_MAX, cây đặt giữa vùng.
  const slotW = Math.min(SLOT_MAX, (R.right - R.left) / slots);
  const left = R.left + ((R.right - R.left) - slotW * slots) / 2;
  const r = Math.max(3, Math.min(14, slotW * 0.38, depth > 1 ? levelH * 0.3 : 14));
  const inStack = new Set(cs.stack);
  const running = cs.stack.at(-1);
  const pos = new Map();
  const circleOf = new Map();
  texts.push({ x: R.left, y: R.top - 22, text: `${title}${cut ? ` (vẽ tới độ sâu ${depth})` : ''}`, font: 'label', weight: 600, size: 13, baseline: 'top', align: 'left', color: COLOR.axis });
  const memoIds = new Set();
  const baseIds = new Set();
  // Trường hợp dừng / lấy từ bảng nhớ: cờ của bước return (callState → flags).
  for (const [id, f] of cs.flags) { if (f.memo) memoIds.add(id); if (f.base) baseIds.add(id); }
  for (const [id, x] of slot) {
    const c = ctx.callOf(id);
    const cx = left + (x + 0.5) * slotW;
    const cy = depth > 1 ? R.top + (c.depth - 1) * levelH : (R.top + R.bottom) / 2;
    pos.set(id, [cx, cy]);
    const done = cs.done.has(id);
    const color = id === running ? COLOR.accent : inStack.has(id) ? COLOR.orange : done ? doneColor(id) : COLOR.muted;
    const rr = memoIds.has(id) ? r * 0.7 : r;
    if (baseIds.has(id)) writeCircleMark(scene.circles, at.nc++, cx, cy, cx, cy, rr + 2.5, COLOR.label); // vòng đậm: trường hợp dừng
    circleOf.set(id, at.nc);
    writeCircleMark(scene.circles, at.nc++, cx, cy, cx, cy, rr, color);
    if (r >= 8) texts.push({ x: cx, y: cy, text: node(id), font: 'mono', weight: 700, size: Math.min(12, rr), baseline: 'middle', color: id === running || done ? COLOR.onAccent : inStack.has(id) ? COLOR.shadow : COLOR.label });
    const v = done ? value(id) : null;
    if (v !== null && r >= 8 && slotW >= 26) texts.push({ x: cx, y: cy + rr + 3, text: v, font: 'mono', size: 10, baseline: 'top', color: COLOR.axis });
  }
  for (const [id, a] of circleOf) {
    const c = ctx.callOf(id);
    if (c.parent >= 0 && circleOf.has(c.parent)) {
      const on = cs.done.has(id) || inStack.has(id);
      writeLinkMark(scene.links, ctx.nl++, circleOf.get(c.parent), a, 2, on ? COLOR.axis : COLOR.grid);
    }
  }
  // Lời gọi đang chạy nằm sâu hơn phần cây được vẽ: chỉ xuống dưới nút sâu nhất còn thấy trên ngăn xếp.
  if (running !== undefined && !pos.has(running)) {
    const seen = cs.stack.filter((id) => pos.has(id));
    const at = pos.get(seen.at(-1));
    if (at) texts.push({ x: Math.max(at[0], R.left + 80), y: at[1] + r + 4, text: `↓ đang chạy sâu thêm ${cs.stack.length - seen.length} tầng`, font: 'label', weight: 700, size: 11, baseline: 'top', color: COLOR.accent });
  }
  // Giá trị trả về bay từ nút con lên nút cha.
  if (fly && last?.t === 'return' && last.value !== undefined && typeof last.value !== 'boolean') {
    const c = ctx.callOf(last.id);
    const from = pos.get(last.id);
    const to = pos.get(c.parent);
    if (from && to) texts.push({ x: from[0], y: from[1], x1: to[0], y1: to[1] - r - 12, text: String(last.value), font: 'mono', weight: 700, size: 13, color: COLOR.onAccent, box: { fill: COLOR.green, padX: 6, padY: 2 } });
  }
  return { r, pos };
}
