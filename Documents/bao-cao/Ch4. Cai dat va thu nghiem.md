# Chương 4. Cài đặt và thử nghiệm

> Khung dọn lại tối 01/12/2026. Theo `FORMAT_PRESENTATION.md`: dùng code có sẵn và tự viết để minh họa giải pháp ở Ch3; nêu mục đích, kết quả, bàn luận. Theo `MANUAL_FAULT.md` mục 6, 7: nêu rõ độ đo và tập dữ liệu thử nghiệm. Người viết: **B** (số đo phần GPU: **C**). Số liệu điền sau buổi đo (việc B1 trong `KE_HOACH.md`).

## 4.1. Mục đích thử nghiệm – giả thuyết

Đổi ngày 05/12/2026: nhóm dùng thư viện NetV.js nên không còn tham số chia việc `gpuShare`. Mốc so sánh CPU (D3-Canvas) và GPU WebGL 1 (Stardust) lấy từ số liệu của bài báo ở Ch2, không đo lại.

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp toàn bộ cảnh) tăng theo n và tốn hơn một khung vẽ nhiều lần; khi ít phần tử, phần cố định (dựng context, biên dịch shader) chiếm phần lớn | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20 (số cạnh = 20 × số nút): fps giảm khi số nút tăng, cùng dạng với [3] Hình 6; ở 50.000 nút / 1 triệu cạnh, fps cùng bậc với khoảng 3 fps của [3] (khác máy) | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi (`node.fill`, `node.position`) nhanh hơn nạp lại toàn bộ bằng `netv.data()` nhiều lần khi n lớn (nhóm thêm) | [3] mục 3.2.2 |
| G4 | Phần chữ (Canvas 2D) chỉ chiếm phần nhỏ thời gian mỗi khung khi n lớn; trên GPU tích hợp, phần NetV.js chậm hơn GPU rời | [3] mục 3.2.5 · [4] Hình 4 |

## 4.2. Môi trường cài đặt

- **Phần mềm:** HTML5, JavaScript (ES module), thư viện NetV.js [3] (WebGL 2, bản 1.2.0-alpha.0, MIT) vẽ hình, Canvas 2D vẽ chữ; PixiJS cho giao diện (tooltip, kéo-thả); chạy bằng `python serve.py`; kiểm thử `node --test`.
- **Phần cứng:**

Đo trên **1 máy có 2 GPU**, mỗi GPU một lần. CPU, RAM, trình duyệt và màn hình giống nhau ở hai lần đo, nên chênh lệch giữa hai lần chỉ do GPU.

| | Lần 1 (GPU rời) | Lần 2 (GPU tích hợp) |
|---|---|---|
| GPU | [điền] | [điền] |
| CPU, RAM | [điền] – chung | ← |
| Trình duyệt, màn hình (Hz) | [điền] – chung | ← |

## 4.3. Cài đặt

| Thành phần | File | Người làm |
|---|---|---|
| 19 thuật toán (bản chạy nhanh + bản từng bước, mã giả): sắp xếp `sort.js`, `steps.js`; tìm kiếm `search.js`; đệ quy `recursion.js` (giai thừa, Fibonacci, N quân hậu) và `hanoi.js` (Tháp Hà Nội); đồ thị `graph.js` (BFS, DFS, Dijkstra, Prim; lưới và đồ thị cạnh có trọng số) | `js/dsa/cpu/` | A |
| Phần CPU của bộ vẽ (Canvas 2D) | `js/render/cpu-part.js` | A |
| Khối bo góc dùng chung (cột, ô, đĩa) | `js/render/block.js` | A |
| Thư viện NetV.js (có sẵn, không sửa) | `lib/netv.min.js` | – |
| Phần GPU: đưa cảnh vào NetV.js, chỉ sửa phần tử đổi, chuyển động | `js/render/netv-part.js` | C |
| Bộ vẽ Lai: định dạng cảnh, vòng đời `setScene` / `draw`, đo | `js/render/hybrid.js` | B |
| 4 bài học: `sorting.js`, `search.js`, `recursion.js` (khung chung `recursion/frame.js` và 4 mặt riêng `recursion/*-view.js`), `graph.js` (chế độ lưới `graph/grid-view.js`, đồ thị nhỏ `graph/net-view.js`, khung hàng đợi / ngăn xếp / heap `graph/ds-view.js`) | `js/cs/` | A |
| Trang đo | `benchmark/` | B |

