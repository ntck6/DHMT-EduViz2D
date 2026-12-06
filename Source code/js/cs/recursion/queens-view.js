// Bài Đệ quy – mặt riêng của N QUÂN HẬU (bài 4, khó nhất: QUAY LUI).
// Khung trái: bàn cờ N×N. Mỗi lời gọi place(row) lo một hàng: thử lần lượt từng cột (khung cam), ô bị ăn thì
// hiện đường nối tới quân hậu ăn nó + lời giải thích, ô an toàn thì đặt hậu và gọi place(row + 1).
// Hàng dưới hết cách → place trả về SAI → hàng trên gỡ hậu (quay lui) và thử cột kế tiếp.
// Ô mờ san hô: ô đang bị một quân hậu đã đặt khống chế – người học thấy trước vì sao ô đó không dùng được.
// Giao diện chung của một view: xem đầu js/cs/recursion.js.
import { COLOR } from '../../core/theme.js';
import { writeCircleMark, writeRectMark } from '../../render/hybrid.js';
import { mixColor } from '../../render/block.js';
import { CODE, queensState, queensSteps } from '../../dsa/cpu/recursion.js';

const DOTS_MAX = 120; // chấm của đường nối ô bị ăn → quân hậu ăn nó
const ALL_MAX = 6; // "Tìm mọi lời giải" chỉ khi N ≤ 6 (N = 8 có 92 lời giải, cây quá lớn)
const calls = (N, all) => [...queensSteps(N, { all })].filter((s) => s.t === 'call').length;

// Cột đang thử của mỗi lời gọi trên ngăn xếp, các lời giải đã gặp, số lần thử / quay lui – tính một lần cho mỗi k.
const cache = new WeakMap();
function scan(inf) {
  let r = cache.get(inf.cs);
  if (r) return r;
  const col = new Map();
  const solutions = [];
  let tries = 0;
  let backs = 0;
  for (let i = 0; i < inf.k; i++) {
    const s = inf.steps[i];
    if (s.t === 'try') { col.set(s.id, s.col); tries++; }
    else if (s.t === 'unplace') backs++;
    else if (s.t === 'solution') solutions.push(s.cols);
  }
  r = { col, solutions, tries, backs };
  cache.set(inf.cs, r);
  return r;
}
// Hình học bàn cờ trong vùng trái R (dùng chung cho vẽ và bấm chuột).
function board(R, N) {
  const listW = Math.min(230, (R.right - R.left) * 0.3);
  const cell = Math.floor(Math.min((R.bottom - R.top - 56) / N, (R.right - R.left - listW - 80) / N, 90));
  return { cell, bx: R.left + 56, by: R.top + 36 };
}
const why = (row, col, [r, c]) => (c === col ? 'cùng cột' : 'cùng đường chéo') + ` với hậu ở (${r}, ${c})`;

