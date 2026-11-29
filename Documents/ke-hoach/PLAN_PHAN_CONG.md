# Phân công

Cập nhật 28/11/2026. Chia việc theo tầng tính toán: **A – CPU (trưởng nhóm), B – CPU+GPU, C – GPU**. Chi tiết từng bài, giao diện hàm giữa 3 người và lịch từng ngày: `KE_HOACH_DSA.md` mục 2–3. Bảng này chép sang `Personal Information/` khi nộp.

| Người | Code | Báo cáo | Sản phẩm nộp |
|---|---|---|---|
| **A – Trưởng nhóm, CPU** | `js/dsa/cpu/` (**9 thuật toán sắp xếp**: Counting, Radix, Merge, Heap, Quick, Bitonic, Shell, Insertion, Bubble; heap, trộn k nhánh; **6 thuật toán tìm kiếm**: băm, nội suy, nhị phân, mũ, nhảy bước, tuần tự; **8 thuật toán đồ thị**: BFS, DFS, sắp xếp tô-pô, Dijkstra, A*, Prim, Bellman–Ford, Floyd–Warshall) + test; khung bài học (mã giả, bộ đếm, tua lại); ghép 3 bài | Ch1; Ch2 mục 2.1, 2.2 [1], 2.5, 2.6 và gộp chương; Ch3, Ch4 phần CPU; Ch5; ghép Doc | Khung slide, slide phần CPU; Personal Information; nộp bài |
| **B – CPU+GPU** | `js/dsa/hybrid/` (sắp xếp lai, tìm kiếm lai) + test; trang đo, xuất CSV; chạy song song 2–3 khung CPU / GPU / Lai; so đồ thị lưới CPU với GPU, BFS lai nếu kịp | Ch2 mục 2.4 [3], [4]; **Ch3 phần lai ★**; Ch4 phần lai, chọn k | BTLopNha; slide phần lai |
| **C – GPU** | `js/dsa/gpu/` (Bitonic sort, Odd-even, Counting sort nếu kịp; tìm kiếm nhị phân, nội suy, tuần tự; BFS và Bellman–Ford trên lưới, Floyd–Warshall nếu kịp; scan – bằng WebGL 2); hiện mảng 2²⁰ thành ảnh; kiểm tra trên 2 máy | Ch2 mục 2.3 [2]; Ch3, Ch4 phần GPU | Video demo; slide phần GPU |
| Cả nhóm | Review chéo; chạy thử trên máy khác, tắt mạng trước khi nộp | Đọc chéo chương của nhau | – |

**Mốc chung:** T2 30/11 xong Ch2 · T5 3/12 có bản lai dùng GPU thật · T7 5/12 dừng thêm tính năng · CN 6/12 đo · T3 8/12 đủ 5 chương · T5 10/12 nộp.

## Chạy ứng dụng
Trong thư mục `Source code/`: `python serve.py` rồi mở http://localhost:5173 ; kiểm thử: `npm test`.

## Rủi ro
- Chưa có toàn văn [3] → B tải qua thư viện trường trước T2 30/11.
- WebGL 2 khác nhau giữa máy (texture số thực, kích thước tối đa) → C kiểm tra sớm trên 2 máy (T3 1/12).
- B phụ thuộc code của A và C → dùng bản tạm theo đúng giao diện hàm để không bị chặn.
- Thiếu thời gian → cắt theo thứ tự trong `KE_HOACH_DSA.md`: Counting sort GPU, Floyd–Warshall GPU, BFS lai, nội suy và tuần tự GPU, scan GPU, tìm kiếm lai.