## 4.4. Tập dữ liệu thử nghiệm

- **3 cảnh**, dựng theo bố cục của các bài:
  - cột (sắp xếp, tìm kiếm);
  - ô lưới + đường đi (chế độ lưới của bài đồ thị);
  - nút + cạnh với số cạnh = 20 × số nút, giống [3] mục 5 (đồ thị).
- **n** = 10², 10³, 10⁴, 10⁵, 10⁶ phần tử; với đồ thị: 1.000 … 50.000 nút như trục của [3] Hình 6; số chữ cố định [điền].
- **Chuyển động:** giống [2] mục 6.1, mark đổi vị trí ngẫu nhiên mỗi khung (seed cố định). Trang đo không chạy thuật toán, nên đo được n lớn hơn n trong bài học.
- **Thách thức có trong tập dữ liệu:**
  - n nhỏ, nơi phần khởi tạo cố định chiếm phần lớn;
  - n rất lớn, nơi hình hẹp hơn 1 điểm ảnh (NetV.js bỏ mất hình quá hẹp, xem Ch3 mục 3.3.2) và buffer lớn;
  - nhiều chữ cùng lúc.

## 4.5. Độ đo và cách đo

- **Độ đúng:** đếm số điểm ảnh có màu trên canvas NetV.js (`getImageData`) và so với tổng diện tích hình tính từ cảnh; báo phần trăm thiếu, cho phép lệch ở mép hình. Thuật toán và bộ vẽ: `npm test`.
- **Hiệu năng:**
  - thời gian khởi tạo + khung đầu (ms); thời gian nạp một bước: sửa từng phần tử so với `netv.data()` (ms);
  - thời gian mỗi khung sau (ms), lấy trung bình 30 khung, chạy 10 lần ([2] mục 6.1);
  - fps.
- **Lưu ý:** `requestAnimationFrame` không nhanh hơn tần số quét màn hình (16,7 ms ở 60 Hz), nên ghi thêm thời gian vẽ thật bằng `performance.now()`; phần GPU đo sau `gl.finish()`.

### 4.5.1. Trang đo (`Source code/benchmark/`)

Chạy `python serve.py` trong `Source code/`, mở http://localhost:5173/benchmark/. Trang gọi đúng bộ vẽ của ứng dụng (`hybrid.js`, `netv-part.js`, `cpu-part.js`), không chạy thuật toán, không dùng PixiJS; khung vẽ 1.000 × 1.000 điểm ảnh CSS như [2, mục 6.1, tr. 8]; dữ liệu sinh từ seed cố định (`benchmark/scenes.js`, kiểm bằng `tests/bench-scenes.test.mjs`) nên hai lần đo (GPU rời, GPU tích hợp) dùng cùng một dữ liệu.

| Thí nghiệm | Cảnh | Cách đo | Cột trong CSV (`metric`) | Mục kết quả |
|---|---|---|---|---|
| E0 độ đúng | n cột liền nhau | Đếm điểm ảnh có màu trên canvas NetV.js (`drawImage` + `getImageData`), so với tổng diện tích cột; đo với `minSize` = 1 (như ứng dụng) và 0 (tắt nâng hình hẹp) | `missing` (%, âm = vẽ dư), `painted`, `expected` | 4.6.1 |
| E1 khởi tạo | cột; ô lưới + đường đi | Mỗi lần: tạo NetV.js mới (context WebGL 2 mới) → `setScene` → khung đầu | `init_upload`, `first_frame`, `init_total` (ms) | 4.6.2 (G1) |
| E2 fps | đồ thị, cạnh = 20 × nút, 1.000…50.000 nút | 1 lượt khởi động (bỏ) + 10 lượt × 30 khung; tĩnh và chuyển động (mọi nút trượt tới vị trí ngẫu nhiên) | `fps_raf` (fps theo `requestAnimationFrame`), `frame`, `gpu` (ms), `init_upload` | 4.6.3 (G2) |
| E3 một bước | n cột, 2 cột đổi chỗ + đổi màu | `setScene` + khung đầu; `patch` = sửa từng phần tử (`rebuildShare` = ∞), `rebuild` = `netv.data()` (`rebuildShare` = 0) | `step_upload`, `step_total` (ms) | 4.6.4 (G3) |
| E4 phần chữ | n cột + k chữ (mặc định 100) | Như E2, cảnh tĩnh; tách thời gian NetV.js và Canvas 2D | `gpu`, `cpu_text`, `frame` (ms), `cpu_share` (%) | 4.6.5 (G4) |

