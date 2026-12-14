// Test bài Đồ thị: js/dsa/cpu/graph.js (BFS, DFS, Dijkstra, Prim + lưới, mê cung, trạng thái ở bước k).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE, GRAPH_ALGOS, STEP_GRAPHS, edgeGraph, graphState, gridGraph, mazeWalls } from '../js/dsa/cpu/graph.js';

// Số ngẫu nhiên có hạt giống để test lặp lại được.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const run = (id, g, s, t = -1) => [...STEP_GRAPHS[id](g, s, t)];
const last = (steps) => steps.at(-1);

function randomGrid(rand, cols = 12, rows = 9, wallP = 0.25, mudP = 0) {
  const n = cols * rows;
  const walls = new Uint8Array(n);
  const mud = new Uint8Array(n);
  for (let i = 0; i < n; i++) { walls[i] = rand() < wallP ? 1 : 0; mud[i] = !walls[i] && rand() < mudP ? 1 : 0; }
  walls[0] = 0; walls[n - 1] = 0;
  return gridGraph({ cols, rows, walls, mud });
}
function randomEdges(rand, n, extra) {
  const edges = [];
  for (let v = 1; v < n; v++) edges.push({ a: Math.floor(rand() * v), b: v, w: 1 + Math.floor(rand() * 9) }); // cây → liên thông
  for (let i = 0; i < extra; i++) {
    const a = Math.floor(rand() * n);
    const b = Math.floor(rand() * n);
    if (a !== b && !edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) edges.push({ a, b, w: 1 + Math.floor(rand() * 9) });
  }
  return edges;
}
// BFS tham chiếu (số bước).
function refBfs(g, s) {
  const d = new Array(g.n).fill(Infinity);
  d[s] = 0;
  const q = [s];
  for (let h = 0; h < q.length; h++) for (const { to } of g.adj[q[h]]) if (d[to] === Infinity) { d[to] = d[q[h]] + 1; q.push(to); }
  return d;
}
function floyd(g) {
  const d = Array.from({ length: g.n }, (_, i) => Array.from({ length: g.n }, (_, j) => (i === j ? 0 : Infinity)));
  for (let v = 0; v < g.n; v++) for (const { to, w } of g.adj[v]) d[v][to] = Math.min(d[v][to], w);
  for (let m = 0; m < g.n; m++) for (let i = 0; i < g.n; i++) for (let j = 0; j < g.n; j++) if (d[i][m] + d[m][j] < d[i][j]) d[i][j] = d[i][m] + d[m][j];
  return d;
}
function kruskal(n, edges) {
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let total = 0;
  let count = 0;
  for (const e of [...edges].sort((x, y) => x.w - y.w)) {
    const a = find(e.a);
    const b = find(e.b);
    if (a !== b) { p[a] = b; total += e.w; count++; }
  }
  return { total, count };
}
function assertPath(g, path, s, t) {
  assert.equal(path[0], s);
  assert.equal(path.at(-1), t);
  for (let i = 1; i < path.length; i++) assert.ok(g.adj[path[i - 1]].some((e) => e.to === path[i]), `cạnh ${path[i - 1]}–${path[i]} không có`);
}

test('GRAPH_ALGOS: BFS, DFS, Dijkstra, Prim; Prim không chạy trên lưới', () => {
  assert.deepEqual(GRAPH_ALGOS.map((a) => a.id), ['bfs', 'dfs', 'dijkstra', 'prim']);
  assert.deepEqual(GRAPH_ALGOS.map((a) => a.ds), ['queue', 'stack', 'heap', 'heap']);
  assert.equal(GRAPH_ALGOS.find((a) => a.id === 'prim').grid, false);
});

test('gridGraph: hàng xóm theo thứ tự lên, phải, xuống, trái; tường không có cạnh; bùn tốn 5', () => {
  const walls = new Uint8Array(9);
  const mud = new Uint8Array(9);
  walls[1] = 1; mud[5] = 1;
  const g = gridGraph({ cols: 3, rows: 3, walls, mud });
  assert.deepEqual(g.adj[4].map((e) => e.to), [5, 7, 3]); // ô giữa: lên là tường
  assert.equal(g.adj[4].find((e) => e.to === 5).w, 5);
  assert.equal(g.adj[4].find((e) => e.to === 7).w, 1);
  assert.equal(g.adj[1].length, 0);
  assert.ok(!g.adj[0].some((e) => e.to === 1));
});

test('edgeGraph: vô hướng, adj xếp theo đỉnh kề', () => {
  const g = edgeGraph(3, [{ a: 2, b: 0, w: 4 }, { a: 0, b: 1, w: 2 }]);
  assert.deepEqual(g.adj[0], [{ to: 1, w: 2 }, { to: 2, w: 4 }]);
  assert.deepEqual(g.adj[2], [{ to: 0, w: 4 }]);
});

