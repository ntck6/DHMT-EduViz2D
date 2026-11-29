# Chương 1. Giới thiệu

> Bản nháp theo hướng DSA (27/11/2026). Bố cục học theo báo cáo mẫu [DA-1.1] GeminiGPT: tổng quan → phát biểu bài toán (về đồ án, về ứng dụng) → ý nghĩa → ba hướng tiếp cận → giải pháp nhóm chọn → đóng góp. Mọi con số đều ghi rõ lấy từ bảng, hình, trang nào của bài báo.

## 1.1. Tổng quan

Ba vấn đề dẫn đến đề tài:

1. **Sắp xếp là bước nền của rất nhiều bài toán.** Cơ sở dữ liệu, đồ họa máy tính, sinh học tính toán đều dùng sắp xếp làm bước con [1, tr. 1313]. Trong đồ họa, sắp xếp dùng để vẽ vật thể trong suốt theo đúng thứ tự độ sâu và để dựng cấu trúc dữ liệu không gian từ tập điểm [2, mục V, tr. 5].
2. **Trên CPU, khi dữ liệu lớn, tốc độ bị chặn bởi băng thông bộ nhớ chứ không phải số nhân.** Với 256 triệu phần tử, bản SIMD 4 nhân của Chhugani và cộng sự chỉ nhanh hơn 1 nhân 1,75 lần nếu không có bước trộn nhiều nhánh [1, mục 6.2, tr. 1322].
3. **GPU sắp xếp nhanh hơn, nhưng dữ liệu phải được chép qua lại giữa CPU và GPU.** Satish và cộng sự công bố thời gian sắp xếp trên GPU *không tính* thời gian chép dữ liệu qua bus PCIe [2, mục V, tr. 5]. Khi đo thật, đường truyền PCIe chỉ đạt khoảng 11 GiB/s, bằng 69% đỉnh lý thuyết [4, tr. 10].

> **Giải pháp:** Ứng dụng web (HTML5 + WebGL 2) minh họa và đo ba cách sắp xếp cùng một mảng: chỉ dùng CPU, chỉ dùng GPU, và chia việc cho cả CPU lẫn GPU. Nhóm cài đặt cách lai CPU+GPU.

*Hình 1.1 (cần vẽ): cùng một mảng 2²⁰ số đi qua ba đường. Đường CPU: chia khối, sắp xếp từng khối, trộn. Đường GPU: chép lên GPU, sắp xếp, chép về. Đường lai: GPU sắp xếp từng khối, CPU trộn các khối.*

## 1.2. Phát biểu bài toán

### 1.2.1. Về đồ án

**Mục tiêu đồ án:** Nghiên cứu cách chia việc sắp xếp giữa CPU và GPU trong trình duyệt, và xây dựng ứng dụng web minh họa trực quan cách sắp xếp lai CPU+GPU.

| Đầu vào | Đầu ra: ứng dụng web HTML5 + WebGL 2 |
|---|---|
| 1. **Ba bài báo** đại diện ba hướng: CPU [1], GPU [2], CPU+GPU [3] | 1. **Tạo dữ liệu:** chọn n và phân bố (ngẫu nhiên, gần có thứ tự, đảo ngược, nhiều phần tử trùng) |
| 2. **Đặc tả nền tảng:** HTML5 (canvas, sự kiện, `requestAnimationFrame`), WebGL 2 (texture, framebuffer, shader GLSL ES 3.00, `readPixels`) | 2. **Chạy ba cách:** CPU, GPU, Lai; xem từng bước (các khối, mạng so sánh bitonic, bước trộn) |
| | 3. **Điều khiển:** Play / Pause / Step, tốc độ, chọn số khối k |
| | 4. **Đo và so sánh:** thời gian từng công đoạn (sắp xếp, chép CPU↔GPU, trộn), biểu đồ theo n |
| | 5. **Xuất kết quả:** CSV số đo, ảnh PNG |

