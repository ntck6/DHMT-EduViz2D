# Bài Đồ thị – Kế hoạch cài đặt

> **Cho người làm:** dùng superpowers:executing-plans (A đã chọn làm inline như các kế hoạch trước). Các bước đánh dấu `- [ ]`.

**Mục tiêu:** bài 4 "Đồ thị" chạy từng bước BFS, DFS, Dijkstra, Prim trên lưới và trên đồ thị nhỏ.

**Kiến trúc:** thuật toán sinh bước ở `js/dsa/cpu/graph.js` (không DOM, có test); bài ở `js/cs/graph.js` (điều khiển, bảng, phát) + `js/cs/graph/grid-view.js`, `net-view.js` (hình riêng mỗi chế độ) + `ds-view.js` (khung hàng đợi / ngăn xếp / heap dùng chung). Mỗi bước dựng lại cảnh: NetV.js vẽ ô, đỉnh, cạnh; Canvas 2D vẽ chữ.

**Công nghệ:** JS module, NetV.js qua `render/hybrid.js`, PixiJS (sự kiện chuột), `node --test`.

**Thiết kế:** `Documents/ke-hoach/THIET_KE_DO_THI.md`

## Ràng buộc chung

- Không thêm thư viện. Không commit (A tự commit); đưa lệnh PowerShell cuối việc.
- Màu: xám chưa gặp (`muted`), cam đang chờ (`orange`), san hô đang xét (`accent`), xanh xong (`green`), đường đi / cây khung `accentInk` / `green` đậm, tường `axis`.
- Lưới đi 4 hướng, thứ tự hàng xóm **lên, phải, xuống, trái**; ô bùn chi phí 5, ô thường 1 (chi phí khi **đi vào** ô).
- Đồng khóa ở Dijkstra / Prim: chỉ số đỉnh nhỏ hơn ra trước.
- Lưới: 10×16 (mặc định), 20×32, 40×64, 80×128. Đồ thị nhỏ: tối đa 16 đỉnh, trọng số 1–9, vô hướng.
- Prim chỉ ở chế độ Đồ thị nhỏ.

## Review Focus

1. Đầu trùng đích → bước `found` ngay, đường đi `[s]`, chi phí 0 (test ở Task 1).
2. Vẽ tường đè lên ô đầu / đích → không cho (bút bỏ qua 2 ô này) (kiểm trên trình duyệt, Task 2).
3. Đồ thị không liên thông → Prim chỉ phủ thành phần chứa đỉnh đầu, lời tóm tắt nói rõ (test ở Task 1).
4. Xóa đỉnh đang là đỉnh đầu / đích → đỉnh đầu về đỉnh 0, bỏ đích (Task 3).
5. Đổi cỡ cửa sổ giữa lúc chạy → bố cục tính lại; đỉnh lưu tọa độ 0..1 (Task 3).

---

### Task 1: Thuật toán và test

**Files:** Create `js/dsa/cpu/graph.js`, `tests/graph.test.mjs`.

**Interfaces – Produces:**
- `GRAPH_ALGOS = [{ id: 'bfs'|'dfs'|'dijkstra'|'prim', name, ds: 'queue'|'stack'|'heap', weighted, grid }]`, `CODE[id]` (mảng dòng mã giả).
- `gridGraph({ cols, rows, walls, mud })` → `{ n, adj, cols, rows }`; đỉnh `row * cols + col`; `walls`, `mud`: `Uint8Array(n)`; ô tường không có cạnh vào / ra.
- `edgeGraph(n, edges: [{ a, b, w }])` → `{ n, adj }` vô hướng, `adj[v]` xếp theo `to`.
- `adj[v] = [{ to, w }]`.
- `STEP_GRAPHS[id](g, s, t = -1)` (generator). Bước:
  - `{ t: 'push', v, from, key, old?, line, via? }` – cho v vào cấu trúc (old: Dijkstra / Prim sửa khóa cũ)
  - `{ t: 'pop', v, key, line, via? }` · `{ t: 'skip', v, key, line }` (thẻ cũ / đã thăm)
  - `{ t: 'keep', v, from, key, old, line, via? }` (Dijkstra / Prim: so mà không sửa)
  - `{ t: 'found', v, path, cost, line }` · `{ t: 'end', line, via? }` (cấu trúc rỗng; Prim: `total`, `edges`)
- `graphState(steps, k, n, ds)` → `{ state: Uint8Array (0 chưa gặp, 1 chờ, 2 đang xét, 3 xong), dist: Float64Array, parent: Int32Array, items: [{ v, key, stale }], maxItems, current, path, cost, tree: [[a, b, w]], visited }`.
- `mazeWalls(cols, rows, rand)` → `Uint8Array` tường; mọi ô trống liên thông với nhau.

**Mã giả (dòng đếm từ 1):** như THIET_KE mục 6; BFS 7 dòng (push s: 2; pop: 4 via [3]; found: 5; push w: 7 via [6]; end: 3), DFS 8 dòng (pop 4, skip 5, found 7, push 8), Dijkstra 8 dòng (pop 4, skip 5, found 6, push / keep 8 via [7]), Prim 8 dòng (pop 4, skip 5, vào cây 6, push / keep 8 via [7], end 3).

