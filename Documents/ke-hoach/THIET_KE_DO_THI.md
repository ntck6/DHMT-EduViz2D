# Thiết kế: bài Đồ thị (BFS, DFS, Dijkstra, Prim)

Viết ngày 06/12/2026, **chờ A duyệt**. A chọn 4 thuật toán BFS → DFS → Dijkstra → Prim và **phương án A: lưới + đồ thị nhỏ**. Cách trình bày giao cho Claude, với yêu cầu như bài Đệ quy: người học dễ hiểu nhất. Hạn nộp: 10/12/2026.

## 1. Mục đích

Bài 4 (cuối) của phần mềm. Mỗi thuật toán chỉ thêm **một ý mới** so với thuật toán trước:

| # | Thuật toán | Ý mới | Cấu trúc dữ liệu | Người học thấy gì |
|---|---|---|---|---|
| 1 | **BFS** | lan theo từng lớp | hàng đợi (vào cuối, ra đầu) | "Sóng" lan đều ra mọi phía; ô xa 3 bước luôn được thăm sau ô xa 2 bước → đường ngắn nhất theo số bước. |
| 2 | **DFS** | đi sâu rồi quay lui | ngăn xếp (vào đỉnh, ra đỉnh) | Một "con rắn" đâm thẳng một hướng tới tường rồi mới rẽ. Đổi BFS ↔ DFS trên cùng lưới để so. Nối lại ý quay lui của bài Đệ quy. |
| 3 | **Dijkstra** | cạnh có trọng số | hàng đợi ưu tiên (heap) | Ô bùn (đi tốn 5) làm sóng lan chậm lại; đường ngắn nhất vòng qua bùn. Bước "nới" ghi rõ `d[v] = 9 > 4 + 2 = 6 → sửa`. |
| 4 | **Prim** | cây khung nhỏ nhất | hàng đợi ưu tiên (heap) | Cây xanh lớn dần, mỗi lần thêm cạnh rẻ nhất nối cây với bên ngoài. Cùng khung mã với Dijkstra, chỉ đổi khóa. |

## 2. Phạm vi

| | Có | Không làm |
|---|---|---|
| Chế độ **Lưới** | BFS, DFS, Dijkstra. Đi 4 hướng. Cỡ 10×16 (mặc định, ô ghi số), 20×32, 40×64, 80×128 (10.240 ô, không chữ). Rê chuột vẽ / xóa **tường**, vẽ **bùn** (chi phí 5, chỉ Dijkstra dùng); kéo điểm **đầu** và **đích**; nút "Mê cung ngẫu nhiên", "Xóa tường". | Đi chéo; A*; lưới lớn hơn 80×128 |
| Chế độ **Đồ thị nhỏ** | Cả 4 thuật toán (BFS, DFS bỏ qua trọng số). Đồ thị mẫu 8 đỉnh A–H; bấm đúp chỗ trống thêm đỉnh (tối đa 16); kéo từ đỉnh sang đỉnh nối cạnh (trọng số ngẫu nhiên 1–9); bấm vào số trọng số để tăng 1 (9 → 1); kéo đỉnh để dời; nút "Đồ thị mẫu", "Ngẫu nhiên". Vô hướng. | Có hướng; trọng số âm (Bellman–Ford); lưu / mở đồ thị |
| Prim | Chỉ ở Đồ thị nhỏ (chọn Prim thì tự sang chế độ này, ghi chú lý do) | Kruskal |
| Chung | Mã giả tô dòng; Lùi / Tiếp / tua; tốc độ tới 256×; chủ đề sáng / tối | So tốc độ thuật toán; đo hiệu năng mới (trang đo đã có E2 đồ thị, lưới) |

**Nếu trễ, cắt theo thứ tự:** Prim → Dijkstra → chỉnh trọng số bằng chuột (kế hoạch DSA đã ghi). **Không cắt:** BFS trên lưới.

## 3. Ràng buộc

- Vẽ như 3 bài trước: thư viện NetV.js [3] vẽ mọi hình (ô lưới = rects, đỉnh = circles, cạnh = links), Canvas 2D vẽ chữ, PixiJS chỉ làm giao diện (tam giác / cờ kéo được nếu cần). Không thêm thư viện.
- Thuật toán ở `js/dsa/cpu/graph.js`, không DOM, có test `node --test` như `search.js`, `recursion.js`.
- Mọi bước được ghi lại (tua tới / lùi bước nào cũng đúng). Lưới 80×128: BFS ≈ 10.240 lần lấy ra, bước ghi ≤ vài chục nghìn → vẫn ghi hết được (bài Sắp xếp đã ghi nhiều hơn).
- Báo cáo: số liệu chỉ lấy từ bài báo; không thêm nhận định bị cấm (xem BAN_GIAO_CLAUDE.md).

## 4. Cách làm đã cân nhắc

| Phương án | Đánh đổi | Kết quả |
|---|---|---|
| **A. Lưới + đồ thị nhỏ** | Hai kiểu hình, làm lâu hơn; lưới cho "sóng" rất trực quan, đồ thị nhỏ cho trọng số và Prim | **A chọn** |
| B. Chỉ đồ thị nhỏ | Nhanh hơn; mất phần lưới, mất "BFS trên lưới" là phần không cắt | Bỏ |
| DFS đệ quy (dùng lại ngăn xếp lời gọi của bài Đệ quy) | Đẹp về ý nhưng khác hẳn BFS; khó so hàng đợi ↔ ngăn xếp | Bỏ – DFS dùng **ngăn xếp tường minh**, chỉ khác BFS đúng một chỗ |

