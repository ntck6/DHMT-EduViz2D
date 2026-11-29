# Kế hoạch DSA (CPU · GPU · CPU+GPU)

Lập 27/11/2026, chốt 3 bài ngày 28/11/2026, chia việc lại ngày 28/11/2026 (A – CPU, B – CPU+GPU, C – GPU). Hạn bài báo: **T2 30/11/2026**. Hạn nộp: **T5 10/12/2026**.

Phạm vi: chỉ cấu trúc dữ liệu và giải thuật (DSA). Khía cạnh nghiên cứu của đồ án là rendering/tính toán trên GPU: cùng một giải thuật chạy trên CPU, trên GPU (WebGL 2) và lai CPU+GPU. Chương 3 cài đặt cách sắp xếp lai của [3].

---

## 1. Ba bài của phần mềm

| Bài | Người học làm gì | CPU | GPU (WebGL 2) | Lai CPU+GPU |
|---|---|---|---|---|
| **1. Sắp xếp** ★ | Chọn thuật toán (9 thuật toán, bảng dưới), n và phân bố dữ liệu, bấm chạy; xem từng bước (cột khi n nhỏ, ảnh 1024×1024 khi n = 2²⁰); xem thời gian từng công đoạn | Cả 9 thuật toán | Bitonic sort, Odd-even (bản song song của Bubble), Counting sort; tổng tiền tố Hillis–Steele (để giải thích radix sort của [2]) | GPU xếp từng khối, CPU trộn k nhánh bằng heap → **cài đặt ở Ch3** theo [3] |
| **2. Tìm kiếm hàng loạt** | Lấy mảng đã sắp xếp ở bài 1, sinh nhiều truy vấn; chọn thuật toán (6 thuật toán, bảng dưới); xem các ô mỗi lần tìm đi qua, đếm số bước | Cả 6 thuật toán | Nhị phân, nội suy, tuần tự; mỗi điểm ảnh là một truy vấn | Chia tỉ lệ f truy vấn cho GPU, phần còn lại cho CPU, theo [4] |
| **3. Đồ thị** | Vẽ đồ thị (bấm đúp thêm đỉnh, kéo nối cạnh) hoặc vẽ tường trên lưới; chọn thuật toán (8 thuật toán, bảng dưới); chạy từng bước, xem cấu trúc dữ liệu đang dùng | Cả 8 thuật toán | BFS trên lưới (mỗi lượt vẽ lan một tầng: mỗi ô lấy min của 4 ô kề + 1, không cần phép cộng nguyên tử); Bellman–Ford trên lưới có trọng số; Floyd–Warshall | So CPU với GPU trên cùng lưới (không làm bản lai – để Ch5 [9]) |

### 9 thuật toán sắp xếp (xếp theo độ phức tạp trung bình, nhỏ → lớn)

| # | Thuật toán | Tốt nhất | Trung bình | Xấu nhất | Bộ nhớ thêm | Ổn định | Kiểu | CPU (A) | GPU WebGL 2 (C) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Counting sort | O(n + k) | O(n + k) | O(n + k) | O(k) | Có | Đếm, không so sánh | ✓ | ✓ nếu còn thời gian (đếm bằng blending cộng) |
| 2 | Radix sort (LSD) | O(d·(n + b)) | O(d·(n + b)) | O(d·(n + b)) | O(n + b) | Có | Theo chữ số, không so sánh | ✓ | – (cần scan + rải phần tử; Ch2 nói qua bài [2]) |
| 3 | Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Có | Chia để trị | ✓ (dùng cho bản lai) | – |
| 4 | Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | Không | Dùng heap | ✓ | – |
| 5 | Quick sort | O(n log n) | O(n log n) | O(n²) | O(log n) | Không | Chia để trị | ✓ | – |
| 6 | Bitonic sort | O(n log² n) | O(n log² n) | O(n log² n) | O(1) | Không | Mạng so sánh | ✓ (bản từng bước, làm đáp án cho GPU) | **✓ bắt buộc** (dùng cho bản lai) |
| 7 | Shell sort | O(n log n) | ≈ O(n^1.3) tùy dãy bước | O(n^1.5) (dãy Knuth) | O(1) | Không | Chèn có bước nhảy | ✓ | – |
| 8 | Insertion sort | O(n) | O(n²) | O(n²) | O(1) | Có | Chèn | ✓ | – |
| 9 | Bubble sort | O(n) | O(n²) | O(n²) | O(1) | Có | Đổi chỗ kề nhau | ✓ | ✓ bản Odd-even (mọi cặp kề so cùng lúc) |

