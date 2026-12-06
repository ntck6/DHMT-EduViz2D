# Phần đầu báo cáo

> Phần đứng trước Chương 1 khi ghép file Word. Ô trong ngoặc vuông điền khi có thông tin. Dọn lại tối 01/12/2026 theo hướng **vẽ lai CPU+GPU**; 04/12 đổi bài cải tiến sang **NetV.js**.

## Bìa

TRƯỜNG [tên trường] – KHOA [tên khoa]

**ĐỒ ÁN MÔN HỌC: ĐỒ HỌA MÁY TÍNH**

**XÂY DỰNG ỨNG DỤNG 2D (TĨNH VÀ ĐỘNG) DỰA VÀO HTML5 + WEBGL HỖ TRỢ GIÁO DỤC**

Nhóm: [tên nhóm] – Lớp K2024-CLC

| Họ và tên | MSSV | Vai trò |
|---|---|---|
| [A] | [MSSV] | Nhóm trưởng – thuật toán, phần CPU của bộ vẽ |
| [B] | [MSSV] | Thành viên – chia, ghép, đo |
| [C] | [MSSV] | Thành viên – phần GPU của bộ vẽ |

Giảng viên hướng dẫn: [họ tên]

[Thành phố], tháng 12 năm 2026

## Tóm tắt

Ứng dụng giáo dục về cấu trúc dữ liệu và giải thuật cần vẽ hoạt cảnh gồm rất nhiều phần tử (cột, ô, nút, cạnh) cùng một ít chữ giải thích, ngay trong trình duyệt. Báo cáo khảo sát số liệu của năm công trình về cách vẽ trên trình duyệt: vẽ bằng CPU qua DOM/SVG (D3, 2011), vẽ bằng GPU qua WebGL có kết hợp với cách vẽ thông thường (Stardust, 2017), vẽ bằng GPU qua WebGL 2 với instancing, nhãn là plugin vẽ trên CPU (NetV.js, 2021), vẽ bằng GPU qua WebGPU (GraphWaGu, 2022), và đo chi phí GPU trong trình duyệt (Sengupta và cộng sự, 2025). Khung chung là 8 bước dựng ứng dụng WebGL trên canvas HTML5 của Parisi (2014), áp dụng cho 2D. Nhóm dùng thư viện NetV.js trong ứng dụng EduViz2D và chia việc theo ý của Stardust và NetV.js (nhiều phần tử cho GPU, ít phần tử cho CPU), gọi là vẽ lai: NetV.js (WebGL 2) vẽ mọi phần tử nhiều và giống nhau bằng một lệnh vẽ instancing, Canvas 2D vẽ chữ. Nhóm tự viết phần đổi từng bước thuật toán thành dữ liệu của thư viện, chỉ sửa các phần tử thay đổi giữa hai bước, và chuyển động. Ứng dụng gồm bốn bài với 19 thuật toán: sắp xếp (9 thuật toán), tìm kiếm (tuần tự, nhị phân), đệ quy (giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu; chung ngăn xếp lời gọi và cây đệ quy) và đồ thị (BFS, DFS, Dijkstra, Prim). Thử nghiệm đo thời gian khởi tạo, thời gian nạp một bước và thời gian mỗi khung hình với số phần tử từ 10² đến 10⁶, và làm lại thí nghiệm fps theo số nút (mật độ 20) của NetV.js để so với số liệu đã công bố: [kết quả chính điền sau buổi đo 6/12].

**Từ khóa:** đồ họa 2D, vẽ lai CPU+GPU, WebGL 2, HTML5 Canvas, trực quan hóa, cấu trúc dữ liệu và giải thuật.

## Mục lục, danh mục bảng, danh mục hình

Tạo tự động trong Word (References → Table of Contents; Insert Table of Figures) sau khi gắn chú thích cho bảng và hình. Bảng và hình đánh số theo chương (ví dụ Bảng 2.1, Hình 3.1); chốt số lượng khi viết xong.

## Danh mục từ viết tắt

| Viết tắt | Đầy đủ | Nghĩa |
|---|---|---|
| API | Application Programming Interface | Giao diện lập trình |
| BFS | Breadth-First Search | Duyệt đồ thị theo chiều rộng |
| CPU | Central Processing Unit | Bộ xử lý trung tâm |
| CSS | Cascading Style Sheets | Ngôn ngữ định dạng trang web |
| DOM | Document Object Model | Mô hình đối tượng của trang web |
| DPR | Device Pixel Ratio (`devicePixelRatio`) | Số điểm ảnh thật trên một điểm ảnh CSS |
| DSA | Data Structures and Algorithms | Cấu trúc dữ liệu và giải thuật |
| FPS | Frames Per Second | Số khung hình mỗi giây |
| GLSL | OpenGL Shading Language | Ngôn ngữ viết shader |
| GPU | Graphics Processing Unit | Bộ xử lý đồ họa |
| HTML | HyperText Markup Language | Ngôn ngữ đánh dấu của trang web (HTML5 là phiên bản 5) |
| PNG | Portable Network Graphics | Định dạng ảnh nén không mất dữ liệu |
| RGBA | Red, Green, Blue, Alpha | Ba kênh màu và kênh độ trong suốt của điểm ảnh |
| SVG | Scalable Vector Graphics | Định dạng hình vector, mỗi hình là một phần tử DOM |
| WebGL | Web Graphics Library | API đồ họa GPU trên trình duyệt (WebGL 2 dựa trên OpenGL ES 3.0) |
| WebGPU | – | API GPU mới của trình duyệt, có compute shader |
