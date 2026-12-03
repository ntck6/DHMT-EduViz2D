# Chương 3. Phương pháp

> Khung dọn lại tối 01/12/2026. Theo `FORMAT_PRESENTATION.md`: chọn **một** giải pháp tiên tiến – **[2] Stardust** (EuroVis 2017) – và trình bày theo thứ tự sơ đồ chung → nguyên lý → phương pháp → giải thuật → minh họa. Người viết: **B** (phần shader 3.3.2: **C**).
>
> Vì sao chọn [2] (ghi ngắn ở đầu chương):
> - Trong các công trình ở Ch2, [2] là công trình duy nhất có **cách lai CPU + GPU** viết rõ (mục 3).
> - Cách lai này chạy được bằng **WebGL**, đúng đề tài HTML5 + WebGL.
> - [3] mới hơn nhưng vẽ hoàn toàn bằng GPU và cần WebGPU (compute shader), WebGL 2 không có.

## 3.1. Sơ đồ chung

- **Hình 3.1** – vẽ lại Hình 3 của [2] (8 bước):
  - (1) mô tả mark;
  - (2) gắn dữ liệu;
  - (3) biên dịch ra dạng trung gian;
  - (4, 5) sinh vertex shader và fragment shader WebGL;
  - (6, 7) đổi dữ liệu thành buffer và uniform;
  - (8) GPU vẽ.
- **Hình 3.2** – đặt sơ đồ trên vào 8 bước của [5]: bước 4 ↔ buffer, bước 6 ↔ shader, bước 7 ↔ uniform, bước 8 ↔ vẽ.
- Thêm nhánh CPU: chữ, trục, tương tác do D3/Canvas vẽ trên lớp riêng (mục 3 của [2]).

## 3.2. Nguyên lý

- **Mark:** mỗi phần tử dữ liệu ứng với một hình (mark) có thuộc tính vị trí, kích thước, màu. Trong một lớp, các mark giống nhau, chỉ khác thuộc tính, nên GPU vẽ được tất cả bằng một lệnh.
- **Chia việc theo số lượng** (mục 3 của [2]):
  - phần tử **nhiều và giống nhau** → GPU;
  - phần tử **ít, cần chi tiết** (chữ, trục, tương tác) → CPU (D3/Canvas).
- **Chuyển động bằng tham số:** dữ liệu nằm sẵn trên GPU; mỗi khung chỉ đổi uniform (ví dụ tiến độ t), shader tự tính vị trí mới. CPU không phải tính lại và gửi lại vị trí mọi mark (mục 4).
- **Đánh đổi:** chi phí khởi tạo (biên dịch shader) làm GPU chậm hơn khi ít mark (mục 6) → cần chọn đúng phần việc giao GPU.

## 3.3. Phương pháp

### 3.3.1. Từ dữ liệu đến buffer (B)
- Gắn dữ liệu: mỗi phần tử dữ liệu → các thuộc tính của một mark (mục 3 của [2], tương tự D3).
- Buffer theo thể hiện (instance): mỗi mark một nhóm số liên tiếp; định dạng trong ứng dụng: `MARK_FLOATS` (hình chữ nhật 10 số, hình tròn 9, đoạn thẳng 9 – `js/render/hybrid.js`).
- Chỉ tải lên khi cảnh thay đổi.

### 3.3.2. Shader (C)
- Vertex shader: co giãn hình mẫu (hình vuông đơn vị) theo kích thước mark, nội suy vị trí `mix(p0, p1, t)`, nhân ma trận chiếu 2D.
- Fragment shader: tô màu (đã nhân alpha); hình tròn thì bỏ điểm ảnh nằm ngoài bán kính.
- [2, mục 4]: WebGL không có geometry shader, nên Stardust đổi việc "sinh nhiều đỉnh cho một mark" thành nhân bản thuộc tính kèm chỉ số đỉnh. Ứng dụng dùng instancing của WebGL 2 (`drawArraysInstanced`, `vertexAttribDivisor`) để làm việc này gọn hơn.

### 3.3.3. Cách lai (B)
- Hai canvas chồng nhau: WebGL ở dưới vẽ mark, Canvas 2D ở trên vẽ chữ.
- Tham số `gpuShare`: phần mark mỗi lớp giao GPU. `gpuShare` = 1 đúng cách của [2]; `gpuShare` = 0 là mốc Canvas mà [2] dùng để so sánh (mục 6.1).

## 3.4. Giải thuật (B)

Mã giả bộ vẽ Lai (khớp `js/render/hybrid.js`):

```
setScene(scene):                       // gọi khi thuật toán sang bước mới
    for mỗi lớp L ∈ {rects, circles, lines}:
        g ← round(gpuShare × số mark của L)
        gpuMarks[L] ← g mark đầu của L ;  cpuMarks[L] ← phần còn lại
    gpuPart.upload(gpuMarks)            // tải buffer lên GPU một lần
    texts ← scene.texts                 // chữ luôn ở phần CPU

draw(t):                               // gọi mỗi khung, t ∈ [0, 1]
    gpuPart.draw(t)                     // đổi uniform t, mỗi lớp một lệnh vẽ
    cpuPart.draw(cpuMarks, texts, t)    // Canvas 2D: fillRect, arc, lineTo, fillText
```

Độ phức tạp mỗi khung: phần GPU O(1) lệnh vẽ; phần CPU O((1 − gpuShare)·n + số chữ) lệnh vẽ.

## 3.5. Minh họa

- **Hình 3.3** – bài Sắp xếp, Bubble sort, bước "đổi chỗ a[5] ↔ a[6]": hai cột trượt theo t trên lớp WebGL; chữ i, j và giá trị trên lớp Canvas 2D.
- **Hình 3.4** – cùng cảnh với `gpuShare` = 0; 0,5; 1: ảnh giống nhau, nhưng số lệnh vẽ khác nhau.
- *(chụp màn hình sau T7 5/12)*
