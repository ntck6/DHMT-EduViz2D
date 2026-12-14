# Chương 2. Các công trình nghiên cứu liên quan

> Khung dọn lại tối 01/12/2026. Theo `FORMAT_PRESENTATION.md` và `MANUAL_FAULT.md` mục 3, 8:
> - **chỉ bàn số liệu** của các công trình;
> - mọi công trình trình bày theo **cùng một dàn bài**: (a) cách vẽ theo 8 bước của [6], (b) điều kiện đo, (c) số liệu, (d) khuyết điểm;
> - bảng so sánh có cột là các công đoạn đã nêu ở mục 1.3;
> - trả lời hai câu hỏi: người ta đã làm gì, nhóm muốn làm gì.
>
> Cập nhật 04/12/2026: thêm **[3] NetV.js** (mục 2.4) – bài cải tiến trình bày ở Ch3; [2] Stardust chỉ còn để so số liệu.
>
> **Cách ghi nguồn:** `[số, mục/Hình, tr. N]` – *tr. N* là **số trang trong file PDF** ở thư mục `Reference/` (ô số trang của trình đọc PDF), không phải số trang in trên tạp chí. Bảng tra đủ ở mục 2.8.
>
> Người viết: **A** (2.1, 2.2, 2.6, 2.7, gộp chương) · **B** (2.3, 2.4) · **C** (2.5). Các con số dưới đây đã kiểm trong bản PDF; ô ghi *(chưa kiểm)* thì người viết mục đó đọc lại bài để điền.

## 2.1. Quá trình phát triển

| Năm | Công trình | Vẽ ở đâu | Bài sau so với bài trước |
|---|---|---|---|
| 2011 | [1] D3 | CPU (DOM/SVG) | – |
| 2017 | [2] Stardust | GPU (WebGL) cho nhiều mark; D3 (CPU) cho trục, tương tác | Trích [1]; so với Canvas 2D, D3, Vega |
| 2021 | [3] NetV.js ★ | GPU (WebGL 2, instancing); nhãn là plugin, mặc định SVG (CPU) | Trích [1], [2]; so với D3 (SVG, Canvas), Cytoscape, Sigma, Stardust |
| 2022 | [4] GraphWaGu | GPU (WebGPU) | So với D3 (Canvas, SVG), G6, Cytoscape, Sigma, Stardust, NetV.js |
| 2025 | [5] Sengupta et al. | Đo tính toán: CPU, WebGL, WebGPU | Trích [4] |

![Hình 2.1](hinh/hinh-2-1-dong-thoi-gian.svg)

*Hình 2.1 – Quá trình phát triển: phần vẽ chuyển dần từ CPU sang GPU; từ [2] trở đi, phần ít phần tử (trục, nhãn, chữ) vẫn để CPU. Nhóm tự vẽ, tổng hợp từ: [1, mục 6, tr. 7–8]; [2, mục 3, tr. 3]; [3, mục 3.2.2 và 3.2.5, tr. 3–4]; [4, mục 3, tr. 3]; [5, mục 4.1, tr. 5]. Năm theo năm xuất bản ghi ở trang 1 mỗi bài.*

Mạch phát triển:
- vẽ bằng CPU (DOM/SVG) chậm khi nhiều phần tử [1, mục 6.2, Hình 10, tr. 8];
- [2] chuyển phần **nhiều mark** sang GPU và để D3 lo phần **ít phần tử** như trục, tương tác ([2, mục 3, tr. 3]: Stardust bổ sung cho D3 chứ không thay thế D3); [3] giữ ý đó ở dạng plugin nhãn vẽ bằng SVG cho ít phần tử [3, mục 3.2.5, tr. 4]. Nhóm gọi cách chia việc này là **vẽ lai** – hai bài không dùng chữ "lai";
- WebGL 2 instancing vẽ được đồ thị lớn hơn [3, Hình 6, tr. 5];
- API GPU mới (WebGPU) [4, mục 3, tr. 3];
- đo xem chi phí GPU trong trình duyệt thật sự bao nhiêu [5, mục 4.1, tr. 5].

