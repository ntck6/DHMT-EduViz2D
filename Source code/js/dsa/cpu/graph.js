// 4 thuật toán đồ thị – bản TỪNG BƯỚC cho bài Đồ thị (js/cs/graph.js). Viết 06/12/2026 theo
// Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 4. Không dùng DOM → node --test.
//
// Đồ thị: { n, adj } với adj[v] = [{ to, w }]. Hai cách tạo:
//   gridGraph({ cols, rows, walls, mud })  lưới đi 4 hướng (lên, phải, xuống, trái), đỉnh = row · cols + col,
//                                          đi VÀO ô bùn tốn 5, ô thường 1; ô tường không có cạnh.
//   edgeGraph(n, [{ a, b, w }])            đồ thị nhỏ vô hướng, adj[v] xếp theo đỉnh kề.
//
// STEP_GRAPHS[id](g, s, t = −1) yield các bước (t ≥ 0: dừng khi LẤY đích ra):
//   { t: 'push', v, from, key, old?, line, via? }  cho v vào hàng đợi / ngăn xếp / heap (old: khóa cũ vừa bị sửa)
//   { t: 'pop',  v, from, key, tree?, line, via? } lấy v ra, v thành đỉnh đang xét (Prim: tree – cạnh from–v vào cây)
//   { t: 'skip', v, key, line, via? }              lấy ra thẻ cũ (Dijkstra, Prim) hoặc đỉnh đã thăm (DFS): bỏ qua
//   { t: 'keep', v, from, key, old, line, via? }   Dijkstra / Prim: so thử nhưng không tốt hơn → giữ khóa cũ
//   { t: 'found', v, path, cost, line }            lấy ra đúng đích: đường đi s → t và chi phí
//   { t: 'end', line, via?, total?, edges? }       cấu trúc rỗng (Prim: tổng trọng số và các cạnh cây khung)
// key: BFS, DFS – số bước từ s; Dijkstra – khoảng cách d; Prim – trọng số cạnh nối vào cây.
// Đồng khóa ở heap: đỉnh có chỉ số nhỏ hơn ra trước. DFS đẩy hàng xóm theo thứ tự NGƯỢC để đi "lên" trước.
import { createMinHeap } from './heap.js';

export const GRAPH_ALGOS = [
  { id: 'bfs', name: 'BFS – duyệt theo chiều rộng', short: 'BFS', ds: 'queue', weighted: false, grid: true },
  { id: 'dfs', name: 'DFS – duyệt theo chiều sâu', short: 'DFS', ds: 'stack', weighted: false, grid: true },
  { id: 'dijkstra', name: 'Dijkstra – đường ngắn nhất', short: 'Dijkstra', ds: 'heap', weighted: true, grid: true },
  { id: 'prim', name: 'Prim – cây khung nhỏ nhất', short: 'Prim', ds: 'heap', weighted: true, grid: false },
];

export const CODE = {
  bfs: [
    'BFS(s, t):                              // t: đỉnh đích',
    '    parent[all vertices] ← −1',
    '    mark s visited',
    '    Q ← queue with s',
    '    while Q not empty:',
    '        v ← dequeue(Q)                  // lấy đầu hàng',
    '        if v = t:',
    '            return path(t)',
    '        for each neighbor w of v:',
    '            if w not visited:',
    '                mark w visited',
    '                parent[w] ← v',
    '                enqueue(Q, w)           // vào cuối hàng',
    '    return not reachable                // không tới được t',
    'path(t):                                // dựng đường đi từ parent[]',
    '    P ← empty list',
    '    while t ≠ −1:',
    '        prepend t to P',
    '        t ← parent[t]',
    '    return P',
  ],
  dfs: [
    'DFS(s, t):                              // t: đỉnh đích',
    '    parent[all vertices] ← −1',
    '    S ← stack with (s, −1)',
    '    while S not empty:',
    '        (v, p) ← pop(S)                 // lấy ở đỉnh',
    '        if v visited:',
    '            continue                    // thẻ cũ, bỏ qua',
    '        mark v visited',
    '        parent[v] ← p',
    '        if v = t:',
    '            return path(t)',
    '        for each neighbor w, reversed:  // w đầu tiên ra trước',
    '            if w not visited:',
    '                push(S, (w, v))',
    '    return not reachable                // không tới được t',
    'path(t):                                // dựng đường đi từ parent[]',
    '    P ← empty list',
    '    while t ≠ −1:',
    '        prepend t to P',
    '        t ← parent[t]',
    '    return P',
  ],
  dijkstra: [
    'Dijkstra(s, t):',
    '    d[all vertices] ← ∞',
    '    parent[all vertices] ← −1',
    '    d[s] ← 0',
    '    H ← heap with (s, 0)',
    '    while H not empty:',
    '        (v, k) ← extractMin(H)          // lấy nhỏ nhất',
    '        if k > d[v]:',
    '            continue                    // thẻ cũ, bỏ qua',
    '        if v = t:',
    '            return path(t)',
    '        for each edge (v, w, c):',
    '            if d[v] + c < d[w]:         // nới cạnh',
    '                d[w] ← d[v] + c',
    '                parent[w] ← v',
    '                insert(H, (w, d[w]))',
    '    return d',
    'path(t):                                // dựng đường đi từ parent[]',
    '    P ← empty list',
    '    while t ≠ −1:',
    '        prepend t to P',
    '        t ← parent[t]',
    '    return P',
  ],
  prim: [
    'Prim(s):',
    '    key[all vertices] ← ∞               // khóa',
    '    parent[all vertices] ← −1',
    '    key[s] ← 0',
    '    H ← heap with (s, 0)',
    '    while H not empty:',
    '        (v, k) ← extractMin(H)          // lấy nhỏ nhất',
    '        if v in tree:',
    '            continue                    // thẻ cũ, bỏ qua',
    '        add v to tree',
    '        if parent[v] ≠ −1:',
    '            add edge (parent[v], v)     // vào cây',
    '        for each edge (v, w, c):',
    '            if w not in tree:',
    '                if c < key[w]:',
    '                    key[w] ← c',
    '                    parent[w] ← v',
    '                    insert(H, (w, c))',
    '    return tree',
  ],
};

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // lên, phải, xuống, trái
export const MUD_COST = 5;

