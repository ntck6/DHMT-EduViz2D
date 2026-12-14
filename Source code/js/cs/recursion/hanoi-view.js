// Bài Đệ quy – mặt riêng của THÁP HÀ NỘI (khung trái: 3 cọc và đĩa). Tách từ js/cs/recursion.js ngày 06/12/2026;
// hình giữ nguyên như Hình 3.6 của báo cáo. Giao diện chung của một "view": xem đầu js/cs/recursion.js.
import { COLOR } from '../../core/theme.js';
import { writeRectMark } from '../../render/hybrid.js';
import { writeBlock } from '../../render/block.js';
import { CODE, hanoiState, hanoiSteps } from '../../dsa/cpu/hanoi.js';

const PEGS = ['A', 'B', 'C'];
const sup = (v) => String(v).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const callText = (c) => `hanoi(${c.n}, ${c.from}→${c.to} qua ${c.via})`;

export const hanoiView = {
  id: 'hanoi',
  name: 'Tháp Hà Nội',
  size: { label: 'Số đĩa', value: 3, options: Array.from({ length: 8 }, (_, i) => ({ value: i + 1, label: `${i + 1} đĩa (${2 ** (i + 1) - 1} lần chuyển)` })) },
  sizeText: (n) => `${n} đĩa`,
  code: () => CODE.hanoi,
  codeTitle: 'Mã giả · Tháp Hà Nội (chia để trị)',
  badges: () => [['Số lần chuyển', '2ⁿ − 1'], ['Thời gian', 'O(2ⁿ)'], ['Bộ nhớ', 'O(n) ngăn xếp']],
  steps: (n) => [...hanoiSteps(n)],
  treeDepth: () => 5,
  capacity: (n) => ({ rects: 8 + n * 3, circles: n * 2 + 2 }), // + 2: góc bo của đế

  left(ctx, R, { steps, k, size: disks, anim }) {
    const { scene, at, texts } = ctx;
    const st = hanoiState(steps, k);
    const s = k > 0 ? steps[k - 1] : null;
    const moving = anim && s?.t === 'move' ? s.disk : -1;
    const prev = moving > 0 ? hanoiState(steps, k - 1) : st;
    const pegW = (R.right - R.left) / 3;
    const dh = Math.max(8, Math.min(44, (R.bottom - R.top - 40) / (disks + 1.5)));
    const baseH = 12;
    const baseTop = R.bottom - baseH;
    const rodH = Math.min(R.bottom - R.top - 20, (disks + 1.2) * dh + 10);
    const pegX = (p) => R.left + (PEGS.indexOf(p) + 0.5) * pegW;
    const diskW = (d) => pegW * 0.92 * (disks === 1 ? 0.6 : 0.3 + (0.6 * (d - 1)) / (disks - 1));
    // Màu rời theo cỡ đĩa (pha liền từ cam sang xanh cho ra màu nâu xỉn ở giữa).
    const diskColor = (d) => [COLOR.orange, COLOR.accent, COLOR.primary, COLOR.green, COLOR.accentInk, COLOR.axis][(d - 1) % 6];
    const diskTop = (level) => baseTop - (level + 1) * dh;

    writeBlock(scene, at, { x0: R.left, x1: R.left, top0: baseTop, top1: baseTop, w: R.right - R.left, h0: baseH, h1: baseH, face: COLOR.axis, depth: 4, radius: 4 });
    for (const p of PEGS) {
      const x = pegX(p) - 4;
      writeRectMark(scene.rects, at.nr++, x, baseTop - rodH, x, baseTop - rodH, 8, rodH, COLOR.axis);
      texts.push({ x: pegX(p), y: R.bottom + 6, text: p, font: 'label', weight: 700, size: 15, baseline: 'top', color: COLOR.label });
    }
    // Bước "chuyển": đĩa đi từ đỉnh cọc cũ tới đỉnh cọc mới, nảy cao qua đầu cọc; vẽ sau cùng để nằm trên.
    let flying = null;
    for (const p of PEGS) {
      st.pegs[p].forEach((d, level) => {
        const w = diskW(d);
        const x1 = pegX(p) - w / 2;
        const y1 = diskTop(level);
        let x0 = x1;
        let y0 = y1;
        let arc = 0;
        if (d === moving) {
          x0 = pegX(s.from) - w / 2;
          y0 = diskTop(prev.pegs[s.from].length - 1);
          arc = rodH + 20;
        }
        const b = { x0, x1, top0: y0, top1: y1, w, h0: dh - 2, h1: dh - 2, face: diskColor(d), depth: Math.min(5, dh * 0.2), radius: Math.min(10, dh / 2), arc };
        if (d === moving) flying = b;
        else writeBlock(scene, at, b);
        if (dh >= 14) texts.push({ x: x0 + w / 2, x1: x1 + w / 2, y: y0 + dh / 2 - 1, y1: y1 + dh / 2 - 1, arc, text: String(d), font: 'mono', weight: 700, size: Math.min(14, dh * 0.55), color: COLOR.onAccent });
      });
    }
    if (flying) writeBlock(scene, at, flying);
  },

  card: (c) => callText(c),
  node: (c) => String(c.n),
  vars: (c) => ({ n: c.n, from: c.from, to: c.to, via: c.via }),

  start: (n) => ({
    title: `Chuyển ${n} đĩa từ A sang C`,
    text: 'Mỗi lần chỉ chuyển một đĩa trên cùng, không đặt đĩa lớn lên đĩa nhỏ. Bấm Chạy (Space) hoặc Tiếp (→).',
  }),

  explain(s, { callOf, cs }) {
    const c = callOf(s.id);
    if (s.t === 'call') return { tag: 'Gọi', title: `Gọi ${callText(c)}`, text: c.n === 1 ? 'n = 1: trường hợp dừng, chuyển thẳng đĩa 1.' : `Trước hết dời ${c.n - 1} đĩa trên cùng từ ${c.from} sang cọc trung gian ${c.via}.` };
    if (s.t === 'move') return { tag: s.base ? 'Trường hợp dừng' : 'Chuyển', title: s.msg, text: s.base ? 'Trường hợp dừng: không gọi tiếp nữa.' : `${c.n - 1} đĩa nhỏ hơn đã nằm ở ${c.via}; tiếp theo dời chúng từ ${c.via} về ${c.to}.` };
    const top = cs.stack.at(-1);
    return { tag: 'Trả về', title: `${callText(c)} xong, trả về`, text: top !== undefined ? `Quay lại lời gọi ${callText(callOf(top))}.` : 'Lời gọi đầu tiên đã xong.' };
  },

  counters: ({ steps, k, size, cs }) => ({ 'Lần chuyển': hanoiState(steps, k).moves, 'Tổng': 2 ** size - 1, 'Độ sâu': cs.stack.length }),

  summary: ({ size }) => ({
    title: `Xong: ${2 ** size - 1} lần chuyển = 2${sup(size)} − 1`,
    text: `Có ${2 ** size - 1} lời gọi; ngăn xếp sâu nhất ${size} lời gọi – bộ nhớ O(n), thời gian O(2ⁿ).`,
  }),
};