Mỗi bước sau mở rộng được **quy mô** dữ liệu, nhưng không bước nào nhanh hơn mọi bước trước ở mọi kích thước (mục 2.4).

Thư viện WebGL dùng chung như PixiJS, P5 cũng vẽ được nhiều phần tử, nhưng theo [3, mục 2, tr. 2] chúng không làm riêng cho loại dữ liệu này, có nhiều hàm thừa và hiệu năng vẽ còn cải thiện được – NetV.js đi tiếp từ đó. Ứng dụng của nhóm chỉ dùng PixiJS cho lớp giao diện (Ch3 mục 3.3.3).

## 2.2. [1] D3 – vẽ bằng CPU (A)

- **(a) Cách vẽ theo 8 bước [6, ch. 2, tr. 38–39]:** không dùng canvas hay WebGL. Mỗi phần tử dữ liệu gắn với một phần tử DOM/SVG; trình duyệt tự vẽ trên CPU. Bước 4–8 do trình duyệt làm, người lập trình không điều khiển.
- **(b) Điều kiện đo** ([1, mục 6.1, tr. 7]): hai hình là scatterplot matrix và stacked graph; so với Protovis và Flash; MacBook Pro 2 nhân 2,66 GHz, 8 GB RAM; Chrome 11 beta.
- **(c) Số liệu** ([1, mục 6.2, Hình 10, tr. 8]):
  - tải trang nhanh gấp 2 lần Protovis, hơn 3 lần Flash;
  - Flash vẽ nhiều khung hình mỗi giây hơn D3 2–2,5 lần khi số điểm tăng;
  - [2, mục 1, tr. 1]: D3 vẽ chuyển động thời gian thực được khoảng 2.000 điểm.
- **(d) Khuyết điểm:** mỗi phần tử là một nút DOM nên chậm khi có hàng chục nghìn phần tử chuyển động.

## 2.3. [2] Stardust – vẽ bằng GPU (WebGL), kết hợp CPU (B)

- **(a) Cách vẽ theo 8 bước [6]:**
  - bước 1–2: canvas + context WebGL;
  - bước 4: dữ liệu gắn với mark được đổi thành buffer ([2, Hình 3, tr. 6], bước 6 trên hình);
  - bước 6: shader sinh tự động từ mô tả mark ([2, Hình 3, tr. 6], bước 4–5), kiểu WebGL 1 (`attribute`); WebGL không có geometry shader nên mỗi mark được **chép thành nhiều đỉnh** kèm `emitIndex` ([2, mục 4, tr. 5–6], đoạn mã shader ở tr. 6);
  - bước 7: tham số chung là uniform ([2, Hình 3, tr. 6], bước 7) – chuyển động bằng cách đổi uniform;
  - bước 8: GPU vẽ ([2, Hình 3, tr. 6], bước 8);
  - Stardust chỉ vẽ nhiều mark; trục và tương tác giao cho D3, vẽ bằng DOM/SVG trên CPU ([2, mục 3, tr. 3]: Stardust bổ sung cho D3, không thay thế D3).
- **(b) Điều kiện đo** ([2, mục 6.1, tr. 8]): so với D3, Vega (Canvas), Canvas 2D viết trực tiếp; 3 loại hình: scatterplot, parallel coordinates, đồ thị nút–cạnh; n từ 100 đến 1 triệu; khung vẽ 1.000 × 1.000; đo bằng `requestAnimationFrame`, trung bình 30 khung, chạy 10 lần; máy iMac Retina 5K 27 inch (cuối 2014), macOS 10.12.1, Intel Core i7 4 GHz, RAM 32 GB, GPU AMD Radeon R9 M290X 2 GB; Chrome 55.
- **(c) Số liệu:**
  - [2, mục 6.2, Hình 7, tr. 8–9]: khởi tạo + khung đầu nhanh khoảng 2 lần Canvas; các khung sau nhanh 10–100 lần Canvas, D3, Vega;
  - ít mark thì khởi tạo **chậm hơn** Canvas, D3, Vega vì biên dịch shader;
  - [2, mục 5.4, tr. 7]: đồ thị lực vẽ bằng Stardust đạt 60 fps, D3 chỉ 1,6 fps;
  - [4, mục 4.2, Hình 3, tr. 6–7]: trên GPU rời, Stardust ngang GraphWaGu tới 10.000 nút và 200.000 cạnh – giới hạn của Stardust;
  - [3, Hình 6, tr. 5]: Stardust ~64 fps ở 5.000 nút, ~33 fps ở 10.000 nút rồi dừng – cùng mốc 10.000 nút / 200.000 cạnh với [4] *(số đọc trên hình, xấp xỉ)*.
