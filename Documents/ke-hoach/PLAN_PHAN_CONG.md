# Phân công

Cập nhật tối 01/12/2026. **Đổi hướng:** 19 thuật toán DSA (9 sắp xếp, 6 tìm kiếm, 4 đồ thị: BFS, A*, Bellman–Ford, Floyd–Warshall) chạy trên CPU. Phần nghiên cứu là **cách vẽ hoạt cảnh** của chúng. Phần mềm **chỉ cài một bộ vẽ Lai** theo bài [2] Stardust, có tham số `gpuShare` (phần mark giao GPU vẽ, 0 → 1): phần GPU (WebGL 2) vẽ mark, phần CPU (Canvas 2D) vẽ phần mark còn lại và toàn bộ chữ. **Không cài bộ vẽ CPU hay GPU riêng**; hai đầu mút so sánh là `gpuShare` = 0 và 1.

Ba người cùng làm **một** bộ vẽ Lai:
- **A – trưởng nhóm**: các thuật toán và **phần CPU** của bộ vẽ.
- **B**: **chia mark theo `gpuShare`, ghép hai lớp, đo**.
- **C**: **phần GPU** của bộ vẽ.

Chi tiết từng bài, giao diện hàm và lịch từng ngày ở `KE_HOACH_DSA.md` (mục 2 cách bộ vẽ chạy, mục 3 việc đã làm và còn làm, mục 4 lịch). Bảng này chép sang `Personal Information/` khi nộp.

| Người | Code | Báo cáo | Sản phẩm nộp |
|---|---|---|---|
| **A – Trưởng nhóm** | `js/dsa/cpu/`: ✅ 9 thuật toán sắp xếp, heap; **6 thuật toán tìm kiếm**; **4 thuật toán đồ thị** (bản chạy nhanh + bản từng bước) + test · `js/render/cpu-part.js`: **phần CPU** của bộ vẽ Lai (Canvas 2D: phần mark được giao + toàn bộ chữ) · giao diện: thanh trượt `gpuShare`, bài Tìm kiếm, bài Đồ thị, ghép 3 bài · ✅ file khung `render/*`, gỡ sắp xếp lai cũ khỏi bài Sắp xếp (01/12) | Ch1 (khung 8 bước của [5] Parisi); Ch2 mục 2.1, 2.2 [1] D3, 2.5 bảng số liệu, gộp chương; Ch5; ghép Doc | Khung slide; Personal Information; nộp bài |
| **B – Chia, ghép, đo** | `js/render/hybrid.js`: **bộ vẽ Lai duy nhất** theo [2] mục 3: định dạng cảnh, chia mark theo `gpuShare`, ghép hai canvas, vòng lặp · trang đo theo [2] mục 6.1: quét `gpuShare` 0 → 1 × 3 cảnh × n = 10²…10⁶; xuất CSV · test mọi `gpuShare` cho cùng một ảnh | Ch2 mục 2.3 [2] Stardust; **Ch3 (Stardust) ★**; **Ch4** | BTLopNha; slide phần lai |
| **C – Phần GPU** | `js/render/gpu-part.js`: **phần GPU** của bộ vẽ Lai theo [2] Hình 3: hình chữ nhật, hình tròn, đoạn thẳng bằng `drawArraysInstanced`, nội suy chuyển động theo uniform `t` · kiểm tra trên 2 máy | Ch2 mục 2.4 [3] GraphWaGu, [4] Sengupta; Ch3 phần shader; số đo phần GPU cho Ch4 | Video demo; slide phần GPU |
| Cả nhóm | Review chéo; chạy thử trên máy khác, tắt mạng trước khi nộp | Đọc chéo chương của nhau | – |

**Mốc chung:**

| Ngày | Mốc |
|---|---|
| T4 2/12 | Đọc xong bài báo của mình (✅ file khung `render/*` đã có từ 1/12) |
| T5 3/12 | Xong Ch2 của mình (✅ bộ vẽ Lai đã vẽ được cột ở mọi `gpuShare` từ 2/12) |
| T7 5/12 | Dừng thêm tính năng |
| CN 6/12 | Đo |
| T3 8/12 | Đủ 5 chương |
| T4 9/12 | Slide, video |
| T5 10/12 | Nộp |

| Người | Đọc bài nào (T4 2/12) |
|---|---|
| A | [5] Parisi – chương 2 (8 bước), chương 5 (`requestAnimationFrame`), chương 7 (Canvas 2D); [1] D3 – mục 6 |
| B | [2] Stardust – toàn bài (Ch3 trình bày bài này) |
| C | [2] Stardust – mục 4, Hình 3; [3] GraphWaGu – mục 4; [4] Sengupta – mục 3, 4 |

## Chạy ứng dụng

Trong thư mục `Source code/`: chạy `python serve.py` rồi mở http://localhost:5173. Kiểm thử: `npm test`.

## Rủi ro

- **Đổi hướng muộn** (còn 9 ngày). App đã có sẵn phần lớn hạ tầng:
  - vẽ hình chữ nhật bằng instancing (`webgl/instanced-rects.js`);
  - ma trận 2D (`webgl/matrix.js`);
  - lớp WebGL nằm dưới lớp chữ (`core/gl-layer.js`);
  - đo fps (`core/fps.js`).
  
  Vì vậy phần GPU không phải làm lại từ đầu.
- ✅ Khung Ch0–Ch5 đã dọn theo hướng mới (01/12); mỗi chương ghi rõ người viết. `KIEM_TRA_YEU_CAU.md` còn theo hướng cũ, A cập nhật trước khi nộp.
- ✅ Chữ trong bài Sắp xếp đã chuyển từ PixiJS sang Canvas 2D (02/12); PixiJS chỉ còn vẽ chú thích khi rê chuột.
- **WebGL 2 khác nhau giữa các máy** → C kiểm tra sớm trên 2 máy, tốt nhất một máy GPU rời và một máy GPU tích hợp ([3] Hình 4 cho thấy kết quả khác nhau rõ).
- **B phụ thuộc code của A và C** → dùng bản giả theo đúng giao diện hàm để không bị chặn.
- **Bị hỏi vì sao không so với bộ vẽ CPU / GPU riêng** → hai đầu mút `gpuShare` = 0 (mọi mark do Canvas 2D vẽ, giống mốc Canvas của [2] mục 6.1) và `gpuShare` = 1 (cách của [2]) chính là hai mốc đó, trong cùng một bộ vẽ.
- **Bị hỏi vì sao không có Dijkstra, DFS…** → phạm vi đồ án là cách vẽ; 4 thuật toán đồ thị đại diện cho 4 cấu trúc dữ liệu (hàng đợi, heap, mảng khoảng cách, ma trận). Còn thời gian thì thêm Dijkstra (`KE_HOACH_DSA.md`).
- **Bị hỏi vì sao không dùng WebGPU** → đề tài là HTML5 + WebGL; [3], [4] được đưa vào Ch2, Ch5 làm hướng phát triển.
- **A còn 10 thuật toán, phần CPU của bộ vẽ và giao diện** → nếu cuối T6 4/12 chưa xong BFS, Bellman–Ford thì chuyển giao diện bài Đồ thị sang B.
- **Thiếu thời gian** → cắt theo thứ tự trong `KE_HOACH_DSA.md` mục 4.
