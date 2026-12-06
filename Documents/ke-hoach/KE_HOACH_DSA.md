# Kế hoạch – EduViz2D: vẽ lai CPU+GPU theo NetV.js

Cập nhật 03/12/2026 · Hạn nộp **T5 10/12/2026** · Chia việc chi tiết: `PLAN_PHAN_CONG.md` · Tài liệu: `../bao-cao/Tai lieu tham khao.md`

## 1. Đồ án làm gì

- **Phần mềm:** dạy 19 thuật toán DSA bằng hoạt cảnh (đổi ngày 06/12, xem `THIET_KE_TIM_KIEM_DE_QUY.md`, `THIET_KE_DE_QUY.md`). Có 4 bài: Sắp xếp (9 thuật toán) ✅, Tìm kiếm (tuần tự, nhị phân) ✅, Đệ quy (4: giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu) ✅, Đồ thị (4: BFS, DFS, Dijkstra, Prim) ✅.
- **Thuật toán chạy trên CPU.** Phần nghiên cứu là **cách vẽ** hoạt cảnh.
- **Chỉ có một bộ vẽ Lai**, theo bài [3] NetV.js (Visual Informatics 2021) – đổi từ Stardust ngày 04/12; **từ 05/12 dùng thư viện NetV.js** (`lib/netv.min.js`, MIT) và bỏ tham số `gpuShare`:
  - thư viện NetV.js (WebGL 2, instancing) vẽ mọi mark (cột, ô, nút, cạnh), mỗi loại một lệnh;
  - Canvas 2D vẽ chữ (giống [3] mục 3.2.5: nhãn trên CPU).
- **Nhóm tự viết:** đổi bước thuật toán thành cảnh; đưa cảnh vào thư viện, mỗi bước chỉ sửa phần tử đổi; chuyển động (CPU tính vị trí mỗi khung); lớp chữ; phần đo.
- **Mốc so sánh** CPU (D3-Canvas) và WebGL 1 (Stardust) lấy từ số liệu bài báo ở Ch2, không đo lại.
- **Báo cáo:**
  - Ch1: khung pipeline 8 bước của [6] Parisi, áp dụng cho 2D.
  - Ch2: chỉ bàn số liệu của [1] D3 → [2] Stardust → [3] NetV.js → [4] GraphWaGu → [5] Sengupta.
  - Ch3: chỉ trình bày [3].
  - Ch4: dùng [3] trong app, làm lại [3] Hình 6 và đo chi phí nạp từng bước.

## 2. Cách bộ vẽ Lai chạy trong phần mềm (đã cài)

```
MỖI BƯỚC THUẬT TOÁN (dựng cảnh 1 lần)
  STEP_SORTS[algo] ──► stepForward ──► buildScene: mỗi hình chữ nhật = 12 số (x0,y0 → x1,y1, w, h0 → h1, arc, màu); chữ = texts
      ──► netvPart.upload: lần đầu / khung đổi cỡ → tạo NetV.js + netv.data(cảnh)
                           đổi ít (≤ 1/4)        → node.fill / node.position cho đúng phần tử đổi
                           đổi nhiều             → netv.data(cảnh)

MỖI KHUNG HÌNH (~60 lần/giây)
  renderer.draw(t) ─┬─► CPU tính vị trí các cột đang trượt → node.position → netv.draw() (1 lệnh/loại)
                    └─► Canvas 2D fillText chữ, phủ lên trên

KHUNG VẼ (từ dưới lên):  <div> NetV.js (WebGL 2) · Canvas 2D chữ · PixiJS (nhận chuột, tay nắm kéo-thả)
```

| File | Vai trò |
|---|---|
| `lib/netv.min.js` | Thư viện NetV.js (không sửa) |
| `js/core/netv-layer.js` | Thẻ `<div>` chứa NetV.js, nằm dưới cùng |
| `js/render/netv-part.js` | Phần GPU: cảnh → nút / cạnh của NetV.js; chỉ sửa phần tử đổi; chuyển động; hình hẹp nâng lên 1 điểm ảnh |
| `js/render/cpu-part.js` | Phần CPU: Canvas 2D vẽ chữ |
| `js/render/hybrid.js` | Định dạng cảnh (`MARK_FLOATS`), vòng đời `setScene` / `draw(t)`, đo thời gian NetV.js / chữ / cả khung |
| `js/cs/sorting.js` | Mẫu dùng bộ vẽ: `buildScene`, dòng thời gian vẽ |

**Kết quả đã kiểm (05/12, một máy, đo nhanh trong khung xem của Claude):**
- 1.024 → 65.536 cột đều hiện đủ (trước khi nâng hình hẹp lên 1 điểm ảnh, từ 16.384 cột trở lên NetV.js không vẽ gì).
- 65.536 cột: nạp cảnh lần đầu khoảng 550 ms; mỗi bước sau khoảng 5 ms; mỗi khung khoảng 2–5 ms (NetV.js 1,6–4,8 ms). Chưa đo đúng cách (30 khung × 10 lần).
- Số 02/12 (45,8 ms so với 0,8 ms) đo bằng code tự viết cũ, **không dùng nữa**.
- `npm test` 86/86.

