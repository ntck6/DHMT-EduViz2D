# Data – Dữ liệu thử nghiệm và ảnh kết quả

Theo `Documents/yeu-cau/REGULATION.md` mục 1.5. Kế hoạch đo: `Documents/ke-hoach/KE_HOACH_DSA.md` (CN 6/12); kết quả điền vào `Documents/bao-cao/Ch4. Cai dat va thu nghiem.md`.

| Thư mục con (tạo khi có dữ liệu) | Nội dung |
|---|---|
| `sort/` | CSV thời gian CPU / GPU / Lai theo n = 2¹⁰…2²², tách sắp xếp, chép CPU↔GPU, trộn; thời gian theo số khối k |
| `search/` | CSV tìm kiếm hàng loạt CPU / GPU / Lai theo số truy vấn |
| `graph/` | CSV số ô duyệt của A* so với Dijkstra |
| `screenshots/` | Ảnh chụp các bài, dùng cho hình của Ch3, Ch4 |

Mỗi CSV ghi tên GPU, trình duyệt, kích thước khung vẽ (lấy từ `Source code/benchmark/env.js`); đo trên ít nhất 2 máy.
