# Chương 2. Các công trình nghiên cứu liên quan

> Bản nháp 27/11/2026, bố cục theo báo cáo mẫu GeminiGPT: bản đồ công trình → mỗi công trình (ý tưởng, quy trình, kết quả, hạn chế) → tổng hợp công đoạn → bảng so sánh có ghi nguồn. Số [n] giống Chương 1.

## 2.1. Bản đồ các công trình liên quan

Nguyên lý chung: cả ba bài đều **chia mảng thành khối nhỏ, sắp xếp từng khối, rồi trộn lại**. Chúng khác nhau ở chỗ phần nào chạy trên CPU, phần nào chạy trên GPU.

| | Công trình 1 (2008) | Công trình 2 (2009) | Công trình 3 (2019) ★ |
|---|---|---|---|
| Hướng | CPU | GPU | CPU+GPU |
| Tên | Merge sort SIMD nhiều nhân [1] | Radix sort và merge sort trên GPU [2] | Sắp xếp lai CPU/GPU [3] |
| Ý chính | Mạng so sánh bitonic trong thanh ghi SIMD + trộn nhiều nhánh để không bị chặn băng thông | Mỗi khối 1024 phần tử sắp xếp trong bộ nhớ chip, dùng tổng tiền tố để rải về đúng chỗ | GPU sắp xếp từng lô, CPU trộn; chép dữ liệu chạy chồng lên tính toán |
| Quan hệ | Nền tảng phía CPU | **So trực tiếp với [1]:** nhanh hơn trung bình 23% [2, tr. 8] | **Giải quyết phần [2] bỏ qua:** chi phí chép CPU↔GPU và dữ liệu lớn hơn bộ nhớ GPU |

## 2.2. Công trình [1]: Merge sort trên CPU nhiều nhân có SIMD

**Quy trình** [1, mục 4.1–4.4]:

1. Chia mảng thành các khối M phần tử, vừa bộ nhớ đệm.
2. Trong mỗi khối, chia cho các luồng; mỗi luồng sắp xếp bằng **mạng trộn bitonic** chạy trên thanh ghi SIMD 4 làn (Hình 2, Hình 5).
3. Trộn các danh sách đã sắp xếp theo từng cặp; nhiều luồng chia nhau một lần trộn bằng cách tìm trung vị.
4. Với dữ liệu lớn: **trộn nhiều nhánh cùng lúc** (Hình 6, tr. 1319) để mỗi phần tử chỉ đi qua bộ nhớ chính ít lần, tránh bị chặn băng thông.

**Kết quả** — máy Intel Core 2 Quad Q9550, 3,22 GHz, 4 nhân, băng thông 10,6 GB/s [1, Bảng 1, tr. 1321]; số thực 32 bit, 512K đến 256M phần tử:

| Số phần tử | 1 nhân, không SIMD | 1 nhân, SSE | 2 nhân | 4 nhân |
|---|---|---|---|---|
| 1M | 0,0660 s | 0,0195 s | 0,0105 s | 0,0060 s |
| 64M | 5,4702 s | 1,6738 s | 0,9091 s | **0,4989 s** |
| 256M | 23,5382 s | 7,7739 s | 4,3703 s | 2,4521 s |

*Nguồn: [1, Bảng 2, tr. 1322].*

- SIMD nhanh hơn bản thường 3,0–3,6 lần [1, mục 6.1].
- Lên 4 nhân nhanh hơn 3,5 lần (bản thường) và 3,2 lần (bản SSE) [1, mục 6.2].

**Hạn chế và hướng khắc phục:**

- Không có bước trộn nhiều nhánh, bản SSE với 256M phần tử chỉ nhanh hơn 1,75 lần khi lên 4 nhân [1, mục 6.2]: **CPU bị chặn bởi băng thông bộ nhớ**.
- Mã viết tay cho SSE 128 bit, gắn chặt với kiến trúc Intel.
- → Hướng khắc phục: chuyển phần sắp xếp khối sang bộ xử lý có băng thông cao hơn, tức GPU (công trình 2).

