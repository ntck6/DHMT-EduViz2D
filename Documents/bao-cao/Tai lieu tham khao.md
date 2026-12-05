# Tài liệu tham khảo

> Rút gọn tối 01/12/2026, cập nhật 04/12/2026: **5 bài báo + 1 sách nền**. Ngày 04/12 thêm lại **[3] NetV.js** (đã có toàn văn, `Reference/Han-et-al-2021.pdf`) và chọn bài này làm **bài cải tiến** thay cho Stardust, vì NetV.js vẽ bằng WebGL 2 + instancing, đúng cách ứng dụng đang cài. Stardust [2] chỉ còn dùng để so số liệu ở Ch2. Đã bỏ 3 tài liệu chuẩn tra trực tuyến (WebGL 2.0, GLSL ES, HTML canvas).
>
> Nguyên tắc chọn:
> - Mỗi bài giữ một vai trò riêng: CPU → GPU (WebGL) → GPU WebGL 2 ★ → GPU mới nhất (WebGPU) → đo chi phí GPU.
> - Xếp theo năm; bài sau trích bài trước: [2] trích [1], [3] trích và so với [1], [2], [4] so với [1], [2], [3], [5] trích [4].
> - **Ch2 chỉ bàn số liệu. Ch3 chỉ trình bày [3]. Ch4 cài lại [3].**
>
> Dòng "Dùng ở" chỉ để nhóm theo dõi, xóa khi ghép Word.

## Bài báo

[1] M. Bostock, V. Ogievetsky, J. Heer. *D³: Data-Driven Documents*. IEEE Transactions on Visualization and Computer Graphics 17(12): 2301–2309, 2011. DOI 10.1109/TVCG.2011.185.
- Vai trò: **vẽ bằng CPU** (DOM/SVG, trình duyệt tự vẽ).
- Số liệu:
  - Mục 6.2, Hình 10: tải trang nhanh gấp 2 lần Protovis và hơn 3 lần Flash; Flash vẽ nhiều khung hình mỗi giây hơn D3 2–2,5 lần.
  - Theo [2] mục 1, D3 vẽ chuyển động thời gian thực được khoảng 2.000 điểm.
- Dùng ở: **Ch2 mục 2.2**. Người đọc: **A**.

[2] D. Ren, B. Lee, T. Höllerer. *Stardust: Accessible and Transparent GPU Support for Information Visualization Rendering*. Computer Graphics Forum 36(3) (EuroVis 2017). DOI 10.1111/cgf.13178.
- Vai trò: **vẽ bằng GPU (WebGL), CPU (D3) vẽ trục và chữ**. Từ 04/12 **chỉ dùng để so số liệu ở Ch2**, không còn là bài cải tiến. Shader kiểu WebGL 1 (`attribute`), mỗi mark chép thành nhiều đỉnh kèm `emitIndex` vì WebGL không có geometry shader (mục 4, Hình 3).
- Số liệu cho Ch2:
  - Mục 5.4: đồ thị lực vẽ bằng Stardust đạt 60 fps, bằng D3 chỉ 1,6 fps.
  - Mục 6, Hình 7, so với Canvas 2D, D3, Vega, n từ 100 đến 1 triệu: khung đầu nhanh khoảng 2 lần, các khung sau nhanh 10–100 lần. Khi ít mark, khởi tạo **chậm hơn** vì phải biên dịch shader.
  - Trong [3] Hình 6 (GTX 1060): Stardust ~64 fps ở 5.000 nút, ~33 fps ở 10.000 nút (điểm cuối) – **cao hơn NetV.js ở cùng cỡ** *(số đọc trên hình, xấp xỉ)*.
- Ý còn dùng ở Ch4: cách đo mục 6.1 (`requestAnimationFrame`, trung bình 30 khung, chạy 10 lần); nội suy vị trí theo tham số thời gian (mục 5.1).
- Dùng ở: **Ch2 mục 2.3 · Ch4 (cách đo)**. Người đọc: **B**.