Mỗi dòng CSV gồm: thí nghiệm, cảnh, số mark, số cạnh, số chữ, biến thể, độ đo, đơn vị, trung bình, độ lệch chuẩn, nhỏ nhất, lớn nhất, số lần, tab có hiện không, tên máy, GPU, trình duyệt, DPR, cỡ khung, ngày giờ.

**Chọn GPU cho Chrome (Windows 11):** Settings → System → Display → Graphics → chọn Chrome → Options: **High performance** (GPU rời) cho lần 1, **Power saving** (GPU tích hợp) cho lần 2; tắt hẳn Chrome rồi mở lại. Kiểm tra ở `chrome://gpu`, dòng `GL_RENDERER`, và cột GPU trong CSV: phải là GPU đã chọn. Đặt "Tên máy" là `may1-gpu-roi` và `may1-gpu-tich-hop`. *(Cách đổi GPU chưa kiểm trên máy nhóm; nếu `GL_RENDERER` không đổi thì ghi lại và chỉ dùng GPU rời.)*

**Lưu ý khi đo:** để tab trang đo hiện trên màn hình (tab ẩn thì trình duyệt giảm `requestAnimationFrame`, fps sai); cắm sạc; đặt "Tên máy" rồi bấm "Tải CSV", chép file vào `Data/render/`. Trên Windows (ANGLE / Direct3D), `gl.finish()` có thể trả về sớm nên `frame`, `gpu` chỉ dùng để so tương đối; số để so với [3, Hình 6, tr. 5] là `fps_raf`.

*Chạy thử 05/12 (máy RTX 3050 Laptop, n nhỏ, 2 lượt – không dùng làm kết quả): trang chạy hết E0–E4; E0 cho thấy không nâng hình hẹp thì 20.000 cột thiếu 100 %, nâng lên 1 điểm ảnh thì vẽ dư; E3 ở 20.000 cột: sửa từng phần tử khoảng 2 ms, `netv.data()` khoảng 136 ms.*

## 4.6. Kết quả

- 4.6.1. Kiểm tra tính đúng – phần trăm điểm ảnh thiếu theo n (trước và sau khi nâng kích thước tối thiểu 1 điểm ảnh). [điền]
- 4.6.2. Khởi tạo + khung đầu theo n (G1) – biểu đồ log–log như Hình 7 của [2]. [điền]
- 4.6.3. fps theo số nút, mật độ 20 (G2) – vẽ chung trục với số của [3] Hình 6 (NetV, Stardust, D3-Canvas). [điền]
- 4.6.4. Nạp một bước: sửa từng phần tử so với nạp lại toàn bộ (G3). [điền]
- 4.6.5. Phần chữ trong thời gian khung; so sánh GPU rời và GPU tích hợp trên cùng máy (G4). [điền]

## 4.7. Bàn luận

- Đối chiếu với số liệu Ch2: [2] Hình 7 (2× khung đầu, 10–100× các khung sau); [3] Hình 6 (fps theo số nút, ~3 fps ở 50.000 nút / 1 triệu cạnh); [5] mục 4.1 (khoảng 0,1 s dựng WebGL); [4] Hình 4 (GPU tích hợp).
- Trả lời G1–G4; nêu từ n bao nhiêu thì nên nạp lại toàn bộ thay vì sửa từng phần tử. [điền]
- Không kết luận NetV.js nhanh hơn Stardust ở mọi cỡ: theo [3] Hình 6, ở 5.000–10.000 nút Stardust có fps cao hơn.
