# Chương 1. Giới thiệu

> Khung dọn lại tối 01/12/2026 theo `Documents/yeu-cau/FORMAT_PRESENTATION.md` (1.1 Bối cảnh → 1.2 Động lực → 1.3 Phát biểu bài toán → 1.4 Đóng góp) và `MANUAL_FAULT.md` (framework chưa đi vào phương pháp cụ thể; nêu ẩn số từng công đoạn). Người viết: **A**. Số [n] theo `Tai lieu tham khao.md`. Chỗ `[điền …]` viết tiếp sau.

## 1.1. Bối cảnh chung

- Học cấu trúc dữ liệu và giải thuật (DSA) dễ hơn khi **thấy** từng bước: cột đổi chỗ khi sắp xếp, nửa mảng bị loại khi tìm kiếm nhị phân, ngăn xếp lời gọi lớn lên rồi rút lại khi đệ quy, sóng lan trên lưới khi duyệt đồ thị.
- Ứng dụng web là cách phổ biến nhất để đưa hoạt cảnh tới người học: mở trình duyệt là chạy, không cài đặt.
- Trình duyệt có hai cách vẽ chính lên phần tử `<canvas>` của HTML5:
  - **Canvas 2D** – trình duyệt vẽ từng hình một theo lệnh của JavaScript;
  - **WebGL** – gửi dữ liệu lên GPU rồi để shader vẽ hàng loạt [6, ch. 2, tr. 38–39].
- Khi số phần tử tăng (hàng nghìn tới hàng triệu cột hay ô), cách vẽ quyết định hoạt cảnh có mượt hay không. Theo [2, mục 1, tr. 1], D3 vẽ chuyển động thời gian thực được khoảng 2.000 điểm.

![Hình 1.1](hinh/hinh-1-1-ba-cach-ve.svg)

*Hình 1.1 – Cùng một bước sắp xếp vẽ theo ba cách: (a) Canvas 2D vẽ từng cột, n lệnh vẽ; (b) WebGL vẽ mọi cột bằng một lệnh nhưng không có sẵn chữ; (c) lai: WebGL vẽ cột, Canvas 2D vẽ chữ chồng lên. Nhóm tự vẽ, minh họa ý, không lấy từ bài báo. Ý (a) theo [6, ch. 7, tr. 181–184]; (b) theo [6, ch. 2, tr. 38–39] và [3, mục 3.2.2, tr. 3]; (c) theo cách chia việc của [2, mục 3, tr. 3] và [3, mục 3.2.5, tr. 4].*

## 1.2. Động lực nghiên cứu

**Ý nghĩa khoa học:**
- Đo **chi phí của cách lai** trên hoạt cảnh từng bước: khởi tạo, nạp một bước (toàn bộ hay chỉ phần tử đổi), mỗi khung, phần chữ – trên chính ứng dụng của nhóm và trên hai loại máy.
- Kiểm chứng lại các số liệu đã công bố – [2] (khung đầu nhanh khoảng 2 lần, các khung sau nhanh 10–100 lần so với Canvas, Hình 7) và [3] (fps theo số phần tử, Hình 6) – trong một ứng dụng khác, với WebGL 2.

**Ý nghĩa thực tiễn:**
- Người học dùng máy cá nhân, nhiều máy chỉ có GPU tích hợp. Cần cách vẽ chạy tốt cả khi dữ liệu nhỏ (một bài giảng 32 cột) lẫn khi dữ liệu lớn (65.536 cột để thấy khác biệt giữa O(n²) và O(n log n)).
- GPU không phải lúc nào cũng nhanh hơn: với dữ liệu nhỏ, CPU thắng vì GPU tốn chi phí khởi tạo cố định – khoảng 0,1 s để dựng context WebGL [5, mục 4.1, tr. 5]; Stardust cũng khởi tạo chậm hơn Canvas khi ít mark vì phải biên dịch shader [2, mục 6, tr. 8–9].
- WebGL không có sẵn cách vẽ chữ, trong khi hoạt cảnh giáo dục cần nhiều chữ (giá trị, chỉ số, con trỏ i/j).

## 1.3. Phát biểu bài toán

