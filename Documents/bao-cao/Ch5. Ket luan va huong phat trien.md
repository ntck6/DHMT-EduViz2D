# Chương 5. Kết luận và hướng phát triển

> Khung dọn lại tối 01/12/2026. Người viết: **A**. Viết sau khi có số đo (T2 7 – T3 8/12).

## 5.1. Kết luận

- Đã khảo sát số liệu 4 công trình về vẽ trên trình duyệt ([1]–[4]) theo cùng khung 8 bước của [5].
- Đã cài đặt lại cách vẽ lai của [2] bằng WebGL 2 thành một bộ vẽ có tham số `gpuShare`, dùng cho 3 bài DSA với 19 thuật toán.
- Kết quả đo: trả lời G1–G4; điểm chuyển CPU → GPU trên máy 1 và máy 2. [điền]

## 5.2. Hạn chế

- WebGL 2 không có compute shader, nên mọi việc tính (thuật toán, bố cục) vẫn ở CPU; chỉ việc vẽ được chia.
- Chữ chỉ vẽ được bằng CPU (Canvas 2D), nên số chữ lớn sẽ thành nút thắt.
- Mới đo trên 2 máy, một trình duyệt. [điền thêm sau khi đo]

## 5.3. Hướng phát triển

- **WebGPU:** chuyển cả việc tính bố cục sang GPU như [3]; [4] cho thấy WebGPU nhanh hơn WebGL khi dữ liệu lớn.
- Chọn `gpuShare` tự động theo n và theo loại máy, dựa trên điểm chuyển đo được.
- Thêm thuật toán đồ thị: Dijkstra, Prim, DFS, sắp xếp tô-pô.