- [x] **Bước 1 – test viết trước** (`tests/graph.test.mjs`):
  - `BFS trên lưới: dist = số bước của BFS tham chiếu trên 50 lưới ngẫu nhiên; đường đi hợp lệ (kề nhau, không qua tường), dài = dist[t] + 1 ô`
  - `DFS: mỗi đỉnh tới được bị pop (không skip) đúng 1 lần; đường đi hợp lệ`
  - `Dijkstra: dist = Floyd–Warshall trên 50 đồ thị ngẫu nhiên; trên lưới có bùn cost = tổng chi phí ô trên đường`
  - `Dijkstra: có bước skip với thẻ cũ` (đồ thị 4 đỉnh dựng sẵn: 0–1:1, 0–2:5, 1–2:1, 2–3:1)
  - `Prim: tổng = Kruskal, n − 1 cạnh trên 50 đồ thị liên thông; đồ thị không liên thông → chỉ phủ thành phần của s`
  - `đầu trùng đích → found ngay, path [s], cost 0`; `đích không tới được → end, không found`
  - `graphState là hàm thuần (tính thẳng k = tính k + 5 rồi lùi); items của BFS là hàng đợi đúng thứ tự`
  - `mỗi dòng mã giả được đi qua (line hoặc via)`
  - `mazeWalls: mọi ô trống liên thông, (0,0) và góc dưới phải trống`
- [x] **Bước 2:** `npm test` → các test mới FAIL (chưa có module).
- [x] **Bước 3:** viết `graph.js` (heap: `createMinHeap` của `heap.js`, so `(key, v)`; DFS đẩy hàng xóm theo thứ tự ngược; Dijkstra / Prim kiểu bỏ thẻ cũ).
- [x] **Bước 4:** `npm test` → tất cả PASS.

### Task 2: Bài – khung chung + chế độ Lưới (BFS, DFS, Dijkstra)

**Files:** Rewrite `js/cs/graph.js`; Create `js/cs/graph/ds-view.js`, `js/cs/graph/grid-view.js`; Modify `js/lessons.js` (status `done`, summary bỏ "đang làm").

**Interfaces:**
- View = `{ id: 'grid'|'net', algos: [id], controls(c, onChange), steps(algo) → steps, n, labelOf(v), left(ctx, R, info), capacity(), hit(x, y, R, phase) }` – host gọi `left` để vẽ hình chính, `ds-view.writeDs(ctx, R, info)` vẽ cấu trúc dữ liệu bên phải.
- `info = { algo, steps, k, st (graphState), last, anim, view }`.
- Bố cục: trái 70 % (hình), phải 30 % (cấu trúc dữ liệu), trên cùng 64 px cho chú thích PixiJS.

- [x] Lưới: ô = rect (khe 1 px khi ô ≥ 8 px); màu theo `st.state`; tường, bùn (pha `orange`/`axis`), đầu S / đích Đ = vòng tròn + chữ; ô trên đường đi có ô vuông nhỏ `accentInk`; số `dist` trong ô khi ô ≥ 22 px.
- [x] Sửa bằng chuột ở mọi bước (sửa → ghi lại bước, về bước 0): bút "Tường / Bùn / Tẩy"; kéo S, Đ; bút không đè S, Đ. Nút "Mê cung", "Xóa tường".
- [x] Bong bóng trên ô đang xét (pop / push có old / keep / found). Bước cuối: tô đường đi, tóm tắt so sánh.
- [x] Bộ đếm: Đã thăm · Lớn nhất trong {hàng đợi | ngăn xếp | heap} · Độ dài đường đi / Chi phí.
- [x] Kiểm: `npm test` PASS; trình duyệt: BFS, DFS, Dijkstra trên 10×16 và 80×128, không lỗi console.

### Task 3: Chế độ Đồ thị nhỏ (cả 4 thuật toán)

**Files:** Create `js/cs/graph/net-view.js`; Modify `js/cs/graph.js`.

- [x] Đồ thị mẫu 8 đỉnh A–H (tọa độ 0..1, 13 cạnh trọng số 1–9, liên thông); "Ngẫu nhiên" (8–10 đỉnh, liên thông).
- [x] Chuột – ô chọn "Chuột": Dời đỉnh / Nối cạnh / Xóa; bấm đúp chỗ trống thêm đỉnh (≤ 16); bấm số trọng số → +1 (9 → 1). Ô chọn "Đỉnh đầu", "Đỉnh đích" (Prim không có đích).
- [x] Vẽ: đỉnh = circle r 18 theo trạng thái + chữ; cạnh = link, cạnh cha `axis` dày 3, đường đi `accentInk` dày 5, cây Prim `green` dày 5; số trọng số trong hộp nhỏ giữa cạnh; `d = …` / `∞` dưới đỉnh.
- [x] Prim chọn ở chế độ Lưới → tự sang Đồ thị nhỏ, ghi chú.
- [x] Kiểm trên trình duyệt: cả 4 thuật toán, thêm / xóa đỉnh, đổi trọng số, chủ đề tối.

### Task 4: Hình, báo cáo, tài liệu, rà soát

- [x] Chụp Hình 3.9 (BFS lưới 20×32 giữa chừng, thấy sóng và hàng đợi) và Hình 3.10 (Dijkstra đồ thị mẫu, bước "sửa d[…]"), chủ đề sáng.
- [x] Ch3 thay dòng chờ Hình 3.9 bằng 2 hình; Ch1, Ch4 (bảng file: `graph.js`, `js/cs/graph/`), Ch5, BAN_GIAO, KE_HOACH_DSA, KIEM_TRA_YEU_CAU, PLAN_PHAN_CONG, README: Đồ thị ✅, bỏ "(đang làm)"; số test mới.
- [x] Tự rà soát (không có subagent theo quy tắc phiên), ghi sổ, đưa lệnh commit tách theo phần.
