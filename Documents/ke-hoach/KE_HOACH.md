# Kế hoạch – EduViz2D

Cập nhật **18/12/2026** · Thiết kế bài học: `THIET_KE_BAI_HOC.md` · Đối chiếu yêu cầu của thầy: `KIEM_TRA_YEU_CAU.md`

> **Ngày nộp: [A điền sau khi xác nhận].** Lịch cũ ghi 10/12 đã qua. Quy định của thầy: nộp **đúng ngày thi lý thuyết**, không gửi trước, không gửi sau.

## 1. Đang ở đâu

| Phần | Trạng thái | Còn thiếu |
|---|---|---|
| Phần mềm: 4 bài, 19 thuật toán | ✅ Xong, đã dừng thêm tính năng; `npm test` 155/155 | – |
| Trang đo `Source code/benchmark/` (E0–E4) | ✅ Xong | **Chưa có số đo chính thức** |
| Ch1, Ch2 | ✅ Gần xong | Ch1: dòng đếm điểm ảnh *(chưa kiểm)*; Ch2: hàng "Nhóm" của Bảng 2.2 |
| Ch3 | ✅ Có đủ hình, bảng, mã giả | C rà và viết kỹ mục 3.3.2 (shader) |
| Ch4 | 🟡 Có giả thuyết, dữ liệu, cách đo | Cấu hình máy, mục 4.6 kết quả, 4.7 bàn luận |
| Ch5 | 🟡 Có khung | Kết quả đo (5.1), viết thành đoạn văn |
| Slide | 🟡 Có Ch1–2 (31 slide), Ch3 (25 slide) | Ch4, Ch5, bản PDF |
| Doc (Word + PDF), Data, Video, BTLopNha, Personal Information | ❌ Chưa có | Xem mục 3 |

**Cách vẽ theo [3] NetV.js:** thư viện NetV.js (WebGL 2) vẽ hình, Canvas 2D vẽ chữ, PixiJS nhận chuột. Thuật toán chạy trên CPU. Mốc so sánh CPU và WebGL 1 lấy từ số liệu bài báo (Ch2), không đo lại.

## 2. Bắt đầu làm (B, C đọc trước)

**Lấy code từ nhánh `main`** (A đã gộp `Cuong` vào ngày 14/12).

```powershell
git fetch origin
```

```powershell
git switch main
```

```powershell
git pull
```

```powershell
git switch -c ten-nhanh-cua-ban
```

Chạy ứng dụng: mở thư mục `Source code`, chạy `python serve.py`.
- Ứng dụng: http://localhost:5173
- Trang đo: http://localhost:5173/benchmark/

Xem nhanh không cần cài: https://ntck6.github.io/DHMT-EduViz2D/ (trang đo: thêm `benchmark/` vào cuối).

**Tránh sửa trùng file:** mỗi người chỉ sửa file ghi ở cột "Nộp ở đâu" của mình. Làm xong thì đẩy nhánh, mở Pull Request và báo A đánh dấu ✅ vào mục 3.

## 3. Việc còn lại theo từng người

Trạng thái: ⬜ chưa làm · 🟡 đang làm · ✅ xong.

### A (trưởng nhóm)

| # | Việc | Nộp ở đâu | Cần có trước | Trạng thái |
|---|---|---|---|---|
| A1 | Commit, đẩy nhánh `Cuong`, mở Pull Request gộp vào `main` | GitHub | – | ✅ 14/12 |
| A1b | Tự chạy test và đưa ứng dụng lên web: https://ntck6.github.io/DHMT-EduViz2D/ | GitHub | – | ✅ 14/12 |
| A2 | Xác nhận ngày nộp; hỏi thầy **đề BTLopNha**; báo cho B, C | Dòng đầu file này | – | ⬜ |
| A3 | Chốt tên nhóm; họ tên, MSSV, tên giảng viên, bảng phân công | `Personal Information/`, `Ch0` (bìa) | B, C gửi thông tin | ⬜ |
| A4 | Ch1: dòng đếm điểm ảnh; Ch2: hàng "Nhóm" của Bảng 2.2 (và slide 28) | `Ch1`, `Ch2`, `Slide/` | B1 | ⬜ |
| A5 | Viết Ch5; kết quả chính ở Tóm tắt | `Ch5`, `Ch0` | B2 | ⬜ |
| A6 | Ghép Word, tạo mục lục, xóa ghi chú nháp, xuất PDF | `Doc/` | Đủ 5 chương | ⬜ |
| A7 | Slide Ch5; gộp các deck, xuất PDF, kèm font Montserrat | `Slide/` | A5, B3 | ⬜ |
| A8 | Kiểm 8 thư mục, đưa lên Google Drive, gửi email `[K2024-CLC-DHMT-TEN NHOM]` | Google Drive | Tất cả | ⬜ |

