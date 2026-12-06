// Đồ thị – bài 4 của đồ án: BFS, DFS, Dijkstra, Prim (06/12/2026, theo Documents/ke-hoach/THIET_KE_DO_THI.md
// và KE_HOACH_DO_THI.md). Mỗi thuật toán chỉ thêm MỘT ý mới so với cái trước:
//   BFS (hàng đợi, lan từng lớp) → DFS (ngăn xếp, đi sâu rồi quay lui) → Dijkstra (heap, cạnh có trọng số)
//   → Prim (heap, cây khung nhỏ nhất – cùng khung mã với Dijkstra, chỉ đổi khóa).
//
// Hai chế độ (mỗi chế độ một file "view" trong js/cs/graph/):
//   - Lưới (grid-view.js): BFS, DFS, Dijkstra; rê chuột vẽ tường / bùn, kéo S và Đ.
//   - Đồ thị nhỏ (net-view.js): cả 4 thuật toán; thêm / nối / xóa đỉnh, đổi trọng số.
// Khung vẽ: trái 70 % là lưới hoặc đồ thị; phải 30 % là hàng đợi / ngăn xếp / heap (graph/ds-view.js) – cùng
// chỗ với ngăn xếp lời gọi của bài Đệ quy. Màu chung: xám chưa gặp, cam đang chờ, san hô đang xét, xanh xong.
// Mọi bước được ghi lại (js/dsa/cpu/graph.js) → tua tới / lùi bước nào cũng được; trạng thái ở bước k tính lại
// bằng graphState.
//
// Một VIEW là object: { id, name, algos, n(), graph(), source(), target(), label(v), sizeText(), capacity(),
//   controls(c, onData) → [phần tử], pointer(kind, x, y, R, event) → 'live' | 'redraw' | 'commit' | null, anchor(v, R),
//   write(ctx, R, { st, algo, last }) }.
//
// CÁCH VẼ như các bài khác: thư viện NetV.js [3] vẽ ô, đỉnh, cạnh (WebGL 2), Canvas 2D vẽ chữ, PixiJS chỉ làm
// giao diện và nhận sự kiện chuột.
import { COLOR } from '../core/theme.js';
import { createPlayback } from '../core/playback.js';
import { MARK_FLOATS, createHybridRenderer, createScene } from '../render/hybrid.js';
import { createCpuPart } from '../render/cpu-part.js';
import { createNetVPart } from '../render/netv-part.js';
import { CODE, GRAPH_ALGOS, STEP_GRAPHS, graphState } from '../dsa/cpu/graph.js';
import { DS, dsCapacity, writeDs } from './graph/ds-view.js';
import { createGridView } from './graph/grid-view.js';
import { createNetView } from './graph/net-view.js';
import { openValueInput, parseIntIn } from '../core/value-input.js';

const BASE_RATE = 2; // bước mỗi giây ở 1× (lưới lớn nhân thêm theo số bước)
const BADGES = {
  bfs: [['Thời gian', 'O(V + E)'], ['Bộ nhớ', 'O(V)'], ['Cấu trúc', 'hàng đợi']],
  dfs: [['Thời gian', 'O(V + E)'], ['Bộ nhớ', 'O(V + E)'], ['Cấu trúc', 'ngăn xếp']],
  dijkstra: [['Thời gian', 'O((V + E) log V)'], ['Trọng số', '≥ 0'], ['Cấu trúc', 'heap']],
  prim: [['Thời gian', 'O((V + E) log V)'], ['Kết quả', 'cây khung nhỏ nhất'], ['Cấu trúc', 'heap']],
};
const KEY_TEXT = {
  bfs: (k) => `cách S ${k}`,
  dfs: (k) => `sâu ${k}`,
  dijkstra: (k) => `: d = ${k}`,
  prim: (k) => `: khóa ${k}`,
};
const pathCost = (g, path) => {
  let sum = 0;
  for (let i = 1; i < path.length; i++) sum += g.adj[path[i - 1]].find((e) => e.to === path[i]).w;
  return sum;
};

