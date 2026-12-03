# Data – Dữ liệu thử nghiệm và ảnh kết quả

Theo `Documents/yeu-cau/REGULATION.md` mục 1.5. Kế hoạch đo: `Documents/ke-hoach/KE_HOACH_DSA.md` (CN 6/12); kết quả điền vào `Documents/bao-cao/Ch4. Cai dat va thu nghiem.md`.

| Thư mục con (tạo khi có dữ liệu) | Nội dung |
|---|---|
| `render/` | CSV từ trang đo `Source code/benchmark/`: thời gian khởi tạo + khung đầu và thời gian mỗi khung sau (ms) của bộ vẽ Lai, theo `gpuShare` (0; 0,25; 0,5; 0,75; 1) × 3 cảnh (cột, ô mảng, lưới/nút/cạnh) × n = 10²…10⁶ |
| `screenshots/` | Ảnh chụp các bài, dùng cho hình của Ch3, Ch4 |

Mỗi CSV ghi tên GPU, trình duyệt, kích thước khung vẽ (lấy từ `Source code/benchmark/env.js`); đo trên 2 máy (GPU rời và GPU tích hợp nếu có).
