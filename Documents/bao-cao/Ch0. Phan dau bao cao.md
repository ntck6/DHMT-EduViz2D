# Phần đầu báo cáo

> Phần đứng trước Chương 1 khi ghép file Word. Ô trong ngoặc vuông điền khi có thông tin.

## Bìa

TRƯỜNG [tên trường] – KHOA [tên khoa]

**ĐỒ ÁN MÔN HỌC: ĐỒ HỌA MÁY TÍNH**

**XÂY DỰNG ỨNG DỤNG 2D (TĨNH VÀ ĐỘNG) DỰA VÀO HTML5 + WEBGL HỖ TRỢ GIÁO DỤC**

Nhóm: [tên nhóm] – Lớp K2024-CLC

| Họ và tên | MSSV | Vai trò |
|---|---|---|
| [A] | [MSSV] | Nhóm trưởng |
| [B] | [MSSV] | Thành viên |
| [C] | [MSSV] | Thành viên |

Giảng viên hướng dẫn: [họ tên]

[Thành phố], tháng 12 năm 2026

## Tóm tắt

Báo cáo nghiên cứu cách chia việc giữa CPU và GPU cho các giải thuật cơ bản, chạy ngay trong trình duyệt bằng HTML5 và WebGL 2. Ba hướng sắp xếp mảng lớn được khảo sát qua ba công trình tiêu biểu: merge sort trên CPU nhiều nhân có SIMD (Chhugani et al., 2008), radix sort và merge sort trên GPU (Satish et al., 2009), và sắp xếp lai CPU/GPU (Gowanlock và Karsin, 2019). Nhóm cài đặt cách lai trong ứng dụng EduViz2D: GPU sắp xếp từng khối bằng bitonic sort trong fragment shader, CPU trộn các khối bằng heap. Ứng dụng gồm ba bài: sắp xếp, tìm kiếm hàng loạt trên mảng đã sắp xếp, và đồ thị (BFS, DFS, Dijkstra, A*), mỗi bài so sánh cách chạy trên CPU, trên GPU và (khi có thể) lai CPU+GPU. Thử nghiệm đo thời gian theo kích thước mảng và tách riêng phần thời gian chép dữ liệu giữa CPU và GPU: [kết quả chính điền sau buổi đo 6/12].

**Từ khóa:** cấu trúc dữ liệu và giải thuật, sắp xếp song song, GPU, CPU+GPU, WebGL 2, HTML5.

## Mục lục, danh mục bảng, danh mục hình

Tạo tự động trong Word (References → Table of Contents; Insert Table of Figures) sau khi gắn chú thích cho bảng và hình. Bảng và hình đánh số theo chương (ví dụ Bảng 2.1, Hình 3.1); chốt số lượng khi viết xong.

## Danh mục từ viết tắt

| Viết tắt | Đầy đủ | Nghĩa |
|---|---|---|
| API | Application Programming Interface | Giao diện lập trình |
| CPU | Central Processing Unit | Bộ xử lý trung tâm |
| BFS | Breadth-First Search | Duyệt đồ thị theo chiều rộng |
| CSS | Cascading Style Sheets | Ngôn ngữ định dạng trang web |
| CUDA | Compute Unified Device Architecture | Nền tảng tính toán trên GPU của NVIDIA |
| DFS | Depth-First Search | Duyệt đồ thị theo chiều sâu |
| DOM | Document Object Model | Mô hình đối tượng của trang web |
| DPR | Device Pixel Ratio (`devicePixelRatio`) | Số điểm ảnh thật trên một điểm ảnh CSS |
| FPS | Frames Per Second | Số khung hình mỗi giây |
| GLSL | OpenGL Shading Language | Ngôn ngữ viết shader |
| GPU | Graphics Processing Unit | Bộ xử lý đồ họa |
| HTML | HyperText Markup Language | Ngôn ngữ đánh dấu của trang web (HTML5 là phiên bản 5) |
| PNG | Portable Network Graphics | Định dạng ảnh nén không mất dữ liệu |
| PCIe | Peripheral Component Interconnect Express | Đường truyền giữa CPU và GPU |
| RGBA | Red, Green, Blue, Alpha | Ba kênh màu và kênh độ trong suốt của điểm ảnh |
| SIMD | Single Instruction, Multiple Data | Một lệnh xử lý nhiều dữ liệu cùng lúc |
| WebGL | Web Graphics Library | API đồ họa GPU trên trình duyệt |