export function mount({ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }) {
  const renderer = createHybridRenderer({ gpuPart: createNetVPart(createNetVLayer()), cpuPart: createCpuPart(create2DLayer().ctx) });
  let scene = createScene({ rects: 64, circles: 64, links: 64 });
  let size = { width, height };
  // View hỏi một số nguyên (vd. trọng số cạnh): ô nhập nổi tại (x, y); lưu → apply(v) rồi chạy lại từ bước 0.
  const ask = (x, y, { value, min, max, hint, apply }) => openValueInput({
    canvas: app.canvas, x, y, value, hint,
    onCommit: (text) => {
      const r = parseIntIn(text, min, max);
      if (r.error) return r.error;
      apply(r.value);
      onData();
      return null;
    },
  });
  const views = { grid: createGridView(), net: createNetView({ ask }) };
  let mode = 'grid';
  let algo = 'bfs';
  let steps = [];
  let k = 0;
  let acc = 0;
  let timeline = null;
  let clock = 0;
  let lastPanelAt = -1;
  let lastStatsAt = -1;
  let compare = null; // kết quả của các thuật toán khác trên cùng dữ liệu (tính khi xong)

  const view = () => views[mode];
  const meta = () => GRAPH_ALGOS.find((a) => a.id === algo);
  const finished = () => k === steps.length;
  const last = () => (k > 0 ? steps[k - 1] : null);
  const L = (v) => view().label(v);
  const state = () => graphState(steps, k, view().n(), meta().ds);
  const goal = () => (algo === 'prim' ? -1 : view().target());
  const unit = () => (mode === 'grid' ? 'ô' : 'đỉnh'); // lời giải thích: lưới nói "ô", đồ thị nhỏ nói "đỉnh"

  function frame() {
    const W = size.width;
    const H = size.height;
    const split = W * 0.7;
    return {
      left: { left: 16, right: split - 8, top: 96, bottom: H - 28 },
      ds: { left: split + 8, right: W - 16, top: 112, bottom: H - 28 },
    };
  }

  // ---- Dựng cảnh ----
  function bubbleText(s, st) {
    if (!s) return null;
    const dFrom = s.from >= 0 ? st.dist[s.from] : 0;
    switch (s.t) {
      case 'pop':
        if (algo === 'bfs') return `lấy ra · cách S ${s.key} bước`;
        if (algo === 'dfs') return `lấy ra · đi sâu từ đây`;
        if (algo === 'dijkstra') return `lấy ra · d = ${s.key} là chắc chắn`;
        return s.from >= 0 ? `vào cây · cạnh ${L(s.from)}–${L(s.v)} nặng ${s.key}` : 'gốc của cây';
      case 'push':
        if (algo === 'dijkstra') return s.old !== undefined ? `${dFrom} + ${s.key - dFrom} = ${s.key} < ${s.old} → sửa` : `d = ${s.key}`;
        if (algo === 'prim') return s.old !== undefined ? `${s.key} < khóa ${s.old} → sửa` : `khóa = ${s.key}`;
        return null;
      case 'keep':
        return algo === 'dijkstra' ? `${dFrom} + ${s.key - dFrom} = ${s.key} ≥ ${s.old} → giữ` : `${s.key} ≥ khóa ${s.old} → giữ`;
      case 'skip':
        return algo === 'dfs' ? 'đã thăm → bỏ qua' : 'thẻ cũ → bỏ qua';
      case 'found':
        return 'tới đích!';
      default:
        return null;
    }
  }

  function buildScene() {
    const F = frame();
    const st = state();
    const s = last();
    const vc = view().capacity();
    const dc = dsCapacity();
    const need = { rects: vc.rects + dc.rects + 8, circles: (vc.circles ?? 0) + 4, links: (vc.links ?? 0) + 4 };
    if (scene.rects.length < need.rects * MARK_FLOATS.rects || scene.circles.length < need.circles * MARK_FLOATS.circles || scene.links.length < need.links * MARK_FLOATS.links) {
      scene = createScene({ rects: Math.max(need.rects, 64), circles: Math.max(need.circles, 64), links: Math.max(need.links, 64) });
    }
    scene.circleAfter.fill(-1);
    const ctx = { scene, at: { nr: 0, nc: 0 }, texts: [], nl: 0 };
    view().write(ctx, F.left, { st, algo, last: s });
    writeDs(ctx, F.ds, st, meta().ds, { label: L, last: s, keyText: KEY_TEXT[algo] });
    const text = bubbleText(s, st);
    if (text) {
      const a = view().anchor(s.v, F.left);
      const half = text.length * 3.6 + 12;
      const x = Math.min(Math.max(a.x, F.left.left + half), F.left.right - half);
      // Mặc định đặt trên đỉnh; nếu bong bóng sẽ che S hoặc Đ thì đặt xuống dưới (nếu dưới không che).
      const covers = (by) => [view().source(), goal()].some((v) => {
        if (v < 0 || v === s.v) return false;
        const p = view().anchor(v, F.left);
        return Math.abs(p.x - x) < half + p.r && Math.abs(p.y - by) < 12 + p.r;
      });
      const upY = a.y - a.r - 20;
      const downY = a.y + a.r + 20;
      const above = upY - 2 > F.left.top - 30 && !(covers(upY) && !covers(downY));
      ctx.texts.push({ x, y: above ? upY : downY, text, font: 'mono', size: 12, color: COLOR.label, box: { fill: COLOR.surface, stroke: s.t === 'keep' || s.t === 'skip' ? COLOR.muted : s.t === 'found' ? COLOR.green : COLOR.accent, lineWidth: 2, padX: 8, padY: 4, ...(above ? { tail: true, tailX: a.x } : {}) } });
    }
    scene.texts = ctx.texts;
    renderer.setScene(scene, { rects: ctx.at.nr, circles: ctx.at.nc, links: ctx.nl });
  }

  function draw() {
    buildScene();
    renderer.draw(1);
  }

  function seek(j) {
    k = Math.max(0, Math.min(steps.length, j));
    if (finished()) playback.pause();
    refreshPanel(true);
    draw();
  }

  function prepare() {
    const g = view().graph();
    steps = [...STEP_GRAPHS[algo](g, view().source(), goal())];
    compare = null;
    k = 0;
    acc = 0;
    timeline = panel.timeline({ count: steps.length + 1, index: 0, onSeek: (i) => { playback.pause(); seek(i); } });
    panel.badges(BADGES[algo]);
    panel.code(CODE[algo], `Mã giả · ${meta().name}`);
    refreshPanel(true);
    draw();
  }

  // So với các thuật toán khác trên cùng dữ liệu (chỉ tính một lần khi xong).
  function compareAll() {
    if (compare) return compare;
    const g = view().graph();
    compare = {};
    for (const id of view().algos) {
      if (id === 'prim') continue;
      const end = [...STEP_GRAPHS[id](g, view().source(), view().target())].at(-1);
      compare[id] = end.t === 'found' ? { steps: end.path.length - 1, cost: pathCost(g, end.path) } : null;
    }
    return compare;
  }

  // ---- Bảng bên phải ----
  function explainStep(s, st) {
    const v = L(s.v);
    const ds = DS[meta().ds].name.toLowerCase();
    if (s.t === 'push') {
      const from = s.from >= 0 ? L(s.from) : null;
      if (algo === 'bfs') return { tag: 'Vào hàng đợi', title: `Cho ${v} vào cuối hàng đợi`, text: from ? `${v} kề ${from} và chưa được đánh dấu → đánh dấu, cha[${v}] = ${from}, cách S ${s.key} bước. Vào cuối nên phải chờ mọi ${unit()} gần hơn ra trước.` : 'Bắt đầu: đánh dấu S và cho vào hàng đợi.' };
      if (algo === 'dfs') return { tag: 'Vào ngăn xếp', title: `Cho ${v} lên đỉnh ngăn xếp`, text: from ? `${v} kề ${from}, chưa thăm. Thẻ vào sau cùng sẽ ra TRƯỚC → DFS đi tiếp theo hướng mới nhất, càng lúc càng sâu.` : 'Bắt đầu: cho S lên ngăn xếp.' };
      if (algo === 'dijkstra') {
        if (!from) return { tag: 'Vào heap', title: 'd[S] = 0, cho (S, 0) vào heap', text: 'Mọi đỉnh khác có d = ∞ (chưa biết đường).' };
        return { tag: s.old !== undefined ? 'Sửa khoảng cách' : 'Vào heap', title: s.old !== undefined ? `d[${v}]: ${s.old} → ${s.key}` : `d[${v}] = ${s.key}`, text: `Đi qua ${from}: d[${from}] + ${s.key - st.dist[s.from]} = ${s.key}${s.old !== undefined ? ` < ${s.old} – ngắn hơn đường cũ. Thẻ cũ (${v} : ${s.old}) vẫn nằm trong heap, khi lấy ra sẽ bị bỏ qua.` : ' (trước là ∞).'} Cho (${v}, ${s.key}) vào heap.` };
      }
      if (!from) return { tag: 'Vào heap', title: 'khóa[S] = 0, cho S vào heap', text: 'Cây bắt đầu từ S. Khóa của một đỉnh = cạnh rẻ nhất nối nó với cây.' };
      return { tag: s.old !== undefined ? 'Sửa khóa' : 'Vào heap', title: s.old !== undefined ? `khóa[${v}]: ${s.old} → ${s.key}` : `khóa[${v}] = ${s.key}`, text: `Cạnh ${from}–${v} nặng ${s.key}${s.old !== undefined ? `, rẻ hơn cạnh cũ (${s.old})` : ''}: đây là cách rẻ nhất (tới giờ) để nối ${v} vào cây.` };
    }
    if (s.t === 'keep') {
      const from = L(s.from);
      return algo === 'dijkstra'
        ? { tag: 'Giữ', title: `Đi qua ${from} không ngắn hơn`, text: `d[${from}] + ${s.key - st.dist[s.from]} = ${s.key} ≥ d[${v}] = ${s.old} → giữ d[${v}].` }
        : { tag: 'Giữ', title: `Cạnh ${from}–${v} không rẻ hơn`, text: `${s.key} ≥ khóa[${v}] = ${s.old} → giữ cạnh cũ.` };
    }
    if (s.t === 'pop') {
      if (algo === 'bfs') return { tag: 'Lấy ra', title: `Lấy ${v} ở đầu hàng đợi`, text: `${v} cách S ${s.key} bước. Mọi ${unit()} cách ${s.key} bước được lấy ra trước mọi ${unit()} cách ${s.key + 1} bước → BFS lan đều từng lớp.` };
      if (algo === 'dfs') return { tag: 'Thăm', title: `Lấy ${v} ở đỉnh ngăn xếp, đánh dấu đã thăm`, text: `Đi sâu thêm từ ${v}. ${mode === 'grid' ? 'Hàng xóm được đẩy theo thứ tự ngược (trái, xuống, phải, lên) để "lên" ra trước.' : 'Hàng xóm được đẩy theo thứ tự chữ cái ngược để đỉnh có chữ cái nhỏ nhất ra trước.'}` };
      if (algo === 'dijkstra') return { tag: 'Lấy ra', title: `Lấy ${v} (d = ${s.key}) khỏi heap`, text: `Khóa nhỏ nhất trong heap → không đường nào khác tới ${v} ngắn hơn ${s.key} (trọng số không âm). Giờ thử đi tiếp từ ${v}.` };
      return { tag: 'Vào cây', title: s.from >= 0 ? `Thêm cạnh ${L(s.from)}–${v} (nặng ${s.key}) vào cây` : `${v} là gốc của cây`, text: 'Cạnh rẻ nhất nối cây với một đỉnh ngoài cây. Giờ xem các cạnh từ đỉnh mới.' };
    }
    if (s.t === 'skip') {
      return algo === 'dfs'
        ? { tag: 'Bỏ qua', title: `${v} đã thăm → bỏ qua`, text: `${v} được đẩy vào ngăn xếp nhiều lần (từ nhiều hàng xóm); lần lấy ra này nó đã được thăm rồi.` }
        : { tag: 'Thẻ cũ', title: `Thẻ (${v} : ${s.key}) đã cũ → bỏ qua`, text: `${v} đã ${algo === 'prim' ? 'nằm trong cây' : `có d = ${st.dist[s.v]} nhỏ hơn`}. Heap không xóa thẻ giữa chừng được nên để thẻ cũ lại và bỏ qua khi lấy ra.` };
    }
    return { tag: 'Bước', title: ds, text: '' };
  }

  function summary(st) {
    const s = last();
    const g = view().graph();
    if (algo === 'prim') {
      const part = st.tree.length < view().n() - 1;
      return { title: `Cây khung nhỏ nhất: tổng trọng số ${st.total}`, text: `${st.tree.length} cạnh xanh nối ${st.tree.length + 1} đỉnh. ${part ? 'Đồ thị không liên thông: cây chỉ phủ phần chứa đỉnh đầu.' : 'Không còn cách nối nào rẻ hơn.'} Lớn nhất trong heap: ${st.maxItems} thẻ.` };
    }
    if (s?.t !== 'found') return { title: goal() < 0 ? `Đã duyệt ${st.visited} đỉnh` : `Không tới được đích: đã thăm ${st.visited} đỉnh`, text: goal() < 0 ? 'Chưa chọn đích nên thuật toán đi hết phần tới được từ S.' : 'Mọi đường từ S tới Đ đều bị chặn.' };
    const c = compareAll();
    const parts = Object.entries(c).filter(([, r]) => r).map(([id, r]) => `${GRAPH_ALGOS.find((a) => a.id === id).short} ${r.steps} bước (chi phí ${r.cost})`);
    const cost = mode === 'grid' ? 'bùn' : 'trọng số';
    const note = algo === 'bfs' ? `BFS luôn cho đường ÍT BƯỚC nhất (không để ý ${cost}).` : algo === 'dfs' ? 'DFS tới được đích nhưng đường chưa chắc ngắn – so với BFS ở dưới.' : `Dijkstra cho đường ÍT CHI PHÍ nhất (tính cả ${cost}).`;
    return { title: `Tới đích: ${s.path.length - 1} bước, chi phí ${pathCost(g, s.path)}`, text: `${note} Đã thăm ${st.visited} đỉnh; ${DS[meta().ds].name.toLowerCase()} lớn nhất ${st.maxItems} thẻ.`, list: parts.length > 1 ? [`Cùng dữ liệu: ${parts.join(' · ')}`] : undefined };
  }

  function refreshPanel(force = false) {
    if (!force && clock - lastPanelAt < 0.08) return;
    lastPanelAt = clock;
    const st = state();
    const s = last();
    const pathLabel = algo === 'prim' ? 'Tổng trọng số cây' : 'Độ dài đường đi';
    panel.counters({ 'Đã thăm': st.visited, [`Lớn nhất trong ${DS[meta().ds].name.split(' ')[0].toLowerCase()}`]: st.maxItems, [pathLabel]: algo === 'prim' ? st.total : st.path ? st.path.length - 1 : '–' });
    panel.line(s?.line ?? 0, s?.via);
    panel.vars({ ...(st.current >= 0 ? { v: L(st.current) } : {}), [DS[meta().ds].name.split(' ')[0].toLowerCase()]: `${st.items.length} thẻ` });
    timeline?.set(k);
    const nav = {
      onPrev: k > 0 ? () => { playback.pause(); seek(k - 1); } : null,
      onNext: !finished() ? () => { playback.pause(); seek(k + 1); } : null,
      nextLabel: finished() ? 'Xong' : 'Bước tiếp',
    };
    const head = { step: k + 1, total: steps.length + 1, ...nav };
    let ex;
    if (!s) {
      const intro = {
        bfs: `BFS lấy ${unit()} ở ĐẦU hàng đợi, cho ${unit()} mới vào CUỐI → ${unit()} gần S luôn được xét trước: "sóng" lan đều từng lớp.`,
        dfs: `DFS giống BFS nhưng đổi hàng đợi thành NGĂN XẾP: ${unit()} vào sau ra trước → đi một mạch thật sâu rồi mới quay lui.`,
        dijkstra: 'Dijkstra giống BFS nhưng mỗi bước lấy đỉnh có khoảng cách d NHỎ NHẤT (dùng heap) → tính được cả bùn / trọng số.',
        prim: 'Prim giống Dijkstra nhưng khóa là cạnh RẺ NHẤT nối đỉnh với cây (không cộng dồn) → được cây nối mọi đỉnh với tổng trọng số nhỏ nhất.',
      }[algo];
      ex = { tag: 'Bắt đầu', title: `${meta().name} · ${view().sizeText()}`, text: `${intro} Bấm Chạy (Space) hoặc Tiếp (→).`, list: ['Xám: chưa gặp · cam: đang chờ trong ' + DS[meta().ds].name.toLowerCase() + ' · san hô: đang xét · xanh: xong.', 'Phải: ' + DS[meta().ds].name.toLowerCase() + ' – thẻ trên cùng ra trước.'] };
    } else if (finished()) {
      ex = { tag: 'Xong', tone: 'found', ...summary(st) };
    } else {
      ex = explainStep(s, st);
    }
    panel.explain({ ...head, ...ex });
    setCaption(`${meta().short} · ${view().sizeText()} · bước ${k}/${steps.length}${s ? `: ${ex.title}` : ''}`);
  }

  // ---- Bảng điều khiển ----
  controls.heading('Thuật toán');
  const algoSel = controls.select('Thuật toán', GRAPH_ALGOS.map((a, i) => ({ value: a.id, label: `${i + 1}. ${a.name}` })), algo, (value) => {
    algo = value;
    if (!meta().grid && mode === 'grid') setMode('net', `${meta().short} chỉ chạy trên đồ thị nhỏ (cần cạnh có trọng số, không có điểm đích) → đã chuyển sang chế độ Đồ thị nhỏ.`);
    else { modeNote.textContent = ''; playback.pause(); prepare(); }
  });
  const modeSel = controls.select('Chế độ', [{ value: 'grid', label: 'Lưới (BFS, DFS, Dijkstra)' }, { value: 'net', label: 'Đồ thị nhỏ (cả 4)' }], mode, (value) => setMode(value, ''));
  const modeNote = controls.note('');
  function setMode(next, note) {
    mode = next;
    modeSel.querySelector('select').value = mode;
    if (mode === 'grid' && !meta().grid) {
      algo = 'bfs';
      algoSel.querySelector('select').value = algo;
      note = 'Prim chỉ chạy trên đồ thị nhỏ → đổi sang BFS.';
    }
    modeNote.textContent = note;
    for (const [id, els] of Object.entries(viewEls)) for (const el of els) el.hidden = id !== mode;
    playback.pause();
    prepare();
  }
  controls.heading('Dữ liệu');
  const onData = () => { playback.pause(); prepare(); };
  const viewEls = Object.fromEntries(Object.entries(views).map(([id, v]) => [id, v.controls(controls, onData)]));
  controls.heading('Cách vẽ: thư viện NetV.js');
  const shareNote = controls.readout('');
  const timeNote = controls.readout('Thời gian vẽ: ');
  controls.heading('Màu');
  controls.note('Xám: chưa gặp · Cam: đang chờ · San hô: đang xét · Xanh: xong · Đỏ sẫm: đường đi tìm được · S: đầu · Đ: đích.');

  const playback = createPlayback(controls, {
    onPlay: () => { if (finished()) seek(0); acc = 0; },
    onReset: () => seek(0),
    onStep: () => seek(k + 1),
    onBack: () => seek(k - 1),
    speed: { min: 0.25, max: 256 },
  });

  // ---- Chuột: chuyển cho view; sửa dữ liệu thì về bước 0 ----
  root.eventMode = 'static';
  root.hitArea = app.screen;
  const onPointer = (kind) => (event) => {
    const { x, y } = event.global;
    const r = view().pointer(kind, x, y, frame().left, event);
    if (r === 'live') { playback.pause(); k = 0; refreshPanel(true); draw(); }
    else if (r === 'redraw') draw(); // chỉ dời đỉnh / đường nối tạm: không đổi đồ thị, giữ bước đang xem
    else if (r === 'commit') onData();
  };
  root.on('pointerdown', onPointer('down'));
  root.on('globalpointermove', onPointer('move'));
  root.on('pointerup', onPointer('up'));
  root.on('pointerupoutside', onPointer('up'));

  for (const [id, els] of Object.entries(viewEls)) for (const el of els) el.hidden = id !== mode;
  prepare();

  return {
    update(dt) {
      clock += dt;
      if (playback.playing) {
        const rate = BASE_RATE * playback.speed * Math.max(1, steps.length / 300);
        acc += dt * rate;
        const budget = Math.min(Math.floor(acc), 50000);
        if (budget > 0) {
          acc -= budget;
          k = Math.min(steps.length, k + budget);
          if (finished()) playback.pause();
          refreshPanel(finished());
          buildScene();
        }
      }
      renderer.draw(1);
      if (clock - lastStatsAt >= 0.25) {
        lastStatsAt = clock;
        const tm = renderer.times();
        shareNote(`NetV.js (WebGL 2) vẽ ${mode === 'grid' ? `${view().n().toLocaleString('vi-VN')} ô` : 'đỉnh, cạnh'} · Canvas 2D vẽ chữ`);
        timeNote(`${tm.frame.toFixed(2)} ms/khung (NetV.js ${tm.gpu.toFixed(2)} · chữ ${tm.cpu.toFixed(2)})`);
      }
    },
    resize(w, h) {
      size = { width: w, height: h };
      draw();
    },
    destroy() {
      renderer.destroy();
    },
  };
}
