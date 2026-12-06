// Bài Đệ quy – mặt riêng của FIBONACCI (bài 2: mỗi lời gọi gọi 2 lần, bài toán con TRÙNG NHAU).
// Khung trái: bảng F(0) … F(n). Dưới mỗi ô đếm "gọi ×c": tắt "Có nhớ" thì fib(2), fib(3) bị gọi nhiều lần
// (số tô san hô); bật "Có nhớ" thì ô được ghi một lần (bước store) và các lần sau lấy thẳng từ bảng (ô nháy).
// Hai công tắc cạnh nhau để người học bật / tắt rồi so hai cây. Giao diện chung của một view: xem js/cs/recursion.js.
import { COLOR } from '../../core/theme.js';
import { writeBlock } from '../../render/block.js';
import { CODE, fibSteps } from '../../dsa/cpu/recursion.js';

const F = (n) => { let a = 0; let b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
const callsPlain = (n) => 2 * F(n + 1) - 1;

// Số lời gọi tới fib(m) trong các bước đã áp, và m nào đã có giá trị (một lời gọi fib(m) đã trả về).
function tally(cs) {
  const count = new Map();
  const known = new Map();
  for (const c of cs.calls.values()) count.set(c.args.n, (count.get(c.args.n) ?? 0) + 1);
  for (const [id, v] of cs.values) known.set(cs.calls.get(id).args.n, v);
  return { count, known };
}

export const fibView = {
  id: 'fib',
  name: 'Fibonacci',
  size: { label: 'n', value: 5, options: Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: `n = ${i + 1} (${callsPlain(i + 1)} lời gọi, có nhớ ${2 * (i + 1) - 1})` })) },
  sizeText: (n) => `n = ${n}`,
  toggle: { label: 'Có nhớ (lưu F(k) đã tính vào bảng)', value: false, enabled: () => true },
  code: (memo) => (memo ? CODE.fibMemo : CODE.fib),
  codeTitle: (memo) => (memo ? 'Mã giả · Fibonacci có nhớ' : 'Mã giả · Fibonacci (đệ quy kép)'),
  badges: (memo) => (memo
    ? [['Số lời gọi', '2n − 1'], ['Thời gian', 'O(n)'], ['Bộ nhớ', 'O(n) bảng + ngăn xếp']]
    : [['Số lời gọi', '2·F(n+1) − 1'], ['Thời gian', 'O(1,62ⁿ)'], ['Bộ nhớ', 'O(n) ngăn xếp']]),
  steps: (n, memo) => [...fibSteps(n, { memo })],
  treeDepth: (n) => (n <= 7 ? n : 6),
  capacity: (n) => ({ rects: (n + 1) * 3 + 4, circles: (n + 1) * 2 }),

  left(ctx, R, { size: n, toggle: memo, cs, last }) {
    const { scene, at, texts } = ctx;
    const cells = n + 1;
    const W = R.right - R.left;
    const gap = 8;
    const w = Math.min(70, (W - gap * (cells - 1)) / cells);
    const h = Math.min(56, w);
    const x0 = R.left + (W - (cells * w + (cells - 1) * gap)) / 2;
    const top = (R.top + R.bottom) / 2 - h / 2;
    const { count, known } = tally(cs);
    const running = cs.calls.get(cs.stack.at(-1))?.args.n;
    const hit = last?.t === 'return' && last.memo ? cs.calls.get(last.id).args.n : -1;
    const stored = last?.t === 'store' ? last.n : -1;
    texts.push({ x: (R.left + R.right) / 2, y: R.top + 6, text: memo ? 'Bảng nhớ: tính xong F(k) thì ghi vào, lần sau lấy ra ngay' : 'Bảng F(k): chỉ để xem – không có nhớ, mỗi lần gọi đều tính lại từ đầu', font: 'label', weight: 600, size: 14, baseline: 'top', color: COLOR.label });
    texts.push({ x: (R.left + R.right) / 2, y: R.top + 30, text: 'F(0) = 0, F(1) = 1, F(k) = F(k − 1) + F(k − 2)', font: 'mono', size: 13, baseline: 'top', color: COLOR.axis });
    for (let m = 0; m < cells; m++) {
      const x = x0 + m * (w + gap);
      const has = known.has(m);
      let face = has ? COLOR.green : COLOR.grid;
      if (m === running && !has) face = COLOR.orange;
      if (m === hit || m === stored) face = COLOR.accent; // vừa lấy ra / vừa ghi: ô nháy
      const up = m === hit || m === stored ? 8 : 0;
      writeBlock(scene, at, { x0: x, x1: x, top0: top - up, top1: top - up, w, h0: h, h1: h, face, depth: 5, radius: 8 });
      texts.push({ x: x + w / 2, y: top - up - 6, text: `F(${m})`, font: 'mono', size: Math.min(13, w * 0.28), baseline: 'bottom', color: COLOR.label });
      if (has) texts.push({ x: x + w / 2, y: top - up + h / 2, text: String(known.get(m)), font: 'mono', weight: 700, size: Math.min(20, w * 0.4), color: COLOR.onAccent });
      const c = count.get(m) ?? 0;
      const again = c > 1 && m >= 2 && !memo; // tính lại thật (có nhớ thì lần sau chỉ là tra bảng)
      if (c) texts.push({ x: x + w / 2, y: top + h + 8, text: `gọi ×${c}`, font: 'mono', weight: again ? 700 : 400, size: Math.min(12, w * 0.24), baseline: 'top', color: again ? COLOR.accent : COLOR.axis });
      if (memo && c > 1 && m >= 2) texts.push({ x: x + w / 2, y: top + h + 24, text: `tra bảng ×${c - 1}`, font: 'mono', size: Math.min(10, w * 0.17), baseline: 'top', color: COLOR.primary });
    }
    if (!memo) texts.push({ x: (R.left + R.right) / 2, y: top + h + 34, text: 'Số san hô "gọi ×c": F(k) bị tính lại c lần. Bật "Có nhớ" để mỗi F(k) chỉ tính một lần.', font: 'label', size: 12, baseline: 'top', color: COLOR.axis });
  },

  card(c, { cs, toggle: memo }) {
    const m = c.args.n;
    if (m <= 1) return `fib(${m}) = ${m}   (dừng)`;
    if (cs.flags.get(c.id)?.memo || (memo && !cs.got.has(c.id) && [...cs.values].some(([id]) => id !== c.id && cs.calls.get(id).args.n === m && !cs.flags.get(id)?.memo))) {
      return `fib(${m}) = nhớ[${m}]   (tra bảng)`;
    }
    const g = cs.got.get(c.id) ?? [];
    if (g.length === 0) return `fib(${m}) = fib(${m - 1}) + fib(${m - 2})`;
    if (g.length === 1) return `fib(${m}) = ${g[0]} + fib(${m - 2}) = ${g[0]} + ?`;
    return `fib(${m}) = ${g[0]} + ${g[1]} = ${g[0] + g[1]}`;
  },
  node: (c) => String(c.args.n),
  value: (c, { cs }) => (cs.values.has(c.id) ? `=${cs.values.get(c.id)}` : null),
  doneColor: (c, { cs }) => (cs.flags.get(c.id)?.memo ? COLOR.primary : COLOR.green),

  start: (n, memo) => ({
    title: `Tính F(${n}) bằng đệ quy${memo ? ' có nhớ' : ''}`,
    text: memo
      ? `fib(n) gọi fib(n − 1) rồi fib(n − 2). Có bảng nhớ: F(k) nào đã tính thì lấy ra ngay, nên chỉ ${2 * n - 1} lời gọi. Bấm Chạy hoặc Tiếp.`
      : `fib(n) gọi fib(n − 1) rồi fib(n − 2). Không có nhớ: cùng một F(k) bị tính lại nhiều lần – xem số "gọi ×c" dưới bảng. Tổng cộng ${callsPlain(n)} lời gọi. Bấm Chạy hoặc Tiếp.`,
  }),

  explain(s, { callOf, cs, toggle: memo }) {
    const c = callOf(s.id);
    const m = c.args.n;
    if (s.t === 'call') {
      const before = [...cs.calls.values()].filter((x) => x.args.n === m && x.id !== c.id).length;
      if (!memo && m >= 2 && before > 0) {
        return { tag: 'Gọi trùng', title: `Gọi fib(${m}) – lần thứ ${before + 1}`, text: `fib(${m}) đã được tính ${before} lần trước đó, nay lại tính lại từ đầu cả cây con bên dưới. Đây là lý do Fibonacci đệ quy chậm. Bật "Có nhớ" để tránh.` };
      }
      if (m <= 1) return { tag: 'Gọi', title: `Gọi fib(${m})`, text: `n ≤ 1 là trường hợp dừng: fib(${m}) = ${m}.` };
      if (memo && before > 0) return { tag: 'Gọi', title: `Gọi fib(${m})`, text: `F(${m}) đã có trong bảng nhớ → sẽ lấy ra ngay, không gọi tiếp.` };
      return { tag: 'Gọi', title: `Gọi fib(${m})`, text: `Cần fib(${m - 1}) + fib(${m - 2}). Gọi fib(${m - 1}) trước; thẻ fib(${m}) đứng chờ.` };
    }
    if (s.t === 'store') return { tag: 'Ghi nhớ', title: `nhớ[${s.n}] ← ${s.value}`, text: `Ghi F(${s.n}) = ${s.value} vào bảng. Lần sau gọi fib(${s.n}) sẽ lấy thẳng từ bảng.` };
    if (s.t === 'return' && !s.base && !s.memo) {
      const [a, b] = cs.got.get(c.id) ?? [];
      const p = c.parent >= 0 ? callOf(c.parent) : null;
      return { tag: 'Trả về', title: `fib(${m}) trả về ${s.value}`, text: `${a} + ${b} = ${s.value}. ${p ? `Số này bay lên fib(${p.args.n}).` : 'Đây là kết quả cuối cùng.'}` };
    }
    return null;
  },

  counters({ cs, toggle: memo }) {
    if (memo) return { 'Lấy từ bảng nhớ': [...cs.flags.values()].filter((f) => f.memo).length };
    const { count } = tally(cs);
    let dup = 0;
    for (const [m, c] of count) if (m >= 2 && c > 1) dup += c - 1;
    return { 'Gọi trùng': dup };
  },

  summary({ size: n, toggle: memo, cs }) {
    const plain = callsPlain(n);
    const { count } = tally(cs);
    let dup = 0;
    for (const [m, c] of count) if (m >= 2 && c > 1) dup += c - 1;
    return {
      title: `Xong: F(${n}) = ${cs.values.get(0)} sau ${cs.called} lời gọi`,
      text: memo
        ? `Có nhớ: ${cs.called} lời gọi (= 2n − 1), mỗi F(k) chỉ tính một lần. Không nhớ thì cần ${plain} lời gọi.`
        : `Không nhớ: ${plain} lời gọi, trong đó ${dup} lần tính lại F(k) đã tính. Có nhớ chỉ cần ${2 * n - 1} lời gọi – bật "Có nhớ" rồi chạy lại để so hai cây.`,
    };
  },
};