- **(d) Khuyết điểm:** chi phí khởi tạo; chép mỗi mark thành nhiều đỉnh nên tốn bộ nhớ buffer; giới hạn khoảng 10.000 nút / 200.000 cạnh ([3], [4]); mỗi khung vẫn cần nhiều lệnh vẽ WebGL [4, mục 4.2, tr. 6–7].

## 2.4. [3] NetV.js – vẽ bằng GPU WebGL 2, nhãn là plugin ★ (B)

- **(a) Cách vẽ theo 8 bước [6]:**
  - bước 1–2: thư viện tự tạo canvas trong một thẻ chứa, context **WebGL 2** (theo mã nguồn);
  - bước 4: [3, mục 3.2.2, tr. 3] – đổi kiểu và vị trí từng phần tử thành biến shader, nạp vào buffer WebGL; **cập nhật buffer bị động**: phần tử bị sửa vào hàng chờ, chỉ ghi buffer khi vẽ lại;
  - bước 5: ma trận 3×3 đổi pixel → không gian clip, uniform `scale`, `translate` cho kéo/phóng (theo mã nguồn);
  - bước 6–7: GLSL ES 3.00; mỗi nút/cạnh là **một thể hiện** (`vertexAttribDivisor`), hình chữ nhật 4 đỉnh được fragment shader cắt thành tròn, vuông, tam giác, chữ thập ([3, mục 3.2.2, tr. 3] + mã nguồn);
  - bước 8: một lệnh `drawArraysInstanced` cho mọi cạnh, một lệnh cho mọi nút; vẽ thêm một lượt vào canvas ẩn tô mã ID để chọn phần tử bằng chuột ([3, mục 3.2.3, tr. 3]);
  - nhãn là **plugin ngoài lõi**, mặc định vẽ bằng **SVG trên CPU** và chỉ cho ít phần tử để tránh rối mắt ([3, mục 3.2.5, tr. 4]); [3, mục 4.4, tr. 4]: nhãn cũng vẽ được bằng Canvas hoặc WebGL.
- **(b) Điều kiện đo** ([3, mục 5, tr. 4–5], Hình 6 ở tr. 5): NVIDIA GTX 1060 6 GB, màn hình 144 Hz; đồ thị có số cạnh = 20 × số nút; so với D3-SVG, D3-Canvas, Cytoscape.js, Sigma.js, Stardust.js; số lần chạy, trình duyệt, CPU *không ghi trong bài*.
- **(c) Số liệu** ([3, Hình 6, tr. 5], *số đọc trên hình, xấp xỉ*):

| Số nút / số cạnh | D3-Canvas | Stardust | NetV.js |
|---|---|---|---|
| 1.000 / 20.000 | ~115 | ~115 | ~115 |
| 5.000 / 100.000 | ~23 | ~64 | ~47 |
| 10.000 / 200.000 | ~11 | ~33 (điểm cuối) | ~21 |
| 20.000 / 400.000 | ~5 (điểm cuối) | – | ~9 |
| 50.000 / 1.000.000 | – | – | ~3 |

  - [3, mục 5, tr. 5]: NetV.js vẽ được hơn 1 triệu phần tử với fps > 1;
  - mốc "tương tác" của bài: 30 fps với hơn 100.000 phần tử ([3, R2, mục 3.1, tr. 2]);
  - [4, mục 4.2, Hình 3, tr. 6–7]: ở 100.000 nút / 2 triệu cạnh, NetV.js là thư viện duy nhất ngoài GraphWaGu còn vẽ được, khoảng 3 fps.