*k: khoảng giá trị; d: số chữ số; b: cơ số.* Ba ý để trình bày: (1) sắp xếp dựa trên so sánh cần ít nhất cỡ n log n phép so sánh, Counting/Radix nhanh hơn vì không so sánh nhưng chỉ dùng được khi k hoặc d nhỏ; (2) Big O nhỏ hơn chưa chắc nhanh hơn trên GPU: Bitonic tốn n log² n nhưng mọi bước giống nhau nên GPU chạy song song được, vì vậy bản lai dùng Bitonic cho GPU và Merge cho CPU; (3) O(n²) vẫn có ích: Insertion nhanh nhất khi mảng gần có thứ tự hoặc rất nhỏ, Bubble là ví dụ mở đầu.

### 6 thuật toán tìm kiếm (xếp theo độ phức tạp trung bình, nhỏ → lớn)

| # | Thuật toán | Tốt nhất | Trung bình | Xấu nhất | Điều kiện | CPU (A) | GPU WebGL 2 (C) |
|---|---|---|---|---|---|---|---|
| 1 | Bảng băm (hash) | O(1) | O(1) | O(n) | Không cần sắp xếp; tốn thêm bộ nhớ; chỉ tìm đúng giá trị | ✓ | – |
| 2 | Tìm kiếm nội suy (interpolation) | O(1) | O(log log n) | O(n) | Mảng đã sắp xếp, giá trị phân bố đều | ✓ | ✓ |
| 3 | **Tìm kiếm nhị phân** ★ | O(1) | O(log n) | O(log n) | Mảng đã sắp xếp | ✓ | **✓ bắt buộc** (dùng cho bản lai) |
| 4 | Tìm kiếm mũ (exponential) | O(1) | O(log i) | O(log n) | Mảng đã sắp xếp; nhanh khi phần tử nằm gần đầu (i là vị trí) | ✓ | – |
| 5 | Tìm kiếm nhảy bước (jump) | O(1) | O(√n) | O(√n) | Mảng đã sắp xếp | ✓ | – |
| 6 | Tìm kiếm tuần tự (linear) | O(1) | O(n) | O(n) | Không cần sắp xếp | ✓ | ✓ |

Hai ý để trình bày: (1) bảng băm nhanh nhất nhưng không trả lời được "phần tử lớn nhất ≤ x", tìm nhị phân thì được, và bài 2 cần đúng câu hỏi này; (2) trên GPU, thuật toán có số bước cố định (nhị phân luôn ≈ log₂n bước) chạy đều nhau, còn nội suy nhanh hay chậm tùy dữ liệu nên có điểm ảnh xong sớm, có điểm ảnh phải chờ – ví dụ rõ cho việc so CPU với GPU.

### 8 thuật toán đồ thị (xếp theo độ phức tạp, nhỏ → lớn; V đỉnh, E cạnh)

