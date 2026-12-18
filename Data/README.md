# Data – Dữ liệu thử nghiệm và ảnh kết quả

Theo `Documents/yeu-cau/REGULATION.md` mục 1.5. Kế hoạch đo: `Documents/ke-hoach/KE_HOACH.md` (việc B1); kết quả điền vào `Documents/bao-cao/Ch4. Cai dat va thu nghiem.md`.

| Thư mục con (tạo khi có dữ liệu) | Nội dung |
|---|---|
| `render/` | CSV từ trang đo `Source code/benchmark/`: thời gian khởi tạo + khung đầu và thời gian mỗi khung sau (ms) và thời gian nạp một bước (sửa từng phần tử / `netv.data()`) của bộ vẽ Lai (thư viện NetV.js + Canvas 2D), 3 cảnh (cột, ô mảng, nút/cạnh mật độ 20 như [3] Hình 6) × n = 10²…10⁶ |
| `screenshots/` | Ảnh chụp các bài, dùng cho hình của Ch3, Ch4 |

Mỗi CSV ghi tên GPU, trình duyệt, kích thước khung vẽ (lấy từ `Source code/benchmark/env.js`); đo trên 1 máy, 2 lần: GPU rời (`may1-gpu-roi`) và GPU tích hợp (`may1-gpu-tich-hop`), cách đổi GPU ở `Ch4` mục 4.5.1.
