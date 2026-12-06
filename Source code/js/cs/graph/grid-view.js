// Bài Đồ thị – chế độ LƯỚI (BFS, DFS, Dijkstra). Mỗi ô là một đỉnh, đi 4 hướng; ô tường không đi được,
// đi VÀO ô bùn tốn 5 (chỉ Dijkstra để ý). Người học rê chuột vẽ tường / bùn, kéo S (đầu) và Đ (đích).
// Lưới mẫu: một bức tường giữa có 2 khe; khe dưới ngắn hơn nhưng lầy bùn → BFS chui khe dưới (ít bước nhất),
// Dijkstra vòng khe trên (ít chi phí nhất), DFS đi lòng vòng – đổi thuật toán trên cùng lưới là thấy khác nhau.
// NetV.js vẽ mọi ô (rects) và hai vòng S / Đ (circles); Canvas 2D vẽ số trong ô khi ô đủ to.
import { COLOR } from '../../core/theme.js';
import { cellAt } from '../../core/hit-test.js';
import { writeCircleMark, writeRectMark } from '../../render/hybrid.js';
import { mixColor } from '../../render/block.js';
import { gridGraph, mazeWalls, MUD_COST } from '../../dsa/cpu/graph.js';

const SIZES = [[16, 10], [32, 20], [64, 40], [128, 80]]; // [cột, hàng]
const NUMBER_MIN = 22; // ô ≥ 22 px mới ghi số
const TOOLS = [
  { value: 'wall', label: 'Tường' },
  { value: 'mud', label: `Bùn (đi vào tốn ${MUD_COST})` },
  { value: 'erase', label: 'Tẩy' },
];