## 5. Phần dùng chung: giúp người học hiểu đồ thị

1. **Bố cục:** trái 70 % là lưới hoặc đồ thị; phải 30 % là **khung cấu trúc dữ liệu** (hàng đợi / ngăn xếp / heap) – cùng chỗ với ngăn xếp lời gọi của bài Đệ quy để người học quen mắt.
2. **Màu trạng thái (giống mọi bài):**
   - xám: chưa gặp · cam: đã gặp, đang **chờ** trong hàng đợi / ngăn xếp / heap · san hô: đang **xét** (vừa lấy ra) · xanh: **xong** · đường đi kết quả / cạnh cây khung: đậm, xanh đậm.
   - Lưới: tường màu đậm (`axis`), bùn màu nâu nhạt có chấm, đầu / đích là hai vòng tròn có chữ S / Đ.
3. **Khung cấu trúc dữ liệu:**
   - Hàng đợi: hàng thẻ ngang, mũi tên "ra ←" ở đầu, "← vào" ở cuối.
   - Ngăn xếp: chồng thẻ dọc, đỉnh ở trên (giống ngăn xếp lời gọi).
   - Heap: danh sách xếp theo khóa tăng dần, mỗi thẻ ghi `B : 5`; thẻ cũ bị bỏ (đã có khóa nhỏ hơn) gạch ngang mờ.
   - Quá 12 thẻ thì ghi "… còn k".
4. **Nhãn trên hình:** số bước / khoảng cách d[v] trong ô (lưới ≥ 22 px) hoặc dưới đỉnh (đồ thị nhỏ, `∞` lúc đầu); mũi tên nhỏ chỉ về đỉnh cha khi ô / đỉnh vừa được gặp.
5. **Bong bóng giải thích** trên ô / đỉnh đang xét, ví dụ: `lấy B (d = 4) ra khỏi heap`, `C: 4 + 2 = 6 < 9 → sửa d[C] = 6`, `D đã thăm → bỏ qua`.
6. **Bước cuối:** vẽ đường đi từ đích ngược về đầu (BFS, Dijkstra) hoặc tô cây khung (Prim); bảng giải thích tóm tắt: số ô đã thăm, độ dài / tổng chi phí đường đi, và gợi ý so sánh ("DFS cũng tới đích nhưng đường dài 41 ô so với 23 của BFS").
7. **Bộ đếm:** Đã thăm · Lớn nhất trong hàng đợi (hoặc ngăn xếp / heap) · Độ dài đường đi (hoặc tổng trọng số cây).

## 6. Mã giả và bước

`js/dsa/cpu/graph.js`:
- `gridGraph({ cols, rows, walls, mud })` → `{ n, adj, cost }`: đỉnh = ô không phải tường, thứ tự hàng xóm **lên, phải, xuống, trái**; trọng số cạnh vào ô = 1, hoặc 5 nếu ô là bùn.
- `bfsSteps(g, s, t?)`, `dfsSteps(g, s, t?)`, `dijkstraSteps(g, s, t?)`, `primSteps(g, s)`; có `t` thì dừng khi lấy đích ra.
- Bước: `{ t: 'push' | 'pop' | 'skip' | 'relax' | 'keep' | 'done' | 'path' | 'tree', v, from?, key?, old?, line, via? }`.
- `graphState(steps, k)` → `{ state: Uint8Array (0 chưa gặp, 1 chờ, 2 đang xét, 3 xong), dist, parent, ds (nội dung hàng đợi / ngăn xếp / heap), path, tree }`.
- Đồng khóa: Dijkstra / Prim lấy đỉnh có chỉ số nhỏ hơn. DFS: đánh dấu "đã thăm" lúc **lấy ra**, đẩy hàng xóm theo thứ tự ngược để đi lên trước.
- Dijkstra / Prim dùng `heap.js` kiểu "bỏ thẻ cũ" (lazy): lấy ra thẻ có khóa lớn hơn d[v] hiện tại thì bước `skip`.

## 7. Báo cáo

- Ch3: **Hình 3.9** BFS trên lưới (sóng + hàng đợi) và **Hình 3.10** Dijkstra trên đồ thị nhỏ (bong bóng "nới", heap). Đây là kiểu hình nút – cạnh của [3, Hình 1, tr. 3].
- Ch1, Ch4, Ch5, BAN_GIAO, KE_HOACH_DSA, KIEM_TRA_YEU_CAU: đánh dấu bài Đồ thị ✅; số thuật toán vẫn 19.

## 8. Phần của người làm (Claude quyết khi viết kế hoạch)

- Màu bùn, kích thước thẻ, vị trí bong bóng, đồ thị mẫu 8 đỉnh cụ thể.
- Cách chia file (`js/cs/graph.js` + `js/cs/graph/*.js` như bài Đệ quy).
- Số test, cách tạo mê cung ngẫu nhiên.
