# Kế hoạch – EduViz2D

Cập nhật 06/12/2026 · **Nộp T5 10/12/2026** · Thiết kế bài học: `THIET_KE_BAI_HOC.md` · Đối chiếu yêu cầu: `KIEM_TRA_YEU_CAU.md`

## 1. Đồ án

- **Phần mềm (✅ xong, đã dừng thêm tính năng):**
  - dạy 19 thuật toán DSA trong 4 bài: Sắp xếp 9, Tìm kiếm 2, Đệ quy 4, Đồ thị 4;
  - người học tự nhập dữ liệu;
  - `npm test` 152/152.
- **Cách vẽ theo [3] NetV.js:**
  - thư viện NetV.js (WebGL 2) vẽ hình;
  - Canvas 2D vẽ chữ;
  - PixiJS nhận chuột.
- **Thuật toán chạy trên CPU.** Mốc so sánh CPU và WebGL 1 lấy từ số liệu bài báo (Ch2), không đo lại.

## 2. Việc còn lại

| Ngày | A | B | C |
|---|---|---|---|
| CN 6/12 | Chụp hình app | **Đo trên 2 máy** (GPU rời, GPU tích hợp) bằng `benchmark/`; CSV vào `Data/render/` | Đo riêng phần GPU |
| T2–T3 7–8/12 | Ch2 §2.6–2.7, Ch5; ghép Doc | **Ch3, Ch4** (G1–G4) | Ch3 phần shader |
| T4 9/12 | Slide; Personal Information; cập nhật `KIEM_TRA_YEU_CAU.md` | BTLopNha; slide phần lai | Video demo; slide phần GPU |
| T5 10/12 | **Nộp** (Google Drive + email) | | |

**Nếu thiếu giờ:** chỉ đo trên 1 máy và bớt các cỡ n lớn. **Không cắt:** 4 bài và trang đo.

## 3. Báo cáo

| Chương | Người viết | Còn thiếu |
|---|---|---|
| Ch0 | A | Tên nhóm, MSSV, kết quả chính |
| Ch1 | A | Dòng groundtruth đếm điểm ảnh *(chưa kiểm)*: làm ở buổi đo hoặc bỏ |
| Ch2 | A, B, C | Dòng "Nhóm" của Bảng 2.2 (điền sau khi đo) |
| Ch3 | B (shader: C) | Đã đủ (Hình 3.1–3.10); C bổ sung phần shader |
| Ch4 | B | Toàn bộ số đo và bàn luận theo G1–G4 |
| Ch5 | A | Toàn bộ, kèm hướng phát triển: nhảy bước, mũ, nội suy, băm, A*, Bellman–Ford, Floyd–Warshall, Kruskal, WebGPU [4], [5] |

**Giả thuyết kiểm ở Ch4:**

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp cả cảnh) tăng theo n và tốn hơn một khung nhiều lần | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20: fps giảm theo số nút, cùng dạng [3] Hình 6 | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi nhanh hơn `netv.data()` nhiều lần khi n lớn | [3] mục 3.2.2 |
| G4 | Phần chữ chỉ chiếm phần nhỏ thời gian mỗi khung; GPU tích hợp chậm hơn GPU rời | [3] mục 3.2.5 · [4] Hình 4 |

**Quy ước:**
- Số liệu trích từ bài báo phải ghi kèm bảng / hình / trang.
- Chỉ mô tả tính năng đã cài.
- Trước khi ghép Word, xóa mọi ghi chú nháp (`> Khung…`, `⚠`, `[điền …]`).

**Không được viết:**
- "lai nhanh hơn GPU thuần";
- "cải tiến thuật toán";
- "Stardust là bài GPU mới nhất";
- "NetV.js nhanh hơn Stardust ở mọi cỡ";
- "Bài NetV.js viết về WebGL 2/instancing";
- "NetV.js là thư viện vẽ lai";
- "NetV.js nhanh hơn PixiJS".
