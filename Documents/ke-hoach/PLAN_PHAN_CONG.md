# Phân công

Cập nhật tối 01/12/2026. **Đổi hướng:** 19 thuật toán DSA trong 4 bài (9 sắp xếp; 2 tìm kiếm: tuần tự, nhị phân; 4 đệ quy: giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu; 4 đồ thị: BFS, DFS, Dijkstra, Prim – đổi ngày 06/12) chạy trên CPU. Phần nghiên cứu là **cách vẽ hoạt cảnh** của chúng. Phần mềm **chỉ có một bộ vẽ Lai** theo bài [3] NetV.js (đổi từ Stardust ngày 04/12; Stardust chỉ còn so số liệu ở Ch2). **Từ 05/12 dùng thư viện NetV.js** (`lib/netv.min.js`) và bỏ tham số `gpuShare`: NetV.js (WebGL 2) vẽ mọi mark, Canvas 2D vẽ chữ. Mốc so sánh CPU / WebGL 1 lấy từ số liệu bài báo (Ch2).

Ba người cùng làm **một** bộ vẽ Lai:
- **A – trưởng nhóm**: các thuật toán và **phần CPU** của bộ vẽ.
- **B**: **định dạng cảnh, vòng đời bộ vẽ, đo**.
- **C**: **phần gọi thư viện NetV.js** (`netv-part.js`).

Chi tiết từng bài, giao diện hàm và lịch từng ngày ở `KE_HOACH_DSA.md` (mục 2 cách bộ vẽ chạy, mục 3 việc đã làm và còn làm, mục 4 lịch). Bảng này chép sang `Personal Information/` khi nộp.

| Người | Code | Báo cáo | Sản phẩm nộp |
|---|---|---|---|
| **A – Trưởng nhóm** | `js/dsa/cpu/`: ✅ 9 thuật toán sắp xếp, heap; ✅ tìm kiếm tuần tự, nhị phân; ✅ 4 thuật toán đệ quy (giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu); **4 thuật toán đồ thị** (BFS, DFS, Dijkstra, Prim) (bản chạy nhanh + bản từng bước) + test · `js/render/cpu-part.js`: **phần CPU** của bộ vẽ Lai (Canvas 2D: toàn bộ chữ) · giao diện: ✅ bài Tìm kiếm, ✅ bài Đệ quy, bài Đồ thị, ghép 4 bài · ✅ file khung `render/*`, gỡ sắp xếp lai cũ khỏi bài Sắp xếp (01/12) | Ch1 (khung 8 bước của [6] Parisi); Ch2 mục 2.1, 2.2 [1] D3, 2.5 bảng số liệu, gộp chương; Ch5; ghép Doc | Khung slide; Personal Information; nộp bài |
| **B – Cảnh, vòng đời, đo** | `js/render/hybrid.js`: **bộ vẽ Lai duy nhất** theo [3] mục 3.2.2, 3.2.5: định dạng cảnh, vòng đời `setScene` / `draw(t)`, đo thời gian · trang đo theo [2] mục 6.1 và [3] mục 5: 3 cảnh × n = 10²…10⁶, đồ thị mật độ 20 như [3] Hình 6; xuất CSV · kiểm không thiếu hình (đếm điểm ảnh) | Ch2 mục 2.3 [2] Stardust, 2.4 [3] NetV.js; **Ch3 (NetV.js) ★**; **Ch4** | BTLopNha; slide phần lai |
| **C – Gọi NetV.js** | `js/render/netv-part.js`: đưa cảnh vào thư viện NetV.js (hình chữ nhật, hình tròn, cạnh), mỗi bước chỉ sửa phần tử đổi, chuyển động · đọc mã nguồn shader NetV.js (`drawArraysInstanced` + `vertexAttribDivisor`) để viết Ch3 · kiểm tra trên 2 máy | Ch2 mục 2.5 [4] GraphWaGu, [5] Sengupta; Ch3 phần shader; số đo phần GPU cho Ch4 | Video demo; slide phần GPU |
| Cả nhóm | Review chéo; chạy thử trên máy khác, tắt mạng trước khi nộp | Đọc chéo chương của nhau | – |

