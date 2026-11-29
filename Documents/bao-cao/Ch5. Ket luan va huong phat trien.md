# Chương 5. Kết luận và hướng phát triển

> Khung, viết T3 8/12.

## 5.1. Kết luận
Kết quả đạt được so với mục tiêu ở Chương 1; cách lai có thắng không, trong điều kiện nào.

## 5.2. Hạn chế
WebGL 2 không có compute shader và phép cộng nguyên tử; không có pinned memory; đo trong trình duyệt chịu ảnh hưởng của các tab và GPU được chọn.

## 5.3. Hướng phát triển
- Chuyển phần GPU sang WebGPU compute shader.
- Radix sort trên GPU theo [2].
- BFS trên đồ thị tổng quát, lai CPU+GPU theo Hong, Oguntebi, Olukotun (PACT 2011).
