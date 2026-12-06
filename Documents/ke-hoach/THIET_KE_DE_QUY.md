# Thiết kế: mở rộng bài Đệ quy (giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu)

Viết ngày 06/12/2026, **chờ A duyệt**. A chọn thêm giai thừa, Fibonacci, N quân hậu và làm **trước** bài Đồ thị. A giao phần cách trình bày cho Claude, với yêu cầu: người học dễ hiểu nhất. Hạn nộp: 10/12/2026.

## 1. Mục đích

- Bài Đệ quy có **4 thuật toán**, xếp từ dễ đến khó. Mỗi thuật toán cho thấy một kiểu đệ quy:

| # | Thuật toán | Kiểu đệ quy | Người học thấy gì |
|---|---|---|---|
| 1 | **Giai thừa n!** | đệ quy đơn (gọi 1 lần) | Đi xuống tới `fact(1)`, rồi nhân ngược lên. Ngăn xếp cao đúng n thẻ. |
| 2 | **Fibonacci** | gọi 2 lần, bài toán con trùng nhau | Cây phình to vì `fib(2)`, `fib(3)` bị tính lại nhiều lần. Bật "có nhớ" thì cây gọn hẳn. |
| 3 | **Tháp Hà Nội** (đã có) | chia để trị | Đã có sẵn, giữ nguyên. |
| 4 | **N quân hậu** | quay lui | Đặt thử từng ô, bị ăn thì thử ô khác, hết cách thì gỡ hậu và quay về hàng trên. |

- Ba phần **dùng chung** cho cả 4 thuật toán: ngăn xếp lời gọi, cây đệ quy, bảng giải thích. Người học quen giao diện qua bài 1, sang bài 2–4 chỉ còn phải nhìn khung bên trái (phần riêng của từng thuật toán).

## 2. Phạm vi

| | Có | Không làm |
|---|---|---|
| Giai thừa | n = 1–10 (10! = 3.628.800) | Số lớn hơn (BigInt) |
| Fibonacci | n = 1–10; công tắc **"Có nhớ"** | n > 10: không nhớ thì 177 lời gọi, cây quá dày |
| N quân hậu | N = 4–8; chế độ **"Tìm 1 lời giải"** (mặc định) và **"Tìm mọi lời giải"** (chỉ khi N ≤ 6) | Mọi lời giải với N = 7, 8 (552 và 2.057 lời gọi) |
| Chung | Chọn thuật toán trong ô "Thuật toán" của bài Đệ quy; mã giả tô dòng; Lùi / Tiếp / tua; tốc độ tới 64× | Tách thành 4 bài riêng trong menu |

**Kiểm cỡ (Python):**
- Fibonacci không nhớ: số lời gọi = 2·F(n+1) − 1, nên n = 10 → 177 lời gọi. Có nhớ: 2n − 1 = 19 lời gọi.
- N quân hậu, tìm 1 lời giải:
  - N = 4: 9 lời gọi, 26 lần thử ô;
  - N = 6: 32 lời gọi, 171 lần thử;
  - N = 8: 114 lời gọi, 876 lần thử.
- N quân hậu, tìm mọi lời giải với N = 6: 153 lời gọi, 4 lời giải.

**Không được làm hỏng:** Tháp Hà Nội, bài Sắp xếp, bài Tìm kiếm, 121 test hiện có.

## 3. Ràng buộc

- Vẽ như mọi bài: NetV.js vẽ hình (ô, thẻ, nút, cạnh), Canvas 2D vẽ chữ, PixiJS chỉ làm giao diện.
- Thuật toán viết dạng generator từng bước trong `js/dsa/cpu/`, kiểm bằng `node --test`.
- Ghi lại mọi bước để tua tới / lùi. Trạng thái ở bước k tính lại từ danh sách bước, như `hanoiState`.
- Phải xong trong ngày 07/12, để còn thời gian cho bài Đồ thị.

## 4. Cách làm đã cân nhắc