### 1.2.2. Về ứng dụng

**Mục tiêu ứng dụng:** Sắp xếp mảng A theo thứ tự không giảm bằng một trong ba cách, và đo thời gian từng công đoạn.

- **Đầu vào:** I = (A, n, k, m)
  - A = (a₁, …, aₙ): mảng số thực 32 bit (phần đo); phần minh họa từng bước dùng số nguyên 3–100 cho dễ đọc và để Counting, Radix sort chạy được
  - n: số phần tử
  - k: số khối (chỉ dùng cho cách lai)
  - m ∈ {CPU, GPU, Lai}: cách chạy
- **Đầu ra:** A\* là một hoán vị của A sao cho a\*₁ ≤ a\*₂ ≤ … ≤ a\*ₙ, kèm thời gian

  T(m, n, k) = T_sắp xếp + T_chép + T_trộn

**Tính chất bài toán:**

- Khác với bài toán tối ưu, kết quả đúng là **duy nhất** và kiểm tra được ngay: duyệt một lượt xem có a\*ᵢ ≤ a\*ᵢ₊₁ với mọi i không. Vì vậy cái cần tối ưu là **thời gian**, không phải chất lượng nghiệm.
- Cận dưới của sắp xếp dựa trên so sánh là O(n log n). GPU không giảm được tổng số phép so sánh mà chia chúng ra cho hàng nghìn luồng chạy cùng lúc.
- Với cách GPU và cách lai, T_chép không bao giờ bằng 0. Chọn k và chia việc thế nào để T_chép không nuốt mất phần lợi của GPU chính là câu hỏi của đồ án.

## 1.3. Ý nghĩa thực tiễn

**1. Sắp xếp xuất hiện trong nhiều lĩnh vực:**

| # | Lĩnh vực | Sắp xếp dùng để |
|---|---|---|
| 1 | Cơ sở dữ liệu | `ORDER BY`, phép nối (sort-merge join), loại trùng [1, tr. 1313] |
| 2 | Đồ họa máy tính | vẽ vật thể trong suốt từ xa đến gần; sắp xếp hạt; dựng cây không gian từ tập điểm [2, tr. 5] |
| 3 | Hệ thống thông tin địa lý | sắp xếp điểm theo mã không gian để truy vấn vùng |
| 4 | Sinh học tính toán | sắp xếp đoạn gene khi so khớp chuỗi [1, tr. 1313] |
| 5 | **Giáo dục (trọng tâm đề tài)** | thấy được *vì sao* cùng một thuật toán lại nhanh chậm khác nhau trên CPU và GPU |

**2. Nhu cầu chạy ngay trên trình duyệt:**

- *Trực quan hóa:* sinh viên mở trang web là chạy được, không cài CUDA, không cần card NVIDIA.
- *Yêu cầu thuật toán:* phải chạy được bằng WebGL 2, không có compute shader, nên chọn thuật toán có luồng so sánh cố định là bitonic sort.
- *Giá trị mang lại:* người học thấy tận mắt chi phí chép dữ liệu, thứ mà các bài đo GPU thường bỏ qua [2, tr. 5].

## 1.4. Ý nghĩa khoa học

- **Đo được phần bị bỏ qua:** tách riêng T_chép trong tổng thời gian, ở môi trường trình duyệt (WebGL 2), chứ không chỉ trên CUDA như các bài gốc.
- **Phương pháp chia việc:** áp dụng ý tưởng "GPU sắp xếp từng khối, CPU trộn" của [3] cho một nền tảng hạn chế hơn (không có pinned memory, không có CUDA stream), rồi xem ý tưởng đó còn giữ được bao nhiêu lợi ích.

## 1.5. Ba hướng tiếp cận bài toán

