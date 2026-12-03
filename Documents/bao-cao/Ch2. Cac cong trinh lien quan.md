# Chương 2. Các công trình nghiên cứu liên quan

> Khung dọn lại tối 01/12/2026. Theo `FORMAT_PRESENTATION.md` và `MANUAL_FAULT.md` mục 3, 8:
> - **chỉ bàn số liệu** của các công trình;
> - mọi công trình trình bày theo **cùng một dàn bài**: (a) cách vẽ theo 8 bước của [5], (b) điều kiện đo, (c) số liệu, (d) khuyết điểm;
> - bảng so sánh có cột là các công đoạn đã nêu ở mục 1.3;
> - trả lời hai câu hỏi: người ta đã làm gì, nhóm muốn làm gì.
>
> Người viết: **A** (2.1, 2.2, 2.5, 2.6, gộp chương) · **B** (2.3) · **C** (2.4). Các con số dưới đây đã kiểm trong bản PDF; ô ghi *(chưa kiểm)* thì người viết mục đó đọc lại bài để điền.

## 2.1. Quá trình phát triển

| Năm | Công trình | Vẽ ở đâu | Bài sau so với bài trước |
|---|---|---|---|
| 2011 | [1] D3 | CPU (DOM/SVG) | – |
| 2017 | [2] Stardust | GPU (WebGL) + CPU cho chữ, trục | Trích [1]; so với Canvas 2D, D3, Vega |
| 2022 | [3] GraphWaGu | GPU (WebGPU) | So với D3 (Canvas, SVG), G6, Cytoscape, Sigma, Stardust, NetV.js |
| 2025 | [4] Sengupta et al. | Đo tính toán: CPU, WebGL, WebGPU | Trích [3] |

Mạch phát triển: vẽ bằng CPU chậm khi nhiều phần tử → chuyển phần nhiều phần tử sang GPU và giữ CPU cho phần ít phần tử (lai) → API GPU mới (WebGPU) → đo xem chi phí GPU trong trình duyệt thật sự bao nhiêu.

## 2.2. [1] D3 – vẽ bằng CPU (A)

- **(a) Cách vẽ theo 8 bước [5]:** không dùng canvas hay WebGL. Mỗi phần tử dữ liệu gắn với một phần tử DOM/SVG; trình duyệt tự vẽ trên CPU. Bước 4–8 do trình duyệt làm, người lập trình không điều khiển.
- **(b) Điều kiện đo** (mục 6.1): hai hình là scatterplot matrix và stacked graph; so với Protovis và Flash; MacBook Pro 2 nhân 2,66 GHz, 8 GB RAM; Chrome 11 beta.
- **(c) Số liệu** (mục 6.2, Hình 10):
  - tải trang nhanh gấp 2 lần Protovis, hơn 3 lần Flash;
  - Flash vẽ nhiều khung hình mỗi giây hơn D3 2–2,5 lần khi số điểm tăng;
  - [2, mục 1]: D3 vẽ chuyển động thời gian thực được khoảng 2.000 điểm.
- **(d) Khuyết điểm:** mỗi phần tử là một nút DOM nên chậm khi có hàng chục nghìn phần tử chuyển động.

## 2.3. [2] Stardust – vẽ bằng GPU, kết hợp CPU (B)

- **(a) Cách vẽ theo 8 bước [5]:**
  - bước 1–2: canvas + context WebGL;
  - bước 4: dữ liệu gắn với mark được đổi thành buffer (Hình 3, bước 6);
  - bước 6: shader sinh tự động từ mô tả mark (Hình 3, bước 4–5);
  - bước 7: tham số chung là uniform (Hình 3, bước 7) – chuyển động bằng cách đổi uniform;
  - bước 8: GPU vẽ (Hình 3, bước 8);
  - phần chữ, trục, tương tác vẫn do D3/Canvas vẽ trên CPU (mục 3).
- **(b) Điều kiện đo** (mục 6.1): so với D3, Vega (Canvas), Canvas 2D viết trực tiếp; 3 loại hình: scatterplot, parallel coordinates, đồ thị nút–cạnh; n từ 100 đến 1 triệu; đo bằng `requestAnimationFrame`, trung bình 30 khung, chạy 10 lần; máy đo *(chưa kiểm)*.
- **(c) Số liệu:**
  - mục 6, Hình 7: khởi tạo + khung đầu nhanh khoảng 2 lần Canvas; các khung sau nhanh 10–100 lần Canvas, D3, Vega;
  - ít mark thì khởi tạo **chậm hơn** Canvas, D3, Vega vì biên dịch shader;
  - mục 5.4: đồ thị lực vẽ bằng Stardust đạt 60 fps, D3 chỉ 1,6 fps;
  - [3, mục 4.2]: trên GPU rời, Stardust ngang GraphWaGu tới 10.000 nút và 200.000 cạnh – giới hạn của Stardust.