export function gridGraph({ cols, rows, walls, mud }) {
  const n = cols * rows;
  const adj = Array.from({ length: n }, () => []);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = r * cols + c;
      if (walls[v]) continue;
      for (const [dc, dr] of DIRS) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || cc >= cols || rr < 0 || rr >= rows) continue;
        const w = rr * cols + cc;
        if (!walls[w]) adj[v].push({ to: w, w: mud?.[w] ? MUD_COST : 1 });
      }
    }
  }
  return { n, adj, cols, rows };
}

export function edgeGraph(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const { a, b, w } of edges) {
    if (a === b || a < 0 || b < 0 || a >= n || b >= n) continue;
    adj[a].push({ to: b, w });
    adj[b].push({ to: a, w });
  }
  for (const list of adj) list.sort((x, y) => x.to - y.to);
  return { n, adj };
}

function pathTo(parent, t) {
  const path = [];
  for (let v = t; v >= 0; v = parent[v]) path.push(v);
  return path.reverse();
}

function* bfsSteps(g, s, t = -1) {
  const dist = new Array(g.n).fill(Infinity);
  const parent = new Int32Array(g.n).fill(-1);
  dist[s] = 0;
  yield { t: 'push', v: s, from: -1, key: 0, line: 4, via: [1, 2, 3] };
  const q = [s];
  for (let head = 0; head < q.length; head++) {
    const v = q[head];
    yield { t: 'pop', v, from: parent[v], key: dist[v], line: 6, via: [5] };
    if (v === t) { yield { t: 'found', v, path: pathTo(parent, t), cost: dist[t], line: 8, via: [7, 15, 16, 17, 18, 19, 20] }; return; }
    for (const { to } of g.adj[v]) {
      if (dist[to] !== Infinity) continue;
      dist[to] = dist[v] + 1;
      parent[to] = v;
      q.push(to);
      yield { t: 'push', v: to, from: v, key: dist[to], line: 13, via: [7, 9, 10, 11, 12] };
    }
  }
  yield { t: 'end', line: 14, via: [5] };
}

function* dfsSteps(g, s, t = -1) {
  const seen = new Uint8Array(g.n);
  const parent = new Int32Array(g.n).fill(-1);
  const depth = new Array(g.n).fill(Infinity);
  const stack = [{ v: s, from: -1, key: 0 }];
  yield { t: 'push', v: s, from: -1, key: 0, line: 3, via: [1, 2] };
  while (stack.length) {
    const { v, from, key } = stack.pop();
    if (seen[v]) { yield { t: 'skip', v, key, line: 7, via: [4, 5, 6] }; continue; }
    seen[v] = 1;
    parent[v] = from;
    depth[v] = key;
    yield { t: 'pop', v, from, key, line: 8, via: [4, 5, 6] }; // "if v đã thăm" sai → đi tiếp
    if (v === t) { yield { t: 'found', v, path: pathTo(parent, t), cost: key, line: 11, via: [9, 10, 16, 17, 18, 19, 20, 21] }; return; }
    const list = g.adj[v];
    for (let i = list.length - 1; i >= 0; i--) {
      const to = list[i].to;
      if (seen[to]) continue;
      stack.push({ v: to, from: v, key: key + 1 });
      yield { t: 'push', v: to, from: v, key: key + 1, line: 14, via: [9, 10, 12, 13] };
    }
  }
  yield { t: 'end', line: 15, via: [4] };
}