## 3. Đã làm / còn phải làm

| | Đã làm ✅ | Còn phải làm |
|---|---|---|
| **Thuật toán (A)** | 9 sắp xếp (bản chạy nhanh + từng bước + mã giả), heap | **6 tìm kiếm** (`dsa/cpu/search.js`), **4 đồ thị** (`dsa/cpu/graph.js`) + test |
| **Bộ vẽ Lai** | Dùng thư viện NetV.js (05/12); bài Sắp xếp chạy tới 65.536 cột | **B:** rà `hybrid.js` để viết Ch3. **C:** rà `netv-part.js` và mã nguồn shader của NetV.js, thử hình tròn và cạnh, thử trên máy thứ 2 |
| **Giao diện (A)** | Bài Sắp xếp hoàn chỉnh (`status: done`) | Bài **Tìm kiếm**, **Đồ thị**: viết `buildScene` riêng, dùng lại bộ vẽ theo mẫu `sorting.js` |
| **Đo (B)** | Số đo nhanh trên app; ✅ **trang đo `benchmark/`** (05/12): E0–E4, CSV, chạy thử được | **CN 6/12: chạy trang đo trên 2 máy** (GPU rời, GPU tích hợp), n tới 10⁶ nếu máy chịu được; tải CSV vào `Data/`; điền Ch4 mục 4.2, 4.6 (cách dùng: Ch4 mục 4.5.1) |
| **Tài liệu** | Chốt [1]–[6], PDF trong `Reference/` | – |
| **Báo cáo** | Khung Ch0–Ch5 theo mẫu của thầy, số liệu Ch2 đã kiểm | Viết nội dung: Ch1, Ch2 §2.1, 2.2, 2.5, Ch5 (A) · Ch2 §2.3, **Ch3**, **Ch4** (B) · Ch2 §2.4, Ch3 phần shader (C) |
| **Nộp** | – | Slide, video demo, BTLopNha, Personal Information, cập nhật `KIEM_TRA_YEU_CAU.md` |

## 4. Lịch còn lại

| Ngày | A | B | C |
|---|---|---|---|
| T5 3/12 | `search.js` 6 thuật toán + test; Ch1 §1.3 | Đọc [2] + `hybrid.js`; khung trang đo | Đọc [3] mục 3.2.2 + `netv-part.js`; thử máy 2 |
| T6 4/12 | `graph.js`: BFS, Bellman–Ford + test; Ch2 §2.1–2.2 | Trang đo cảnh cột; Ch2 §2.3 | Thử hình tròn, cạnh; Ch2 §2.4 |
| T7 5/12 | `graph.js`: A*, Floyd–Warshall; giao diện Tìm kiếm, Đồ thị; ghép 3 bài; **dừng thêm tính năng cuối ngày** | Trang đo đủ 3 cảnh; kiểm không thiếu hình | Sửa lỗi n lớn |
| CN 6/12 | Kiểm tra cả app; chụp hình | **Đo trên 2 máy**, gom CSV | Đo riêng phần GPU |
| T2–T3 7–8/12 | Ch2 §2.5, Ch5; ghép Doc | **Ch3, Ch4** (G1–G4) | Ch3 phần shader |
| T4 9/12 | Slide; Personal Information | BTLopNha; slide phần lai | Video demo |
| T5 10/12 | **Nộp** | | |

> Lịch trên là lịch cũ (01/12). Từ 06/12: Tìm kiếm còn 2 thuật toán, thêm bài Đệ quy, Đồ thị đổi thành BFS, DFS, Dijkstra, Prim; nhảy bước, mũ, nội suy, băm, A*, Bellman–Ford, Floyd–Warshall chuyển sang hướng phát triển (Ch5).

**Nếu trễ, cắt theo thứ tự:** Prim → Dijkstra → hình tròn, cạnh của bài Đồ thị.
**Không cắt:** bài Sắp xếp với bộ vẽ Lai; bài Tìm kiếm; bài Đệ quy; BFS trên lưới; trang đo.

## 5. Giả thuyết kiểm ở Ch4

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp toàn bộ cảnh) tăng theo n, tốn hơn một khung nhiều lần; ít phần tử thì phần cố định chiếm phần lớn | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20: fps giảm theo số nút, cùng dạng [3] Hình 6; 50.000 nút / 1 triệu cạnh cùng bậc khoảng 3 fps | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi nhanh hơn `netv.data()` nhiều lần khi n lớn (nhóm thêm) | [3] mục 3.2.2 |
| G4 | Phần chữ (Canvas 2D) chỉ chiếm phần nhỏ thời gian khung khi n lớn; GPU tích hợp chậm hơn GPU rời | [3] mục 3.2.5 · [4] Hình 4 |

**Lưu ý khi viết:**
- Không viết "lai nhanh hơn GPU thuần", vì app không có GPU thuần.
- Không viết "NetV.js nhanh hơn Stardust ở mọi cỡ": theo [3] Hình 6, ở 5.000–10.000 nút Stardust có fps cao hơn.
- Không viết "cải tiến thuật toán": nhóm dùng thư viện, phần tự viết là cách nạp từng bước và chuyển động.
