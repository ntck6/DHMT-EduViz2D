# Chương 3. Phương pháp

> Khung dọn lại tối 01/12/2026, **đổi bài ngày 04/12/2026**. Theo `FORMAT_PRESENTATION.md`: chọn **một** giải pháp tiên tiến, **[3] NetV.js** (Visual Informatics 2021), và trình bày theo thứ tự: sơ đồ chung → nguyên lý → phương pháp → giải thuật → minh họa. Người viết: **B** (phần shader 3.3.2: **C**).
>
> Vì sao chọn [3] (ghi ngắn ở đầu chương):
> - [3] vẽ bằng **WebGL 2**. Mỗi phần tử là **một thể hiện (instance)**, nên vẽ được nhiều phần tử hơn [2]: khoảng 50.000 nút / 1 triệu cạnh, so với khoảng 10.000 nút của [2] ([3, Hình 6, tr. 5]; [4, mục 4.2, tr. 6–7]).
> - [3] tách nhãn ra **plugin** ngoài lõi, mặc định vẽ bằng SVG (CPU) cho một ít phần tử ([3, mục 3.2.5, tr. 4]); lõi vẽ nút và cạnh bằng GPU. Nhóm dựa vào cách chia việc này (cùng ý với [2, mục 3, tr. 3]) để làm bộ vẽ lai: GPU vẽ hình, CPU vẽ chữ. Bài [3] không dùng chữ "lai".
> - [4] mới hơn nhưng cần WebGPU (compute shader). WebGL 2 không có phần này, và đề tài là HTML5 + WebGL.
> - [2] Stardust chỉ dùng để so số liệu ở Ch2. Bài này viết shader theo kiểu WebGL 1 và chép mỗi mark thành nhiều đỉnh.
>
> Nguồn: bài báo (`Reference/Han-et-al-2021.pdf`) và **mã nguồn công khai** (github.com/ZJUVAG/NetV.js, nhánh `dev`). Bài báo không ghi WebGL 2 và instancing. Hai ý này lấy từ mã nguồn, nên trong báo cáo ghi rõ "theo mã nguồn".
>
> **Cách nhóm cài đặt (đổi ngày 05/12/2026):** nhóm **dùng thư viện NetV.js** của tác giả (`Source code/lib/netv.min.js`, giấy phép MIT) để vẽ mọi hình, đúng yêu cầu Ch4 "tận dụng source code có sẵn và tự viết". Phần nhóm tự viết: đổi bước thuật toán thành cảnh, đưa cảnh vào thư viện (chỉ sửa phần tử đổi), chuyển động, lớp chữ Canvas 2D và phần đo.

## 3.1. Sơ đồ chung

![Hình 3.1](hinh/hinh-3-1-netv-tong-quan.svg)

*Hình 3.1 – Sơ đồ chung của NetV.js, vẽ lại theo [3, Hình 1, tr. 3] (file `Reference/Han-et-al-2021.pdf`; tìm `Fig. 1. Our system consists`). Chữ trong ô dịch từ mục 3.2.1–3.2.6 của [3, tr. 2–4]. Viền đậm: phần ứng dụng của nhóm dùng.*

NetV.js gồm 3 phần:
  - (a) **Graph Model Manager**: kho dữ liệu nút và cạnh, các hàm thêm, xóa, sửa, truy vấn ([3, mục 3.2.1, tr. 2]);
  - (b) **Rendering Engine**: kiểu và vị trí → biến shader → buffer WebGL → GPU vẽ ([3, mục 3.2.2, tr. 3]);
  - (c) **Interaction Manager**: sự kiện chuột trên nút, cạnh, canvas; chọn phần tử bằng canvas ẩn ([3, mục 3.2.3, tr. 3]).
  - Plugin ngoài lõi: nhãn (SVG, CPU), chọn vùng, bố cục ([3, mục 3.2.4–3.2.6, tr. 4]).
![Hình 3.2](hinh/hinh-3-2-rendering-8-buoc.svg)

*Hình 3.2 – Rendering Engine của [3] đặt vào 8 bước của [6]; nhánh CPU vẽ chữ trên lớp Canvas 2D riêng; PixiJS là lớp giao diện, không thuộc phương pháp. Nhóm tự vẽ. Nguồn: cột trái theo [6, ch. 2, tr. 38–39]; cột giữa theo [3, mục 3.2.2, tr. 3] và mã nguồn NetV.js (`lib/netv.min.js`: `getContext("webgl2")`, `vertexAttribDivisor`, `drawArraysInstanced`); nhánh CPU theo [3, mục 3.2.5, tr. 4] và [6, ch. 7, tr. 181–184]; vòng lặp mỗi khung theo [6, ch. 5, tr. 117–120].*

