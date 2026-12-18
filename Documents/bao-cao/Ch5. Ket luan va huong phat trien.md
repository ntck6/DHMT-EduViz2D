# Chương 5. Kết luận và hướng phát triển

> Khung dọn lại tối 01/12/2026. Người viết: **A**. Viết sau khi có số đo (việc A5 trong `KE_HOACH.md`).

## 5.1. Kết luận

- Đã khảo sát số liệu 5 công trình về vẽ trên trình duyệt ([1]–[5]) theo cùng khung 8 bước của [6].
- Đã dùng thư viện [3] NetV.js theo cách chia việc của [2], [3] (WebGL 2 instancing vẽ hình, Canvas 2D vẽ chữ) làm bộ vẽ cho 4 bài DSA với 19 thuật toán (sắp xếp 9, tìm kiếm 2, đệ quy 4, đồ thị 4); nhóm tự viết phần nạp từng bước và chuyển động.
- Kết quả đo: trả lời G1–G4; so fps theo số nút với [3] Hình 6 với GPU rời và GPU tích hợp (cùng máy). [điền]

## 5.2. Hạn chế

- WebGL 2 không có compute shader, nên mọi việc tính (thuật toán, bố cục) vẫn ở CPU; GPU chỉ vẽ.
- Chữ chỉ vẽ được bằng CPU (Canvas 2D), nên số chữ lớn sẽ thành nút thắt.
- NetV.js không nội suy chuyển động trên GPU, không đổi kích thước được (phải tạo lại khi khung đổi cỡ) và bỏ mất hình hẹp dưới khoảng 0,5 điểm ảnh (nhóm nâng lên tối thiểu 1 điểm ảnh).
- Mới đo trên 1 máy (2 GPU: rời và tích hợp), một trình duyệt; chưa đo laptop văn phòng chỉ có GPU tích hợp. [điền thêm sau khi đo]

## 5.3. Hướng phát triển

- **WebGPU:** chuyển cả việc tính bố cục sang GPU như [4]; [5] cho thấy WebGPU nhanh hơn WebGL khi dữ liệu lớn.
- Nội suy vị trí ngay trong shader (cần sửa thư viện) để chuyển động không phải ghi lại buffer vị trí mỗi khung.
- Thêm thuật toán tìm kiếm: nhảy bước, mũ, nội suy, băm; so nhiều truy vấn cùng lúc.
- Thêm thuật toán đồ thị: A*, Bellman–Ford, Floyd–Warshall, sắp xếp tô-pô.