| # | Thuật toán | Độ phức tạp | Giải bài toán gì | Cấu trúc dữ liệu | CPU (A) | GPU WebGL 2 (C) |
|---|---|---|---|---|---|---|
| 1 | **BFS** ★ | O(V + E) | Đường ngắn nhất khi mọi cạnh dài bằng nhau | Hàng đợi | ✓ | **✓ bắt buộc** (lưới) |
| 2 | DFS | O(V + E) | Duyệt hết, thành phần liên thông, phát hiện chu trình | Ngăn xếp | ✓ | – |
| 3 | Sắp xếp tô-pô (Kahn) | O(V + E) | Thứ tự làm việc có ràng buộc trước–sau (đồ thị có hướng không chu trình) | Hàng đợi + bậc vào | ✓ | – |
| 4 | Dijkstra | O((V + E) log V) | Đường ngắn nhất, trọng số không âm | Hàng đợi ưu tiên (heap) | ✓ | – |
| 5 | A* | Như Dijkstra ở trường hợp xấu nhất; thường duyệt ít ô hơn | Đường ngắn nhất có định hướng tới đích | Hàng đợi ưu tiên + hàm ước lượng | ✓ | – |
| 6 | Prim (cây khung nhỏ nhất) | O(E log V) | Nối mọi đỉnh với tổng chi phí nhỏ nhất | Hàng đợi ưu tiên | ✓ | – |
| 7 | Bellman–Ford | O(V · E) | Đường ngắn nhất, cho phép cạnh âm, phát hiện chu trình âm | Mảng khoảng cách | ✓ | ✓ (lưới có trọng số, chung shader với BFS: cộng chi phí ô thay cho cộng 1) |
| 8 | Floyd–Warshall | O(V³) | Đường ngắn nhất giữa mọi cặp đỉnh | Ma trận V × V | ✓ | ✓ nếu kịp (ma trận là texture, mỗi bước k một lượt vẽ) |

Ý để trình bày (nối với bài 1): Big O lớn hơn chưa chắc chậm hơn trên GPU. Dijkstra có Big O tốt nhưng phải lấy từng đỉnh khỏi heap theo thứ tự nên khó song song; Bellman–Ford, Floyd–Warshall có Big O lớn hơn nhưng mỗi bước làm cùng một việc trên mọi ô nên hợp GPU – giống Bitonic so với Merge ở bài 1.

**Ba bài nối nhau:** bài 1 tạo mảng đã sắp xếp cho bài 2; heap trộn k nhánh ở bài 1 cũng là hàng đợi ưu tiên của Dijkstra, A* ở bài 3.

**Tính năng dùng chung cho cả 3 bài:** mã giả sáng dòng đang chạy · bộ đếm phép so sánh, đổi chỗ, số lần chép CPU↔GPU · tua lại từng bước · chạy song song 2–3 khung (CPU / GPU / Lai) trên cùng dữ liệu.

### Bài báo

| Hướng | Bài báo | Người đọc, viết Ch2 |
|---|---|---|
| CPU | [1] J. Chhugani et al. *Efficient implementation of sorting on multi-core SIMD CPU architecture*. PVLDB 1(2): 1313–1324, 2008 | **A** – mục 2.2 |
| GPU | [2] N. Satish, M. Harris, M. Garland. *Designing efficient sorting algorithms for manycore GPUs*. IPDPS 2009 | **C** – mục 2.3 |
| CPU+GPU ★ | [3] M. Gowanlock, B. Karsin. *A hybrid CPU/GPU approach for optimizing sorting throughput*. Parallel Computing 85: 45–55, 2019 | **B** – mục 2.4 |
| CPU+GPU (bổ trợ) | [4] Gowanlock, Karsin, Fink, Wright. DaMoN 2019 (cũng là cơ sở bài 2 Tìm kiếm) · [5] Gowanlock, Fink, Karsin, Wright. SAC 2021 | **B** |
| GPU – bài 3 Đồ thị | [8] P. Harish, P. J. Narayanan. *Accelerating large graph algorithms on the GPU using CUDA*. HiPC 2007, LNCS 4873: 197–208 | **C** – dùng ở Ch3 3.7, Ch4 4.7 (không viết mục riêng ở Ch2) |
| Hướng phát triển | [9] S. Hong, T. Oguntebi, K. Olukotun. *Efficient parallel graph exploration on multi-core CPU and GPU*. PACT 2011 | Chỉ trích ở Ch5 |

**Chốt 30/11/2026 (bản đầy đủ, kèm "dùng ở chương nào"):** `Documents/bao-cao/Tai lieu tham khao.md`. Nguyên tắc: bài 1 Sắp xếp là trọng tâm (đủ CPU / GPU / lai); bài 2, bài 3 là phần mở rộng, mỗi bài một bài báo làm cơ sở; bài nào không gắn với phương pháp ở Ch3 hay thí nghiệm ở Ch4 thì không đưa vào. Ch4 kiểm 4 giả thuyết G1–G4 lấy từ [1]–[4].