Đặt Rendering Engine vào 8 bước của [6] (theo mã nguồn):
  - bước 1–2 ↔ canvas + context WebGL 2;
  - bước 4 ↔ buffer theo thể hiện;
  - bước 5 ↔ ma trận 3×3 đổi pixel sang không gian clip;
  - bước 6 ↔ shader GLSL ES 3.00;
  - bước 7 ↔ uniform `scale`, `translate`;
  - bước 8 ↔ `drawArraysInstanced`.
- Nhánh CPU: [3] vẽ nhãn bằng plugin SVG trên một lớp riêng ([3, mục 3.2.5, tr. 4]); nhóm thay bằng lớp Canvas 2D (mục 3.3.3).

## 3.2. Nguyên lý

- **Một hình mẫu, nhiều thể hiện:** mọi nút dùng chung một hình chữ nhật 4 đỉnh. Thuộc tính riêng của từng nút (vị trí, kích thước, màu, viền) được lưu **một lần** trong buffer và được dùng chung cho cả 4 đỉnh (`vertexAttribDivisor(…, 1)`). GPU vẽ mọi nút bằng **một lệnh** (theo mã nguồn).
  - So với [2]: Stardust chép thuộc tính của mỗi mark cho từng đỉnh, kèm `emitIndex`. Instancing không cần chép nên buffer nhỏ hơn.
- **Fragment shader cắt hình:** hình chữ nhật mẫu được cắt thành hình tròn, vuông, tam giác hoặc chữ thập. Không cần thêm đỉnh ([3, mục 3.2.2, tr. 3] + mã nguồn).
- **Cập nhật buffer bị động** ([3, mục 3.2.2, tr. 3]): sửa một phần tử thì chưa ghi buffer ngay, chỉ đưa phần tử vào hàng chờ. Khi vẽ lại mới ghi các phần tử trong hàng chờ vào buffer. Cách này giảm số lần gọi qua lại giữa CPU và GPU.
- **Chia việc theo số lượng** ([3, mục 3.2.5, tr. 4]; cùng ý với [2, mục 3, tr. 3], nơi Stardust vẽ nhiều mark còn D3 lo trục và tương tác):
  - phần tử **nhiều và giống nhau** (nút, cạnh) → GPU;
  - phần tử **ít, cần chi tiết** (nhãn) → CPU.
  - Lý do bài nêu: vẽ nhãn cho mọi phần tử gây rối mắt, nên chỉ vẽ cho vài phần tử.
  - Phần CPU là **plugin, không bắt buộc**: [3, mục 4.4, tr. 4] cho phép vẽ nhãn bằng SVG, Canvas hoặc WebGL.
- **Đánh đổi:** trên đồ thị cỡ vừa, [3] có fps thấp hơn [2] ([3, Hình 6, tr. 5]). [3] chỉ hơn ở chỗ vẽ được đồ thị lớn hơn. Khi ít phần tử, mọi cách đều đạt fps tối đa ([3, Hình 6, tr. 5]; [5, mục 4.1, tr. 5]).

## 3.3. Phương pháp

### 3.3.1. Từ bước thuật toán đến dữ liệu của NetV.js (B)
- Thuật toán chạy trên CPU, sinh các bước. Mỗi bước → một **cảnh**: hình chữ nhật (cột, ô), hình tròn (nút), cạnh, chữ. Định dạng cảnh là `MARK_FLOATS` (hình chữ nhật 12 số, hình tròn 10, cạnh 7; `js/render/hybrid.js`). Ngoài vị trí đầu → cuối, mỗi hình có thêm độ nảy `arc` (hình nhô lên arc·sin(πt) khi trượt) và hình chữ nhật có chiều cao đầu `h0` (cột mọc từ h0 lên h).
- Cảnh → dữ liệu của thư viện (`js/render/netv-part.js`):
  - hình chữ nhật → nút `shape: 'rect'`, tâm = góc trên trái + nửa kích thước;
  - hình tròn → nút `shape: 'circle'`;
  - cạnh → cạnh của NetV.js, nối hai nút tròn (thư viện chỉ có cạnh nối hai nút).
- Theo ý cập nhật bị động của [3, mục 3.2.2, tr. 3]: chỉ đưa dữ liệu vào thư viện khi cảnh đổi, không làm ở mỗi khung.
  - **Nhóm thêm:** cảnh đổi ít (vài cột đổi màu, đổi chỗ) thì chỉ gọi hàm sửa của đúng các phần tử đó (`node.fill()`, `node.position()`, `node.height()`); đổi hơn 1/4 số phần tử, đổi số phần tử hoặc đổi thứ tự vẽ thì nạp lại toàn bộ bằng `netv.data()`.
