// Bài Đồ thị – chế độ ĐỒ THỊ NHỎ (cả 4 thuật toán). 8 đỉnh A–H (tối đa 16), cạnh vô hướng nặng 1–9.
// Người học: kéo đỉnh để dời, nối cạnh mới, xóa đỉnh / cạnh, bấm đúp chỗ trống để thêm đỉnh, bấm số trên cạnh
// để tăng trọng số (9 → 1). Đồ thị mẫu có cạnh B–C nặng 1: Dijkstra gặp B qua A (d = 4) rồi SỬA thành 3 qua C.
// NetV.js vẽ đỉnh (circles) và cạnh (links nối hai circle); Canvas 2D vẽ chữ cái, trọng số, d = … dưới đỉnh.
import { COLOR } from '../../core/theme.js';
import { createDoubleTap } from '../../core/interaction.js';
import { writeCircleMark, writeLinkMark } from '../../render/hybrid.js';
import { mixColor } from '../../render/block.js';
import { edgeGraph } from '../../dsa/cpu/graph.js';

const MAX_NODES = 16;
const MIN_NODES = 2;
const R_NODE = 18;
const PAD = 34; // lề trong khung để đỉnh không chạm mép
const LETTERS = 'ABCDEFGHIJKLMNOP';
const TOOLS = [
  { value: 'move', label: 'Dời đỉnh' },
  { value: 'link', label: 'Nối cạnh (kéo từ đỉnh sang đỉnh)' },
  { value: 'erase', label: 'Xóa đỉnh / cạnh' },
];
const SAMPLE = {
  nodes: [[0.04, 0.45], [0.27, 0.1], [0.27, 0.8], [0.5, 0.45], [0.73, 0.1], [0.73, 0.8], [0.96, 0.45], [0.5, 1]],
  edges: [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 7, 9], [1, 4, 7], [3, 4, 2], [3, 5, 6], [3, 6, 9], [4, 6, 3], [5, 6, 1], [7, 5, 2]],
  source: 'A',
  target: 'G',
};
const KEY = { bfs: (d) => `cách ${d}`, dfs: (d) => `sâu ${d}`, dijkstra: (d) => `d = ${d}`, prim: (d) => `khóa ${d}` };