| Cách | Ưu | Nhược | Chọn? |
|---|---|---|---|
| **A. Khung chung + 4 "mặt trái" riêng.** Ngăn xếp, cây, bảng giải thích viết một lần (`js/cs/recursion/frame.js`). Mỗi thuật toán là một file nhỏ vẽ khung trái (`fact-view.js`, `fib-view.js`, `hanoi-view.js`, `queens-view.js`). | Ngăn xếp và cây giống hệt nhau ở 4 bài, nên người học không phải học lại. File nhỏ, dễ sửa, dễ chia việc. | Phải tách lại `recursion.js` hiện có. | ✅ **Claude chọn** |
| B. Nhét cả 4 vào `recursion.js` | Nhanh lúc đầu | File thành ~1.500 dòng, khó sửa, dễ hỏng Tháp Hà Nội | ✗ |
| C. Thêm 3 bài riêng trong menu | Mỗi bài độc lập | A muốn đây là các ý **của bài Đệ quy**; lặp code ngăn xếp và cây 4 lần | ✗ |

## 5. Phần dùng chung: giúp người học hiểu đệ quy

Đây là những chi tiết Claude cố ý thêm để người học dễ hiểu.

1. **Hai chiều, hai màu.**
   - Đi xuống (gọi) màu **cam**, đi lên (trả về) màu **xanh**.
   - Thẻ ngăn xếp, nút cây và cạnh cây dùng cùng màu đó. Nhìn màu là biết lời gọi đang ở chiều nào.
2. **Thẻ ngăn xếp ghi phép tính đang chờ.**
   - Ví dụ thẻ `fact(3) = 3 × ?`; khi lời gọi con trả về 2 thì thẻ đổi thành `fact(3) = 3 × 2 = 6`.
   - Fibonacci: `fib(4) = fib(3) + fib(2)` → `fib(4) = 2 + ?` → `fib(4) = 2 + 1 = 3`.
   - Người học thấy **vì sao** lời gọi phải chờ: nó cần kết quả của lời gọi con.
3. **Giá trị trả về "bay lên".**
   - Lúc trả về, con số bay từ nút con lên nút cha trên cây, đồng thời lấp vào dấu `?` của thẻ cha.
   - Đây là chỗ người mới hay hiểu sai nhất: kết quả đi ngược lên đâu.
4. **Trường hợp dừng nổi bật.** Nút dừng có viền đậm, thẻ dừng ghi "dừng", và dòng `if n ≤ 1` trong mã giả sáng lên.
5. **Nút "Chạy hết lời gọi này".**
   - Nút này nhảy tới lúc lời gọi trên cùng trả về.
   - Dùng khi cây lớn: người học bỏ qua phần đã hiểu, không phải bấm Tiếp hàng trăm lần.
6. **Bảng so sánh khi xong.**
   - Thẻ giải thích ở bước cuối ghi số lời gọi và độ sâu lớn nhất, kèm công thức.
   - Ví dụ: "n! : 10 lời gọi, sâu 10"; "fib(10): 177 lời gọi; có nhớ: 19".
7. **Bộ đếm theo bài:**
   - mọi bài: Số lời gọi, Độ sâu, Độ sâu lớn nhất;
   - Fibonacci thêm Gọi trùng / Lấy từ bảng nhớ;
   - N quân hậu thêm Lần thử ô, Lần quay lui, Lời giải.

**Bố cục giữ như Tháp Hà Nội:** khung trái 62 % là mặt riêng, khung phải 38 % là ngăn xếp, dải dưới 30 % là cây. Cây chỉ vẽ tới độ sâu 5 khi lớn hơn. Nút quá nhỏ (bán kính < 8 px) thì bỏ chữ, rê chuột để xem.

## 6. Mặt riêng của từng thuật toán

**Giai thừa n!**

```
fact(n):
    if n ≤ 1: return 1                  // trường hợp dừng
    return n × fact(n − 1)
```