- **Nhóm thêm – thứ tự vẽ:** NetV.js vẽ mọi nút bằng một lệnh, nút thêm sau nằm trên. Mặc định mọi hình tròn được thêm sau mọi hình chữ nhật; mảng `circleAfter` của cảnh cho một hình tròn đứng ngay sau hình chữ nhật chỉ định. Dùng cho khối bo góc bên dưới, và để cột đang trượt / nảy được vẽ sau cùng (nằm trên các cột nó bay qua).
- **Nhóm thêm – khối bo góc** (bài Sắp xếp, n ≤ 64): NetV.js không có hình chữ nhật bo góc, nên mỗi cột ghép từ 5 nút: mép dưới (màu đậm), thân, dải trên, 2 hình tròn ở góc. Các mảnh chồng nhau 1 điểm ảnh và bán kính góc cộng thêm 1 điểm ảnh để không hở mép (xem giới hạn ở mục 3.3.2). Khi n > 64, mỗi cột là 1 nút như cũ (dùng cho phần đo Ch4). Cách ghép này nằm ở `js/render/block.js` và dùng chung cho cột (Sắp xếp), ô (Tìm kiếm), đĩa và thẻ ngăn xếp lời gọi (Đệ quy), thẻ hàng đợi / ngăn xếp / heap (Đồ thị).
- **Nhóm thêm – cạnh dừng ở mép nút** (bài Đồ thị): trong ứng dụng của nhóm, cạnh của NetV.js hiện đè lên nút tròn nên che chữ cái của đỉnh. Mỗi cạnh vì thế nối hai hình tròn rất nhỏ, trong suốt, đặt ở mép hai đỉnh, thay vì nối thẳng hai đỉnh (`js/cs/graph/net-view.js`).
- **Nhóm thêm – đường nối bằng chấm** (bài N quân hậu): trong ứng dụng của nhóm, cạnh của NetV.js bị các ô bàn cờ (hình chữ nhật) che, còn hình tròn thì hiện trên ô. Đường nối từ quân hậu tới ô nó ăn vì thế vẽ bằng một chuỗi hình tròn nhỏ cách nhau 9 điểm ảnh (`js/cs/recursion/queens-view.js`).

**Bảng 3.1 – Phần thư viện làm và phần nhóm tự viết:**

| Việc | Ai làm | Ở đâu |
|---|---|---|
| Canvas, context WebGL 2, ma trận chiếu, shader, buffer theo thể hiện, `drawArraysInstanced` (bước 1–8 của [6]) | NetV.js [3] | `lib/netv.min.js` |
| Cập nhật buffer bị động | NetV.js [3] | `lib/netv.min.js` |
| Đổi bước thuật toán thành cảnh (`MARK_FLOATS`) | Nhóm | `js/cs/sorting.js`, `search.js`, `recursion.js` (+ `recursion/`), `graph.js` (+ `graph/`), `js/render/hybrid.js` |
| Đưa cảnh vào thư viện: chỉ sửa phần tử đổi, thứ tự vẽ (`circleAfter`) | Nhóm | `js/render/netv-part.js` |
| Chuyển động: trượt, nảy `arc`, mọc `h0 → h` | Nhóm | `js/render/netv-part.js` |
| Khối bo góc ghép 5 nút | Nhóm | `js/render/block.js` |
| Cạnh dừng ở mép nút (bài Đồ thị) | Nhóm | `js/cs/graph/net-view.js` |
| Lớp chữ Canvas 2D (nhánh CPU) | Nhóm | `js/render/cpu-part.js` |
| Đo thời gian từng phần (Ch4) | Nhóm | `js/render/hybrid.js` (`times()`) |
| Giao diện: vòng lặp khung hình, chuột, tooltip, chú thích bước | PixiJS (không thuộc phương pháp) | `js/core/stage.js`, `js/main.js` |