Bài toán có hai mặt: (1) **bài toán vẽ**: từ dữ liệu và thuật toán, sinh ra hình động (mục 1.3.1); (2) **đồ án**: dùng nền tảng, công nghệ, hàm nào để làm ra website, và website nhận gì, trả gì (mục 1.3.2).

### 1.3.1. Bài toán vẽ: từ bước thuật toán ra hình

**Input:**
- Dữ liệu của bài học: mảng n số (sắp xếp, tìm kiếm) và số cần tìm x, n, số đĩa hoặc cỡ bàn cờ N (đệ quy), lưới hoặc đồ thị (đồ thị);
- thuật toán người học chọn (1 trong 19);
- số phần tử n (đến 65.536 cột trong bài Sắp xếp và bài Tìm kiếm; bài Đệ quy: n = 0–10 với giai thừa, 1–10 với Fibonacci, 1–8 đĩa, bàn cờ N = 4–8; bài Đồ thị: lưới 10 × 16 đến 80 × 128 = 10.240 ô, đồ thị nhỏ 2–16 đỉnh).

**Output:**
- Hoạt cảnh từng bước của thuật toán trên canvas: mark (cột, ô, nút, cạnh) và chữ (giá trị, chỉ số, con trỏ);
- số đo: thời gian khởi tạo + khung đầu, thời gian nạp một bước, thời gian mỗi khung sau (ms), fps.

**Output xác thực (groundtruth):**
- Kết quả thuật toán kiểm bằng test tự động (mảng đã sắp, vị trí tìm được, kết quả đệ quy, khoảng cách ngắn nhất so với Floyd–Warshall, tổng trọng số cây khung so với Kruskal).
- Hình vẽ: số điểm ảnh có màu trên canvas phải khớp tổng diện tích các hình trong cảnh (không thiếu hình), sai khác chỉ ở mép hình. *(chưa kiểm: phép đếm này chưa có trong code, làm ở buổi đo Ch4; nếu không làm thì bỏ dòng này và độ đo "độ đúng" bên dưới)*

**Bảng 1.1 – Framework chung: 8 bước dựng ứng dụng WebGL trên canvas HTML5 [6, ch. 2, tr. 38–39], áp dụng cho 2D, cộng vòng lặp chuyển động [6, ch. 5, tr. 117–120].** Mỗi bước nêu việc phải làm và ẩn số cần tìm, **chưa chọn cách làm cụ thể** (MANUAL_FAULT mục 1, 2):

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

*Hình 1.2 – Framework chung: bước thuật toán (CPU) sinh dữ liệu cho bước 4; vòng lặp gọi lại bước 7–8 mỗi khung. Ô viền đứt là ẩn số, chưa chọn cách làm. Nhóm tự vẽ. Nguồn: 8 bước lấy nguyên danh sách ở [6, ch. 2, tr. 38–39] (file `Reference/Parisi-2014.pdf`; tìm `perform the following steps`); vòng lặp theo [6, ch. 5, tr. 117–120].*

**Độ đo** (theo MANUAL_FAULT mục 6):
- độ đúng: phần trăm điểm ảnh thiếu so với cảnh;
- độ phức tạp tính toán: thời gian mỗi khung, số lệnh vẽ mỗi khung (O(n) lệnh với Canvas 2D, O(1) lệnh với WebGL instancing).

### 1.3.2. Phía đồ án: nền tảng, công nghệ, hàm và sản phẩm

Nhìn từ phía nhóm làm đồ án thì bài toán là: **với Input là nền tảng HTML5 (thẻ `<canvas>` và hai API vẽ của nó là WebGL 2 và Canvas 2D) cùng các thư viện và công cụ, hãy làm ra Output là một website dạy DSA chạy trên trình duyệt**. Website này nhận thao tác của người học và trả về hình động cùng các file. Lý do chọn NetV.js được trình bày ở Ch3, cách cài đặt chi tiết ở Ch4.

**Bảng 1.2 – Input / Output của đồ án:**