**Mốc chung:**

| Ngày | Mốc |
|---|---|
| T4 2/12 | Đọc xong bài báo của mình (✅ file khung `render/*` đã có từ 1/12) |
| T5 3/12 | Xong Ch2 của mình (✅ bộ vẽ Lai vẽ được cột từ 2/12; chuyển sang thư viện NetV.js 5/12) |
| T7 5/12 | Dừng thêm tính năng |
| CN 6/12 | Đo |
| T3 8/12 | Đủ 5 chương |
| T4 9/12 | Slide, video |
| T5 10/12 | Nộp |

| Người | Đọc bài nào (T4 2/12) |
|---|---|
| A | [6] Parisi – chương 2 (8 bước), chương 5 (`requestAnimationFrame`), chương 7 (Canvas 2D); [1] D3 – mục 6 |
| B | [3] NetV.js – toàn bài (Ch3 trình bày bài này); [2] Stardust – mục 3, 5.4, 6 (số liệu Ch2) |
| C | [3] NetV.js – mục 3.2.2 + mã nguồn `packages/netv/src/renderer`; [4] GraphWaGu – mục 4; [5] Sengupta – mục 3, 4 |

## Chạy ứng dụng

Trong thư mục `Source code/`: chạy `python serve.py` rồi mở http://localhost:5173. Kiểm thử: `npm test`.

## Rủi ro

- **Đổi hướng muộn** (còn 5 ngày). Phần GPU dùng thư viện NetV.js có sẵn (05/12), nên không phải tự viết shader; code WebGL tự viết cũ (`webgl/`, `gl-layer.js`, `gpu-part.js`) đã xóa.
- **Giới hạn của NetV.js** (đo 05/12): không đổi kích thước được (tạo lại khi khung đổi cỡ); bỏ mất hình hẹp dưới khoảng 0,5 điểm ảnh (`netv-part.js` nâng lên 1 điểm ảnh); không nội suy trên GPU (CPU tính vị trí mỗi khung).
- ✅ Khung Ch0–Ch5 đã dọn theo hướng mới (01/12); mỗi chương ghi rõ người viết. `KIEM_TRA_YEU_CAU.md` còn theo hướng cũ, A cập nhật trước khi nộp.
- ✅ Chữ trong bài Sắp xếp đã chuyển từ PixiJS sang Canvas 2D (02/12); PixiJS chỉ còn vẽ chú thích khi rê chuột.
- **WebGL 2 khác nhau giữa các máy** → C kiểm tra sớm trên 2 máy, tốt nhất một máy GPU rời và một máy GPU tích hợp ([4] Hình 4 cho thấy kết quả khác nhau rõ).
- **B phụ thuộc code của A và C** → dùng bản giả theo đúng giao diện hàm để không bị chặn.
- **Bị hỏi vì sao không so với bộ vẽ CPU / GPU riêng** → mốc CPU (D3-Canvas) và WebGL 1 (Stardust) đã có trong [3] Hình 6 (cùng máy, cùng cách đo); nhóm làm lại thí nghiệm đó với NetV.js trên máy của nhóm và so dạng đường.
- **Bị hỏi vì sao không có Dijkstra, DFS…** → phạm vi đồ án là cách vẽ; 4 thuật toán đồ thị đại diện cho 4 cấu trúc dữ liệu (hàng đợi, heap, mảng khoảng cách, ma trận). Còn thời gian thì thêm Dijkstra (`KE_HOACH_DSA.md`).
- **Bị hỏi vì sao không dùng WebGPU** → đề tài là HTML5 + WebGL; [4], [5] được đưa vào Ch2, Ch5 làm hướng phát triển.
- **A còn 4 thuật toán đồ thị và giao diện bài Đồ thị** (06/12) → nếu cuối CN 6/12 chưa xong BFS, DFS thì chuyển giao diện bài Đồ thị sang B.
- **Thiếu thời gian** → cắt theo thứ tự trong `KE_HOACH_DSA.md` mục 4.
