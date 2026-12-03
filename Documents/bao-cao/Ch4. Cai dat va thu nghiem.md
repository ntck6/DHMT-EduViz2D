# Chương 4. Cài đặt và thử nghiệm

> Khung dọn lại tối 01/12/2026. Theo `FORMAT_PRESENTATION.md`: dùng code có sẵn và tự viết để minh họa giải pháp ở Ch3; nêu mục đích, kết quả, bàn luận. Theo `MANUAL_FAULT.md` mục 6, 7: nêu rõ độ đo và tập dữ liệu thử nghiệm. Người viết: **B** (số đo phần GPU: **C**). Số liệu điền sau buổi đo CN 6/12.

## 4.1. Mục đích thử nghiệm – giả thuyết

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Ít phần tử: `gpuShare` = 1 khởi động chậm hơn `gpuShare` = 0 (biên dịch shader, dựng context) | [2] mục 6 · [4] mục 4.1 |
| G2 | Nhiều phần tử: các khung sau với `gpuShare` = 1 nhanh hơn `gpuShare` = 0 nhiều lần | [2] Hình 7 · [3] Hình 3 |
| G3 | Nội suy chuyển động bằng uniform `t` nhanh hơn tính lại vị trí trên CPU rồi tải lại buffer | [2] mục 4, 6 |
| G4 | Chữ do CPU vẽ tốn ít thời gian, nên `gpuShare` = 1 tốt nhất khi n lớn; trên GPU tích hợp, khoảng cách giữa hai đầu mút nhỏ lại | [2] mục 3 · [3] Hình 4 |

## 4.2. Môi trường cài đặt

- **Phần mềm:** HTML5, JavaScript (ES module), WebGL 2 + GLSL ES 3.00, Canvas 2D; PixiJS cho giao diện (tooltip, kéo-thả); chạy bằng `python serve.py`; kiểm thử `node --test`.
- **Phần cứng:**

| | Máy 1 (GPU rời) | Máy 2 (GPU tích hợp) |
|---|---|---|
| CPU, RAM, GPU | [điền] | [điền] |
| Trình duyệt, màn hình (Hz) | [điền] | [điền] |

## 4.3. Cài đặt

| Thành phần | File | Người làm |
|---|---|---|
| 19 thuật toán (bản chạy nhanh + bản từng bước, mã giả) | `js/dsa/cpu/` | A |
| Phần CPU của bộ vẽ (Canvas 2D) | `js/render/cpu-part.js` | A |
| Phần GPU của bộ vẽ (WebGL 2, instancing, uniform `t`) | `js/render/gpu-part.js` | C |
| Bộ vẽ Lai: chia mark theo `gpuShare`, ghép, đo | `js/render/hybrid.js` | B |
| 3 bài học, thanh trượt `gpuShare` | `js/cs/` | A |
| Trang đo | `benchmark/` | B |

## 4.4. Tập dữ liệu thử nghiệm

- **3 cảnh**, dựng theo bố cục của 3 bài:
  - cột (sắp xếp);
  - ô mảng + đường đi truy vấn (tìm kiếm);
  - lưới + nút + cạnh (đồ thị).
- **n** = 10², 10³, 10⁴, 10⁵, 10⁶ mark; số chữ cố định [điền].
- **Chuyển động:** giống [2] mục 6.1, mark đổi vị trí ngẫu nhiên mỗi khung (seed cố định). Trang đo không chạy thuật toán, nên đo được n lớn hơn n trong bài học.
- **Thách thức có trong tập dữ liệu:**
  - n nhỏ, nơi GPU có thể thua;
  - n rất lớn, nơi Canvas 2D gần như đứng hình và WebGL có thể chạm giới hạn buffer;
  - nhiều chữ cùng lúc.

## 4.5. Độ đo và cách đo

- **Độ đúng:** với cùng cảnh, ảnh ở mọi `gpuShare` so với ảnh `gpuShare` = 0 (`getImageData`); báo số điểm ảnh lệch, cho phép lệch ở mép hình. Thuật toán: `npm test`.
- **Hiệu năng:**
  - thời gian khởi tạo + khung đầu (ms);
  - thời gian mỗi khung sau (ms), lấy trung bình 30 khung, chạy 10 lần ([2] mục 6.1);
  - fps.
- **Lưu ý:** `requestAnimationFrame` không nhanh hơn tần số quét màn hình (16,7 ms ở 60 Hz), nên ghi thêm thời gian vẽ thật bằng `performance.now()`; phần GPU đo sau `gl.finish()`.

## 4.6. Kết quả

- 4.6.1. Kiểm tra tính đúng – bảng số điểm ảnh lệch theo `gpuShare`. [điền]
- 4.6.2. Khởi tạo + khung đầu theo n (G1) – biểu đồ log–log như Hình 7 của [2]. [điền]
- 4.6.3. Thời gian mỗi khung theo n và `gpuShare` (G2) – điểm chuyển CPU → GPU. [điền]
- 4.6.4. Nội suy bằng uniform so với tải lại buffer (G3). [điền]
- 4.6.5. Ảnh hưởng của số chữ; so sánh máy 1 và máy 2 (G4). [điền]

## 4.7. Bàn luận

- Đối chiếu với số liệu Ch2: [2] Hình 7 (2× khung đầu, 10–100× các khung sau); [4] mục 4.1 (khoảng 0,1 s dựng WebGL); [3] Hình 4 (GPU tích hợp).
- Trả lời G1–G4; nêu `gpuShare` nên chọn theo n. [điền]