A (trưởng nhóm) viết thêm Ch2 mục 2.1 (bản đồ công trình), 2.5, 2.6 (tổng hợp, so sánh) và gộp cả chương.

PDF ở `Reference/`; **[3] còn thiếu toàn văn** (B tải qua thư viện trường).

---

## 2. Chia việc: A – CPU · B – CPU+GPU · C – GPU

| | **A – CPU (trưởng nhóm)** | **B – CPU+GPU** | **C – GPU** |
|---|---|---|---|
| Bài 1 Sắp xếp | **Cả 9 thuật toán**, mỗi thuật toán có bản chạy nhanh (để đo) và bản generator từng bước (để minh họa); heap; trộn k nhánh | **Sắp xếp lai**: chia k khối, gọi GPU của C, trộn bằng hàm của A; đo T_sắp xếp, T_chép, T_trộn | Bitonic sort WebGL 2 (tải lên texture → các lượt vẽ → `readPixels`); Odd-even; Counting sort (nếu còn thời gian); scan Hillis–Steele; hiện mảng 2²⁰ thành ảnh |
| Bài 2 Tìm kiếm | **Cả 6 thuật toán**, mỗi thuật toán có bản chạy hàng loạt (để đo) và bản generator từng bước (để minh họa) | **Tìm kiếm lai** chia tỉ lệ f (dùng tìm nhị phân) | Tìm nhị phân (bắt buộc), nội suy, tuần tự trong shader, mỗi điểm ảnh một truy vấn |
| Bài 3 Đồ thị | **Cả 8 thuật toán** (bản chạy nhanh + generator từng bước); nối bài Đồ thị | So CPU với GPU trên cùng lưới (BFS, Bellman–Ford) | BFS và Bellman–Ford trên lưới bằng shader (lan sóng); Floyd–Warshall nếu kịp |
| Dùng chung | Khung bài học: mã giả, bộ đếm phép toán, tua lại; ghép 3 bài | Trang đo, xuất CSV (kèm `benchmark/env.js`); **chạy song song 2–3 khung** CPU / GPU / Lai | Kiểm tra WebGL 2 trên 2 máy (texture số thực, kích thước tối đa) |
| Kiểm thử | Test `node --test` cho mọi hàm CPU | Test bản lai so với bản CPU của A | So kết quả GPU với hàm CPU của A trên nhiều n, nhiều phân bố |
| Báo cáo | Ch1; Ch2 mục 2.1, 2.2, 2.5, 2.6; Ch3 phần CPU; Ch4 số đo CPU; Ch5; ghép Doc | Ch2 mục 2.4; **Ch3 phần lai ★**; Ch4 phần lai, chọn k | Ch2 mục 2.3; Ch3 phần GPU; Ch4 số đo GPU |
| Sản phẩm nộp | Khung slide + slide phần CPU; Personal Information; nộp bài | BTLopNha; slide phần lai | Video demo; slide phần GPU |

### Giao diện giữa 3 người (thống nhất trước để làm song song)

Thư mục `Source code/js/dsa/`, mỗi người một thư mục con, không sửa file của người khác:

```
js/dsa/cpu/     (A)  sort.js       ✅ countingSort, radixSort, mergeSort, heapSort, quickSort, bitonicSort,
                                   shellSort, insertionSort, bubbleSort: (a) → Float32Array mới (không sửa a)
                                   SORTS = [{ id, name, fn, best, avg, worst, space, stable, note }]
                     steps.js      ✅ STEP_SORTS[id](a) cho cả 9, CODE[id] (mã giả), applyStep(a, bước)
                                   → yield { t: 'cmp'|'swap'|'write'|'pivot'|'range'|'sorted'|'read'|'phase',
                                             i, j, v, lo, hi, line, via, names, msg }
                     heap.js       ✅ createMinHeap(compare) → { push, pop, peek, size, clear }
                     merge.js      ✅ kWayMerge(blocks: Float32Array[]) → Float32Array (ổn định, O(N log k), một lượt)
                                   ✅ pairwiseMerge(blocks) → cùng kết quả, trộn từng cặp ⌈log₂k⌉ lượt (mốc cho G1)
                                   ✅ splitBlocks(a, k) → k khối gần bằng nhau (view, không chép)
                     search.js     binarySearch, interpolationSearch, exponentialSearch, jumpSearch, linearSearch:
                                   (sorted, queries) → Int32Array (vị trí phần tử lớn nhất ≤ truy vấn, -1 nếu không có)
                                   createHashTable(a) → { find(x) → vị trí hoặc -1 }
                                   SEARCHES = [{ id, name, best, avg, worst, needsSorted, steps }]
                                   *xxxSearchSteps(sorted, x) → yield { type: 'probe', i, line }
                     graph.js      bfs, dfs, topoSort, dijkstra, astar, prim, bellmanFord, floydWarshall (bản chạy nhanh)
                                   *xxxSteps(graph, …) → yield { type: 'visit'|'frontier'|'relax'|'path'|'tree', node, edge, line }
                                   GRAPH_ALGOS = [{ id, name, complexity, needsWeights, steps }]
                                   graph = { n, adj: [[{ to, w }]] }; lưới chuyển thành graph bằng gridToGraph(walls, costs)
js/dsa/gpu/     (C)  sort.js       createGpuSorter(gl, { method: 'bitonic'|'odd-even'|'counting' })
                                   → { sort(a) → { result, times: { upload, sort, download } } }
                     search.js     createGpuSearch(gl, { method: 'binary'|'interpolation'|'linear' })
                                   → { search(sorted, queries) → { result, times } }
                     grid.js       createGridPaths(gl, { method: 'bfs'|'bellman-ford', cols, rows }) → { run(walls, costs, start) → { dist, passes, times } }
                     floyd.js      createGpuFloyd(gl) → { run(matrix, n) → { dist, times } }
                     scan.js       createGpuScan(gl) → { scan(a) → { result, times } }
js/dsa/hybrid/  (B)  sort.js       hybridSort(a, { k, gpuSorter, merge: 'kway'|'pairwise' }) → { result, times: { gpuSort, copy, merge } }
                     search.js     hybridSearch(sorted, queries, { f, gpuSearch }) → { result, times }
```

**File khung:** A đã tạo sẵn mọi file `js/dsa/gpu/*` và `js/dsa/hybrid/*` (30/11) đúng các tên hàm trên, mỗi file có `READY = false` và ném lỗi "chưa làm". B, C thay phần thân, giữ nguyên tên, đặt `READY = true`. Mỗi đối tượng GPU có thêm `destroy()` để giải phóng texture. `tests/interface.test.mjs` kiểm tra tên hàm không bị đổi.

Quy ước: dữ liệu là `Float32Array`; mảng có n = 2ᵏ (bitonic cần lũy thừa của 2, phần thiếu đệm +∞); thời gian đo bằng `performance.now()` sau `gl.finish()`.

---

## 3. Timeline (28/11 → 10/12/2026)

