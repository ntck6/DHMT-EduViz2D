# Chương 3. Phương pháp

> Khung, viết từ T2 7/12 khi code xong (xem `../ke-hoach/KE_HOACH_DSA.md`). Chỉ mô tả những gì đã cài đặt được.

## 3.1. Tổng quan 3 bài
Sắp xếp → tìm kiếm hàng loạt trên mảng đã sắp xếp → đồ thị; mỗi bài có bản CPU, GPU và (khi có thể) lai. Hình 3.1: sơ đồ 3 bài, cấu trúc dữ liệu dùng ở mỗi bài, và giao diện hàm giữa ba tầng CPU / GPU / lai.

## 3.2. Sắp xếp trên CPU
Merge sort, Quick sort (JavaScript, `Float32Array`); `Array.prototype.sort` làm mốc.

## 3.3. Sắp xếp trên GPU bằng WebGL 2
Bitonic sort: dữ liệu nằm trong texture; mỗi bước so sánh–đổi chỗ là một lượt vẽ vào framebuffer; đọc về bằng `readPixels`. Vì sao bitonic (luồng so sánh cố định, không cần compute shader).

## 3.4. Sắp xếp lai CPU+GPU (cài đặt theo [3]) ★
Chia k khối → GPU xếp từng khối → chép về → CPU trộn k nhánh bằng heap. Công thức thời gian T = T_sắp xếp + T_chép + T_trộn. Khác biệt so với [3] khi chạy trong trình duyệt (không có pinned memory, không có CUDA stream).

## 3.5. Tổng tiền tố (scan, phần phụ của bài Sắp xếp)
Tuần tự O(n); Hillis–Steele trên GPU, log₂n lượt vẽ. Giải thích bước 3 của radix sort trong [2].

## 3.6. Tìm kiếm hàng loạt
Tìm kiếm nhị phân cho nhiều truy vấn; bản GPU (mỗi điểm ảnh một truy vấn); bản lai chia tỉ lệ f theo [4].

## 3.7. Đồ thị
8 thuật toán trên CPU: BFS (hàng đợi), DFS (ngăn xếp), sắp xếp tô-pô, Dijkstra, A*, Prim (hàng đợi ưu tiên), Bellman–Ford, Floyd–Warshall. Trên GPU: BFS và Bellman–Ford trên lưới (mỗi lượt vẽ, mỗi ô lấy min của 4 ô kề + chi phí; không cần phép cộng nguyên tử), Floyd–Warshall (ma trận là texture, mỗi bước k một lượt vẽ). Vì sao Dijkstra khó song song còn Bellman–Ford, Floyd–Warshall thì hợp GPU.

## 3.8. Giao diện và thao tác
Play / Pause / Step, chọn cách chạy, chọn n và k, xem từng bước.
