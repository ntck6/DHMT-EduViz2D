# Chương 3. Phương pháp

> Khung, viết từ T2 7/12 khi code xong (xem `../ke-hoach/KE_HOACH_DSA.md`). Chỉ mô tả những gì đã cài đặt được. Mỗi mục: làm theo bài báo nào, và **khác bài đó ở đâu khi chạy trong trình duyệt** (không CUDA, không compute shader, không pinned memory) [6], [7].

## 3.1. Tổng quan
Một câu hỏi, ba lần kiểm chứng: bài 1 Sắp xếp là **trọng tâm** (đủ CPU / GPU / lai); bài 2 Tìm kiếm (ít tính, nhiều đọc bộ nhớ) và bài 3 Đồ thị (truy cập không đều) là **phần mở rộng**. Hình 3.1: sơ đồ 3 bài, cấu trúc dữ liệu dùng ở mỗi bài, và giao diện hàm giữa ba tầng CPU / GPU / lai.

## 3.2. Sắp xếp trên CPU (theo [1])
9 thuật toán, mỗi thuật toán có bản chạy nhanh (để đo) và bản từng bước (để minh họa): bảng độ phức tạp. Trộn k nhánh bằng heap (`kWayMerge`) – ý "trộn nhiều nhánh" của [1]. Nêu rõ: JavaScript một luồng, không SIMD → chỉ so cấu trúc thuật toán, không so số tuyệt đối với [1]. **Kiểu dữ liệu:** phần minh họa dùng số nguyên 3–100 (dễ đọc, Counting và Radix sort cần khóa nguyên); phần đo dùng số thực 32 bit ngẫu nhiên – bản chạy nhanh của Radix sort xử lý được số thực (kể cả số âm) bằng cách đổi bit, còn Counting sort chỉ đo với khóa nguyên. Trộn: `kWayMerge` (một lượt, heap) và `pairwiseMerge` (từng cặp, ⌈log₂k⌉ lượt) để kiểm G1. Bản minh họa khác bản đo ở Quick sort (Lomuto, pivot cuối ↔ trung vị của 3) và Insertion sort (đổi chỗ ↔ dời phần tử).

## 3.3. Sắp xếp trên GPU bằng WebGL 2 (theo [2])
Bitonic sort: dữ liệu trong texture; mỗi bước so sánh–đổi chỗ là một lượt vẽ vào framebuffer (render-to-texture, ping-pong); đọc về bằng `readPixels` [6]. Vì sao bitonic thay cho radix sort của [2]: luồng so sánh cố định, không cần compute shader hay phép cộng nguyên tử.

## 3.4. Sắp xếp lai CPU+GPU (cài đặt theo [3]) ★
Chia k khối → GPU xếp từng khối → chép về → CPU trộn k nhánh bằng heap. Công thức T = T_sắp xếp + T_chép + T_trộn. Khác biệt so với [3] trong trình duyệt: không pinned memory, không CUDA stream, không chồng được chép và tính.

## 3.5. Tổng tiền tố (scan)
Tuần tự O(n); Hillis–Steele trên GPU, log₂n lượt vẽ. Giải thích bước 3 của radix sort trong [2].

## 3.6. Tìm kiếm hàng loạt (theo [4])
Tìm phần tử lớn nhất ≤ truy vấn (predecessor search) cho nhiều truy vấn: CPU (6 thuật toán), GPU (mỗi điểm ảnh một truy vấn), lai chia tỉ lệ f như mô hình của [4].

## 3.7. Đồ thị (GPU theo [8])
8 thuật toán trên CPU: BFS (hàng đợi), DFS (ngăn xếp), sắp xếp tô-pô, Dijkstra, A*, Prim (hàng đợi ưu tiên – `createMinHeap`), Bellman–Ford, Floyd–Warshall. Trên GPU: BFS và Bellman–Ford trên lưới – mỗi lượt vẽ, mỗi ô lấy min của 4 ô kề + chi phí, không cần phép cộng nguyên tử; cùng ý lặp theo tầng như [8]. So CPU với GPU trên cùng lưới; **không làm bản lai** (để ở Ch5, [9]). Vì sao Dijkstra khó song song còn Bellman–Ford thì hợp GPU.

## 3.8. Giao diện và thao tác
Chọn thuật toán; Chạy / Tiếp / Lùi / tua; mã giả tô dòng đang chạy; thẻ giải thích; bộ đếm; xuất PNG, quay video [7].