- **(d) Khuyết điểm:**
  - abstract ([3, tr. 1]) ghi "vượt Stardust.js", nhưng Hình 6 cho thấy ở cùng cỡ Stardust có fps **cao hơn**; NetV.js chỉ hơn ở chỗ vẽ được đồ thị **lớn hơn**;
  - văn bản [3, mục 5, tr. 5] ghi D3-Canvas tới 100.000 phần tử, Hình 6 lại vẽ D3-Canvas tới 20.000 nút / 400.000 cạnh – trích theo hình;
  - không ghi số lần chạy; bài không nhắc WebGL 2 hay instancing (chỉ thấy trong mã nguồn);
  - chuyển động: CPU tính lại vị trí rồi ghi lại buffer, không nội suy trên GPU (theo mã nguồn, `refreshPosition`);
  - chỉ cho đồ thị nút–cạnh.

## 2.5. [4] GraphWaGu và [5] Sengupta – GPU mới nhất và chi phí GPU (C)

**[4] GraphWaGu**
- **(a) Cách vẽ theo 8 bước [6]:** context WebGPU thay cho WebGL; buffer cạnh gồm 2·|E| số uint32; vẽ |V| nút và |E| cạnh bằng instancing ([4, mục 3, tr. 3]); vị trí nút do compute shader tính ngay trên GPU, nên CPU không phải gửi lại vị trí mỗi khung.
- **(b) Điều kiện đo** ([4, mục 4.1, tr. 6]): Chrome Canary; máy (i) AMD Ryzen 4600 + GPU tích hợp AMD Radeon; máy (ii) AMD Ryzen 5600 + NVIDIA RTX 2060.
- **(c) Số liệu** ([4, mục 4.2, tr. 6]; Hình 3, 4 ở tr. 7):
  - đồ thị nhỏ: mọi thư viện đạt trần 60 fps;
  - GPU rời, 100.000 nút / 2 triệu cạnh: GraphWaGu trên 10 fps, NetV.js 3 fps, các thư viện khác không vẽ được;
  - GPU tích hợp: thư viện WebGL (Stardust, NetV.js) chỉ ngang thư viện vẽ bằng CPU (D3 Canvas, G6).
- **(d) Khuyết điểm:** cần WebGPU (đề tài là WebGL); chỉ xét đồ thị vô hướng 2D; trên GPU tích hợp, tính layout chậm hơn D3 khi đồ thị lớn ([4, mục 4.3, tr. 7], Hình 5 ở tr. 8).

**[5] Sengupta et al.**
- **(a) Cách làm** ([5, mục 3, tr. 3]): đo **tính toán**, không đo vẽ – 18 hàm của PolyBench và CHStone chạy bằng JavaScript, WebAssembly, WebGL, WebGPU. Chỉ dùng số liệu về chi phí GPU.
- **(b) Điều kiện đo** ([5, mục 3, tr. 3–5]): Windows 11, AMD Ryzen 9 5900 + RTX 3080 (tr. 3); mỗi phép đo chạy 5 lần (tr. 5).
- **(c) Số liệu** ([5, mục 4.1, tr. 5]):
  - dữ liệu nhỏ: CPU nhanh hơn trên 100%, do chi phí cố định khoảng 0,1 s (dựng context WebGL) và 0,2 s (WebGPU);
  - dữ liệu lớn: GPU nhanh hơn CPU trên 95%;
  - WebGL mất context khi dữ liệu quá lớn ([5, Hình 3, tr. 4]).
- **(d) Khuyết điểm:** không đo việc vẽ; một máy GPU rời.

## 2.6. Bảng so sánh (A)

**Bảng 2.1 – Mỗi bước của [6, ch. 2, tr. 38–39] chạy trên CPU hay GPU** (nguồn từng ô: xem mục (a) của mỗi bài ở 2.2–2.5):