const byKey = (a, b) => a.key - b.key || a.v - b.v;

function* dijkstraSteps(g, s, t = -1) {
  const dist = new Array(g.n).fill(Infinity);
  const parent = new Int32Array(g.n).fill(-1);
  const done = new Uint8Array(g.n);
  const heap = createMinHeap(byKey);
  dist[s] = 0;
  heap.push({ v: s, key: 0 });
  yield { t: 'push', v: s, from: -1, key: 0, line: 5, via: [1, 2, 3, 4] };
  while (heap.size) {
    const { v, key } = heap.pop();
    if (key > dist[v] || done[v]) { yield { t: 'skip', v, key, line: 9, via: [6, 7, 8] }; continue; }
    done[v] = 1;
    yield { t: 'pop', v, from: parent[v], key, line: 7, via: [6] };
    if (v === t) { yield { t: 'found', v, path: pathTo(parent, t), cost: dist[t], line: 11, via: [8, 10, 18, 19, 20, 21, 22, 23] }; return; }
    for (const { to, w } of g.adj[v]) {
      if (done[to]) continue;
      const nd = dist[v] + w;
      const old = dist[to];
      if (nd < old) {
        dist[to] = nd;
        parent[to] = v;
        heap.push({ v: to, key: nd });
        yield { t: 'push', v: to, from: v, key: nd, ...(old < Infinity ? { old } : {}), line: 16, via: [8, 10, 12, 13, 14, 15] };
      } else {
        yield { t: 'keep', v: to, from: v, key: nd, old, line: 13, via: [12] };
      }
    }
  }
  yield { t: 'end', line: 17, via: [6] };
}

function* primSteps(g, s) {
  const key = new Array(g.n).fill(Infinity);
  const parent = new Int32Array(g.n).fill(-1);
  const inTree = new Uint8Array(g.n);
  const heap = createMinHeap(byKey);
  const edges = [];
  let total = 0;
  key[s] = 0;
  heap.push({ v: s, key: 0 });
  yield { t: 'push', v: s, from: -1, key: 0, line: 5, via: [1, 2, 3, 4] };
  while (heap.size) {
    const top = heap.pop();
    const v = top.v;
    if (inTree[v]) { yield { t: 'skip', v, key: top.key, line: 9, via: [6, 7, 8] }; continue; }
    inTree[v] = 1;
    if (parent[v] >= 0) { edges.push([parent[v], v, key[v]]); total += key[v]; }
    yield { t: 'pop', v, from: parent[v], key: key[v], ...(parent[v] >= 0 ? { tree: true, line: 12, via: [6, 7, 8, 10, 11] } : { line: 10, via: [6, 7, 8] }) };
    for (const { to, w } of g.adj[v]) {
      if (inTree[to]) continue;
      const old = key[to];
      if (w < old) {
        key[to] = w;
        parent[to] = v;
        heap.push({ v: to, key: w });
        yield { t: 'push', v: to, from: v, key: w, ...(old < Infinity ? { old } : {}), line: 18, via: [13, 14, 15, 16, 17] };
      } else {
        yield { t: 'keep', v: to, from: v, key: w, old, line: 15, via: [13, 14] };
      }
    }
  }
  yield { t: 'end', line: 19, via: [6], total, edges };
}

export const STEP_GRAPHS = { bfs: bfsSteps, dfs: dfsSteps, dijkstra: dijkstraSteps, prim: primSteps };

/**
 * Trạng thái sau k bước đầu, tính lại từ đầu (tua tới / lùi đều đúng). ds: 'queue' | 'stack' | 'heap'.
 * → { state: Uint8Array (0 chưa gặp, 1 đang chờ, 2 đang xét, 3 xong), dist (khóa hiện tại; ∞ chưa gặp),
 *     parent, items: [{ v, key, stale }] (hàng đợi: đầu trước; ngăn xếp: đỉnh trước; heap: khóa tăng dần),
 *     maxItems, current, visited, path, cost, tree: [[a, b, w]], total, ended }
 */
