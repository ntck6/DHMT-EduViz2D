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

Báo cáo khảo sát cách sử dụng HTML5 và WebGL cho các tác vụ đồ họa 2D tĩnh và động, áp dụng trong ứng dụng trực quan hóa kiến thức Tin học và Vật lý. Bài toán được chia thành 5 công đoạn: biểu diễn dữ liệu, tính toán, ánh xạ sang hình học 2D, render và tương tác. Báo cáo so sánh 17 công trình liên quan theo các công đoạn này, chọn pipeline WebGL 2 kết hợp instancing làm giải pháp nền, và trình bày, cài đặt lại phương pháp vẽ đường cong độc lập độ phân giải của Loop và Blinn (2005) làm phương pháp cải tiến cho bước vẽ đường cong. Bảy thử nghiệm trên ứng dụng EduViz2D do nhóm xây dựng đo hiệu năng render, sai số hình học, sai số tích phân số và số ô duyệt của thuật toán tìm đường. Ở mức phóng to 64×, phương pháp Loop và Blinn giữ sai số dưới [x] điểm ảnh với 4 đỉnh, trong khi cách chia 120 đoạn thẳng lệch [y] điểm ảnh với 720 đỉnh.

**Từ khóa:** HTML5, WebGL, đồ họa 2D, vẽ đường cong trên GPU, instancing, trực quan hóa giáo dục.

## Mục lục, danh mục bảng, danh mục hình

Tạo tự động trong Word (References → Table of Contents; Insert Table of Figures) sau khi gắn chú thích cho bảng và hình. Bảng đánh số theo chương: 1.1–1.4, 2.1–2.9, 3.1–3.5, 4.1–4.11; hình: 1.1, 3.1–3.11, 4.1–4.11.

## Danh mục từ viết tắt

| Viết tắt | Đầy đủ | Nghĩa |
|---|---|---|
| API | Application Programming Interface | Giao diện lập trình |
| CPU | Central Processing Unit | Bộ xử lý trung tâm |
| CSS | Cascading Style Sheets | Ngôn ngữ định dạng trang web |
| CUDA | Compute Unified Device Architecture | Nền tảng tính toán trên GPU của NVIDIA |
| DOM | Document Object Model | Mô hình đối tượng của trang web |
| DPR | Device Pixel Ratio (`devicePixelRatio`) | Số điểm ảnh thật trên một điểm ảnh CSS |
| FPS | Frames Per Second | Số khung hình mỗi giây |
| GLSL | OpenGL Shading Language | Ngôn ngữ viết shader |
| GPU | Graphics Processing Unit | Bộ xử lý đồ họa |
| HTML | HyperText Markup Language | Ngôn ngữ đánh dấu của trang web (HTML5 là phiên bản 5) |
| PNG | Portable Network Graphics | Định dạng ảnh nén không mất dữ liệu |
| RGBA | Red, Green, Blue, Alpha | Ba kênh màu và kênh độ trong suốt của điểm ảnh |
| RK4 | Runge–Kutta bậc 4 | Phương pháp tích phân số |
| SVG | Scalable Vector Graphics | Đồ họa vector trên web |
| VAO | Vertex Array Object | Đối tượng ghi cách đọc dữ liệu đỉnh |
| WebGL | Web Graphics Library | API đồ họa GPU trên trình duyệt |