| Bước [6] | [1] D3 | [2] Stardust | [3] NetV.js ★ | [4] GraphWaGu | Ứng dụng của nhóm (dùng thư viện [3]) |
|---|---|---|---|---|---|
| 1–2. Canvas, context | DOM/SVG, không có canvas | canvas + WebGL; D3 (SVG) cho trục | canvas + WebGL 2; plugin nhãn SVG | canvas + WebGPU | NetV.js (WebGL 2, dưới) + Canvas 2D cho chữ (trên) |
| 4. Buffer | – (trình duyệt) | buffer từ dữ liệu gắn mark, chép mỗi mark thành nhiều đỉnh | buffer theo thể hiện; ghi lại khi vẽ lại (bị động) | buffer trên GPU, compute shader cập nhật | thư viện NetV.js giữ buffer; mỗi bước chỉ sửa phần tử đổi |
| 6. Shader | – | sinh từ mô tả mark (WebGL 1) | GLSL ES 3.00 viết tay; fragment cắt hình | WGSL viết tay | shader của NetV.js (không sửa) |
| 7. Tham số | – | uniform (chuyển động) | uniform ma trận, `scale`, `translate` | *(chưa kiểm)* | như [3]; chuyển động: CPU gọi `node.position()`, `node.height()` mỗi khung |
| 8. Vẽ | trình duyệt vẽ từng nút DOM | GPU; D3 vẽ trục | `drawArraysInstanced`, 1 lệnh/loại | GPU, instancing | như [3] + Canvas 2D cho chữ |

*Ghi chú: PixiJS trong ứng dụng của nhóm chỉ là lớp giao diện (nhận chuột, tooltip, chú thích bước), không vẽ dữ liệu nên không có trong bảng.*

**Bảng 2.2 – Số liệu tổng hợp** (tổng hợp từ mục 2.2–2.5; số của [3] đọc trên Hình 6, xấp xỉ):

| Công trình | So với | Máy đo | Cỡ lớn nhất đã đo | Kết quả chính | Trích |
|---|---|---|---|---|---|
| [1] D3 (2011) | Protovis, Flash | MacBook Pro 2 nhân 2,66 GHz, 8 GB; Chrome 11 beta | khoảng 2.000 điểm chuyển động thời gian thực (theo [2, mục 1, tr. 1]) | tải trang nhanh 2 lần Protovis, hơn 3 lần Flash; Flash vẽ nhiều khung/giây hơn 2–2,5 lần | mục 6.1–6.2, Hình 10; tr. 7–8 |
| [2] Stardust (2017) | D3, Vega, Canvas 2D | iMac 2014, Core i7 4 GHz, 32 GB, Radeon R9 M290X 2 GB; Chrome 55 | 1 triệu mark | khung đầu nhanh khoảng 2 lần Canvas; các khung sau nhanh 10–100 lần; ít mark thì khởi tạo chậm hơn; đồ thị lực 60 fps so với 1,6 fps của D3 | mục 5.4, 6.1, Hình 7; tr. 7–9 |
| [3] NetV.js (2021) | D3-SVG, D3-Canvas, Cytoscape.js, Sigma.js, Stardust.js | GTX 1060 6 GB, màn 144 Hz | 50.000 nút / 1 triệu cạnh (~3 fps) | 5.000 nút: Stardust ~64, NetV.js ~47, D3-Canvas ~23 fps; Stardust dừng ở 10.000 nút | mục 5, Hình 6; tr. 4–5 |
| [4] GraphWaGu (2022) | D3 (Canvas, SVG), G6, Cytoscape, Sigma, Stardust, NetV.js | Ryzen 4600 + GPU tích hợp; Ryzen 5600 + RTX 2060 | 100.000 nút / 2 triệu cạnh | GPU rời: GraphWaGu trên 10 fps, NetV.js 3 fps; GPU tích hợp: thư viện WebGL chỉ ngang thư viện vẽ bằng CPU | mục 4.1–4.2, Hình 3, 4; tr. 6–7 |
| [5] Sengupta (2025) | JavaScript, WebAssembly, WebGL, WebGPU (tính toán, không vẽ) | Windows 11, RTX 3080; 5 lần mỗi phép đo | – | dữ liệu nhỏ: CPU nhanh hơn trên 100% (chi phí cố định ~0,1 s WebGL, ~0,2 s WebGPU); dữ liệu lớn: GPU nhanh hơn trên 95% | mục 3, 4.1, Hình 3; tr. 3–5 |
| Nhóm (Ch4) | số liệu [3, Hình 6, tr. 5] | 2 loại máy *[điền]* | 65.536 cột; Hình 6 tới *[điền]* nút | *[điền sau buổi đo]* | Ch4 |

