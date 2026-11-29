# Chương 4. Cài đặt và thử nghiệm

> Khung, điền số liệu sau buổi đo CN 6/12 (xem `../ke-hoach/KE_HOACH_DSA.md`). Mọi CSV lưu ở `Data/`, ghi kèm tên GPU và trình duyệt.
> Mỗi mục thí nghiệm theo cùng một khuôn: **giả thuyết (lấy từ bài báo) → cách đo → kết quả (bảng, biểu đồ) → so với số của bài báo → kết luận giả thuyết đúng hay sai trong trình duyệt.**

## Giả thuyết

| | Giả thuyết | Nguồn | Kiểm ở |
|---|---|---|---|
| **G1** | Trộn k nhánh một lượt nhanh hơn trộn từng cặp; thời gian trộn tăng theo log k | [1] mục 6.2 (bỏ trộn nhiều nhánh chỉ còn 1,75×) | 4.3, 4.5 |
| **G2** | GPU sắp nhanh hơn CPU khi n đủ lớn, nếu **không** tính thời gian chép | [2] tr. 5, tr. 8 | 4.3 |
| **G3** | Tính cả thời gian chép CPU↔GPU thì lợi thế GPU giảm; với tìm kiếm có thể mất hẳn | [2] tr. 5; [4] tr. 10 | 4.4, 4.6 |
| **G4** | Cách lai nhanh hơn cả CPU lẫn GPU khi chọn k hợp lý | [3] (tóm tắt: tới 3,47×) | 4.3, 4.5 |

> **Đo sơ bộ G1 (30/11, Node 24, máy A – chưa phải số liệu báo cáo):** trộn 2²⁰ số, k = 2 / 4 / 8 / 16 / 64: `kWayMerge` 14,6 / 33,3 / 44,9 / 61,4 / 99,0 ms; `pairwiseMerge` 16,7 / 26,4 / 39,6 / 48,6 / 81,2 ms. Với 2²³ số cũng vậy: trộn từng cặp nhanh hơn khi k ≥ 4. Nếu trình duyệt cho kết quả giống, **G1 sai trong trình duyệt** – giải thích dự kiến (chưa kiểm, cần đo thêm khi viết): lợi thế của [1] đến từ nhiều lõi + SIMD làm băng thông bộ nhớ thành nút thắt; JavaScript một luồng thì nút thắt là số lệnh mỗi phần tử, và vòng trộn hai mảng đơn giản hơn vòng có heap. Đây là kết quả đáng viết, không phải lỗi.

## 4.1. Môi trường cài đặt
Máy, CPU, GPU, trình duyệt (`benchmark/env.js`); cấu trúc mã nguồn; số kiểm thử.

## 4.2. Kiểm tra tính đúng
Mọi cách sắp xếp cho kết quả không giảm và là hoán vị của mảng vào; các phân bố: ngẫu nhiên, gần có thứ tự, đảo ngược, nhiều phần tử trùng. Bản từng bước: mọi dòng mã giả được đi qua, giá trị trong câu giải thích khớp cột đang tô (test tự động).

## 4.3. Thời gian sắp xếp theo n (G1, G2, G4)
9 thuật toán CPU; bitonic GPU; lai – n = 2¹⁰ … 2²². Bảng và biểu đồ.

## 4.4. Phần thời gian chép CPU↔GPU (G3)
Tách T_sắp xếp, T_chép, T_trộn. Băng thông chép đo được trong trình duyệt so với PCIe 11 GiB/s đo trong [4] (tr. 10). So với ghi chú của [2] (thời gian GPU không tính chép).

## 4.5. Chọn số khối k cho cách lai (G1, G4)
Thời gian trộn theo k (`kWayMerge`); tổng thời gian theo k; k tốt nhất theo n.

## 4.6. Tìm kiếm hàng loạt (G3)
CPU / GPU / Lai theo số truy vấn; chọn tỉ lệ f, so với mô hình của [4].

## 4.7. Đồ thị
Số ô duyệt của A* so với Dijkstra trên lưới 20², 50², 100²; thời gian 8 thuật toán CPU theo V, E; BFS và Bellman–Ford lưới trên CPU so với GPU theo kích thước lưới (cách làm GPU như [8]).

## 4.8. Nhận xét
Tổng hợp G1–G4: đúng / sai / đúng một phần trong trình duyệt, kèm lý do.