### 3.3.2. Bên trong thư viện (C)
Phần này do thư viện làm; nhóm đọc mã nguồn để trình bày, không viết lại:
- vertex shader co giãn hình mẫu theo kích thước nút, nhân ma trận chiếu 3×3 (pixel → không gian clip);
- fragment shader cắt hình mẫu thành hình chữ nhật hoặc hình tròn, tô màu đã nhân alpha;
- mỗi loại (cạnh, nút) **một lệnh** `drawArraysInstanced`, thuộc tính riêng dùng `vertexAttribDivisor(…, 1)`.
- Chuyển động: thư viện **không** nội suy trên GPU. Mỗi khung, CPU tính vị trí (kèm độ nảy) và chiều cao mới của các hình đang chuyển động rồi gọi `node.position()`, `node.height()`; thư viện ghi lại buffer vị trí trước khi vẽ (giống [3]).
- Giới hạn của thư viện mà nhóm gặp khi cài đặt (05/12/2026, kiểm trong mã nguồn và trên trình duyệt):
  - hình rộng dưới khoảng 0,5 điểm ảnh bị bỏ mất → nhóm nâng kích thước tối thiểu lên 1 điểm ảnh;
  - fragment shader cắt cạnh **hình chữ nhật** bằng `step()` (không khử răng cưa), còn mép **hình tròn** làm mờ bằng `smoothstep` khoảng 2 điểm ảnh vào trong → khi ghép hình, các mảnh phải chồng nhau (mục 3.3.1);
  - thứ tự vẽ là thứ tự thêm nút, không đổi được nếu không nạp lại;
  - không đổi được kích thước khung sau khi tạo → khung đổi cỡ thì tạo lại thư viện.

### 3.3.3. Chia việc CPU – GPU (vẽ lai) (B)
- Ba lớp chồng nhau: NetV.js (WebGL 2) ở dưới vẽ **mọi hình của dữ liệu**; Canvas 2D ở giữa vẽ **chữ**; PixiJS ở trên cùng lo **giao diện** (nhận chuột, tooltip, chú thích bước). "Vẽ lai" trong báo cáo chỉ gồm hai lớp dưới; PixiJS không thuộc phương pháp.
- Theo ý chia việc của [3, mục 3.2.5, tr. 4] và [2, mục 3, tr. 3]: GPU vẽ phần tử nhiều và giống nhau, CPU vẽ chữ cho ít phần tử. [3] dùng SVG cho nhãn; nhóm dùng Canvas 2D ([6, ch. 7, tr. 181–184]) để cùng là canvas, xuất PNG / video được.
- Bài có quá nhiều phần tử thì không vẽ chữ cho từng phần tử (ví dụ Sắp xếp chỉ ghi số khi n ≤ 64; Đồ thị chỉ ghi số trong ô khi ô rộng từ 22 điểm ảnh, lưới 80 × 128 không có chữ trong ô).

## 3.4. Giải thuật (B)

Mã giả bộ vẽ Lai (khớp `js/render/hybrid.js` và `netv-part.js`):

```
setScene(scene):                        // gọi khi thuật toán sang bước mới
    nếu chưa có NetV.js, khung đổi cỡ hoặc cảnh vượt sức chứa:
        tạo lại NetV.js; netv.data(cảnh)          // nạp toàn bộ
    ngược lại:
        đổi ← các phần tử khác cảnh trước
        nếu thứ tự vẽ đổi hoặc |đổi| > 1/4 số phần tử: netv.data(cảnh)   // thêm nút theo thứ tự vẽ
        ngược lại: với mỗi phần tử đổi gọi fill / width / height / position
    moving ← các hình có vị trí đầu ≠ cuối, có arc hoặc h0 ≠ h

draw(t):                                // gọi mỗi khung, t ∈ [0, 1]
    với mỗi hình trong moving: node.position(lerp(đầu, cuối, t) − arc·sin(πt)); node.height(lerp(h0, h, t))
    netv.draw()                         // thư viện: mỗi loại một lệnh drawArraysInstanced
    cpuPart.draw(texts, t)              // Canvas 2D: fillText
```

Độ phức tạp: nạp toàn bộ O(n); mỗi bước thường chỉ O(số phần tử đổi); mỗi khung O(số hình đang trượt + số chữ) trên CPU và O(1) lệnh vẽ trên GPU.

## 3.5. Minh họa

![Hình 3.3](hinh/hinh-3-3-bubble-doi-cho.png)

*Hình 3.3 – Bài Sắp xếp, Bubble sort, n = 8, bước 5 "đổi a[2] ↔ a[3]", chụp giữa lúc chuyển động: cột 85 nảy cao hơn và được vẽ sau nên nằm trên cột 11 (lớp NetV.js); giá trị, chỉ số, nhãn i / i+1 và bóng chữ "85 ⇄ 11" nằm trên lớp Canvas 2D; dòng chú thích bước ở góc trên do PixiJS vẽ. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm (không lấy từ bài báo).*

![Hình 3.4a](hinh/hinh-3-4a-n32.png) ![Hình 3.4b](hinh/hinh-3-4b-n65536.png)