| | 1. Chỉ CPU | 2. Chỉ GPU | 3. Lai CPU+GPU ★ |
|---|---|---|---|
| **Ý tưởng** | Merge sort chia khối vừa bộ nhớ đệm, dùng SIMD và nhiều nhân | Radix sort / merge sort chia hàng nghìn luồng | GPU sắp xếp từng khối, CPU trộn các khối, việc chép dữ liệu chạy song song với tính toán |
| **Ưu** | Không phải chép dữ liệu; dữ liệu bao lớn cũng được (tới 256M phần tử [1, Bảng 2]) | Rất nhanh khi dữ liệu đã nằm trên GPU | Dùng cả hai bộ xử lý; xử lý được dữ liệu lớn hơn bộ nhớ GPU |
| **Nhược** | Bị chặn bởi băng thông bộ nhớ | Phải chép qua PCIe; bị giới hạn bởi bộ nhớ GPU | Khó cân bằng việc; bước trộn trên CPU dễ thành nút cổ chai |
| **Đại diện** | Chhugani et al., VLDB 2008 [1] | Satish et al., IPDPS 2009 [2] | Gowanlock & Karsin, Parallel Computing 2019 [3] |

### Giải pháp nhóm lựa chọn: bài báo [3] (hướng lai)

Vì sao chọn [3]:

1. **Giải quyết đúng chỗ [2] bỏ qua.** [2] không tính thời gian chép dữ liệu [2, tr. 5]. [3] coi chi phí chép là vấn đề chính và vẫn nhanh hơn bản CPU song song tới **3,47 lần** [3, tóm tắt].
2. **Kế thừa cả hai bài trước.** Phần GPU sắp xếp khối giống [2]. Phần CPU trộn nhiều nhánh giống [1, Hình 6, tr. 1319].
3. **Làm được trong trình duyệt.** Chỉ cần GPU sắp xếp từng khối có kích thước cố định, việc mà bitonic sort trên WebGL 2 làm được. Phần trộn dùng JavaScript.
4. **Dễ minh họa và đo.** Mỗi công đoạn (chia khối, sắp xếp, chép, trộn) là một bước nhìn thấy và đo riêng được.

## 1.6. Đóng góp

1. **Khảo sát tài liệu:** so sánh ba hướng sắp xếp CPU, GPU, CPU+GPU qua ba công trình tiêu biểu, theo cùng tiêu chí (ý tưởng, quy trình, phần cứng, kết quả, hạn chế), và chỉ ra mối nối giữa chúng: [2] so trực tiếp với [1], còn [3] giải quyết phần [2] bỏ qua.
2. **Ứng dụng:** xây dựng ứng dụng web HTML5 + WebGL 2 cài đặt cả ba cách (merge sort trên CPU, bitonic sort trên GPU, cách lai theo [3]), minh họa từng bước và đo thời gian từng công đoạn.

---

**Tài liệu trích trong chương** (đánh số lại khi ghép báo cáo)

- [1] J. Chhugani, A. D. Nguyen, V. W. Lee, W. Macy, M. Hagog, Y.-K. Chen, A. Baransi, S. Kumar, P. Dubey. *Efficient implementation of sorting on multi-core SIMD CPU architecture*. PVLDB 1(2): 1313–1324, 2008. DOI 10.14778/1454159.1454171.
- [2] N. Satish, M. Harris, M. Garland. *Designing efficient sorting algorithms for manycore GPUs*. IEEE IPDPS 2009. DOI 10.1109/IPDPS.2009.5161005.
- [3] M. Gowanlock, B. Karsin. *A hybrid CPU/GPU approach for optimizing sorting throughput*. Parallel Computing 85: 45–55, 2019. DOI 10.1016/j.parco.2019.01.004.
- [4] M. Gowanlock, B. Karsin, Z. Fink, J. Wright. *Accelerating the unacceleratable: Hybrid CPU/GPU algorithms for memory-bound database primitives*. DaMoN 2019. DOI 10.1145/3329785.3329926.