| | Thành phần | Chi tiết |
|---|---|---|
| **Input** | Nền tảng | **HTML5**: thẻ `<canvas>` (vùng vẽ), JavaScript chạy trong trình duyệt |
| | API đồ họa | **WebGL 2** (OpenGL ES 3.0 trên trình duyệt, shader GLSL ES 3.00), dùng cho hình; **Canvas 2D**, dùng cho chữ |
| | Thư viện | **NetV.js** [3] (bọc WebGL 2, vẽ instancing); **PixiJS 8.3.4** (chỉ làm giao diện) |
| | Công cụ | Node.js (chạy test), Python (máy chủ tĩnh `serve.py`), Git |
| | Dữ liệu thử | Sắp xếp: mảng n số, n từ 8 đến 65.536; 5 mẫu: ngẫu nhiên, đã sắp, đảo ngược, gần sắp xếp, nhiều số trùng. Tìm kiếm: cùng cỡ n; 4 mẫu: ngẫu nhiên đã sắp, cách đều, nhiều số trùng, chưa sắp; x có hoặc không có trong mảng. Đệ quy: giai thừa n = 0–10, Fibonacci n = 1–10 (Fibonacci có / không nhớ), Tháp Hà Nội 1–8 đĩa, N quân hậu N = 4–8 (tìm mọi lời giải khi N ≤ 6). Đồ thị: lưới 4 cỡ (lưới mẫu có tường và bùn – đi vào ô bùn tốn 5; mê cung; tự vẽ tường, bùn, kéo đầu S và đích Đ); đồ thị mẫu 8 đỉnh, 13 cạnh nặng 1–9, đồ thị ngẫu nhiên 8–10 đỉnh, thêm / xóa đỉnh và cạnh, đổi trọng số |
| **Output** | Sản phẩm | Website **EduViz2D**: 1 trang `index.html` + các module JS; mở trên trình duyệt có WebGL 2, không cần máy chủ xử lý |
| | Chức năng | 4 bài: Sắp xếp, Tìm kiếm, Đệ quy, Đồ thị; hoạt cảnh từng bước (mục 1.3.1); Play / Tiếp / Lùi / Làm lại, tốc độ 0,25×–256× (Đệ quy tới 64×); sửa dữ liệu bằng chuột hoặc bàn phím (tự nhập n, nhập cả dãy, bấm đúp một phần tử để gõ giá trị; tìm nhị phân chặn giá trị làm sai thứ tự tăng dần); tooltip; chủ đề sáng / tối |
| | File xuất | Ảnh **PNG**, video **WebM**; số đo **CSV** (trang đo `benchmark/`, Ch4 mục 4.5.1) |
| | Số đo | FPS, thời gian vẽ mỗi khung (ms) |
| | Kiểm chứng | 155 test tự động (`npm test`) |

**Bảng 1.3 – Hàm WebGL 2 dùng ở từng bước của [6, ch. 2, tr. 38–39].** Các hàm này nằm trong mã nguồn NetV.js (`lib/netv.min.js`). Nhóm gọi chúng gián tiếp qua hàm của thư viện, ghi ở cột cuối:

| Bước [6] | Hàm WebGL 2 (trong NetV.js) | Nhóm gọi (hàm NetV.js) |
|---|---|---|
| 1. Canvas | `document.createElement('canvas')` | `new NetV({ container, width, height })` |
| 2. Context | `canvas.getContext('webgl2')` (nhóm bọc thêm `preserveDrawingBuffer: true` để xuất PNG) | nt |
| 3. Viewport | Không gọi `gl.viewport`: đặt cỡ canvas = khung × `devicePixelRatio`, truyền cỡ khung vào shader qua uniform `viewport` (vec2) và `pixelRatio`; mỗi khung `clearColor`, `clear` | nt |
| 4. Buffer | `createBuffer`, `bindBuffer`, `bufferData`, `bufferSubData`; `vertexAttribPointer`, `enableVertexAttribArray`, `vertexAttribDivisor(…, 1)` (mỗi thể hiện một bộ số) | `netv.data()`, `node.position()`, `node.height()`, `node.fill()` |
| 5. Ma trận | `uniformMatrix3fv` (ma trận 3×3: điểm ảnh → clip) | – |
| 6. Shader | `createShader`, `shaderSource`, `compileShader`, `createProgram`, `attachShader`, `linkProgram`, `useProgram` | – |
| 7. Tham số | `getUniformLocation`, `uniform1f` (pixelRatio), `uniform2fv` (scale, translate, viewport) | – |
| 8. Vẽ | `enable(BLEND)`, `blendFunc`, **`drawArraysInstanced`** | `netv.draw()` |
| (có sẵn, nhóm không dùng) | `createFramebuffer`, `createTexture`, `readPixels` (chọn nút bằng chuột theo màu id) | Nhóm tự dò chuột bằng tọa độ (`core/hit-test.js`) |

