# Chương 5. Kết luận và hướng phát triển

> Khung, viết T3 8/12.

## 5.1. Kết luận
Kết quả đạt được so với mục tiêu ở Chương 1. Trả lời câu hỏi nghiên cứu theo G1–G4 (Ch4): cách lai có thắng không, trong điều kiện nào; lợi thế GPU thay đổi thế nào khi đi từ sắp xếp (nhiều tính) sang tìm kiếm (chủ yếu đọc bộ nhớ) và đồ thị (truy cập không đều). Nếu cách lai nhanh kém dự kiến: CPU và GPU tranh nhau băng thông bộ nhớ [5].

## 5.2. Hạn chế
WebGL 2 không có compute shader và phép cộng nguyên tử; không có pinned memory, không chồng được chép và tính; JavaScript một luồng, không SIMD; đo trong trình duyệt chịu ảnh hưởng của các tab và GPU được chọn.

## 5.3. Hướng phát triển
- Chuyển phần GPU sang WebGPU compute shader.
- Radix sort trên GPU theo [2].
- BFS lai: chọn CPU hay GPU cho từng tầng theo kích thước sóng [9]; mở rộng từ lưới sang đồ thị tổng quát.