### B

| # | Việc | Nộp ở đâu | Cần có trước | Trạng thái |
|---|---|---|---|---|
| **B1** | **Đo trên 1 máy, 2 GPU** (chốt 18/12): chạy E0–E4 hai lần, lần 1 bằng GPU rời, lần 2 bằng GPU tích hợp; mỗi lần bấm "Tải CSV". Cách đổi GPU và cách kiểm tra: `Ch4` mục 4.5.1. Ghi lại CPU, RAM, tên 2 GPU, tên và phiên bản trình duyệt, tần số màn hình | `Data/render/` (2 CSV, "Tên máy" ghi `may1-gpu-roi` và `may1-gpu-tich-hop`) | – | ⬜ |
| B2 | Ch4: cấu hình máy (4.2), số chữ (4.4), kết quả kèm biểu đồ (4.6.1–4.6.5), bàn luận G1–G4 (4.7) | `Ch4` | B1 | ⬜ |
| B3 | Slide Ch4 | `Slide/` | B2 | ⬜ |
| B4 | BTLopNha (.doc + .pdf) | `BTLopNha/` | A2 (có đề) | ⬜ |

### C

| # | Việc | Nộp ở đâu | Cần có trước | Trạng thái |
|---|---|---|---|---|
| C1 | Ch3 mục 3.3.2: đọc shader trong mã nguồn NetV.js, viết kỹ phần vertex / fragment shader và instancing; ghi "theo mã nguồn" | `Ch3` mục 3.3.2 | – | ⬜ |
| ~~C2~~ | ~~Cùng B đo máy thứ 2~~ – **bỏ 18/12**: chỉ đo 1 máy, 2 GPU (B1) | – | – | – |
| C3 | Video demo 4 bài (nút "Quay video" có sẵn; gợi ý cảnh quay ở `Video clip/README.md`) | `Video clip/` | – | ⬜ |
| C4 | Rà slide phần shader của Ch3 cho khớp C1 | `Slide/Chuong-3-Phuong-phap.pptx` | C1 | ⬜ |

## 4. Thứ tự làm

| Đợt | Làm cùng lúc | Ghi chú |
|---|---|---|
| 1 – làm ngay | A2, A3 · **B1** · C1, C3 | Không việc nào ở đây phải chờ số đo |
| 2 – có số đo | B2 · A4 · C4 | **B1 chậm thì cả đợt này chậm** |
| 3 – có Ch4 | A5 · B3 · B4 (khi có đề) | |
| 4 – đóng gói | A6, A7, A8 | Làm xong trước ngày thi; chỉ **gửi** đúng ngày thi |

**Nếu thiếu giờ:** chỉ đo bằng GPU rời và bớt các cỡ n lớn; ghi ở Ch5 là chưa đo GPU tích hợp. **Không cắt:** 4 bài và trang đo.

**Chờ A quyết (không bắt buộc):** đổi nốt chữ tiếng Việt trong lệnh mã giả của Counting, Radix, Bitonic, Fibonacci có nhớ, Tháp Hà Nội, N quân hậu sang tiếng Anh cho giống các bài khác.

## 5. Đã hoàn thành

| Việc | Ngày |
|---|---|
| 4 bài, 19 thuật toán, bộ vẽ NetV.js + Canvas 2D | 06/12 |
| Trang đo E0–E4 (mới chạy thử với n nhỏ, không dùng làm kết quả) | 05/12 |
| Người học tự nhập dữ liệu ở cả 4 bài; mã giả đầy đủ 19 thuật toán | 06/12 |
| Ch1, Ch2, Ch3 có nội dung, hình và bảng; đủ 6 PDF tài liệu | 06/12 |
| Slide Ch1–2 và Ch3 | 07/12 |
| Giai thừa thêm n = 0; mã giả bài Đồ thị đổi sang tiếng Anh; thụt hàng mã giả rõ hơn ở cả 4 bài | 14/12 |

## 6. Giả thuyết kiểm ở Ch4

| | Giả thuyết | Thí nghiệm | Đối chiếu |
|---|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp cả cảnh) tăng theo n và tốn hơn một khung nhiều lần | E1 | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20: fps giảm theo số nút, cùng dạng [3] Hình 6 | E2 | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi nhanh hơn `netv.data()` nhiều lần khi n lớn | E3 | [3] mục 3.2.2 |
| G4 | Phần chữ chỉ chiếm phần nhỏ thời gian mỗi khung; GPU tích hợp chậm hơn GPU rời | E4 | [3] mục 3.2.5 · [4] Hình 4 |

## 7. Quy ước khi viết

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