## 2.7. Người ta đã làm gì, nhóm muốn làm gì

- **Đã làm:** chứng minh GPU vẽ nhanh hơn CPU khi nhiều phần tử ([1] → [2] → [3] → [4]); chia việc – GPU vẽ nhiều mark, CPU (D3, SVG) lo trục, nhãn cho ít phần tử [2, mục 3, tr. 3], [3, mục 3.2.5, tr. 4]; WebGL 2 instancing nâng giới hạn từ khoảng 10.000 lên 50.000 nút [3, Hình 6, tr. 5]; đo được chi phí khởi tạo GPU trong trình duyệt [5].
- **Còn thiếu:** [2] và [3] đo trên đồ thị với chuyển động ngẫu nhiên; chưa có số liệu cho hoạt cảnh giáo dục DSA, nơi cảnh đổi theo từng bước thuật toán (mỗi bước chỉ vài phần tử đổi), vừa có nhiều mark vừa có chữ; số liệu của [3] chỉ đo trên một máy GPU rời.
- **Nhóm làm:** dùng thư viện [3] vẽ mọi hình trên GPU, chữ vẽ bằng Canvas 2D trên CPU theo cách chia việc của [2], [3] (nhóm gọi là vẽ lai) cho 4 bài DSA (sắp xếp, tìm kiếm, đệ quy, đồ thị); làm lại thí nghiệm Hình 6 của [3] và đo chi phí nạp từng bước trên 2 loại máy (Ch3, Ch4).

## 2.8. Bảng tra nguồn

**Bảng 2.3 – Chỗ tra từng ý trong bài báo.** *tr.* là số trang trong file PDF ở `Reference/`. Cột "Từ khóa" là cụm tiếng Anh để gõ Ctrl+F trong PDF.

