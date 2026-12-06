# Thiết kế: bài Tìm kiếm (tuần tự, nhị phân) và bài Đệ quy (Tháp Hà Nội)

Chốt ngày 06/12/2026 (A duyệt; cùng ngày A đổi từ 6 thuật toán tìm kiếm sang **phương án A: 2 thuật toán**). Nộp 10/12/2026.

## 1. Mục đích

- Người học **chọn bài trong menu** rồi xem từng bước, giống bài Sắp xếp đã xong.
- Bài **Tìm kiếm** trình bày **mỗi lần tìm một số, từng bước rõ ràng**. Bỏ chế độ "tìm kiếm hàng loạt" (nhiều truy vấn cùng lúc), vì chế độ đó khó nhìn từng bước.
- Bài **Đệ quy** dùng **Tháp Hà Nội** để thấy rõ từng phần của đệ quy: lời gọi, ngăn xếp lời gọi, trường hợp dừng, quay về.
- Cả hai bài đều **dễ hiểu và bắt mắt**: khối nhấc lên, bong bóng so sánh, chuyển động nảy, màu theo trạng thái.

## 2. Phạm vi

| | Có | Không làm |
|---|---|---|
| Tìm kiếm | 2 thuật toán: **tuần tự, nhị phân**; chọn số cần tìm; n từ 8 đến 65.536 | Nhiều truy vấn cùng lúc; nhảy bước, mũ, nội suy, băm (đưa sang hướng phát triển ở Ch5) |
| Đệ quy | Tháp Hà Nội 1–8 đĩa; ngăn xếp lời gọi; cây đệ quy | Người học tự kéo đĩa để chơi; các bài đệ quy khác |
| Chung | Mã giả tô dòng đang chạy; Lùi / Tiếp / tua; tốc độ; Xuất PNG, quay video | – |

**Không được làm hỏng:** bài Sắp xếp, trang đo, 97 test hiện có.

## 3. Ràng buộc

- Vẽ bằng **đúng bộ vẽ của Ch3**: NetV.js vẽ mọi hình (ô, đĩa, cọc, thẻ ngăn xếp, nút cây), Canvas 2D vẽ mọi chữ, PixiJS chỉ làm giao diện (tooltip, kéo tam giác chọn số). Không vẽ dữ liệu bằng PixiJS, khác với Bài mẫu.
- Thuật toán viết dạng **generator từng bước** trong `js/dsa/cpu/`, không dùng DOM, kiểm bằng `node --test` (theo mẫu `steps.js` của bài Sắp xếp).
- Chạy hết thuật toán một lần, lưu mọi bước → tua tới hoặc lùi bất kỳ bước nào.
- Hạn 10/12. Bài Đồ thị vẫn còn trong kế hoạch; nếu thiếu giờ thì chuyển Đồ thị sang "hướng phát triển" (Ch5).

## 4. Cách làm đã cân nhắc

| Cách | Mô tả | Được | Mất | Chọn? |
|---|---|---|---|---|
| **A** | **Tìm kiếm chỉ có tuần tự + nhị phân** | Nhanh; hai cách đối lập rõ (n so với log₂ n) | Ít thuật toán | **Có** (A chốt 06/12) |
| B | Đủ 6 thuật toán, cùng cách trình bày từng bước | Phong phú | Thêm khoảng nửa ngày; hạn 10/12 | Không |
| C | Chép Bài mẫu (PixiJS) thành bài Tìm kiếm | Rất nhanh | Vẽ bằng PixiJS → trái với Ch3 | Không |


## 5. Bài Tìm kiếm

**Dữ liệu:** n ∈ {8, 16, 32, 64, 128, 256, 1.024, 4.096, 16.384, 65.536}. Mẫu dữ liệu: *ngẫu nhiên đã sắp*, *cách đều*, *nhiều số trùng*. Riêng tuần tự có thêm *chưa sắp* (nhị phân cần mảng đã sắp – bài nhắc khi chọn).

**Chọn số cần tìm:** kéo tam giác dưới mảng (n ≤ 128), hoặc nút "Số có trong mảng" / "Số không có".

**Bước của generator** (`js/dsa/cpu/search.js`):
`{ t: 'probe', i, line, msg }` dò a[i] · `{ t: 'range', lo, hi, line }` đoạn còn xét (nhị phân) · `{ t: 'found', i, line }` · `{ t: 'miss', line }`. Có `via` cho các dòng mã giả đi qua, như `steps.js`.

**Hình** (≤ 64 ô vẽ kiểu khối có chữ; nhiều hơn thì vẽ cột mảnh, không chữ):

