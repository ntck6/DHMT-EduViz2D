// Bài Đồ thị – khung CẤU TRÚC DỮ LIỆU bên phải (dùng chung cho lưới và đồ thị nhỏ): hàng đợi (BFS),
// ngăn xếp (DFS), heap (Dijkstra, Prim). Cùng chỗ, cùng kiểu thẻ với ngăn xếp lời gọi của bài Đệ quy để người
// học quen mắt. Thẻ trên cùng là thẻ SẼ RA TIẾP THEO; thẻ vừa vào có vạch cam; thẻ cũ (heap) gạch ngang, mờ.
// ctx = { scene, at, texts } như js/cs/recursion/frame.js.
import { COLOR } from '../../core/theme.js';
import { writeRectMark } from '../../render/hybrid.js';
import { writeBlock } from '../../render/block.js';

export const DS = {
  queue: { name: 'Hàng đợi', head: '↑ đầu: ra trước', tail: 'cuối: vào sau ↓', key: (k) => `cách S ${k} bước` },
  stack: { name: 'Ngăn xếp', head: '↕ đỉnh: vào sau, ra trước', tail: '', key: (k) => `sâu ${k}` },
  heap: { name: 'Heap (hàng đợi ưu tiên)', head: '↑ khóa nhỏ nhất: ra trước', tail: '', key: (k) => `: ${k}` },
};
const SHOW = 12; // quá số thẻ này thì ghi "… còn k thẻ"

/** Số hình khung này cần nhiều nhất. */
export const dsCapacity = () => ({ rects: 2 * SHOW + 2 + SHOW });

/**
 * Vẽ khung. st: graphState; ds: 'queue' | 'stack' | 'heap'; label(v): tên đỉnh / ô;
 * last: bước vừa áp (thẻ vừa vào có vạch cam); keyName(k) đổi được theo thuật toán (Prim: "khóa").
 */
export function writeDs(ctx, R, st, ds, { label, last, keyText = DS[ds].key }) {
  const { scene, at, texts } = ctx;
  const d = DS[ds];
  const w = R.right - R.left;
  const cx = (R.left + R.right) / 2;
  texts.push({ x: cx, y: R.top - 46, text: `${d.name} · ${st.items.length} thẻ`, font: 'label', weight: 700, size: 13, baseline: 'top', color: COLOR.label });
  texts.push({ x: R.left, y: R.top - 6, text: d.head, font: 'label', size: 11, baseline: 'bottom', align: 'left', color: COLOR.axis });
  const ch = Math.max(18, Math.min(30, (R.bottom - R.top - 24) / SHOW));
  const shown = st.items.slice(0, SHOW);
  shown.forEach((it, i) => {
    const y = R.top + i * ch;
    const first = i === 0 && !it.stale;
    const face = first ? COLOR.orangeSoft : COLOR.cell;
    writeBlock(scene, at, { x0: R.left, x1: R.left, top0: y + 2, top1: y + 2, w, h0: ch - 4, h1: ch - 4, face, depth: 0, radius: 0 });
    const isNew = last?.t === 'push' && it.v === last.v && it.key === last.key; // thẻ vừa vào
    const bar = first ? COLOR.accent : isNew ? COLOR.orange : COLOR.grid;
    writeRectMark(scene.rects, at.nr++, R.left, y + 2, R.left, y + 2, 4, ch - 4, bar);
    const text = ds === 'heap' ? `${label(it.v)} ${keyText(it.key)}` : `${label(it.v)}   ${keyText(it.key)}`;
    texts.push({ x: cx, y: y + ch / 2, text, font: 'mono', size: Math.min(13, ch * 0.45), weight: first ? 700 : 400, color: it.stale ? COLOR.muted : COLOR.label });
    if (it.stale) writeRectMark(scene.rects, at.nr++, R.left + 16, y + ch / 2, R.left + 16, y + ch / 2, w - 32, 1.5, COLOR.muted); // gạch ngang: thẻ cũ
  });
  const below = R.top + shown.length * ch + 6;
  if (st.items.length > SHOW) texts.push({ x: cx, y: below, text: `… còn ${st.items.length - SHOW} thẻ`, font: 'label', size: 12, baseline: 'top', color: COLOR.axis });
  else if (!st.items.length) texts.push({ x: cx, y: R.top + 10, text: st.ended ? '(rỗng – xong)' : '(rỗng)', font: 'label', size: 12, baseline: 'top', color: COLOR.muted });
  if (d.tail && st.items.length) texts.push({ x: R.left, y: below + (st.items.length > SHOW ? 18 : 0), text: d.tail, font: 'label', size: 11, baseline: 'top', align: 'left', color: COLOR.axis });
}