| Ý trong báo cáo | Bài | Mục / Hình | tr. | Từ khóa (Ctrl+F) | File |
|---|---|---|---|---|---|
| 8 bước dựng ứng dụng WebGL (Bảng 1.1, 2.1; Hình 1.2, 3.2) | [6] | ch. 2 | 38–39 | `perform the following steps` | `Parisi-2014.pdf` |
| Vòng lặp `requestAnimationFrame` | [6] | ch. 5 | 117–120 | `Driving Animation with requestAnimationFrame` | `Parisi-2014.pdf` |
| Canvas 2D, `getContext("2d")` | [6] | ch. 7 | 181–184 | `Canvas: Universal 2D Drawing` | `Parisi-2014.pdf` |
| Điều kiện đo của D3 (MacBook Pro 2,66 GHz) | [1] | mục 6.1 | 7 | `6.1 Methods`, `2.66 GHz` | `Bostock-Ogievetsky-Heer-2011.pdf` |
| Số liệu D3 so với Protovis, Flash | [1] | mục 6.2, Hình 10 | 8 | `Fig. 10` | `Bostock-Ogievetsky-Heer-2011.pdf` |
| D3 vẽ thời gian thực khoảng 2.000 điểm | [2] | mục 1 | 1 | `2,000 points` | `Ren-Lee-Hollerer-2017.pdf` |
| Stardust bổ sung cho D3, D3 lo trục và tương tác | [2] | mục 3 | 3 | `complement to D3` | `Ren-Lee-Hollerer-2017.pdf` |
| Pipeline vẽ của Stardust (8 bước trên hình) | [2] | Hình 3 | 6 | `rendering process` | `Ren-Lee-Hollerer-2017.pdf` |
| Không có geometry shader, chép mark thành nhiều đỉnh, `emitIndex` | [2] | mục 4 | 5–6 | `geometry shader`, `emitIndex` | `Ren-Lee-Hollerer-2017.pdf` |
| Đồ thị lực: 60 fps so với 1,6 fps của D3 | [2] | mục 5.4 | 7 | `1.6fps` | `Ren-Lee-Hollerer-2017.pdf` |
| Điều kiện đo của Stardust (iMac, Radeon R9 M290X, Chrome 55, 30 khung, 10 lần) | [2] | mục 6.1 | 8 | `6.1. Conditions`, `R9 M290X` | `Ren-Lee-Hollerer-2017.pdf` |
| Kết quả đo Stardust (khởi tạo, các khung sau) | [2] | mục 6.2, Hình 7 | 8–9 | `6.2. Results`, `Figure 7` | `Ren-Lee-Hollerer-2017.pdf` |
| PixiJS, P5, Stardust: thư viện chung, không làm riêng cho đồ thị | [3] | mục 2 | 2 | `PixiJS` | `Han-et-al-2021.pdf` |
| Yêu cầu R2: fps cao cho đồ thị lớn | [3] | mục 3.1 | 2 | `R2 High frame rate` | `Han-et-al-2021.pdf` |
| Sơ đồ NetV.js: Graph Model Manager, Rendering Engine, Interaction Manager (Hình 3.1) | [3] | Hình 1 | 3 | `Fig. 1. Our system consists` | `Han-et-al-2021.pdf` |
| Rendering Engine, cập nhật buffer bị động, hình dạng nút | [3] | mục 3.2.2 | 3 | `3.2.2. Rendering Engine` | `Han-et-al-2021.pdf` |
| Chọn phần tử bằng canvas ẩn tô mã ID | [3] | mục 3.2.3 | 3 | `3.2.3. Interaction Manager` | `Han-et-al-2021.pdf` |
| Plugin nhãn vẽ bằng SVG, chỉ cho ít phần tử | [3] | mục 3.2.5 | 4 | `3.2.5. Label plugin` | `Han-et-al-2021.pdf` |
| Nhãn vẽ được bằng SVG, Canvas hoặc WebGL | [3] | mục 4.4 | 4 | `4.4. Plugin` | `Han-et-al-2021.pdf` |
| Máy đo GTX 1060, màn 144 Hz; hơn 1 triệu phần tử với fps > 1 | [3] | mục 5 | 5 | `GTX 1060`, `1 million` | `Han-et-al-2021.pdf` |
| Biểu đồ fps theo số nút của 6 thư viện | [3] | Hình 6 | 5 | `Fig. 6. Performance comparison` | `Han-et-al-2021.pdf` |
| GraphWaGu: buffer cạnh 2·\|E\| uint32, instancing, compute shader | [4] | mục 3 | 3 | `3. Implementation`, `uint32` | `Dyken-et-al-2022.pdf` |
| Máy đo GraphWaGu (Ryzen 4600 tích hợp; Ryzen 5600 + RTX 2060; Chrome Canary) | [4] | mục 4.1 | 6 | `4.1. Experimental setup` | `Dyken-et-al-2022.pdf` |
| So sánh vẽ: GPU rời, GPU tích hợp | [4] | mục 4.2; Hình 3, 4 | 6–7 | `4.2. Graph Rendering Benchmark`, `Figure 3`, `Figure 4` | `Dyken-et-al-2022.pdf` |
| Tính layout trên GPU tích hợp | [4] | mục 4.3, Hình 5 | 7–8 | `4.3. Layout Computation`, `Figure 5` | `Dyken-et-al-2022.pdf` |
| Cách đo của Sengupta: 18 hàm PolyBench, CHStone; máy Ryzen 9 5900 + RTX 3080 | [5] | mục 3 | 3 | `3 Methodology`, `RTX 3080` | `Sengupta-et-al-2025.pdf` |
| Thời gian chạy theo cỡ dữ liệu; WebGL mất context | [5] | Hình 3 | 4 | `Figure 3: Execution Time` | `Sengupta-et-al-2025.pdf` |
| Chạy 5 lần; chi phí cố định 0,1 s (WebGL); CPU và GPU | [5] | mục 4, 4.1 | 5 | `five times`, `0.1 seconds`, `4.1 GPU-Access APIs` | `Sengupta-et-al-2025.pdf` |

*Ghi chú: các ý ghi "theo mã nguồn" (context `webgl2`, `vertexAttribDivisor`, `drawArraysInstanced`, GLSL ES 3.00, `refreshPosition`) không có trong bài [3]. Tra trong file `Source code/lib/netv.min.js` hoặc trên GitHub của NetV.js.*
