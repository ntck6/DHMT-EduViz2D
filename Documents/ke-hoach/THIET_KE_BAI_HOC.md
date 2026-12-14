# Thiết kế 4 bài học – các quyết định cuối cùng

Cập nhật 06/12/2026. File này gộp từ các file `THIET_KE_*` và `KE_HOACH_*` của từng bài (bản cũ có đủ các bước task, xem trong git). Ở đây chỉ giữ **những điều đã chốt**. Kế hoạch chung, lịch và phân công nằm ở `KE_HOACH.md`.

## 0. Quy tắc chung cho mọi bài

- **Cách vẽ (theo Ch3):**
  - NetV.js vẽ mọi hình: ô, cột, đĩa, thẻ, nút, cạnh.
  - Canvas 2D vẽ mọi chữ.
  - PixiJS chỉ làm phần giao diện: nhận chuột, tooltip, tam giác kéo được.
  - Không vẽ dữ liệu bằng PixiJS. Không thêm thư viện.
- **Thuật toán:**
  - Viết dạng generator từng bước trong `js/dsa/cpu/`, không dùng DOM, kiểm bằng `node --test`.
  - Chạy hết thuật toán một lần và lưu mọi bước, để tua tới hoặc lùi bước nào cũng đúng.
  - Trạng thái ở bước k được tính lại từ danh sách bước.
- **Mã giả:**
  - Viết đủ như giáo trình, mỗi dòng một lệnh, 4 dấu cách là một mức thụt.
  - Mỗi bước mang `line` (dòng đang chạy) và `via` (các dòng vừa đi qua), đếm từ 1.
  - Chú thích đứng sau lệnh hiện cùng hàng nếu đủ chỗ, không đủ thì cả câu xuống hàng ngay dưới lệnh (14/12).
  - Thụt lề mỗi mức từ 1,25em đến 2em: rộng nhất có thể mà lệnh dài nhất vẫn nằm trên một hàng. Cả 4 bài dùng từ khóa tiếng Anh (`for`, `while`, `if`, `return`), chú thích tiếng Việt.
  - Test kiểm hai điều: mọi dòng đều được đi qua; mỗi bước rơi vào dòng có nội dung khớp.
- **Màu trạng thái** (lấy từ `COLOR` trong `core/theme.js`):
  - xám: chưa xét;
  - cam: đang chờ / đi xuống;
  - san hô: đang xét;
  - xanh: xong / trả về;
  - đậm: kết quả.
- **Điều khiển chung:** Lùi / Tiếp / tua; tốc độ; Xuất PNG; Quay video; chủ đề sáng / tối.

## 1. Sắp xếp (9 thuật toán)

- Có 9 thuật toán: Counting, Radix, Merge, Heap, Quick, Bitonic, Shell, Insertion, Bubble. Xếp theo Big O, kèm bảng độ phức tạp.
- n từ 2 đến 65.536. Từ 64 phần tử trở xuống thì vẽ cột có số; nhiều hơn thì vẽ cột mảnh, không chữ.
- Nhãn i / j bị chồng nhau thì đẩy ngang ra hai bên. Bong bóng luôn nằm trên mọi cột.
- Ở bước 0: kéo chuột trái để đổi chỗ, kéo chuột phải để đổi chiều cao.
- **Bitonic** chỉ chạy được khi n là lũy thừa của 2. n tự nhập không phải lũy thừa của 2 thì bài chặn và nhắc.
- Số dòng mã giả:

  | Thuật toán | Counting | Radix | Merge | Heap | Bitonic |
  |---|---|---|---|---|---|
  | Số dòng | 11 | 13 | 27 | 15 | 9 |

## 2. Tìm kiếm (tuần tự, nhị phân)

- **Chọn 2 thuật toán thay vì 6** (A chốt 06/12): hai cách tìm đối lập rõ, n so với log₂ n. Nhảy bước, mũ, nội suy, băm được đưa sang Ch5.
- **Mỗi lần tìm một số, từng bước.** Bỏ chế độ tìm nhiều số cùng lúc.
- **Dữ liệu:**
  - n từ 8 đến 65.536;
  - các mẫu dữ liệu: ngẫu nhiên đã sắp, cách đều, nhiều số trùng; riêng tuần tự có thêm mẫu chưa sắp.
- **Chọn số x cần tìm:**
  - kéo tam giác dưới mảng (khi n ≤ 128);
  - hoặc bấm nút "Số có trong mảng" / "Số không có".
- **Các bước:** `probe` (dò a[i]) · `range` (đoạn [lo..hi] còn xét) · `found` · `miss`.
- **Cách vẽ:**
  - Ô đang dò được nhấc lên, có bong bóng "a[mid] = 9 < 16".
  - Phần nằm ngoài đoạn còn xét bị làm mờ và chìm xuống.
  - Các viên nhãn i / lo / mid / hi nằm dưới mảng.
  - Tìm thấy: ô nảy lên, đổi màu xanh.
  - Không có: hiện "Không có x" kèm số lần so sánh.