test('BFS trên lưới: dist = BFS tham chiếu trên 50 lưới; đường đi hợp lệ, dài dist[t] + 1 ô', () => {
  const rand = rng(1);
  for (let r = 0; r < 50; r++) {
    const g = randomGrid(rand);
    const t = g.n - 1;
    const ref = refBfs(g, 0);
    const steps = run('bfs', g, 0, t);
    const end = last(steps);
    if (ref[t] === Infinity) { assert.equal(end.t, 'end'); continue; }
    assert.equal(end.t, 'found');
    assertPath(g, end.path, 0, t);
    assert.equal(end.path.length, ref[t] + 1);
    const st = graphState(steps, steps.length, g.n, 'queue');
    for (let v = 0; v < g.n; v++) if (st.state[v] === 3) assert.equal(st.dist[v], ref[v]);
  }
});

test('DFS: mỗi đỉnh tới được bị lấy ra (không bỏ qua) đúng 1 lần; đường đi hợp lệ', () => {
  const rand = rng(2);
  for (let r = 0; r < 30; r++) {
    const g = randomGrid(rand);
    const ref = refBfs(g, 0);
    const steps = run('dfs', g, 0);
    const pops = steps.filter((s) => s.t === 'pop').map((s) => s.v);
    assert.equal(new Set(pops).size, pops.length);
    assert.equal(pops.length, ref.filter((d) => d < Infinity).length);
    const withT = run('dfs', g, 0, g.n - 1);
    if (last(withT).t === 'found') assertPath(g, last(withT).path, 0, g.n - 1);
  }
});

test('Dijkstra: dist = Floyd–Warshall trên 50 đồ thị; trên lưới có bùn cost = tổng chi phí ô', () => {
  const rand = rng(3);
  for (let r = 0; r < 50; r++) {
    const n = 3 + Math.floor(rand() * 10);
    const g = edgeGraph(n, randomEdges(rand, n, n));
    const d = floyd(g);
    const steps = run('dijkstra', g, 0);
    const st = graphState(steps, steps.length, n, 'heap');
    for (let v = 0; v < n; v++) assert.equal(st.dist[v], d[0][v]);
    const end = last(run('dijkstra', g, 0, n - 1));
    assert.equal(end.t, 'found');
    assert.equal(end.cost, d[0][n - 1]);
    assertPath(g, end.path, 0, n - 1);
  }
  for (let r = 0; r < 20; r++) {
    const g = randomGrid(rand, 10, 8, 0.2, 0.3);
    const end = last(run('dijkstra', g, 0, g.n - 1));
    if (end.t !== 'found') continue;
    assert.equal(end.cost, floyd(g)[0][g.n - 1]);
    let sum = 0;
    for (let i = 1; i < end.path.length; i++) sum += g.adj[end.path[i - 1]].find((e) => e.to === end.path[i]).w;
    assert.equal(sum, end.cost);
  }
});

test('Dijkstra: có bước skip với thẻ cũ', () => {
  const g = edgeGraph(4, [{ a: 0, b: 1, w: 1 }, { a: 0, b: 2, w: 5 }, { a: 1, b: 2, w: 1 }, { a: 2, b: 3, w: 1 }]);
  const steps = run('dijkstra', g, 0);
  assert.ok(steps.some((s) => s.t === 'push' && s.v === 2 && s.old === 5 && s.key === 2));
  assert.ok(steps.some((s) => s.t === 'skip' && s.v === 2 && s.key === 5));
});

test('Prim: tổng = Kruskal, n − 1 cạnh; không liên thông → chỉ phủ thành phần của s', () => {
  const rand = rng(4);
  for (let r = 0; r < 50; r++) {
    const n = 2 + Math.floor(rand() * 12);
    const edges = randomEdges(rand, n, n);
    const steps = run('prim', edgeGraph(n, edges), 0);
    const end = last(steps);
    const ref = kruskal(n, edges);
    const st = graphState(steps, steps.length, n, 'heap');
    assert.equal(st.total, end.total);
    assert.equal(st.tree.length, n - 1);
    assert.equal(end.t, 'end');
    assert.equal(end.total, ref.total);
    assert.equal(end.edges.length, n - 1);
  }
  const g = edgeGraph(5, [{ a: 0, b: 1, w: 3 }, { a: 1, b: 2, w: 1 }, { a: 3, b: 4, w: 2 }]);
  const end = last(run('prim', g, 0));
  assert.equal(end.total, 4);
  assert.equal(end.edges.length, 2);
});

test('đầu trùng đích → found ngay, path [s], cost 0; đích không tới được → end', () => {
  const g = edgeGraph(3, [{ a: 0, b: 1, w: 2 }]);
  for (const id of ['bfs', 'dfs', 'dijkstra']) {
    const end = last(run(id, g, 1, 1));
    assert.equal(end.t, 'found');
    assert.deepEqual(end.path, [1]);
    assert.equal(end.cost, 0);
    const miss = run(id, g, 0, 2);
    assert.equal(last(miss).t, 'end');
    assert.ok(!miss.some((s) => s.t === 'found'));
  }
});