## 2.3. Công trình [2]: Radix sort và merge sort trên GPU

**Quy trình radix sort** (mỗi lượt xử lý b = 4 bit) [2, mục III, tr. 4]:

1. Mỗi khối luồng (256 luồng, 1024 phần tử) nạp và sắp xếp đoạn của mình trong bộ nhớ chip, theo b bit đang xét.
2. Mỗi khối ghi bảng đếm 2ᵇ chữ số và đoạn đã sắp xếp ra bộ nhớ GPU.
3. Tính tổng tiền tố trên bảng đếm để biết vị trí bắt đầu của từng chữ số.
4. Mỗi khối chép phần tử của mình về đúng vị trí.

**Merge sort** [2, mục IV]: tìm vị trí của mỗi phần tử trong dãy đã trộn bằng tìm kiếm nhị phân, nên mọi luồng làm việc độc lập.

**Kết quả** — GPU GeForce GTX 280, 9800 GTX+, 8800 Ultra, 8800 GT, 8600 GTS; cặp khóa–giá trị 32 bit, 1K đến 16M phần tử [2, tr. 5]:

| So với | Kết quả | Nguồn |
|---|---|---|
| GPUSort (bitonic sort qua API đồ họa) | radix sort nhanh hơn trên 4 lần ở cỡ lớn nhất | [2, Hình 7, tr. 8] |
| Radix sort của CUDPP | nhanh hơn khoảng 2 lần | [2, tr. 8] |
| `tbb::parallel_sort`, 8 nhân Xeon E5345 2,33 GHz | nhanh hơn trung bình 4,4 lần | [2, Hình 8a, tr. 8] |
| Merge sort SIMD của [1], Q9550 4 nhân | **187 triệu so với 152 triệu khóa/giây, nhanh hơn 23%** | [2, Hình 8b, tr. 8] |

**Hạn chế và hướng khắc phục:**

- Thời gian đo **không tính** việc chép dữ liệu từ CPU lên GPU qua PCIe [2, tr. 5]. Tác giả giả định dữ liệu đã nằm sẵn trên GPU.
- Dữ liệu phải vừa bộ nhớ GPU. Chính tác giả đề xuất làm bản "ngoài bộ nhớ" cho dữ liệu lớn hơn [2, mục VI, tr. 9].
- Ghi chú cho đồ án: GPUSort dùng bitonic sort qua API đồ họa, đúng con đường duy nhất WebGL 2 cho phép. [2] cho thấy cách này chậm hơn CUDA, nên đồ án phải đo lại trong trình duyệt.
- → Hướng khắc phục: tính cả chi phí chép, chia dữ liệu thành lô cho GPU, để CPU cùng làm (công trình 3).

## 2.4. Công trình [3]: Sắp xếp lai CPU/GPU

> ⚠ Nhóm chưa có toàn văn bài [3] (ScienceDirect, cần tải qua thư viện trường). Các ý dưới đây lấy từ phần tóm tắt [3] và từ cách hai bài sau của cùng tác giả [4], [5] mô tả lại [3]. **Phải bổ sung số trang, bảng, hình trước hạn T2 30/11.**

**Vấn đề:** dữ liệu lớn hơn bộ nhớ GPU; chi phí truyền giữa CPU và GPU có thể làm cách lai chậm hơn cả CPU [3, tóm tắt].

**Quy trình** (theo [3, tóm tắt] và [4, mục 2.3]):

1. Chia mảng thành nhiều lô vừa bộ nhớ GPU.
2. GPU sắp xếp từng lô; nhiều luồng CUDA (stream) cho việc chép lên, sắp xếp và chép về chạy chồng lên nhau.
3. Dùng vài vùng nhớ ghim (pinned) nhỏ, dùng lại nhiều lần, vì cấp phát vùng nhớ ghim rất tốn thời gian [4, mục 2.3], [5, mục 2].
4. CPU trộn các lô đã sắp xếp thành mảng kết quả (trộn nhiều nhánh).