- **(d) Khuyết điểm:** chi phí khởi tạo; giới hạn kích thước đồ thị theo [3]; mỗi khung vẫn cần nhiều lệnh vẽ WebGL [3, mục 4.2].

## 2.4. [3] GraphWaGu và [4] Sengupta – GPU mới nhất và chi phí GPU (C)

**[3] GraphWaGu**
- **(a) Cách vẽ theo 8 bước [5]:** context WebGPU thay cho WebGL; buffer cạnh gồm 2·|E| số uint32; vẽ |V| nút và |E| cạnh bằng instancing (mục 3); vị trí nút do compute shader tính ngay trên GPU, nên CPU không phải gửi lại vị trí mỗi khung.
- **(b) Điều kiện đo** (mục 4.1): Chrome Canary; máy (i) AMD Ryzen 4600 + GPU tích hợp AMD Radeon; máy (ii) AMD Ryzen 5600 + NVIDIA RTX 2060.
- **(c) Số liệu** (mục 4.2, Hình 3, 4):
  - đồ thị nhỏ: mọi thư viện đạt trần 60 fps;
  - GPU rời, 100.000 nút / 2 triệu cạnh: GraphWaGu trên 10 fps, NetV.js 3 fps, các thư viện khác không vẽ được;
  - GPU tích hợp: thư viện WebGL (Stardust, NetV.js) chỉ ngang thư viện vẽ bằng CPU (D3 Canvas, G6).
- **(d) Khuyết điểm:** cần WebGPU (đề tài là WebGL); chỉ xét đồ thị vô hướng 2D; trên GPU tích hợp, tính layout chậm hơn D3 khi đồ thị lớn (mục 4.3, Hình 5).

**[4] Sengupta et al.**
- **(a) Cách làm:** đo **tính toán**, không đo vẽ – 18 hàm của PolyBench và CHStone chạy bằng JavaScript, WebAssembly, WebGL, WebGPU. Chỉ dùng số liệu về chi phí GPU.
- **(b) Điều kiện đo** (mục 3): Windows 11, RTX 3080; mỗi phép đo chạy 5 lần.
- **(c) Số liệu** (mục 4.1):
  - dữ liệu nhỏ: CPU nhanh hơn trên 100%, do chi phí cố định khoảng 0,1 s (dựng context WebGL) và 0,2 s (WebGPU);
  - dữ liệu lớn: GPU nhanh hơn CPU trên 95%;
  - WebGL mất context khi dữ liệu quá lớn (Hình 3).
- **(d) Khuyết điểm:** không đo việc vẽ; một máy GPU rời.

## 2.5. Bảng so sánh (A)

**Bảng 2.1 – Mỗi bước của [5] chạy trên CPU hay GPU:**

| Bước [5] | [1] D3 | [2] Stardust | [3] GraphWaGu | Ứng dụng của nhóm (theo [2]) |
|---|---|---|---|---|
| 1–2. Canvas, context | DOM/SVG, không có canvas | canvas + WebGL; D3/Canvas cho chữ | canvas + WebGPU | 2 canvas: WebGL (dưới) + Canvas 2D (trên) |
| 4. Buffer | – (trình duyệt) | buffer từ dữ liệu gắn mark | buffer trên GPU, compute shader cập nhật | buffer mark; `gpuShare` phần mark lên GPU |
| 6. Shader | – | sinh từ mô tả mark | WGSL viết tay | vertex shader nội suy theo `t` |
| 7. Tham số | – | uniform (chuyển động) | *(chưa kiểm)* | uniform ma trận, `t` |
| 8. Vẽ | trình duyệt vẽ từng nút DOM | GPU, D3 vẽ phần chữ | GPU, instancing | 1 lệnh/loại mark + Canvas 2D cho chữ |

**Bảng 2.2 – Số liệu tổng hợp:** cột: công trình · so với · máy · n lớn nhất · kết quả chính · trích ở đâu. *(A điền từ 2.2–2.4.)*

## 2.6. Người ta đã làm gì, nhóm muốn làm gì

- **Đã làm:** chứng minh GPU vẽ nhanh hơn CPU khi nhiều phần tử ([1] → [2] → [3]); đề xuất dùng lai – GPU cho nhiều mark, CPU cho chữ [2, mục 3]; đo được chi phí khởi tạo GPU trong trình duyệt [4].
- **Còn thiếu:** chưa công trình nào đo **điểm chuyển** CPU → GPU khi chuyển dần từng phần việc vẽ; [2] chỉ so hai đầu (Canvas và Stardust); chưa có số liệu cho hoạt cảnh giáo dục DSA, nơi vừa có nhiều mark vừa có nhiều chữ.
- **Nhóm làm:** cài lại cách lai của [2] bằng WebGL 2 thành một bộ vẽ có tham số `gpuShare`, quét `gpuShare` từ 0 đến 1 trên 3 loại cảnh DSA và 2 loại máy (Ch3, Ch4).
