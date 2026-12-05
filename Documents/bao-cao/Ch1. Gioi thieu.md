# Chương 1. Giới thiệu

> Khung dọn lại tối 01/12/2026 theo `Documents/yeu-cau/FORMAT_PRESENTATION.md` (1.1 Bối cảnh → 1.2 Động lực → 1.3 Phát biểu bài toán → 1.4 Đóng góp) và `MANUAL_FAULT.md` (framework chưa đi vào phương pháp cụ thể; nêu ẩn số từng công đoạn). Người viết: **A**. Số [n] theo `Tai lieu tham khao.md`. Chỗ `[điền …]` viết tiếp sau.

## 1.1. Bối cảnh chung

- Học cấu trúc dữ liệu và giải thuật (DSA) dễ hơn khi **thấy** từng bước: cột đổi chỗ khi sắp xếp, ô sáng lên khi tìm kiếm, sóng lan trên lưới khi duyệt đồ thị.
- Ứng dụng web là cách phổ biến nhất để đưa hoạt cảnh tới người học: mở trình duyệt là chạy, không cài đặt.
- Trình duyệt có hai cách vẽ chính lên phần tử `<canvas>` của HTML5:
  - **Canvas 2D** – trình duyệt vẽ từng hình một theo lệnh của JavaScript;
  - **WebGL** – gửi dữ liệu lên GPU rồi để shader vẽ hàng loạt [6, ch. 2].
- Khi số phần tử tăng (hàng nghìn tới hàng triệu cột hay ô), cách vẽ quyết định hoạt cảnh có mượt hay không. Theo [2, mục 1], D3 vẽ chuyển động thời gian thực được khoảng 2.000 điểm.

![Hình 1.1](hinh/hinh-1-1-ba-cach-ve.svg)

*Hình 1.1 – Cùng một bước sắp xếp vẽ theo ba cách: (a) Canvas 2D vẽ từng cột, n lệnh vẽ; (b) WebGL vẽ mọi cột bằng một lệnh nhưng không có sẵn chữ; (c) lai: WebGL vẽ cột, Canvas 2D vẽ chữ chồng lên.*

## 1.2. Động lực nghiên cứu

**Ý nghĩa khoa học:**
- Đo **chi phí của cách lai** trên hoạt cảnh từng bước: khởi tạo, nạp một bước (toàn bộ hay chỉ phần tử đổi), mỗi khung, phần chữ – trên chính ứng dụng của nhóm và trên hai loại máy.
- Kiểm chứng lại các số liệu đã công bố – [2] (khung đầu nhanh khoảng 2 lần, các khung sau nhanh 10–100 lần so với Canvas, Hình 7) và [3] (fps theo số phần tử, Hình 6) – trong một ứng dụng khác, với WebGL 2.

**Ý nghĩa thực tiễn:**
- Người học dùng máy cá nhân, nhiều máy chỉ có GPU tích hợp. Cần cách vẽ chạy tốt cả khi dữ liệu nhỏ (một bài giảng 32 cột) lẫn khi dữ liệu lớn (65.536 cột để thấy khác biệt giữa O(n²) và O(n log n)).
- GPU không phải lúc nào cũng nhanh hơn: với dữ liệu nhỏ, CPU thắng vì GPU tốn chi phí khởi tạo cố định – khoảng 0,1 s để dựng context WebGL [5, mục 4.1]; Stardust cũng khởi tạo chậm hơn Canvas khi ít mark vì phải biên dịch shader [2, mục 6].
- WebGL không có sẵn cách vẽ chữ, trong khi hoạt cảnh giáo dục cần nhiều chữ (giá trị, chỉ số, con trỏ i/j).

## 1.3. Phát biểu bài toán

**Input:**
- Dữ liệu của bài học: mảng n số (sắp xếp, tìm kiếm), lưới hoặc đồ thị (đồ thị);
- thuật toán người học chọn (1 trong 19);
- số phần tử n (đến 65.536 cột trong bài Sắp xếp).

**Output:**
- Hoạt cảnh từng bước của thuật toán trên canvas: mark (cột, ô, nút, cạnh) và chữ (giá trị, chỉ số, con trỏ);
- số đo: thời gian khởi tạo + khung đầu, thời gian nạp một bước, thời gian mỗi khung sau (ms), fps.