*Hình 3.4 – (a) Quick sort, n = 32, bước 100: khối bo góc, ngoặc đoạn a[1..21], nhãn j và p, bóng chữ so sánh; cột ngoài đoạn đang xét nhạt đi. (b) Merge sort, n = 65.536, đang chạy: mỗi cột là 1 nút, thư viện vẽ cả mảng bằng một lệnh, không có chữ trên từng cột; các dốc bên trái là những đoạn đã trộn xong. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.5](hinh/hinh-3-5-tim-kiem.png)

*Hình 3.5 – Bài Tìm kiếm, tìm kiếm nhị phân, n = 32, x = 12, bước 6: đoạn còn xét a[0..6] (ngoặc và nhãn lo / hi), ô giữa a[3] = 13 được nhấc lên và tô cam, bóng chữ "a[3] = 13 > 12" → bỏ nửa phải; các ô ngoài đoạn nhạt đi và hạ xuống. Ô là khối bo góc của NetV.js, chữ trên lớp Canvas 2D, tam giác chọn x do PixiJS vẽ. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.6](hinh/hinh-3-6-thap-ha-noi.png)

*Hình 3.6 – Bài Đệ quy, Tháp Hà Nội 3 đĩa, bước 8 "trường hợp dừng: chuyển đĩa 1: C → B": trái là cọc và đĩa; phải là ngăn xếp lời gọi (3 thẻ, thẻ trên cùng là lời gọi đang chạy hanoi(1, C→B qua A)); dưới là cây đệ quy – nút san hô đang chạy, nút cam đang chờ trên ngăn xếp, nút xanh đã xong, nút xám chưa gọi. Cây dùng nút tròn và cạnh của NetV.js, cùng kiểu hình với [3, Hình 1, tr. 3]. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.7](hinh/hinh-3-7-fibonacci.png)

*Hình 3.7 – Bài Đệ quy, Fibonacci n = 6, chạy xong; trái: không nhớ, phải: bật "Có nhớ". Không nhớ: 25 lời gọi, dưới bảng F(k) ghi "gọi ×c" – F(2) bị tính 5 lần, F(3) 3 lần (số san hô); cây đủ nhánh. Có nhớ: 11 lời gọi (= 2n − 1), các lần sau chỉ tra bảng ("tra bảng ×1"); nút tra bảng nhỏ hơn, cây chỉ còn một sống chính. Hai cây cùng dùng nút tròn và cạnh của NetV.js, chữ trên lớp Canvas 2D. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.8](hinh/hinh-3-8-n-quan-hau.png)

*Hình 3.8 – Bài Đệ quy, N quân hậu, N = 6, bước 172: place(4) thử ô (4, 1), ô bị hậu ở (3, 2) ăn theo đường chéo (khung san hô, bóng chữ giải thích); các ô mờ san hô ở hàng 4–5 là ô bị các hậu đã đặt khống chế. Ngăn xếp có 5 thẻ place(0)…place(4), mỗi thẻ ghi cột đang thử. Trên cây, nút san hô nhạt là nhánh đã trả về SAI (ngõ cụt) – quay lui; nút xám là lời gọi chưa tới. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.9](hinh/hinh-3-9-bfs-luoi.png)

*Hình 3.9 – Bài Đồ thị, BFS trên lưới mẫu 20 × 32 = 640 ô, bước 264 / 880: "sóng" lan đều từ S – ô xanh đã xong, ô cam đang chờ trong hàng đợi, ô san hô đang lấy ra (cách S 9 bước). Bức tường giữa chặn đường thẳng; khe dưới lấp bùn (BFS coi bùn như ô thường). Phải: hàng đợi 18 thẻ, thẻ trên cùng ra trước; mọi thẻ "cách S 9" đứng trước mọi thẻ "cách S 10". Mỗi ô là một hình chữ nhật của NetV.js, chữ trên lớp Canvas 2D. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*

![Hình 3.10](hinh/hinh-3-10-dijkstra.png)

*Hình 3.10 – Bài Đồ thị, Dijkstra trên đồ thị mẫu 8 đỉnh, 13 cạnh (S = A, Đ = G), bước 6 "d[B]: 4 → 3": đi qua C ngắn hơn (2 + 1 = 3 < 4) nên sửa d[B]; cạnh cha A–C và C–B đậm hơn, trọng số cạnh vừa xét có viền san hô. Phải: heap 2 thẻ – thẻ mới (B : 3) ở trên, thẻ cũ (B : 4) gạch ngang, khi lấy ra sẽ bị bỏ qua. Đỉnh và cạnh là nút tròn và cạnh của NetV.js, cùng kiểu hình với [3, Hình 1, tr. 3]; chữ cái, trọng số và "d = …" trên lớp Canvas 2D. Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm.*