export const queensView = {
  id: 'queens',
  name: 'N quân hậu',
  size: { label: 'N', value: 4, options: [4, 5, 6, 7, 8].map((N) => ({ value: N, label: `N = ${N} (${calls(N, false)} lời gọi)` })) },
  sizeText: (N) => `N = ${N}`,
  toggle: { label: `Tìm mọi lời giải (khi N ≤ ${ALL_MAX})`, value: false, enabled: (N) => N <= ALL_MAX, note: `Chỉ bật được khi N ≤ ${ALL_MAX}: N lớn hơn thì cây quá nhiều lời gọi.` },
  code: (all) => (all ? CODE.queensAll : CODE.queens),
  codeTitle: (all) => (all ? 'Mã giả · N quân hậu (quay lui, mọi lời giải)' : 'Mã giả · N quân hậu (quay lui)'),
  badges: (all) => [['Kiểu', 'Quay lui'], ['Thời gian', 'O(N!) xấu nhất'], ['Bộ nhớ', 'O(N) ngăn xếp'], ...(all ? [['Chế độ', 'mọi lời giải']] : [])],
  steps: (N, all, first = -1) => [...queensSteps(N, { all, first })],
  /** Ô (row, col) dưới điểm (x, y) của vùng trái R, hoặc null. */
  cellAt(R, N, x, y) {
    const { cell, bx, by } = board(R, N);
    const row = Math.floor((y - by) / cell);
    const col = Math.floor((x - bx) / cell);
    return row >= 0 && row < N && col >= 0 && col < N ? { row, col } : null;
  },
  treeDepth: (N) => N + 1,
  capacity: (N) => ({ rects: N * N + 12, circles: N + 4 + DOTS_MAX }),

  left(ctx, R, inf) {
    const { scene, at, texts } = ctx;
    const { size: N, cs, steps, k, last, anim } = inf;
    const st = queensState(steps, k, N);
    const sc = scan(inf);
    const { cell, bx, by } = board(R, N);
    const cx = (c) => bx + (c + 0.5) * cell;
    const cy = (r) => by + (r + 0.5) * cell;
    const top = cs.stack.length ? ctx.callOf(cs.stack.at(-1)).args.row : -1; // hàng đang được xếp
    const end = k === steps.length && inf.toggle && sc.solutions.length > 0;
    if (end) st.cols.set(sc.solutions.at(-1)); // xong "mọi lời giải": bàn đã gỡ hết hậu, bày lại lời giải cuối
    const solved = end || last?.t === 'solution' || (!inf.toggle && sc.solutions.length > 0);
    // Ô bị khống chế bởi các hậu đã đặt (chỉ xét hàng bên dưới hậu: thuật toán đặt từ trên xuống).
    const hit = (r, c) => {
      for (let q = 0; q < r; q++) if (st.cols[q] >= 0 && (st.cols[q] === c || Math.abs(st.cols[q] - c) === r - q)) return true;
      return false;
    };

    // Viền bàn: 4 cạnh mỏng (một hình vuông to nằm dưới thì đường chéo của nó lộ qua khe giữa các ô).
    const B = N * cell;
    writeRectMark(scene.rects, at.nr++, bx - 3, by - 3, bx - 3, by - 3, B + 6, 3, COLOR.axis);
    writeRectMark(scene.rects, at.nr++, bx - 3, by + B, bx - 3, by + B, B + 6, 3, COLOR.axis);
    writeRectMark(scene.rects, at.nr++, bx - 3, by, bx - 3, by, 3, B, COLOR.axis);
    writeRectMark(scene.rects, at.nr++, bx + B, by, bx + B, by, 3, B, COLOR.axis);
    texts.push({ x: R.left, y: R.top - 2, text: `Bàn ${N}×${N}: không có 2 hậu cùng hàng, cùng cột, cùng đường chéo`, font: 'label', weight: 600, size: 14, baseline: 'top', align: 'left', color: COLOR.label });
    for (let r = 0; r < N; r++) {
      texts.push({ x: bx - 10, y: cy(r), text: String(r), font: 'mono', weight: r === top ? 700 : 400, size: 13, baseline: 'middle', align: 'right', color: r === top ? COLOR.accent : COLOR.axis });
      for (let c = 0; c < N; c++) {
        // Ô cờ hai màu nhạt; ô bị khống chế tô ĐỀU một màu san hô nhạt + dấu ×, không trộn với màu ô cờ.
        const attacked = st.cols[r] < 0 && hit(r, c);
        const base = (r + c) % 2 ? mixColor(COLOR.cellSide, COLOR.surface, 0.3) : mixColor(COLOR.cellSide, COLOR.surface, 0.8);
        const face = attacked ? mixColor(COLOR.surface, COLOR.accent, 0.2) : base;
        writeRectMark(scene.rects, at.nr++, bx + c * cell, by + r * cell, bx + c * cell, by + r * cell, cell, cell, face);
        if (attacked && cell >= 26) texts.push({ x: cx(c), y: cy(r), text: '×', font: 'label', size: Math.round(cell * 0.32), baseline: 'middle', color: COLOR.accent, alpha: 0.55 });
      }
    }
    for (let c = 0; c < N; c++) texts.push({ x: cx(c), y: by - 8, text: String(c), font: 'mono', size: 13, baseline: 'bottom', color: COLOR.axis });
    texts.push({ x: bx - 6, y: by - 8, text: 'hàng\\cột', font: 'label', size: 10, baseline: 'bottom', align: 'right', color: COLOR.muted });
    // Hàng đang xếp: mũi tên ▶ bên trái số hàng (bên phải bàn để dành cho danh sách lời giải).
    if (top >= 0 && top < N) texts.push({ x: bx - 28, y: cy(top), text: '▶', font: 'label', size: 11, baseline: 'middle', align: 'right', color: COLOR.accent });

    // Khung cam quanh ô đang thử.
    if (st.trying) {
      const x = bx + st.trying.col * cell;
      const y = by + st.trying.row * cell;
      const t = 3;
      const color = st.conflict ? COLOR.accent : COLOR.orange;
      writeRectMark(scene.rects, at.nr++, x, y, x, y, cell, t, color);
      writeRectMark(scene.rects, at.nr++, x, y + cell - t, x, y + cell - t, cell, t, color);
      writeRectMark(scene.rects, at.nr++, x, y, x, y, t, cell, color);
      writeRectMark(scene.rects, at.nr++, x + cell - t, y, x + cell - t, y, t, cell, color);
    }

    // Quân hậu: đế tròn nhạt (NetV.js) + ký hiệu ♛ to, màu mực đậm (Canvas 2D); xong thì chuyển xanh.
    // Hậu vừa đặt rơi từ trên xuống.
    const qr = cell * 0.42;
    const queen = (c, r, drop, { ghost = false } = {}) => {
      const ink = solved ? COLOR.green : COLOR.accentInk;
      writeCircleMark(scene.circles, at.nc++, cx(c), cy(r) - drop, cx(c), cy(r), qr, mixColor(COLOR.surface, ink, ghost ? 0.08 : 0.16));
      texts.push({ x: cx(c), y: cy(r) - drop + cell * 0.03, y1: cy(r) + cell * 0.03, text: '♛', font: 'label', size: Math.round(cell * 0.62), baseline: 'middle', color: ink, alpha: ghost ? 0.45 : 1 });
    };
    for (let r = 0; r < N; r++) {
      const c = st.cols[r];
      if (c < 0) continue;
      const drop = anim && last?.t === 'place' && last.row === r ? cell : 0;
      queen(c, r, drop);
    }

    // Hậu đầu người học đặt sẵn (bước 0, chưa chạy): quân mờ ở hàng 0.
    if (k === 0 && inf.first >= 0) queen(inf.first, 0, 0, { ghost: true });
    if (k === 0) texts.push({ x: bx, y: by + N * cell + 14, text: inf.first >= 0 ? `Hậu hàng 0 đặt sẵn ở cột ${inf.first} · bấm lại để bỏ` : 'Bấm một ô hàng 0 để đặt sẵn hậu đầu', font: 'label', size: 12, baseline: 'top', align: 'left', color: COLOR.muted });

    // Ô bị ăn: đường nối tới quân hậu ăn nó + bong bóng giải thích.
    if (st.conflict) {
      const { row, col, by: [r, c] } = st.conflict;
      // Đường nối = chuỗi chấm tròn: NetV.js vẽ cạnh (link) dưới các ô bàn cờ nên cạnh bị che,
      // còn hình tròn nằm trên ô. Chấm đi từ mép đế quân hậu tới ô đang thử.
      const x0 = cx(c), y0 = cy(r), x1 = cx(col), y1 = cy(row);
      const len = Math.hypot(x1 - x0, y1 - y0);
      const dots = Math.min(DOTS_MAX, Math.floor((len - qr) / 9));
      for (let i = 1; i <= dots; i++) {
        const t = (qr + i * 9) / len;
        writeCircleMark(scene.circles, at.nc++, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 2.2, COLOR.accent);
      }
      writeCircleMark(scene.circles, at.nc++, x1, y1, x1, y1, Math.max(4, cell * 0.12), COLOR.accent);
      const msg = `✗ bị ăn: ${why(row, col, [r, c])}`;
      const half = msg.length * 3.4 + 10; // ước nửa bề rộng bong bóng, để không tràn mép khung
      texts.push({ x: Math.max(R.left + half, cx(col)), y: cy(row) + cell * 0.5 + 16, text: msg, font: 'label', weight: 600, size: 12, color: COLOR.onAccent, box: { fill: COLOR.accent, padX: 8, padY: 4 } });
    } else if (st.trying && st.cols[st.trying.row] < 0) {
      texts.push({ x: cx(st.trying.col), y: cy(st.trying.row), text: '?', font: 'mono', weight: 700, size: Math.min(22, cell * 0.4), color: COLOR.orange });
    }

    // Danh sách lời giải đã gặp.
    const lx = bx + N * cell + 24;
    const ly = by + N * cell - 8;
    const shown = sc.solutions.slice(-6);
    texts.push({ x: lx, y: ly - shown.length * 20 - 22, text: `Lời giải đã tìm: ${sc.solutions.length}`, font: 'label', weight: 700, size: 13, baseline: 'top', align: 'left', color: sc.solutions.length ? COLOR.green : COLOR.axis });
    shown.forEach((cols, i) => {
      const no = sc.solutions.length - shown.length + i + 1;
      texts.push({ x: lx, y: ly - (shown.length - i) * 20, text: `#${no}  cột theo hàng: ${cols.join(' ')}`, font: 'mono', size: 12, baseline: 'top', align: 'left', color: COLOR.label });
    });
  },

  card(c, inf) {
    const { row } = c.args;
    if (row === inf.size) return `place(${row}) · đủ ${row} hậu → đúng`;
    const col = scan(inf).col.get(c.id);
    if (inf.cs.done.has(c.id)) return `place(${row}) → ${inf.cs.values.get(c.id) ? 'đúng' : 'sai'}`;
    return col === undefined ? `place(${row}) · chuẩn bị thử cột 0` : `place(${row}) · đang thử cột ${col}`;
  },
  node: (c) => (c.args.col < 0 ? '·' : String(c.args.col)),
  doneColor: (c, { cs }) => (cs.values.get(c.id) ? COLOR.green : mixColor(COLOR.accent, COLOR.muted, 0.5)),
  vars: (c, inf) => ({ row: c.args.row, col: scan(inf).col.get(c.id) ?? '–' }),

  start: (N, all, first = -1) => ({
    title: `Đặt ${N} quân hậu lên bàn ${N}×${N}`,
    text: `${first >= 0 ? `Hậu hàng 0 đặt sẵn ở cột ${first}: place(0) chỉ thử cột này. ` : ''}Hai hậu không được cùng hàng, cùng cột, cùng đường chéo. Mỗi lời gọi place(row) đặt hậu cho một hàng, thử cột 0 → ${N - 1}. Gặp ngõ cụt thì trả về SAI để hàng trên gỡ hậu và thử cột khác – đó là QUAY LUI.${all ? ' Chế độ "mọi lời giải": tìm được lời giải vẫn đi tiếp.' : ''}`,
  }),

  explain(s, inf) {
    const c = inf.callOf(s.id);
    const N = inf.size;
    if (s.t === 'call') {
      if (c.args.row === N) return { tag: 'Trường hợp dừng', title: `Gọi place(${N})`, text: `row = N = ${N}: cả ${N} hàng đã có hậu – tìm được một lời giải!`, tone: 'found' };
      return { tag: 'Gọi', title: `Gọi place(${c.args.row})`, text: c.args.row === 0 ? 'Bắt đầu từ hàng 0. Thử lần lượt từng cột.' : `Hậu ở hàng ${c.args.row - 1} đã đặt ở cột ${c.args.col}. Giờ xếp hàng ${c.args.row}: thử lần lượt từng cột.` };
    }
    if (s.t === 'try') return { tag: 'Thử ô', title: `Thử ô (${s.row}, ${s.col})`, text: 'Kiểm tra: có quân hậu nào ở các hàng trên cùng cột hoặc cùng đường chéo với ô này không?' };
    if (s.t === 'conflict') return { tag: 'Bị ăn', title: `Ô (${s.row}, ${s.col}) không an toàn`, text: `Ô này ${why(s.row, s.col, s.by)} (đường nối san hô). Bỏ qua, thử cột tiếp theo.` };
    if (s.t === 'place') return { tag: 'Đặt hậu', title: `Đặt hậu ở (${s.row}, ${s.col})`, text: `Ô an toàn → đặt hậu, rồi gọi place(${s.row + 1}) để xếp hàng tiếp. Các ô mờ san hô là ô hậu này khống chế.` };
    if (s.t === 'unplace') {
      return inf.toggle
        ? { tag: 'Quay lui', title: `Gỡ hậu ở (${s.row}, ${s.col})`, text: `Đã xét hết mọi cách xếp tiếp với hậu ở (${s.row}, ${s.col}). Gỡ hậu để thử cột kế tiếp, tìm thêm lời giải.` }
        : { tag: 'Quay lui', title: `Gỡ hậu ở (${s.row}, ${s.col})`, text: `place(${s.row + 1}) trả về SAI: với hậu ở (${s.row}, ${s.col}) không xếp tiếp được. Gỡ hậu (quay lui) và thử cột kế tiếp.` };
    }
    if (s.t === 'solution') return { tag: 'Lời giải', tone: 'found', title: `Lời giải: cột theo hàng ${s.cols.join(' ')}`, text: `Cả ${N} hậu đứng yên ổn. Quân hậu chuyển xanh.` };
    if (s.t === 'return' && s.base) return { tag: 'Trường hợp dừng', tone: 'found', title: `place(${N}) trả về ĐÚNG`, text: `Đủ ${N} hậu. Báo ĐÚNG lên place(${N - 1}); thẻ place(${N}) rút khỏi ngăn xếp.` };
    if (s.t === 'return') {
      const row = c.args.row;
      if (s.value) return { tag: 'Trả về', title: `place(${row}) trả về ĐÚNG`, text: inf.toggle ? `Nhánh dưới hàng ${row} có lời giải. Báo lên hàng trên.` : 'Đã có lời giải → báo ngược lên tới place(0), không thử thêm.' };
      return { tag: 'Ngõ cụt', title: `place(${row}) trả về SAI`, text: `Hàng ${row} không còn cột nào an toàn. Báo SAI lên place(${row - 1}) để nó gỡ hậu ở hàng ${row - 1} và thử cột khác.` };
    }
    return null;
  },

  counters(inf) {
    const sc = scan(inf);
    return { 'Lần thử ô': sc.tries, 'Lần quay lui': sc.backs, 'Lời giải': sc.solutions.length };
  },

  summary(inf) {
    const sc = scan(inf);
    const N = inf.size;
    return inf.toggle
      ? { title: `Xong: N = ${N} có ${sc.solutions.length} lời giải`, text: `${inf.cs.called} lời gọi, ${sc.tries} lần thử ô, ${sc.backs} lần quay lui. Quay lui cắt bỏ sớm các nhánh hỏng nên không phải thử hết ${N}^${N} cách đặt.` }
      : { title: `Xong: tìm được lời giải sau ${inf.cs.called} lời gọi`, text: `${sc.tries} lần thử ô, ${sc.backs} lần quay lui. Nút san hô nhạt trên cây là nhánh trả về SAI (ngõ cụt).${N <= ALL_MAX ? ' Bật "Tìm mọi lời giải" để đi hết cây.' : ''}` };
  },
};