**Kết quả:** trên máy 1 và 2 GPU, nhanh hơn bản sắp xếp song song trên CPU tới **3,47 lần** [3, tóm tắt]. *(Cấu hình máy và bảng số liệu: cần bổ sung từ toàn văn.)*

**Hạn chế:**

- Hai bộ xử lý tranh nhau băng thông bộ nhớ chính, có thể làm cách lai chậm đi; bài SAC 2021 của chính nhóm tác giả nghiên cứu lại điểm này [5].
- Bước trộn cuối trên CPU dễ thành nút cổ chai khi GPU sắp xếp xong nhanh *(nhận xét của nhóm nghiên cứu khác, cần xác minh nguồn trước khi trích)*.
- → Ý cho đồ án: đo riêng T_trộn và chọn số khối k để cân bằng hai bên.

## 2.5. Tổng hợp công đoạn của ba công trình

| Công đoạn | [1] CPU | [2] GPU | [3] Lai ★ | Đồ án (trình duyệt) |
|---|---|---|---|---|
| CĐ1. Chia dữ liệu | khối vừa bộ nhớ đệm | khối 1024 phần tử | lô vừa bộ nhớ GPU | k khối vừa một texture |
| CĐ2. Chép dữ liệu | không có | không tính | chạy chồng nhờ CUDA stream | `texImage2D` / `readPixels`, đo riêng |
| CĐ3. Sắp xếp khối | mạng bitonic SIMD | radix sort trong bộ nhớ chip | sắp xếp trên GPU | bitonic sort trong fragment shader |
| CĐ4. Trộn | trộn nhiều nhánh trên CPU | merge song song trên GPU | trộn trên CPU | trộn k nhánh bằng heap (JavaScript) |

## 2.6. So sánh

| Công trình | Phần cứng thử nghiệm | Dữ liệu | Kết quả chính |
|---|---|---|---|
| [1] Chhugani et al. 2008 | Core 2 Quad Q9550, 3,22 GHz | số thực 32 bit, 512K–256M | 64M phần tử trong 0,4989 s (4 nhân) |
| [2] Satish et al. 2009 | GTX 280 và 4 GPU khác; so với Xeon E5345, Q9550 | khóa–giá trị 32 bit, 1K–16M | 187 triệu khóa/s, nhanh hơn [1] 23% (không tính chép) |
| [3] Gowanlock & Karsin 2019 | 1 và 2 GPU *(chi tiết: bổ sung)* | lớn hơn bộ nhớ GPU | nhanh hơn CPU song song tới 3,47 lần |

**Nguồn:** [1] Bảng 1, Bảng 2, mục 6 (tr. 1321–1322) · [2] mục III, V, Hình 7, Hình 8 (tr. 4, 5, 8 bản PDF) · [3] tóm tắt.

**Kết luận:** CPU bị chặn bởi băng thông bộ nhớ [1]. GPU nhanh hơn nhưng chỉ khi bỏ qua thời gian chép [2]. Cách lai [3] tính cả thời gian chép mà vẫn nhanh hơn, nên nhóm chọn [3] để cài đặt ở Chương 3, trên nền WebGL 2.

---

- [4] M. Gowanlock, B. Karsin, Z. Fink, J. Wright. *Accelerating the unacceleratable: Hybrid CPU/GPU algorithms for memory-bound database primitives*. DaMoN 2019. DOI 10.1145/3329785.3329926.
- [5] M. Gowanlock, Z. Fink, B. Karsin, J. Wright. *A study of work distribution and contention in database primitives on heterogeneous CPU/GPU architectures*. ACM SAC 2021. DOI 10.1145/3412841.3441913.