test('graphState là hàm thuần; items của BFS là hàng đợi đúng thứ tự', () => {
  const g = edgeGraph(5, [{ a: 0, b: 1, w: 1 }, { a: 0, b: 2, w: 1 }, { a: 1, b: 3, w: 1 }, { a: 2, b: 4, w: 1 }]);
  const steps = run('bfs', g, 0);
  for (let k = 0; k <= steps.length; k++) {
    const a = graphState(steps, k, 5, 'queue');
    graphState(steps, Math.min(steps.length, k + 5), 5, 'queue');
    assert.deepEqual(graphState(steps, k, 5, 'queue'), a);
  }
  // push 0, pop 0, push 1, push 2, pop 1, push 3 → hàng đợi: 2, 3
  const k = steps.findIndex((s) => s.t === 'push' && s.v === 3) + 1;
  const st = graphState(steps, k, 5, 'queue');
  assert.deepEqual(st.items.map((x) => x.v), [2, 3]);
  assert.equal(st.current, 1);
  assert.equal(st.state[0], 3);
  assert.equal(st.state[1], 2);
  assert.equal(st.state[2], 1);
  assert.equal(st.state[4], 0);
});

test('graphState heap: thẻ cũ được đánh dấu stale, xếp theo khóa', () => {
  const g = edgeGraph(4, [{ a: 0, b: 1, w: 1 }, { a: 0, b: 2, w: 5 }, { a: 1, b: 2, w: 1 }, { a: 2, b: 3, w: 1 }]);
  const steps = run('dijkstra', g, 0);
  const k = steps.findIndex((s) => s.t === 'push' && s.v === 2 && s.old === 5) + 1;
  const st = graphState(steps, k, 4, 'heap');
  assert.deepEqual(st.items.map((x) => [x.v, x.key, x.stale]), [[2, 2, false], [2, 5, true]]);
});

test('mỗi dòng mã giả được đi qua (line hoặc via)', () => {
  const rand = rng(5);
  for (const id of ['bfs', 'dfs', 'dijkstra', 'prim']) {
    const seen = new Set();
    for (let r = 0; r < 20; r++) {
      const n = 4 + Math.floor(rand() * 6);
      const g = edgeGraph(n, randomEdges(rand, n, n));
      for (const s of [...run(id, g, 0, id === 'prim' ? -1 : n - 1), ...run(id, g, 0)]) { seen.add(s.line); for (const v of s.via ?? []) seen.add(v); }
    }
    for (let line = 1; line <= CODE[id].length; line++) assert.ok(seen.has(line), `${id}: dòng ${line} không được đi qua`);
  }
});

test('mã giả viết bằng tiếng Anh như các bài khác (chữ tiếng Việt chỉ nằm trong chú thích)', () => {
  for (const [id, lines] of Object.entries(CODE)) {
    for (const line of lines) assert.doesNotMatch(line.split('//')[0], /[à-ỹđ]|\b(cha|cho|khi)\b/i, `${id}: "${line}"`);
  }
});

test('mỗi bước rơi vào dòng mã giả đúng nội dung', () => {
  const rand = rng(9);
  const rule = {
    push: /enqueue\(|push\(|insert\(|(queue|stack|heap) with/, pop: /dequeue\(|pop\(|extractMin\(|mark v|add v|add edge/, skip: /continue/, found: /return path/,
    end: /return/, keep: /[<]/,
  };
  for (const id of ['bfs', 'dfs', 'dijkstra', 'prim']) {
    for (let r = 0; r < 10; r++) {
      const n = 4 + Math.floor(rand() * 6);
      const g = edgeGraph(n, randomEdges(rand, n, n));
      for (const s of [...run(id, g, 0, id === 'prim' ? -1 : n - 1), ...run(id, g, 0)]) {
        const text = CODE[id][s.line - 1];
        if (rule[s.t]) assert.match(text, rule[s.t], `${id}: bước ${s.t} ở dòng ${s.line} "${text}"`);
      }
    }
  }
});

test('mazeWalls: mọi ô trống liên thông, góc trên trái và góc dưới phải trống', () => {
  for (const [cols, rows] of [[16, 10], [32, 20], [128, 80], [15, 9]]) {
    const walls = mazeWalls(cols, rows, rng(cols));
    const n = cols * rows;
    assert.equal(walls[0], 0);
    assert.equal(walls[n - 1], 0);
    const g = gridGraph({ cols, rows, walls, mud: new Uint8Array(n) });
    const d = refBfs(g, 0);
    for (let v = 0; v < n; v++) if (!walls[v]) assert.ok(d[v] < Infinity, `${cols}×${rows}: ô ${v} bị cô lập`);
    assert.ok(walls.reduce((a, b) => a + b, 0) > n * 0.2, 'mê cung quá ít tường');
  }
});