**Bảng 1.4 – Hàm HTML5 khác nhóm dùng trực tiếp:**

| Việc | API | Hàm chính | File |
|---|---|---|---|
| Vẽ chữ (CPU) [6, ch. 7, tr. 181–184] | Canvas 2D | `getContext('2d')`, `setTransform`, `clearRect`, `font`, `textAlign`, `textBaseline`, `measureText`, `fillText`, `beginPath`, `arc`, `fill`, `stroke` | `js/render/cpu-part.js` |
| Vòng lặp khung [6, ch. 5, tr. 117–120] | Trình duyệt | `requestAnimationFrame` (qua `app.ticker` của PixiJS), `performance.now()` | `js/main.js`, `js/render/hybrid.js` |
| Chuột, phím | DOM Events | `pointerdown`, `pointermove`, `pointercancel`, `wheel`, `keydown`, `keyup` | `js/core/drag.js`, `input.js`, `playback.js` |
| Giao diện | PixiJS | `new Application({ preference: 'webgl' })`, ticker | `js/core/stage.js` |
| Bảng điều khiển | HTML5 form | `<select>`, `<input type="range">`, `<button>` | `js/core/controls.js` |
| Xuất ảnh | Canvas | `drawImage` (ghép các lớp), `canvas.toBlob('image/png')` | `js/core/export.js` |
| Quay video | Media Capture | `canvas.captureStream(30)`, `MediaRecorder` (WebM VP9/VP8) | `js/core/export.js` |
| Tải file | File API | `URL.createObjectURL`, `<a download>` | `js/core/export.js` |
| Lưu tùy chọn | Web Storage | `localStorage` | `js/main.js` |
| Toàn màn hình | Fullscreen API | `requestFullscreen`, `exitFullscreen` | `js/main.js` |

*Chưa kiểm: website đã chạy thử trên những trình duyệt nào. Cần ghi tên và phiên bản ở buổi đo Ch4 (việc B1).*

## 1.4. Đóng góp

1. **Khảo sát số liệu** của 5 công trình về vẽ trên trình duyệt ([1]–[5]), trình bày theo cùng 8 bước của [6] (Ch2).
2. **Dùng thư viện [3] NetV.js** (WebGL 2 instancing) làm bộ vẽ duy nhất cho mọi hình; chữ vẽ bằng Canvas 2D trên một lớp riêng, dựa vào cách [3, mục 3.2.5, tr. 4] tách nhãn ra plugin vẽ bằng SVG cho ít phần tử (nhóm gọi cách chia này là **vẽ lai**: GPU vẽ hình, CPU vẽ chữ); nhóm tự viết phần đổi bước thuật toán thành dữ liệu của thư viện, chỉ sửa phần tử đổi, và chuyển động; dùng cho 4 bài DSA với 19 thuật toán: sắp xếp (9), tìm kiếm (tuần tự, nhị phân), đệ quy (giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu), đồ thị (BFS, DFS, Dijkstra, Prim) (Ch3, Ch4).
3. **Làm lại thí nghiệm** fps theo số nút của [3, Hình 6, tr. 5] và đo chi phí nạp từng bước trên ứng dụng của nhóm, trên hai loại máy, theo cách đo của [2, mục 6.1, tr. 8] (Ch4).
4. **Ứng dụng giáo dục EduViz2D**: hoạt cảnh từng bước, mã giả sáng dòng đang chạy, tua lại, sửa dữ liệu bằng chuột hoặc bàn phím (tự nhập n, nhập cả dãy, bấm đúp một phần tử để gõ giá trị; tìm nhị phân chặn giá trị làm sai thứ tự tăng dần); bài Đệ quy (4 thuật toán) hiện cùng lúc hình riêng của bài (dãy thẻ, bảng nhớ, cọc và đĩa, bàn cờ), ngăn xếp lời gọi và cây đệ quy; bài Đồ thị (4 thuật toán) hiện lưới hoặc đồ thị có trọng số cùng khung hàng đợi / ngăn xếp / heap, thẻ cũ trong heap gạch ngang.