export function createGridView() {
  let cols = 16;
  let rows = 10;
  let walls;
  let mud;
  let s = 0;
  let t = 0;
  let tool = 'wall';
  let graph = null;
  let drag = null; // { what: 's' | 't' | 'paint', changed }
  const n = () => cols * rows;
  const id = (r, c) => r * cols + c;

  // Lưới mẫu (tỉ lệ theo cỡ): tường giữa có khe trên và khe dưới; bùn lấp khe dưới.
  function preset() {
    walls = new Uint8Array(n());
    mud = new Uint8Array(n());
    const mid = Math.floor(cols / 2);
    const gap = Math.max(2, Math.round(rows * 0.2));
    for (let r = gap; r < rows - gap; r++) walls[id(r, mid)] = 1;
    const mw = Math.max(2, Math.round(cols * 0.15));
    for (let r = rows - gap; r < rows; r++) for (let c = mid - mw; c <= mid + mw; c++) mud[id(r, c)] = 1;
    s = id(rows - gap - 1, Math.max(1, Math.round(cols * 0.12)));
    t = id(rows - gap - 1, cols - 1 - Math.max(1, Math.round(cols * 0.12)));
    graph = null;
  }
  function maze() {
    walls = mazeWalls(cols, rows);
    mud = new Uint8Array(n());
    s = 0;
    t = n() - 1;
    graph = null;
  }
  preset();

  function layout(R) {
    const cs = Math.max(2, Math.floor(Math.min((R.right - R.left) / cols, (R.bottom - R.top) / rows)));
    return { cs, left: R.left + Math.floor((R.right - R.left - cs * cols) / 2), top: R.top, cellSize: cs, cols, rows };
  }

  function paint(v) {
    if (v === s || v === t) return false; // bút không đè lên S, Đ
    const before = walls[v] * 2 + mud[v];
    walls[v] = tool === 'wall' ? 1 : 0;
    mud[v] = tool === 'mud' ? 1 : 0;
    return walls[v] * 2 + mud[v] !== before;
  }

  return {
    id: 'grid',
    name: 'Lưới',
    algos: ['bfs', 'dfs', 'dijkstra'],
    n,
    graph: () => (graph ??= gridGraph({ cols, rows, walls, mud })),
    source: () => s,
    target: () => t,
    label: (v) => `(${Math.floor(v / cols)}, ${v % cols})`,
    sizeText: () => `lưới ${rows}×${cols}`,
    capacity: () => ({ rects: 3 * n() + 8, circles: 4, links: 0 }),

    /** Tạo nút điều khiển; trả về danh sách phần tử để bài ẩn / hiện theo chế độ. onData(): dữ liệu đổi. */
    controls(c, onData) {
      return [
        c.select('Cỡ lưới', SIZES.map(([cc, rr]) => ({ value: `${cc}x${rr}`, label: `${rr} × ${cc} = ${(rr * cc).toLocaleString('vi-VN')} ô` })), `${cols}x${rows}`, (value) => {
          [cols, rows] = value.split('x').map(Number);
          preset();
          onData();
        }),
        c.select('Bút vẽ', TOOLS, tool, (value) => { tool = value; }),
        c.button('Lưới mẫu', () => { preset(); onData(); }),
        c.button('Mê cung', () => { maze(); onData(); }),
        c.button('Xóa tường, bùn', () => { walls.fill(0); mud.fill(0); graph = null; onData(); }),
        c.note('Rê chuột trên lưới để vẽ bằng bút đang chọn; kéo S (đầu) hoặc Đ (đích) để dời.'),
      ];
    },

    /** Chuột: 'down' | 'move' | 'up'. Trả về 'live' (vẽ lại ngay), 'commit' (ghi lại bước) hoặc null. */
    pointer(kind, x, y, R) {
      const hit = cellAt(layout(R), x, y);
      const v = hit ? id(hit.row, hit.col) : -1;
      if (kind === 'down') {
        if (v < 0) return null;
        drag = { what: v === s ? 's' : v === t ? 't' : 'paint', changed: false };
        if (drag.what === 'paint') drag.changed = paint(v);
        if (drag.changed) graph = null;
        return 'live';
      }
      if (!drag) return null;
      if (kind === 'move') {
        if (v < 0) return null;
        if (drag.what === 'paint') { if (paint(v)) { drag.changed = true; graph = null; return 'live'; } return null; }
        if (walls[v] || v === s || v === t) return null;
        if (drag.what === 's') s = v; else t = v;
        drag.changed = true;
        return 'live';
      }
      const changed = drag.changed; // 'up'
      drag = null;
      return changed ? 'commit' : null;
    },

    anchor(v, R) {
      const L = layout(R);
      return { x: L.left + (v % cols + 0.5) * L.cs, y: L.top + (Math.floor(v / cols) + 0.5) * L.cs, r: L.cs / 2 };
    },

    write(ctx, R, { st, algo }) {
      const { scene, at, texts } = ctx;
      const L = layout(R);
      const { cs } = L;
      const gap = cs >= 8 ? 1 : 0;
      const onPath = new Set(st.path ?? []);
      const base = COLOR.grid; // ô chưa gặp: sáng gần như cellSide, tối vẫn thấy được (cellSide tối ≈ nền)
      const mudFace = mixColor(COLOR.cellSide, COLOR.orange, 0.45);
      const mudDot = mixColor(COLOR.orange, COLOR.axis, 0.5);
      const doneFace = mixColor(COLOR.green, COLOR.cellSide, 0.35);
      const showMud = algo === 'dijkstra';
      texts.push({ x: R.left, y: R.top - 24, text: `${this.sizeText()} · S ${this.label(s)} → Đ ${this.label(t)} · ô tường đậm, ô bùn nâu nhạt${showMud ? ` (đi vào tốn ${MUD_COST})` : ' (BFS, DFS coi như ô thường)'}`, font: 'label', size: 12, baseline: 'top', align: 'left', color: COLOR.axis });
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = id(r, c);
          const x = L.left + c * cs;
          const y = L.top + r * cs;
          const state = st.state[v];
          let face = walls[v] ? COLOR.axis : mud[v] ? mudFace : base;
          if (!walls[v] && state === 1) face = COLOR.orange;
          else if (!walls[v] && state === 2) face = COLOR.accent;
          else if (!walls[v] && state === 3) face = mud[v] ? mixColor(doneFace, COLOR.orange, 0.35) : doneFace;
          writeRectMark(scene.rects, at.nr++, x + gap, y + gap, x + gap, y + gap, cs - gap, cs - gap, face);
          if (mud[v] && cs >= 6) {
            const m = cs * 0.28;
            writeRectMark(scene.rects, at.nr++, x + (cs - m) / 2, y + (cs - m) / 2, x + (cs - m) / 2, y + (cs - m) / 2, m, m, mudDot);
          }
          if (onPath.has(v) && v !== s && v !== t) {
            const p = cs >= 6 ? cs * 0.5 : cs;
            writeRectMark(scene.rects, at.nr++, x + (cs - p) / 2, y + (cs - p) / 2, x + (cs - p) / 2, y + (cs - p) / 2, p, p, COLOR.accentInk);
          }
          if (cs >= NUMBER_MIN && state > 0 && v !== s && v !== t && Number.isFinite(st.dist[v]) && !onPath.has(v)) {
            texts.push({ x: x + cs / 2, y: y + cs / 2, text: String(st.dist[v]), font: 'mono', size: Math.min(13, cs * 0.4), weight: state === 2 ? 700 : 400, color: state === 2 || state === 1 ? COLOR.onAccent : COLOR.label });
          }
        }
      }
      for (const [v, color, name] of [[s, COLOR.primary, 'S'], [t, COLOR.accentInk, 'Đ']]) {
        const a = this.anchor(v, R);
        writeCircleMark(scene.circles, at.nc++, a.x, a.y, a.x, a.y, Math.max(3, cs * 0.4), color);
        if (cs >= 14) texts.push({ x: a.x, y: a.y, text: name, font: 'label', weight: 700, size: Math.min(14, cs * 0.5), color: COLOR.onAccent });
      }
    },
  };
}
