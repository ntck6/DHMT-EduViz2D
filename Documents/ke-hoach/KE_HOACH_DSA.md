# Kế hoạch – EduViz2D: vẽ lai CPU+GPU theo Stardust

Cập nhật 03/12/2026 · Hạn nộp **T5 10/12/2026** · Chia việc chi tiết: `PLAN_PHAN_CONG.md` · Tài liệu: `../bao-cao/Tai lieu tham khao.md`

## 1. Đồ án làm gì

- **Phần mềm:** dạy 19 thuật toán DSA bằng hoạt cảnh. Có 3 bài: Sắp xếp (9 thuật toán), Tìm kiếm hàng loạt (6), Đồ thị (4: BFS, A*, Bellman–Ford, Floyd–Warshall).
- **Thuật toán chạy trên CPU.** Phần nghiên cứu là **cách vẽ** hoạt cảnh.
- **Chỉ cài một bộ vẽ Lai**, theo bài [2] Stardust (EuroVis 2017):
  - GPU (WebGL 2) vẽ các mark nhiều và giống nhau (cột, ô, nút, cạnh) bằng một lệnh;
  - CPU (Canvas 2D) vẽ chữ và các phần ít.
- **Tham số `gpuShare` (0 → 1)** là phần mark giao cho GPU vẽ:
  - 0: Canvas 2D vẽ hết, làm mốc CPU;
  - 1: đúng cách lai của Stardust.
  - Đây là phần nhóm mở rộng: bài báo chỉ so hai đầu.
- **Báo cáo:**
  - Ch1: khung pipeline 8 bước của [5] Parisi, áp dụng cho 2D.
  - Ch2: chỉ bàn số liệu của [1] D3 → [2] Stardust → [3] GraphWaGu → [4] Sengupta.
  - Ch3: chỉ trình bày [2].
  - Ch4: cài [2] vào app rồi đo.

## 2. Cách bộ vẽ Lai chạy trong phần mềm (đã cài)

```
MỖI BƯỚC THUẬT TOÁN (dựng cảnh 1 lần)
  STEP_SORTS[algo] ──► stepForward ──► buildScene: mỗi cột = 10 số (x0,y0 → x1,y1, w, h, màu); chữ = texts
      ──► splitMarks theo gpuShare ──► gpuPart.upload: tải cột lên GPU (chỉ lúc này)

MỖI KHUNG HÌNH (~60 lần/giây)
  renderer.draw(t) ─┬─► GPU: đổi uniform uT → shader tính mix(x0, x1, uT) → 1 lệnh drawArraysInstanced
                    └─► CPU: Canvas 2D fillRect cột còn lại + fillText chữ, phủ lên trên

KHUNG VẼ = 3 canvas chồng nhau:  WebGL (dưới) · Canvas 2D (giữa) · PixiJS chú thích (trên)
```

| File | Vai trò |
|---|---|
| `js/render/gpu-part.js` | Phần GPU: hình chữ nhật, hình tròn, đoạn thẳng; instancing; uniform `uT` |
| `js/render/cpu-part.js` | Phần CPU: Canvas 2D, phần mark còn lại + toàn bộ chữ |
| `js/render/hybrid.js` | Chia mark theo `gpuShare` (`splitMarks`), ghép, đo thời gian GPU / CPU / cả khung |
| `js/cs/sorting.js` | Mẫu dùng bộ vẽ: `buildScene`, thanh trượt `gpuShare`, dòng thời gian vẽ |

**Kết quả đã kiểm (02/12, một máy, đo nhanh):**
- Ảnh ở mọi `gpuShare` giống nhau; chỉ lệch ở mép cột do khử răng cưa.
- 65.536 cột: **45,8 ms/khung (CPU) so với 0,8 ms (lai)**, nhanh hơn khoảng 57 lần. [2] báo 10–100 lần.
- `npm test` 87/87.

## 3. Đã làm / còn phải làm