[3] D. Han, J. Pan, X. Zhao, W. Chen. *NetV.js: A web-based library for high-efficiency visualization of large-scale graphs and networks*. Visual Informatics 5(1): 61–66, 2021. DOI 10.1016/j.visinf.2021.01.002. Truy cập mở (CC BY-NC-ND).
- Vai trò: **vẽ bằng GPU (WebGL 2), CPU vẽ nhãn ★ – bài cải tiến**. Đây là bài duy nhất trình bày ở Ch3, và là phương pháp phần mềm cài lại ở Ch4.
- Số liệu cho Ch2 (mục 5, Hình 6; GTX 1060, màn 144 Hz, số cạnh = 20 × số nút; so với D3-SVG, D3-Canvas, Cytoscape.js, Sigma.js, Stardust.js):
  - 50.000 nút / 1 triệu cạnh: khoảng 3 fps – vẽ được hơn 1 triệu phần tử với fps > 1 (mục 5);
  - 5.000 nút: NetV.js ~47 fps, D3-Canvas ~23 fps; 10.000 nút: ~21 và ~11 fps *(số đọc trên hình, xấp xỉ)*;
  - mốc "tương tác": 30 fps với hơn 100.000 phần tử (yêu cầu R2, mục 3.1).
- Phương pháp cho Ch3:
  - Hình 1, mục 3.2: ba phần Graph Model Manager → Rendering Engine → Interaction Manager;
  - mục 3.2.2: Rendering Engine (1) đổi kiểu và vị trí phần tử thành biến shader, (2) nạp dữ liệu vào buffer WebGL, (3) chuyển buffer lên GPU rồi vẽ; **cập nhật buffer bị động** – phần tử bị sửa vào hàng chờ, chỉ ghi buffer khi vẽ lại;
  - mục 3.2.3: chọn phần tử bằng canvas ẩn tô mã ID;
  - mục 3.2.5: nhãn vẽ bằng SVG cho **ít** phần tử (cách lai: GPU vẽ mark, CPU vẽ chữ).
- Theo **mã nguồn** công khai (github.com/ZJUVAG/NetV.js, nhánh `dev`), bài báo không ghi: `getContext('webgl2')`, GLSL `#version 300 es`, mỗi nút/cạnh là một thể hiện (`vertexAttribDivisor(…, 1)` + `drawArraysInstanced(TRIANGLE_STRIP, 0, 4, n)`).
- Dùng ở: **Ch2 mục 2.4 · Ch3 · Ch4**. Người đọc: **B** (phần shader: **C**).

[4] L. Dyken, P. Poudel, W. Usher, S. Petruzza, J. Y. Chen, S. Kumar. *GraphWaGu: GPU Powered Large Scale Graph Layout Computation and Rendering for the Web*. Eurographics Symposium on Parallel Graphics and Visualization (EGPGV), 2022. DOI 10.2312/pgv.20221067 *(DOI theo Unpaywall, chưa đối chiếu Crossref)*.
- Vai trò: **vẽ bằng GPU mới nhất (WebGPU)**. Cùng một phép đo so cả D3 (Canvas), Stardust [2], NetV.js [3] và Sigma.
- Số liệu (mục 4.2, Hình 3, 4):
  - Máy GPU rời: Stardust ngang GraphWaGu tới 10.000 nút và 200.000 cạnh; ở 100.000 nút, GraphWaGu trên 10 fps, NetV.js 3 fps.
  - Máy GPU tích hợp: thư viện WebGL chỉ ngang thư viện vẽ bằng CPU.
  - Đồ thị nhỏ: mọi thư viện đều đạt trần 60 fps.
- Dùng ở: **Ch2 mục 2.4 · Ch5** (hướng phát triển: WebGPU). Người đọc: **C**.