export function graphState(steps, k, n, ds) {
  const state = new Uint8Array(n);
  const dist = new Float64Array(n).fill(Infinity);
  const parent = new Int32Array(n).fill(-1);
  let items = [];
  let head = 0;
  let maxItems = 0;
  let current = -1;
  let visited = 0;
  let path = null;
  let cost = 0;
  const tree = [];
  let total = 0;
  let ended = false;
  const finish = () => { if (current >= 0) state[current] = 3; current = -1; };
  // Heap: đếm thẻ theo (đỉnh, khóa) thay vì tìm trong mảng – lưới 80×128 có hàng nghìn thẻ.
  const bag = new Map();
  let bagSize = 0;
  const take = (v, key) => {
    if (ds === 'queue') head++;
    else if (ds === 'stack') items.pop();
    else {
      const id = `${v},${key}`;
      const c = bag.get(id);
      if (c > 1) bag.set(id, c - 1); else bag.delete(id);
      bagSize--;
    }
  };
  for (let i = 0; i < Math.min(k, steps.length); i++) {
    const s = steps[i];
    if (s.t === 'push') {
      if (ds === 'heap') { const id = `${s.v},${s.key}`; bag.set(id, (bag.get(id) ?? 0) + 1); bagSize++; } else items.push({ v: s.v, key: s.key });
      if (state[s.v] === 0) state[s.v] = 1;
      if (ds !== 'stack') { dist[s.v] = s.key; parent[s.v] = s.from; }
      maxItems = Math.max(maxItems, ds === 'heap' ? bagSize : items.length - head);
    } else if (s.t === 'pop') {
      take(s.v, s.key);
      finish();
      current = s.v;
      state[s.v] = 2;
      dist[s.v] = s.key;
      parent[s.v] = s.from;
      visited++;
      if (s.tree) { tree.push([s.from, s.v, s.key]); total += s.key; } // Prim: cạnh cha – v vào cây khung
    } else if (s.t === 'skip') {
      take(s.v, s.key);
    } else if (s.t === 'found') {
      finish();
      path = s.path;
      cost = s.cost;
      ended = true;
    } else if (s.t === 'end') {
      finish();
      ended = true;
    }
  }
  let list = items.slice(head).map((x) => ({ v: x.v, key: x.key, stale: false }));
  if (ds === 'heap') {
    list = [];
    for (const [id, c] of bag) { const [v, key] = id.split(',').map(Number); for (let j = 0; j < c; j++) list.push({ v, key, stale: false }); }
  }
  if (ds === 'stack') list.reverse();
  if (ds === 'heap') {
    list.sort(byKey);
    for (const x of list) x.stale = x.key > dist[x.v] || state[x.v] >= 2;
  }
  if (ds === 'stack') for (const x of list) x.stale = state[x.v] >= 2;
  items = list;
  return { state, dist, parent, items, maxItems, current, visited, path, cost, tree, total, ended };
}

/**
 * Mê cung ngẫu nhiên (đào bằng DFS trên các ô có tọa độ chẵn, rồi đục thêm ~12 % tường ngăn để có nhiều đường –
 * nếu chỉ có một đường thì BFS và DFS ra cùng một đường, không so được). Mọi ô trống liên thông;
 * góc trên trái và góc dưới phải luôn trống. rand: hàm () → [0, 1).
 */
export function mazeWalls(cols, rows, rand = Math.random) {
  const walls = new Uint8Array(cols * rows).fill(1);
  const id = (c, r) => r * cols + c;
  const open = (c, r) => { walls[id(c, r)] = 0; };
  const cell = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows && c % 2 === 0 && r % 2 === 0;
  const stack = [[0, 0]];
  open(0, 0);
  const STEP2 = [[0, -2], [2, 0], [0, 2], [-2, 0]];
  while (stack.length) {
    const [c, r] = stack.at(-1);
    const next = STEP2.filter(([dc, dr]) => cell(c + dc, r + dr) && walls[id(c + dc, r + dr)]);
    if (!next.length) { stack.pop(); continue; }
    const [dc, dr] = next[Math.floor(rand() * next.length)];
    open(c + dc / 2, r + dr / 2);
    open(c + dc, r + dr);
    stack.push([c + dc, r + dr]);
  }
  // Đục thêm tường ngăn giữa hai ô đã mở (vẫn liên thông, có thêm vòng).
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!walls[id(c, r)] || (c % 2 === 0 && r % 2 === 0)) continue;
      const h = c % 2 === 1 && r % 2 === 0 && c + 1 < cols && !walls[id(c - 1, r)] && !walls[id(c + 1, r)];
      const v = r % 2 === 1 && c % 2 === 0 && r + 1 < rows && !walls[id(c, r - 1)] && !walls[id(c, r + 1)];
      if ((h || v) && rand() < 0.12) open(c, r);
    }
  }
  // Cột / hàng thừa khi cỡ chẵn: mở vài ô kề ô đã đào (vẫn liên thông), và nối góc dưới phải.
  if (cols % 2 === 0) for (let r = 0; r < rows; r += 2) if (rand() < 0.4) open(cols - 1, r);
  if (rows % 2 === 0) for (let c = 0; c < cols; c += 2) if (rand() < 0.4) open(c, rows - 1);
  open(cols - 1, rows - 1);
  if (cols % 2 === 0 && rows % 2 === 0) open(cols - 1, rows - 2);
  return walls;
}