export function createNetView({ ask } = {}) {
  let nodes = []; // { name, x, y } với x, y trong 0..1
  let edges = []; // { a, b, w } – a, b là chỉ số trong nodes
  let sourceName = 'A';
  let targetName = 'G'; // '' = không có đích
  let tool = 'move';
  let graph = null;
  let drag = null; // { what: 'move' | 'link', v, x, y, moved }
  let selS = null;
  let selT = null;
  const isDouble = createDoubleTap();

  const indexOf = (name) => nodes.findIndex((p) => p.name === name);
  const freeName = () => [...LETTERS].find((c) => indexOf(c) < 0);

  function load({ nodes: ns, edges: es, source, target }) {
    nodes = ns.map(([x, y], i) => ({ name: LETTERS[i], x, y }));
    edges = es.map(([a, b, w]) => ({ a, b, w }));
    sourceName = source;
    targetName = target;
    changed();
  }

  // Ngẫu nhiên 8–10 đỉnh trên lưới 4 × 3 ô (mỗi ô một đỉnh, lệch chút ít), nối thành cây theo khoảng cách
  // gần nhất rồi thêm vài cạnh ngắn → luôn liên thông, ít cạnh cắt nhau.
  function random(rand = Math.random) {
    const cells = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cells.push([c, r]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const n = 8 + Math.floor(rand() * 3);
    const raw = cells.slice(0, n).map(([c, r]) => [c + 0.3 + rand() * 0.4, r + 0.3 + rand() * 0.4]); // lệch ít → đỉnh không sát nhau
    const span = (k) => [Math.min(...raw.map((p) => p[k])), Math.max(...raw.map((p) => p[k]))];
    const [x0, x1] = span(0);
    const [y0, y1] = span(1);
    const pts = raw.map(([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)]).sort((p, q) => p[0] - q[0]); // giãn ra kín khung
    const len = (i, j) => Math.hypot((pts[i][0] - pts[j][0]) * 1.6, pts[i][1] - pts[j][1]);
    const has = new Set();
    const es = [];
    const add = (a, b) => { const id = a < b ? `${a},${b}` : `${b},${a}`; if (!has.has(id)) { has.add(id); es.push([a, b, 1 + Math.floor(rand() * 9)]); } };
    const inTree = [0];
    while (inTree.length < n) { // cây khung theo khoảng cách Euclid (giống Prim) → liên thông
      let best = null;
      for (const a of inTree) for (let b = 0; b < n; b++) if (!inTree.includes(b) && (!best || len(a, b) < best[2])) best = [a, b, len(a, b)];
      add(best[0], best[1]);
      inTree.push(best[1]);
    }
    const extra = 3 + Math.floor(rand() * 3);
    const pairs = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) pairs.push([a, b, len(a, b)]);
    pairs.sort((p, q) => p[2] - q[2]);
    for (const [a, b] of pairs) { if (es.length >= n - 1 + extra) break; add(a, b); }
    load({ nodes: pts, edges: es, source: 'A', target: LETTERS[n - 1] });
  }

  // Dữ liệu đổi: tính lại đồ thị, giữ đầu / đích hợp lệ, cập nhật hai ô chọn.
  function changed() {
    graph = null;
    if (indexOf(sourceName) < 0) sourceName = nodes[0].name; // xóa mất đỉnh đầu → về đỉnh đầu tiên
    if (targetName && (indexOf(targetName) < 0 || targetName === sourceName)) targetName = ''; // xóa mất đích → không có đích
    fillSelects();
  }
  function fillSelects() {
    const fill = (label, options, value) => {
      const sel = label?.querySelector('select');
      if (!sel) return;
      sel.replaceChildren(...options.map((o) => Object.assign(document.createElement('option'), { value: o.value, textContent: o.label })));
      sel.value = value;
    };
    const names = nodes.map((p) => ({ value: p.name, label: p.name }));
    fill(selS, names, sourceName);
    fill(selT, [{ value: '', label: 'không (đi hết)' }, ...names.filter((o) => o.value !== sourceName)], targetName);
  }
  load(SAMPLE);

  function layout(R) {
    const w = R.right - R.left - 2 * PAD;
    const h = R.bottom - R.top - 2 * PAD - 18; // chừa chỗ chữ "d = …" dưới đỉnh thấp nhất
    return { w, h, x: (p) => R.left + PAD + p.x * w, y: (p) => R.top + PAD + p.y * h };
  }
  function nodeAt(R, x, y) {
    const L = layout(R);
    let best = -1;
    let bestD = R_NODE + 6;
    nodes.forEach((p, i) => { const d = Math.hypot(L.x(p) - x, L.y(p) - y); if (d < bestD) { bestD = d; best = i; } });
    return best;
  }
  function edgeAt(R, x, y) {
    const L = layout(R);
    return edges.findIndex((e) => {
      const mx = (L.x(nodes[e.a]) + L.x(nodes[e.b])) / 2;
      const my = (L.y(nodes[e.a]) + L.y(nodes[e.b])) / 2;
      return Math.abs(mx - x) <= 13 && Math.abs(my - y) <= 12;
    });
  }

  function removeNode(v) {
    nodes.splice(v, 1);
    edges = edges.filter((e) => e.a !== v && e.b !== v).map((e) => ({ a: e.a > v ? e.a - 1 : e.a, b: e.b > v ? e.b - 1 : e.b, w: e.w }));
  }

  return {
    id: 'net',
    name: 'Đồ thị nhỏ',
    algos: ['bfs', 'dfs', 'dijkstra', 'prim'],
    n: () => nodes.length,
    graph: () => (graph ??= edgeGraph(nodes.length, edges)),
    source: () => indexOf(sourceName),
    target: () => (targetName ? indexOf(targetName) : -1),
    label: (v) => nodes[v]?.name ?? '?',
    sizeText: () => `đồ thị ${nodes.length} đỉnh, ${edges.length} cạnh`,
    capacity: () => ({ rects: 4, circles: 2 * MAX_NODES + 4 + MAX_NODES * (MAX_NODES - 1), links: (MAX_NODES * (MAX_NODES - 1)) / 2 + 2 }),

    controls(c, onData) {
      const els = [
        c.select('Chuột', TOOLS, tool, (value) => { tool = value; }),
        (selS = c.select('Đỉnh đầu (S)', [], sourceName, (value) => { sourceName = value; changed(); onData(); })),
        (selT = c.select('Đỉnh đích (Đ)', [], targetName, (value) => { targetName = value; changed(); onData(); })),
        c.button('Đồ thị mẫu', () => { load(SAMPLE); onData(); }),
        c.button('Ngẫu nhiên', () => { random(); onData(); }),
        c.note(`Bấm đúp chỗ trống: thêm đỉnh (tối đa ${MAX_NODES}). Bấm số trên cạnh: tăng trọng số (9 → 1); bấm đúp để gõ số. Prim không cần đích.`),
      ];
      fillSelects();
      return els;
    },

    /** 'down' | 'move' | 'up' → 'commit' (đồ thị đổi: chạy lại), 'redraw' (chỉ vẽ lại) hoặc null. */
    pointer(kind, x, y, R) {
      const L = layout(R);
      if (kind === 'down') {
        const v = nodeAt(R, x, y);
        const e = v < 0 ? edgeAt(R, x, y) : -1;
        const dbl = isDouble(x, y, performance.now());
        if (tool === 'erase') {
          if (v >= 0 && nodes.length > MIN_NODES) { removeNode(v); changed(); return 'commit'; }
          if (e >= 0) { edges.splice(e, 1); changed(); return 'commit'; }
          return null;
        }
        if (e >= 0 && dbl && ask) {
          // Bấm đúp: lần bấm thứ nhất đã +1 → trả lại giá trị cũ rồi mở ô gõ 1–9.
          const edge = edges[e];
          edge.w = edge.w === 1 ? 9 : edge.w - 1;
          changed();
          ask(x, y - 28, { value: edge.w, min: 1, max: 9, hint: `Trọng số ${nodes[edge.a].name}–${nodes[edge.b].name}: 1–9 · Enter lưu, Esc bỏ`, apply: (w) => { edge.w = w; changed(); } });
          return 'commit';
        }
        if (e >= 0) { edges[e].w = edges[e].w % 9 + 1; changed(); return 'commit'; }
        if (v >= 0) { drag = { what: tool, v, x, y, moved: false }; return null; }
        const inside = x >= R.left && x <= R.right && y >= R.top && y <= R.bottom;
        if (dbl && inside && nodes.length < MAX_NODES) {
          const clamp = (t) => Math.min(1, Math.max(0, t));
          nodes.push({ name: freeName(), x: clamp((x - R.left - PAD) / L.w), y: clamp((y - R.top - PAD) / L.h) });
          changed();
          return 'commit';
        }
        return null;
      }
      if (!drag) return null;
      if (kind === 'move') {
        drag.x = x;
        drag.y = y;
        drag.moved = true;
        if (drag.what === 'move') {
          const p = nodes[drag.v];
          p.x = Math.min(1, Math.max(0, (x - R.left - PAD) / L.w));
          p.y = Math.min(1, Math.max(0, (y - R.top - PAD) / L.h));
        }
        return 'redraw';
      }
      const d = drag; // 'up'
      drag = null;
      if (d.what === 'link') {
        const b = nodeAt(R, x, y);
        const a = d.v;
        if (b >= 0 && b !== a && !edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) {
          const len = Math.hypot(L.x(nodes[a]) - L.x(nodes[b]), L.y(nodes[a]) - L.y(nodes[b]));
          edges.push({ a, b, w: Math.min(9, Math.max(1, Math.round(len / 60))) }); // cạnh dài thì nặng hơn
          changed();
          return 'commit';
        }
        return 'redraw'; // bỏ đường nối tạm
      }
      return null;
    },

    anchor(v, R) {
      const L = layout(R);
      return { x: L.x(nodes[v]), y: L.y(nodes[v]), r: R_NODE };
    },

    write(ctx, R, { st, algo, last }) {
      const { scene, at, texts } = ctx;
      const L = layout(R);
      const s = indexOf(sourceName);
      const t = algo === 'prim' ? -1 : this.target();
      const doneFace = mixColor(COLOR.green, COLOR.cellSide, 0.35);
      texts.push({ x: R.left, y: R.top - 24, text: `${this.sizeText()} · S = ${sourceName}${t >= 0 ? ` → Đ = ${targetName}` : algo === 'prim' ? ' · Prim: không cần đích' : ' · chưa chọn đích'} · số trên cạnh = trọng số${algo === 'bfs' || algo === 'dfs' ? ' (BFS, DFS không để ý)' : ''}`, font: 'label', size: 12, baseline: 'top', align: 'left', color: COLOR.axis });

      // Vòng S / Đ vẽ TRƯỚC (to hơn đỉnh) → thành viền quanh đỉnh.
      for (const [v, color] of [[s, COLOR.primary], [t, COLOR.accentInk]]) {
        if (v < 0) continue;
        writeCircleMark(scene.circles, at.nc++, L.x(nodes[v]), L.y(nodes[v]), L.x(nodes[v]), L.y(nodes[v]), R_NODE + 5, color);
      }
      const idx = new Int32Array(nodes.length);
      nodes.forEach((p, v) => {
        const state = st.state[v];
        const face = state === 1 ? COLOR.orange : state === 2 ? COLOR.accent : state === 3 ? doneFace : COLOR.grid; // cellSide ở chủ đề tối gần trùng nền
        idx[v] = at.nc;
        writeCircleMark(scene.circles, at.nc++, L.x(p), L.y(p), L.x(p), L.y(p), R_NODE, face);
        texts.push({ x: L.x(p), y: L.y(p), text: p.name, font: 'label', weight: 700, size: 15, color: state === 1 || state === 2 ? COLOR.onAccent : COLOR.label });
        const d = st.dist[v];
        const showInf = (algo === 'dijkstra' || algo === 'prim') && !Number.isFinite(d);
        if (Number.isFinite(d) || showInf) {
          texts.push({ x: L.x(p), y: L.y(p) + R_NODE + 11, text: showInf ? (algo === 'prim' ? 'khóa ∞' : 'd = ∞') : KEY[algo](d), font: 'mono', size: 11, weight: state === 2 ? 700 : 400, color: showInf ? COLOR.muted : COLOR.label, box: { fill: COLOR.surface, stroke: COLOR.surface, lineWidth: 0, padX: 3, padY: 1 } });
        }
      });
      for (const [v, name, color] of [[s, 'S', COLOR.primary], [t, 'Đ', COLOR.accentInk]]) {
        if (v >= 0) texts.push({ x: L.x(nodes[v]) - R_NODE - 12, y: L.y(nodes[v]) - R_NODE + 2, text: name, font: 'label', weight: 700, size: 13, color });
      }

      // Cạnh: thường xám mảnh; cạnh cha đậm hơn; đường đi đỏ sẫm; cây Prim xanh. Trọng số trong hộp giữa cạnh.
      const onPath = new Set();
      if (st.path) for (let i = 1; i < st.path.length; i++) onPath.add(`${Math.min(st.path[i - 1], st.path[i])},${Math.max(st.path[i - 1], st.path[i])}`);
      const lastEdge = last && last.from >= 0 ? `${Math.min(last.from, last.v)},${Math.max(last.from, last.v)}` : '';
      for (const e of edges) {
        const id = `${Math.min(e.a, e.b)},${Math.max(e.a, e.b)}`;
        const parentEdge = st.parent[e.b] === e.a || st.parent[e.a] === e.b;
        const tree = algo === 'prim' && ((st.parent[e.b] === e.a && st.state[e.b] >= 2) || (st.parent[e.a] === e.b && st.state[e.a] >= 2));
        let color = COLOR.grid;
        let width = 2;
        if (onPath.has(id)) { color = COLOR.accentInk; width = 5; }
        else if (tree) { color = COLOR.green; width = 5; }
        else if (parentEdge) { color = COLOR.axis; width = 3; }
        // NetV.js vẽ cạnh ĐÈ lên đỉnh → cạnh nối hai hình tròn tí hon trong suốt nằm ở MÉP hai đỉnh.
        const ax = L.x(nodes[e.a]);
        const ay = L.y(nodes[e.a]);
        const bx = L.x(nodes[e.b]);
        const by = L.y(nodes[e.b]);
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const ux = ((bx - ax) / len) * R_NODE;
        const uy = ((by - ay) / len) * R_NODE;
        const end0 = at.nc;
        writeCircleMark(scene.circles, at.nc++, ax + ux, ay + uy, ax + ux, ay + uy, 0.5, color, 0);
        writeCircleMark(scene.circles, at.nc++, bx - ux, by - uy, bx - ux, by - uy, 0.5, color, 0);
        if (len > 2 * R_NODE) writeLinkMark(scene.links, ctx.nl++, end0, end0 + 1, width, color);
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const hot = id === lastEdge;
        texts.push({ x: mx, y: my, text: String(e.w), font: 'mono', size: 12, weight: hot ? 700 : 400, color: COLOR.label, box: { fill: COLOR.surface, stroke: hot ? COLOR.accent : COLOR.grid, lineWidth: hot ? 2 : 1, padX: 5, padY: 2 } });
      }

      // Đang kéo để nối cạnh: đường tạm từ đỉnh tới con trỏ (một hình tròn rất nhỏ ở con trỏ làm đầu cạnh).
      if (drag?.what === 'link' && drag.moved) {
        const tip = at.nc;
        writeCircleMark(scene.circles, at.nc++, drag.x, drag.y, drag.x, drag.y, 3, COLOR.accent);
        writeLinkMark(scene.links, ctx.nl++, idx[drag.v], tip, 2, COLOR.accent);
      }
    },
  };
}