- **Bộ đếm:** số lần so sánh, kèm mức xấu nhất theo lý thuyết: n (tuần tự), ⌊log₂ n⌋ + 1 (nhị phân).
- **Mã giả:**
  - Tuần tự: 5 dòng.
  - Nhị phân: 12 dòng. probe bằng → dòng 6; probe khác → dòng 8; range → dòng 9 hoặc 11; tìm thấy → dòng 7; không có → dòng 12.

## 3. Đệ quy (giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu)

**Cách làm đã chọn:** một khung chung (`js/cs/recursion/frame.js`) cộng 4 phần vẽ riêng (`fact-view`, `fib-view`, `hanoi-view`, `queens-view`). Lý do: ngăn xếp và cây giống hệt nhau ở cả 4 thuật toán, nên người học không phải học lại giao diện. Hai cách bị bỏ:
- dồn hết vào một file: file sẽ dài khoảng 1.500 dòng;
- tách thành 4 bài riêng: lặp code ngăn xếp và cây 4 lần.

**Bố cục:**
- khung trái 62 %: phần riêng của từng thuật toán;
- khung phải 38 %: ngăn xếp lời gọi;
- dải dưới 30 %: cây đệ quy, chỉ vẽ tới độ sâu 5; nút nhỏ hơn 8 px thì bỏ chữ.

**Phần dùng chung giúp người học hiểu đệ quy:**
1. **Hai chiều, hai màu.** Đi xuống (gọi) màu cam, đi lên (trả về) màu xanh, dùng cho cả thẻ, nút và cạnh.
2. **Thẻ ngăn xếp ghi phép tính đang chờ.** Ví dụ `fact(3) = 3 × ?`, khi lời gọi con trả về thì thành `3 × 2 = 6`.
3. **Giá trị trả về "bay" từ nút con lên nút cha.**
4. **Trường hợp dừng nổi bật:** viền đậm, thẻ ghi "dừng", dòng mã giả tương ứng sáng lên.
5. **Nút "Chạy hết lời gọi này".**
6. **Bảng tóm tắt ở bước cuối:** số lời gọi, độ sâu lớn nhất, kèm công thức.
7. **Bộ đếm:**
   - mọi thuật toán: số lời gọi, độ sâu, độ sâu lớn nhất;
   - Fibonacci thêm: gọi trùng, lấy từ bảng nhớ;
   - N quân hậu thêm: lần thử ô, lần quay lui, số lời giải.

**Từng thuật toán:**

| Thuật toán | Giới hạn | Phần riêng ở khung trái | Mã giả |
|---|---|---|---|
| Giai thừa | n = 0–10 (14/12 thêm 0! = 1: một lời gọi `fact(0)`, dừng ngay) | Dãy thẻ n … 1, nhân dần ngược lên | 4 dòng |
| Fibonacci | n = 1–10; công tắc "Có nhớ" | Bảng nhớ F(0)…F(n). Không nhớ: n = 10 cần 177 lời gọi; có nhớ: 19 lời gọi | 4 dòng; có nhớ: 10 dòng (có hàm bọc) |
| Tháp Hà Nội | 1–8 đĩa, A → C | Cọc và đĩa; đĩa nhấc lên, trượt, hạ xuống | 7 dòng |
| N quân hậu | N = 4–8; "Tìm 1 lời giải", hoặc "Tìm mọi lời giải" khi N ≤ 6 | Bàn cờ N×N, ký hiệu ♛ trên đế tròn, ô bị ăn có dấu ×, chuỗi chấm nối tới quân hậu đang ăn | 21 dòng (`solveNQueens`, `place`, `safe`); mọi lời giải: 22 dòng |

**Số liệu đã kiểm cỡ cho N quân hậu:**
- Tìm 1 lời giải: N = 4 cần 9 lời gọi; N = 6 cần 32; N = 8 cần 114.
- Tìm mọi lời giải với N = 6: 153 lời gọi, 4 lời giải.

## 4. Đồ thị (BFS, DFS, Dijkstra, Prim)

Mỗi thuật toán thêm đúng một ý mới so với thuật toán trước:

| Thuật toán | Ý mới | Cấu trúc dữ liệu | Mã giả |
|---|---|---|---|
| BFS | lan theo từng lớp | hàng đợi | 20 dòng (đường đi ở dòng 15–20) |
| DFS | đi sâu rồi quay lui; đánh dấu khi lấy ra | ngăn xếp tường minh | 21 dòng |
| Dijkstra | cạnh có trọng số | heap kiểu "bỏ thẻ cũ" | 23 dòng |
| Prim | cây khung nhỏ nhất (cùng khung với Dijkstra, chỉ đổi khóa) | heap | 19 dòng |

**Cách làm đã chọn: hai chế độ, lưới và đồ thị nhỏ** (A chọn). Lưới cho thấy "sóng" lan rất trực quan; đồ thị nhỏ cho thấy trọng số và Prim.