- Khung trái là một **dãy thẻ số** n, n−1, …, 1. Lúc đi xuống, các thẻ lần lượt sáng lên.
- Lúc đi lên, các thẻ gộp dần từ phải sang trái thành tích riêng: 1 → 2 → 6 → 24 …
- Cây chỉ là một đường thẳng (mỗi lời gọi một con). Đây là điểm để so với Fibonacci.

**Fibonacci**

```
fib(n):
    if n ≤ 1: return n                  // trường hợp dừng
    if nhớ[n] có: return nhớ[n]         // chỉ khi bật "Có nhớ"
    nhớ[n] ← fib(n − 1) + fib(n − 2)
    return nhớ[n]
```

- Khung trái là **bảng nhớ F(0) … F(n)**, một hàng ô.
  - Ô được điền khi lời gọi trả về.
  - Bật "Có nhớ" mà lời gọi lấy được giá trị từ bảng: ô nháy lên, nút trên cây vẽ nhỏ, viền nét đứt, rồi trả về ngay.
- **Tắt "Có nhớ":** các nút cùng n trên cây được tô cùng sắc nhạt. Khi lời gọi `fib(k)` bắt đầu mà k đã từng được tính, thẻ giải thích ghi "fib(2) đã tính 3 lần trước đó" và bộ đếm **Gọi trùng** tăng.
- Hai công tắc đặt cạnh nhau để người học bật / tắt và so cây.

**N quân hậu (quay lui)**

```
place(row):
    if row = N: ghi lời giải; return đúng   // trường hợp dừng
    for col ← 0 to N − 1:
        if (row, col) an toàn:
            đặt hậu ở (row, col)
            if place(row + 1): return đúng
            gỡ hậu ở (row, col)              // quay lui
    return sai
```

- Khung trái là **bàn cờ N × N** (ô vuông xen hai màu):
  - hậu là hình tròn có chữ ♛;
  - ô bị các hậu đã đặt khống chế tô đỏ nhạt;
  - ô đang thử nhấc lên và viền cam;
  - thử trúng ô bị ăn thì kẻ một đoạn đỏ từ hậu ăn nó tới ô đó, bong bóng ghi "bị hậu (1, 2) ăn chéo";
  - quay lui thì hậu nhấc lên và biến mất, bong bóng ghi "hết cách ở hàng 3 → gỡ hậu hàng 2".
- Ngăn xếp: mỗi thẻ là `place(row)`, thẻ ghi thêm cột đang thử (`place(2) · thử cột 3`).
- Cây: mỗi nút là một lời gọi `place(row)`, nhãn là cột đã đặt. Nhánh bị quay lui tô xám đỏ, đường tới lời giải tô xanh.
- Tìm được lời giải: bàn cờ nháy xanh. Ở chế độ "mọi lời giải" có một dải nhỏ đếm "Lời giải 2/4".

## 7. Phần của người làm (Claude quyết khi viết kế hoạch)

- Định dạng bước dùng chung:
  - `{ t: 'call' | 'return' | 'base' | 'memo' | 'try' | 'conflict' | 'place' | 'unplace' | 'solution', id, parent, … }`;
  - hàm `callState(steps, k)` trả về ngăn xếp, các lời gọi đã xong và giá trị trả về.
- Tháp Hà Nội đổi sang khung chung nhưng giữ nguyên hình và test.
- Màu cụ thể lấy từ `COLOR` trong `core/theme.js`; kích thước thẻ, nút theo bố cục hiện có.
- Hình cho báo cáo:
  - Ch3 thêm 1 hình ghép Fibonacci không nhớ / có nhớ (Hình 3.7);
  - bàn cờ N quân hậu là Hình 3.8;
  - ảnh Đồ thị lùi thành Hình 3.9;
  - Ch1, Ch4, Ch5 đổi "16 thuật toán" thành "19 thuật toán" (sắp xếp 9, tìm kiếm 2, đệ quy 4, đồ thị 4).