[5] S. Sengupta, N. Wu, M. Varvello, K. Jana, S. Chen, B. Han. *From WebGL to WebGPU: A Reality Check of Browser-Based GPU Acceleration*. Proc. ACM Internet Measurement Conference (IMC '25), 2025. DOI 10.1145/3730567.3764504. *(Tài Lê tìm)*
- Vai trò: **đo chi phí GPU trong trình duyệt**. Bài đo tính toán, không đo vẽ, nên chỉ dùng số liệu về chi phí. Có trích [4].
- Số liệu (mục 4.1):
  - Dữ liệu nhỏ: CPU nhanh hơn GPU trên 100%, do chi phí khởi tạo cố định (WebGL khoảng 0,1 s, WebGPU khoảng 0,2 s).
  - Dữ liệu lớn: GPU nhanh hơn CPU trên 95%.
- Dùng ở: **Ch2 mục 2.4**. Người đọc: **C**.

## Sách nền

[6] T. Parisi. *Programming 3D Applications with HTML5 and WebGL*. O'Reilly Media, 2014. Tài liệu do giảng viên cung cấp.
- **Khung pipeline duy nhất của báo cáo, áp dụng cho 2D.** Chương 2, mục "The Anatomy of a WebGL Application" có 8 bước:
  1. tạo canvas;
  2. lấy context;
  3. khởi tạo viewport;
  4. tạo buffer;
  5. tạo ma trận;
  6. tạo shader;
  7. truyền tham số cho shader;
  8. vẽ.
- Chương 5: vòng lặp `requestAnimationFrame()`.
- Chương 7: Canvas 2D, cơ sở cho phần CPU của bộ vẽ Lai.
- Dùng ở: **Ch1 mục 1.3 · Ch2 mục 2.5** (bảng bước nào chạy trên CPU hay GPU) · Ch4. Người đọc: **A**.

## Mục nào của báo cáo dùng tài liệu nào

| Mục | Nội dung | Tài liệu | Người viết |
|---|---|---|---|
| Ch1 §1.3 | Khung pipeline 8 bước, áp dụng cho 2D | [6] | A |
| Ch2 §2.1 | Bài toán vẽ nhiều phần tử trong trình duyệt; 3 hướng CPU / GPU / Lai | [1]–[5] | A |
| Ch2 §2.2 | Vẽ bằng CPU: cách làm, điều kiện đo, số liệu | [1] | A |
| Ch2 §2.3 | Vẽ bằng GPU (WebGL): số liệu | [2] | B |
| Ch2 §2.4 | GPU WebGL 2 – bài cải tiến: số liệu | [3] | B |
| Ch2 §2.5 | GPU mới nhất và chi phí GPU: số liệu | [4], [5] | C |
| Ch2 §2.6 | Bảng tổng hợp số liệu + bảng 8 bước chạy trên CPU hay GPU; nhận xét khi nào GPU có lợi (theo số liệu các bài) | [1]–[6] | A |
| **Ch3** | **Chỉ [3]**: sơ đồ chung (Hình 1), nguyên lý, instancing WebGL 2, cập nhật buffer bị động, cách lai (nhãn trên CPU), giải thuật, minh họa | [3], [6] | B (phần shader: C) |
| Ch4 | Dùng thư viện [3] làm **bộ vẽ Lai** (NetV.js vẽ hình, Canvas 2D vẽ chữ); làm lại [3] Hình 6, đo theo [2] mục 6.1 và [3] mục 5; kiểm G1–G4 | [2], [3], [6] | B |
| Ch5 | Kết luận; hướng phát triển WebGPU | [4], [5] | A |

## Giả thuyết ở Ch4 đối chiếu với bài nào

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp toàn bộ cảnh) tăng theo n và tốn hơn một khung vẽ nhiều lần; khi ít phần tử, phần cố định (dựng context, biên dịch shader) chiếm phần lớn | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20: fps giảm khi số nút tăng, cùng dạng với [3] Hình 6; ở 50.000 nút / 1 triệu cạnh, fps cùng bậc với khoảng 3 fps của [3] | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi nhanh hơn nạp lại toàn bộ bằng `netv.data()` nhiều lần khi n lớn (nhóm thêm) | [3] mục 3.2.2 |
| G4 | Phần chữ (Canvas 2D) chỉ chiếm phần nhỏ thời gian mỗi khung khi n lớn; trên GPU tích hợp, phần NetV.js chậm hơn GPU rời | [3] mục 3.2.5 · [4] Hình 4 |