**Chế độ Lưới** (BFS, DFS, Dijkstra):
- đi 4 hướng, thứ tự hàng xóm: lên, phải, xuống, trái;
- 4 cỡ: 10×16, 20×32, 40×64, 80×128;
- vẽ tường, vẽ bùn (đi vào tốn 5), kéo điểm đầu S và đích Đ;
- nút "Mê cung ngẫu nhiên".

**Chế độ Đồ thị nhỏ** (cả 4 thuật toán):
- mẫu 8 đỉnh A–H, tối đa 16 đỉnh, vô hướng, trọng số 1–9;
- bấm đúp chỗ trống để thêm đỉnh; kéo từ đỉnh sang đỉnh để nối cạnh;
- bấm trọng số để tăng 1, bấm đúp để gõ số.
- Prim chỉ có ở chế độ này.

**Quy tắc chốt:**
- Khi hai đỉnh có khóa bằng nhau, đỉnh có chỉ số nhỏ hơn được lấy ra trước.
- Điểm đầu trùng đích: đường đi là `[s]`, chi phí 0.
- Đồ thị không liên thông: Prim chỉ phủ phần chứa đỉnh đầu, và lời tóm tắt nói rõ điều này.

**Bố cục:**
- Trái 70 %: lưới hoặc đồ thị. Phải 30 %: khung cấu trúc dữ liệu.
  - Hàng đợi: hàng thẻ ngang, có mũi tên vào / ra.
  - Ngăn xếp: chồng thẻ dọc.
  - Heap: danh sách tăng dần; thẻ cũ bị gạch ngang.
  - Quá 12 thẻ thì ghi "… còn k".
- Bong bóng giải thích "nới", ví dụ `C: 4 + 2 = 6 < 9 → sửa`. Nếu bong bóng sẽ che S hoặc Đ thì chuyển xuống dưới.

**Các bước:** `push | pop | skip | relax | keep | done | path | tree`. Hàm `graphState(steps, k)` trả về trạng thái tại bước k.

## 5. Tự nhập dữ liệu (cả 4 bài)

**Lý do:** người học được thử thuật toán trên dữ liệu của chính mình.

**Cách làm:** làm cả hai cách sau.
- **Ô nhập dùng chung** (`js/core/value-input.js`): một ô `<input>` HTML nổi đúng chỗ phần tử trên khung vẽ, mở bằng **bấm đúp**. Enter để lưu; Esc hoặc bấm ra ngoài để bỏ. Ô tự đóng khi đổi bài hoặc đổi cỡ cửa sổ.
- **Ở bảng điều khiển:** danh sách cỡ có thêm mục "Tự nhập…" để gõ n, và ô "Nhập dãy" để gõ cả dãy (tách bằng dấu phẩy, chấm phẩy hoặc dấu cách).
- Lý do làm cả hai: chỉ bấm đúp thì không nhập nhanh được cả dãy, cũng vô dụng khi n lớn; chỉ "Nhập dãy" thì không sửa được tại chỗ.
- Sửa dữ liệu khi đang chạy giữa chừng thì bài tự về bước 0.

| Bài | Bấm đúp vào | Giới hạn |
|---|---|---|
| Sắp xếp | cột → giá trị (khi n ≤ 64) | số nguyên 1–100; n từ 2 đến 65.536 |
| Tìm kiếm | ô → giá trị; tam giác → x | giá trị 1–999; x từ 0 đến 1000 |
| Đệ quy | vùng hình bên trái → n / số đĩa / N; bước 0 bấm ô hàng 0 để đặt sẵn hậu đầu | giữ giới hạn cũ: n 0–10 (giai thừa), 1–10 (Fibonacci), 1–8 đĩa, N 4–8 |
| Đồ thị | số trọng số → gõ (bấm một lần vẫn +1) | 1–9 |

**Quy tắc cho tìm nhị phân (A quyết):**
- Ô a[i] chỉ nhận giá trị từ a[i−1] đến a[i+1]. Gõ ngoài khoảng thì bị từ chối, giữ giá trị cũ, kèm cảnh báo.
- "Nhập dãy" mà dãy chưa tăng dần thì bị từ chối, và chỉ ra vị trí sai đầu tiên.
- Đổi từ tuần tự sang nhị phân khi mảng chưa sắp thì bài tự sắp lại và ghi chú.
- Tìm tuần tự nhận mọi dãy.

**Ngoài phạm vi:** số thực, số âm, n > 65.536, đổi tên đỉnh.

## 6. Hình cho báo cáo (Ch3)

| Hình | Nội dung |
|---|---|
| 3.5 | Tìm kiếm |
| 3.6 | Tháp Hà Nội |
| 3.7 | Fibonacci không nhớ / có nhớ |
| 3.8 | N quân hậu |
| 3.9 | BFS trên lưới |
| 3.10 | Dijkstra trên đồ thị nhỏ |
