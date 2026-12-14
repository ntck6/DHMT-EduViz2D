// Bài Đệ quy – mặt riêng của GIAI THỪA n! (bài 1, dễ nhất: mỗi lời gọi gọi đúng 1 lời gọi con).
// Khung trái: dãy thẻ n, n − 1, …, 1. Đi xuống: thẻ lần lượt sáng cam (đang chờ). Đi lên: thẻ chuyển xanh và
// ghi tích riêng bên dưới (1 → 2 → 6 → 24 …), người học thấy phép nhân diễn ra NGƯỢC chiều với lời gọi.
// Giao diện chung của một view: xem đầu js/cs/recursion.js.
import { COLOR } from '../../core/theme.js';
import { writeBlock } from '../../render/block.js';
import { CODE, factSteps } from '../../dsa/cpu/recursion.js';

const cardsOf = (n) => Math.max(1, n); // số thẻ = số lời gọi: 0! vẫn có một lời gọi fact(0)
const LIFT = 10; // thẻ của lời gọi đang chạy nhấc lên

export const factView = {
  id: 'fact',
  name: 'Giai thừa n!',
  size: { label: 'n', value: 4, options: Array.from({ length: 11 }, (_, n) => ({ value: n, label: `n = ${n} (${cardsOf(n)} lời gọi)` })) },
  sizeText: (n) => `n = ${n}`,
  code: () => CODE.fact,
  codeTitle: 'Mã giả · Giai thừa (đệ quy đơn)',
  badges: () => [['Số lời gọi', 'n (n ≥ 1)'], ['Thời gian', 'O(n)'], ['Bộ nhớ', 'O(n) ngăn xếp']],
  steps: (n) => [...factSteps(n)],
  treeDepth: cardsOf,
  capacity: (n) => ({ rects: cardsOf(n) * 3 + 4, circles: cardsOf(n) * 2 }),

  left(ctx, R, { size: n, cs }) {
    const { scene, at, texts } = ctx;
    const W = R.right - R.left;
    const cards = cardsOf(n);
    const gap = Math.min(34, W / cards * 0.35);
    const w = Math.min(84, (W - gap * (cards - 1)) / cards);
    const h = Math.min(64, w * 1.1);
    const x0 = R.left + (W - (cards * w + (cards - 1) * gap)) / 2;
    const base = (R.top + R.bottom) / 2 + h / 2;
    const running = cs.stack.at(-1);
    const inStack = new Set(cs.stack);
    const rootDone = cs.values.has(0);
    const product = Array.from({ length: n }, (_, i) => n - i).join(' × ');
    const title = n === 0 ? `0! = ${rootDone ? 1 : '?'}` : `${n}! = ${product}${rootDone ? ` = ${cs.values.get(0).toLocaleString('vi-VN')}` : ''}`;
    texts.push({ x: (R.left + R.right) / 2, y: R.top + 6, text: title, font: 'mono', weight: 700, size: Math.min(18, W / (title.length * 0.62)), baseline: 'top', color: rootDone ? COLOR.green : COLOR.label });
    texts.push({ x: (R.left + R.right) / 2, y: R.top + 34, text: n === 0 ? 'quy ước: 0! = 1 · n ≤ 1 nên dừng ngay, không có phép nhân nào' : 'gọi đi xuống: n → n − 1 → … → 1 · nhân đi lên: 1 → 2 → 6 → …', font: 'label', size: 12, baseline: 'top', color: COLOR.axis });
    for (let i = 0; i < cards; i++) {
      const id = i; // lời gọi thứ i là fact(n − i)
      const done = cs.done.has(id);
      const face = id === running ? COLOR.accent : inStack.has(id) ? COLOR.orange : done ? COLOR.green : COLOR.grid;
      const up = id === running ? LIFT : 0;
      const x = x0 + i * (w + gap);
      writeBlock(scene, at, { x0: x, x1: x, top0: base - h - up, top1: base - h - up, w, h0: h, h1: h, face, depth: 5, radius: 8 });
      const called = cs.calls.has(id);
      texts.push({ x: x + w / 2, y: base - h / 2 - up, text: String(n - i), font: 'mono', weight: 700, size: Math.min(22, w * 0.4), color: called ? COLOR.onAccent : COLOR.axis });
      if (i + 1 < cards) texts.push({ x: x + w + gap / 2, y: base - h / 2, text: '×', font: 'mono', size: 18, color: COLOR.axis });
      if (done) {
        const t = `= ${cs.values.get(id).toLocaleString('vi-VN')}`;
        // Tích lớn (3.628.800) phải gọn trong bề rộng thẻ + khe, không đè sang thẻ bên cạnh.
        texts.push({ x: x + w / 2, y: base + 10, text: t, font: 'mono', size: Math.min(14, ((w + gap) * 0.92) / (t.length * 0.6)), baseline: 'top', color: COLOR.green });
      }
      texts.push({ x: x + w / 2, y: base - h - up - 6, text: `fact(${n - i})`, font: 'mono', size: Math.min(12, w * 0.2), baseline: 'bottom', color: called ? COLOR.label : COLOR.muted });
    }
  },

  card(c, { cs }) {
    const m = c.args.n;
    if (m <= 1) return `fact(${m}) = 1   (dừng)`;
    const g = cs.got.get(c.id)?.[0];
    return g === undefined ? `fact(${m}) = ${m} × fact(${m - 1}) = ${m} × ?` : `fact(${m}) = ${m} × ${g} = ${m * g}`;
  },
  node: (c) => String(c.args.n),
  value: (c, { cs }) => (cs.values.has(c.id) ? `=${cs.values.get(c.id)}` : null),

  start: (n) => ({
    title: `Tính ${n}! bằng đệ quy`,
    text: n <= 1 ? `n = ${n} thỏa n ≤ 1, tức là trường hợp dừng: chỉ có một lời gọi và không có phép nhân nào. Bấm Chạy (Space) hoặc Tiếp (→).` : `Muốn biết ${n}!, phải biết ${n - 1}! trước. Lời gọi cứ gọi xuống tới fact(1) – trường hợp dừng – rồi các phép nhân mới diễn ra, ngược lên. Bấm Chạy (Space) hoặc Tiếp (→).`,
  }),

  explain(s, { callOf }) {
    const c = callOf(s.id);
    const m = c.args.n;
    if (s.t === 'call') {
      if (m === 0) return { tag: 'Gọi', title: 'Gọi fact(0)', text: 'n = 0 cũng thỏa n ≤ 1 nên là trường hợp dừng. Theo quy ước, 0! = 1; nhờ vậy công thức n! = n × (n − 1)! vẫn đúng khi n = 1.' };
      if (m === 1) return { tag: 'Gọi', title: 'Gọi fact(1)', text: 'n = 1 là trường hợp dừng: biết ngay 1! = 1, không cần gọi tiếp.' };
      return { tag: 'Gọi', title: `Gọi fact(${m})`, text: `Cần ${m} × fact(${m - 1}), nhưng chưa biết fact(${m - 1}) → gọi xuống. Thẻ fact(${m}) đứng chờ với dấu "?".` };
    }
    if (s.t === 'return' && !s.base) {
      const p = c.parent >= 0 ? callOf(c.parent) : null;
      return { tag: 'Trả về', title: `fact(${m}) trả về ${s.value.toLocaleString('vi-VN')}`, text: `${m} × ${(s.value / m).toLocaleString('vi-VN')} = ${s.value.toLocaleString('vi-VN')}. ${p ? `Số này bay lên lấp dấu "?" của fact(${p.args.n}).` : 'Đây là kết quả cuối cùng.'}` };
    }
    return null;
  },

  counters: ({ cs }) => ({ 'Phép nhân': [...cs.done].filter((id) => !cs.flags.has(id)).length }),

  summary: ({ size: n, cs }) => ({
    title: `Xong: ${n}! = ${cs.values.get(0).toLocaleString('vi-VN')}`,
    text: `${cardsOf(n)} lời gọi, ngăn xếp sâu nhất ${cardsOf(n)} thẻ, ${Math.max(0, n - 1)} phép nhân. ${n > 1 ? 'Mỗi lời gọi chỉ gọi 1 lời gọi con nên cây là một đường thẳng.' : 'Chọn n lớn hơn để thấy lời gọi nối tiếp nhau.'} Sang Fibonacci: mỗi lời gọi gọi 2 lần, cây phân nhánh.`,
  }),
};
