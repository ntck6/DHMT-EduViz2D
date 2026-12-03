# Tài liệu tham khảo

> Rút gọn tối 01/12/2026: **4 bài báo + 1 sách nền**. Đã bỏ NetV.js (chưa đọc được toàn văn; số liệu của nó đã có trong [3] đo lại) và 3 tài liệu chuẩn tra trực tuyến (WebGL 2.0, GLSL ES, HTML canvas).
>
> Nguyên tắc chọn:
> - Mỗi bài giữ một vai trò riêng: CPU → GPU + Lai → GPU mới nhất → đo chi phí GPU.
> - Xếp theo năm; bài sau trích bài trước: [2] trích [1], [3] so với [1] và [2], [4] trích [3].
> - **Ch2 chỉ bàn số liệu. Ch3 chỉ trình bày [2]. Ch4 cài lại [2].**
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
- Vai trò: **vẽ bằng GPU (WebGL), có cách dùng lai ★**. Đây là bài duy nhất trình bày ở Ch3, và là cách lai mà phần mềm cài lại ở Ch4.
- Số liệu cho Ch2:
  - Mục 5.4: đồ thị lực vẽ bằng Stardust đạt 60 fps, bằng D3 chỉ 1,6 fps.
  - Mục 6, Hình 7, so với Canvas 2D, D3, Vega, n từ 100 đến 1 triệu: khung đầu nhanh khoảng 2 lần, các khung sau nhanh 10–100 lần. Khi ít mark, khởi tạo **chậm hơn** vì phải biên dịch shader.
- Phương pháp cho Ch3:
  - Hình 3: mô tả mark và gắn dữ liệu → biên dịch → sinh shader → đổi dữ liệu thành buffer và uniform → GPU vẽ.
  - Mục 4: chuyển động bằng cách đổi uniform, không tải lại buffer.
  - Mục 3: cách lai, GPU vẽ nhiều mark, D3/Canvas vẽ nhãn và ít phần tử.
- Cách đo cho Ch4 (mục 6.1): đo bằng `requestAnimationFrame`, lấy trung bình 30 khung, chạy 10 lần.
- Dùng ở: **Ch2 mục 2.3 · Ch3 · Ch4**. Người đọc: **B**.

[3] L. Dyken, P. Poudel, W. Usher, S. Petruzza, J. Y. Chen, S. Kumar. *GraphWaGu: GPU Powered Large Scale Graph Layout Computation and Rendering for the Web*. Eurographics Symposium on Parallel Graphics and Visualization (EGPGV), 2022. DOI 10.2312/pgv.20221067 *(DOI theo Unpaywall, chưa đối chiếu Crossref)*.
- Vai trò: **vẽ bằng GPU mới nhất (WebGPU)**. Cùng một phép đo so cả D3 (Canvas), Stardust [2], NetV.js và Sigma.
- Số liệu (mục 4.2, Hình 3, 4):
  - Máy GPU rời: Stardust ngang GraphWaGu tới 10.000 nút và 200.000 cạnh; ở 100.000 nút, GraphWaGu trên 10 fps, NetV.js 3 fps.
  - Máy GPU tích hợp: thư viện WebGL chỉ ngang thư viện vẽ bằng CPU.
  - Đồ thị nhỏ: mọi thư viện đều đạt trần 60 fps.
- Dùng ở: **Ch2 mục 2.4 · Ch5** (hướng phát triển: WebGPU). Người đọc: **C**.

[4] S. Sengupta, N. Wu, M. Varvello, K. Jana, S. Chen, B. Han. *From WebGL to WebGPU: A Reality Check of Browser-Based GPU Acceleration*. Proc. ACM Internet Measurement Conference (IMC '25), 2025. DOI 10.1145/3730567.3764504. *(Tài Lê tìm)*
- Vai trò: **đo chi phí GPU trong trình duyệt**. Bài đo tính toán, không đo vẽ, nên chỉ dùng số liệu về chi phí. Có trích [3].
- Số liệu (mục 4.1):
  - Dữ liệu nhỏ: CPU nhanh hơn GPU trên 100%, do chi phí khởi tạo cố định (WebGL khoảng 0,1 s, WebGPU khoảng 0,2 s).
  - Dữ liệu lớn: GPU nhanh hơn CPU trên 95%.
- Dùng ở: **Ch2 mục 2.4**. Người đọc: **C**.

## Sách nền

[5] T. Parisi. *Programming 3D Applications with HTML5 and WebGL*. O'Reilly Media, 2014. Tài liệu do giảng viên cung cấp.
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
| Ch1 §1.3 | Khung pipeline 8 bước, áp dụng cho 2D | [5] | A |
| Ch2 §2.1 | Bài toán vẽ nhiều phần tử trong trình duyệt; 3 hướng CPU / GPU / Lai | [1]–[4] | A |
| Ch2 §2.2 | Vẽ bằng CPU: cách làm, điều kiện đo, số liệu | [1] | A |
| Ch2 §2.3 | Vẽ bằng GPU và lai: số liệu | [2] | B |
| Ch2 §2.4 | GPU mới nhất và chi phí GPU: số liệu | [3], [4] | C |
| Ch2 §2.5 | Bảng tổng hợp số liệu + bảng 8 bước chạy trên CPU hay GPU; nhận xét điểm chuyển CPU → GPU | [1]–[5] | A |
| **Ch3** | **Chỉ [2]**: sơ đồ chung (Hình 3), nguyên lý, chuyển động bằng uniform, cách lai, giải thuật, minh họa | [2], [5] | B (phần shader: C) |
| Ch4 | Cài [2] bằng WebGL 2 thành **một bộ vẽ Lai** có tham số `gpuShare`; quét `gpuShare` 0 → 1, đo theo [2] mục 6.1; kiểm G1–G4 | [2], [5] | B |
| Ch5 | Kết luận; hướng phát triển WebGPU | [3], [4] | A |

## Giả thuyết ở Ch4 đối chiếu với bài nào

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Ít phần tử: `gpuShare` = 1 khởi động chậm hơn `gpuShare` = 0 (biên dịch shader, dựng context) | [2] mục 6 · [4] mục 4.1 |
| G2 | Nhiều phần tử: các khung sau với `gpuShare` = 1 nhanh hơn `gpuShare` = 0 nhiều lần | [2] Hình 7 · [3] Hình 3 |
| G3 | Nội suy chuyển động bằng uniform nhanh hơn tính lại trên CPU rồi tải lại buffer | [2] mục 4, 6 |
| G4 | Phần chữ do CPU vẽ chỉ tốn ít thời gian nên `gpuShare` = 1 (cách lai của [2]) là tốt nhất khi n lớn; trên GPU tích hợp, khoảng cách giữa hai đầu mút nhỏ lại | [2] mục 3 · [3] Hình 4 |