| Ngày | A – CPU (trưởng nhóm) | B – CPU+GPU | C – GPU |
|---|---|---|---|
| T7 28 – CN 29/11 | Đọc [1] | Tải và đọc [3]; đọc [4] | Đọc [2] |
| **T2 30/11** | **Ch2 mục 2.1, 2.2, 2.5, 2.6**; gộp Ch2; chốt Ch1 | **Ch2 mục 2.4** | **Ch2 mục 2.3** |
| T3 1/12 | Tạo các file rỗng theo giao diện mục 2; `heap.js`, `merge.js` (B cần ngay); Merge, Quick, Heap, Insertion, Bubble + test | Khung trang đo, xuất CSV; bản tạm của `hybrid/sort.js` dùng `Array.prototype.sort` thay GPU | Kiểm tra WebGL 2 trên 2 máy; khung bitonic (tải lên, đọc về) |
| T4 2/12 | Counting, Radix, Shell, Bitonic + test; bản generator từng bước của cả 9; `binarySearch` (B cần) | Test bản lai so với `mergeSort` của A; khung chạy song song 2–3 khung | Bitonic và Odd-even xếp đúng mọi n = 2ᵏ, so với hàm CPU của A |
| T5 3/12 | 5 thuật toán tìm kiếm còn lại + bản từng bước + test; đồ thị: BFS, DFS, tô-pô, Dijkstra + test | **`hybrid/sort.js` dùng GPU thật của C** + test | `gpu/search.js` (nhị phân, nội suy, tuần tự); mảng 2²⁰ hiện thành ảnh |
| T6 4/12 | Đồ thị: A*, Prim, Bellman–Ford, Floyd–Warshall + test; khung bài học: mã giả, bộ đếm, tua lại | `hybrid/search.js`; bài Tìm kiếm (chọn 1 trong 6) | `grid.js` (BFS, Bellman–Ford); `scan.js` |
| T7 5/12 | Bài Sắp xếp (chọn 1 trong 9) và bài Đồ thị (chọn 1 trong 8) trên web; ghép 3 bài; **dừng thêm tính năng cuối ngày** | So CPU / GPU trên lưới; nối số đo vào giao diện | `floyd.js`, Counting sort GPU nếu kịp; thử trên máy thứ 2 |
| CN 6/12 | Đo CPU: 9 thuật toán sắp xếp theo n và phân bố (ngẫu nhiên, gần có thứ tự, đảo ngược, nhiều số trùng); 6 thuật toán tìm kiếm theo n, số truy vấn, phân bố đều / lệch; 8 thuật toán đồ thị theo V, E (số ô duyệt, thời gian) | Đo lai, quét k; đồ thị lưới CPU so với GPU; gom CSV vào `Data/` | Đo GPU (tách thời gian tải lên / xếp / đọc về) |
| T2 7 – T3 8/12 | Ch3, Ch4 phần CPU; Ch5; ghép Doc | Ch3 phần lai ★; Ch4 phần lai | Ch3, Ch4 phần GPU |
| T4 9/12 | Khung slide, slide phần CPU; Personal Information | BTLopNha; slide phần lai | Video demo; slide phần GPU |
| **T5 10/12** | **Nộp** | | |

**Phụ thuộc cần để ý:** B cần `merge.js` của A (T3 1/12) và `gpu/sort.js` của C (T4 2/12) trước khi làm bản lai thật T5 3/12. Trước đó B dùng bản tạm đúng giao diện để không bị chặn.

**Nếu trễ, cắt theo thứ tự:** (1) Counting sort trên GPU → (2) Floyd–Warshall trên GPU → (3) nội suy và tuần tự trên GPU → (4) scan trên GPU → (5) tìm kiếm lai. (BFS lai đã bỏ khỏi phạm vi ngày 30/11 – chỉ nêu ở Ch5.) Không cắt: 9 thuật toán sắp xếp, 6 thuật toán tìm kiếm, 8 thuật toán đồ thị trên CPU; Bitonic, nhị phân, BFS lưới trên GPU; Sắp xếp lai.

**Khối lượng của A** (9 + 6 + 8 = 23 thuật toán, khung bài học, ghép) là lớn nhất nhóm. Nếu cuối T5 3/12 chưa xong BFS, DFS, tô-pô, Dijkstra thì chuyển phần CPU của bài Đồ thị sang B.

---

## 4. Cấu trúc báo cáo

1. **Giới thiệu** – sắp xếp, tìm kiếm, đồ thị trên dữ liệu lớn; CPU, GPU và lai; Input/Output.
2. **Các công trình liên quan** – [1], [2], [3] + [4], [5]; bảng so sánh. ([8] dùng ở Ch3, Ch4; [9] chỉ ở Ch5.)
3. **Phương pháp** – 3 bài; trọng tâm sắp xếp lai theo [3] trên WebGL 2.
4. **Cài đặt và thử nghiệm** – đúng/sai; thời gian theo n; phần thời gian chép CPU↔GPU; chọn k; tìm kiếm; BFS lưới CPU so với GPU.
5. **Kết luận và hướng phát triển** – trả lời G1–G4; WebGPU compute, radix sort trên GPU, BFS lai theo [9].