| Trạng thái | Cách vẽ |
|---|---|
| Ô đang dò | Nhấc lên, màu hổ phách; bong bóng "a[mid] = 9 < 16" |
| Ngoài đoạn còn xét | Mờ và chìm xuống |
| i (tuần tự); lo / mid / hi (nhị phân) | Viên nhãn dưới mảng (Canvas 2D); ngoặc đoạn [lo..hi] |
| Tìm thấy | Ô nảy lên, đổi màu xanh mòng két |
| Không có | Dòng chú thích "không có x" |

**Riêng từng thuật toán:**

| Thuật toán | Điều cần thấy |
|---|---|
| Tuần tự | Dò lần lượt từ trái sang |
| Nhị phân | Nửa bị loại chìm xuống |

**Bộ đếm:** số lần so sánh, kèm mức xấu nhất theo lý thuyết: n (tuần tự), ⌊log₂ n⌋ + 1 (nhị phân).

## 6. Bài Đệ quy – Tháp Hà Nội

```
  hanoi(3, A→C qua B)            ┌ Ngăn xếp lời gọi ──────┐
                                 │ hanoi(1, A→C)  ← đang chạy │
     ▄█▄       │        │        │ hanoi(2, A→B)              │
   ▄█████▄     │        │        │ hanoi(3, A→C)              │
 ────A─────────B────────C────    └────────────────────────────┘
 Số lần chuyển: 3 / 7 (= 2³ − 1)        cây đệ quy ở dưới
```

**Dữ liệu:** số đĩa 1–8; cọc nguồn A, đích C.

**Bước của generator** (`js/dsa/cpu/hanoi.js`):
`{ t: 'call', n, from, to, via, depth }` · `{ t: 'base', … }` (n = 1) · `{ t: 'move', disk, from, to }` · `{ t: 'return', depth }`. Mã giả 5 dòng:

```
hanoi(n, from, to, via):
    if n = 0: return
    hanoi(n − 1, from, via, to)     // dời n − 1 đĩa sang cọc trung gian
    chuyển đĩa n: from → to
    hanoi(n − 1, via, to, from)     // dời n − 1 đĩa về đích
```

**Hình:**
- Cọc và đế là khối xám. Đĩa là khối bo góc, rộng theo cỡ, màu theo cỡ.
- Chuyển đĩa: nhấc lên, trượt ngang, hạ xuống (dùng độ nảy `arc` của bộ vẽ).
- **Ngăn xếp lời gọi** (bên phải): mỗi lời gọi là một thẻ. Gọi thì chồng thêm, trả về thì rút ra. Thẻ đang chạy tô sáng.
- **Cây đệ quy** (dưới): mỗi lời gọi là một nút tròn nối với nút cha. Nút đang chạy tô hổ phách, đã xong tô xanh. Từ 6 đĩa trở lên (63 lời gọi) thì chỉ vẽ cây đến độ sâu 5 để còn đọc được.

**Bộ đếm:** số lần chuyển / 2ⁿ − 1, độ sâu hiện tại, độ sâu lớn nhất.

## 7. Báo cáo cần sửa

"3 bài, 19 thuật toán" → **4 bài, 16 thuật toán** (sắp xếp 9, tìm kiếm 2, đệ quy 1, đồ thị 4). **Bài Đồ thị đổi (06/12, A chốt): BFS, DFS, Dijkstra, Prim** thay cho BFS, A*, Bellman–Ford, Floyd–Warshall – thành cặp so sánh được (hàng đợi / ngăn xếp; Dijkstra / Prim dùng chung heap), cần đồ thị có trọng số. Ch5 thêm: nhảy bước, mũ, nội suy, băm, A*, Bellman–Ford, Floyd–Warshall là hướng phát triển. Chỗ sửa: Ch0 tóm tắt; Ch1 1.4, Bảng 1.2; Ch2 2.7; Ch3 3.5 (thêm Hình 3.5 tìm kiếm, Hình 3.6 Tháp Hà Nội; ảnh đồ thị thành Hình 3.7); Ch4 4.3; Ch5; `lessons.js`; `KE_HOACH_DSA.md`, `PLAN_PHAN_CONG.md`, `BAN_GIAO_CLAUDE.md`, `KIEM_TRA_YEU_CAU.md`.

## 8. Để người làm tự quyết

Màu cụ thể (lấy từ `core/theme.js`), kích thước chữ, tốc độ mặc định, thời gian trượt, cách chia bố cục khung khi màn hình hẹp.