| | Đã làm ✅ | Còn phải làm |
|---|---|---|
| **Thuật toán (A)** | 9 sắp xếp (bản chạy nhanh + từng bước + mã giả), heap | **6 tìm kiếm** (`dsa/cpu/search.js`), **4 đồ thị** (`dsa/cpu/graph.js`) + test |
| **Bộ vẽ Lai** | 3 file `render/*` chạy được; bài Sắp xếp dùng bộ vẽ Lai, có thanh trượt `gpuShare` | **B:** rà `hybrid.js` để viết Ch3. **C:** rà shader, thử hình tròn và đoạn thẳng, thử trên máy thứ 2 |
| **Giao diện (A)** | Bài Sắp xếp hoàn chỉnh (`status: done`) | Bài **Tìm kiếm**, **Đồ thị**: viết `buildScene` riêng, dùng lại bộ vẽ theo mẫu `sorting.js` |
| **Đo (B)** | Số đo nhanh trên app | **Trang đo `benchmark/`** theo [2] mục 6.1: `gpuShare` 0; 0,25; 0,5; 0,75; 1 × 3 cảnh × n = 10²…10⁶; trung bình 30 khung, chạy 10 lần; 2 máy; xuất CSV vào `Data/` |
| **Tài liệu** | Chốt [1]–[5], PDF trong `Reference/` | – |
| **Báo cáo** | Khung Ch0–Ch5 theo mẫu của thầy, số liệu Ch2 đã kiểm | Viết nội dung: Ch1, Ch2 §2.1, 2.2, 2.5, Ch5 (A) · Ch2 §2.3, **Ch3**, **Ch4** (B) · Ch2 §2.4, Ch3 phần shader (C) |
| **Nộp** | – | Slide, video demo, BTLopNha, Personal Information, cập nhật `KIEM_TRA_YEU_CAU.md` |

## 4. Lịch còn lại

| Ngày | A | B | C |
|---|---|---|---|
| T5 3/12 | `search.js` 6 thuật toán + test; Ch1 §1.3 | Đọc [2] + `hybrid.js`; khung trang đo | Đọc [2] mục 4 + `gpu-part.js`; thử máy 2 |
| T6 4/12 | `graph.js`: BFS, Bellman–Ford + test; Ch2 §2.1–2.2 | Trang đo cảnh cột; Ch2 §2.3 | Thử hình tròn, đoạn thẳng; Ch2 §2.4 |
| T7 5/12 | `graph.js`: A*, Floyd–Warshall; giao diện Tìm kiếm, Đồ thị; ghép 3 bài; **dừng thêm tính năng cuối ngày** | Trang đo đủ 3 cảnh; test cùng ảnh | Sửa lỗi n lớn |
| CN 6/12 | Kiểm tra cả app; chụp hình | **Đo trên 2 máy**, gom CSV | Đo riêng phần GPU |
| T2–T3 7–8/12 | Ch2 §2.5, Ch5; ghép Doc | **Ch3, Ch4** (G1–G4) | Ch3 phần shader |
| T4 9/12 | Slide; Personal Information | BTLopNha; slide phần lai | Video demo |
| T5 10/12 | **Nộp** | | |

**Nếu trễ, cắt theo thứ tự:** Floyd–Warshall → A* → tìm kiếm nội suy, mũ, nhảy bước → hình tròn, đoạn thẳng của bài Đồ thị.
**Không cắt:** bài Sắp xếp với bộ vẽ Lai; tìm kiếm nhị phân; BFS trên lưới; trang đo.

## 5. Giả thuyết kiểm ở Ch4

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Ít phần tử: `gpuShare` = 1 khởi động chậm hơn `gpuShare` = 0 | [2] mục 6 · [4] mục 4.1 |
| G2 | Nhiều phần tử: `gpuShare` = 1 nhanh hơn `gpuShare` = 0 nhiều lần | [2] Hình 7 · [3] Hình 3 |
| G3 | Trượt bằng uniform `t` nhanh hơn tính lại trên CPU rồi tải lại buffer | [2] mục 4, 6 |
| G4 | Phần chữ trên CPU tốn ít, nên lai gần bằng tốc độ GPU; trên GPU tích hợp khoảng cách nhỏ lại | [2] mục 3 · [3] Hình 4 |

**Lưu ý khi viết:**
- Không viết "lai nhanh hơn GPU thuần", vì app không có GPU thuần. Viết: lai gần bằng tốc độ GPU mà vẫn có chữ rõ.
- Đo thời gian vẽ thật bằng `performance.now()`, không chỉ fps, vì fps bị chặn ở 60.