**Output xác thực (groundtruth):**
- Kết quả thuật toán kiểm bằng test tự động (mảng đã sắp, vị trí tìm được, khoảng cách ngắn nhất).
- Hình vẽ: số điểm ảnh có màu trên canvas phải khớp tổng diện tích các hình trong cảnh (không thiếu hình), sai khác chỉ ở mép hình. *(chưa kiểm: phép đếm này chưa có trong code, làm ở buổi đo Ch4; nếu không làm thì bỏ dòng này và độ đo "độ đúng" bên dưới)*

**Bảng 1.1 – Framework chung: 8 bước dựng ứng dụng WebGL trên canvas HTML5 [6, ch. 2], áp dụng cho 2D, cộng vòng lặp chuyển động [6, ch. 5].** Mỗi bước nêu việc phải làm và ẩn số cần tìm, **chưa chọn cách làm cụ thể** (MANUAL_FAULT mục 1, 2):

| Bước [6] | Việc phải làm | Ẩn số cần tìm |
|---|---|---|
| 1. Tạo canvas | Đặt vùng vẽ vào trang | Dùng mấy lớp canvas, xếp lớp nào trên lớp nào |
| 2. Lấy context | Chọn API vẽ cho từng lớp | Lớp nào dùng Canvas 2D, lớp nào dùng WebGL |
| 3. Viewport | Khớp vùng vẽ với kích thước khung, DPR | – |
| 4. Buffer | Đưa dữ liệu hình lên nơi vẽ | Mỗi phần tử gồm những số nào; **khi nào phải tải lại, tải lại toàn bộ hay chỉ phần tử đổi** |
| 5. Ma trận | Đổi tọa độ điểm ảnh sang tọa độ vẽ | Phép chiếu 2D |
| 6. Shader | Quy định cách vẽ một phần tử | Hình mẫu; cách tính vị trí khi đang chuyển động |
| 7. Tham số shader | Truyền giá trị chung cho mọi phần tử | Tham số nào đổi mỗi khung (ví dụ tiến độ chuyển động t) |
| 8. Vẽ | Phát lệnh vẽ | Bao nhiêu lệnh vẽ mỗi khung; thứ tự lớp |
| + Vòng lặp | Gọi lại bước 7–8 mỗi khung (`requestAnimationFrame`) | Mỗi khung áp bao nhiêu bước thuật toán |

![Hình 1.2](hinh/hinh-1-2-framework.svg)

*Hình 1.2 – Framework chung: bước thuật toán (CPU) sinh dữ liệu cho bước 4; vòng lặp gọi lại bước 7–8 mỗi khung. Ô viền đứt là ẩn số, chưa chọn cách làm.*

**Độ đo** (theo MANUAL_FAULT mục 6):
- độ đúng: phần trăm điểm ảnh thiếu so với cảnh;
- độ phức tạp tính toán: thời gian mỗi khung, số lệnh vẽ mỗi khung (O(n) lệnh với Canvas 2D, O(1) lệnh với WebGL instancing).

## 1.4. Đóng góp

1. **Khảo sát số liệu** của 5 công trình về vẽ trên trình duyệt ([1]–[5]), trình bày theo cùng 8 bước của [6] (Ch2).
2. **Dùng thư viện [3] NetV.js** (WebGL 2 instancing) làm bộ vẽ duy nhất cho mọi hình; chữ vẽ bằng Canvas 2D trên một lớp riêng, dựa vào cách [3, mục 3.2.5] tách nhãn ra plugin vẽ bằng SVG cho ít phần tử (nhóm gọi cách chia này là **vẽ lai**: GPU vẽ hình, CPU vẽ chữ); nhóm tự viết phần đổi bước thuật toán thành dữ liệu của thư viện, chỉ sửa phần tử đổi, và chuyển động; dùng cho 3 bài DSA: sắp xếp (9 thuật toán), tìm kiếm hàng loạt (6), đồ thị (4) (Ch3, Ch4). *(⚠ trước khi nộp: chỉ giữ bài đã cài đặt – hiện mới xong Sắp xếp)*
3. **Làm lại thí nghiệm** fps theo số nút của [3, Hình 6] và đo chi phí nạp từng bước trên ứng dụng của nhóm, trên hai loại máy, theo cách đo của [2, mục 6.1] (Ch4).
4. **Ứng dụng giáo dục EduViz2D**: hoạt cảnh từng bước, mã giả sáng dòng đang chạy, tua lại, sửa dữ liệu bằng chuột.
