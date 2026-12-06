# Bài Đệ quy 4 thuật toán – Kế hoạch làm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bài Đệ quy có 4 thuật toán: giai thừa, Fibonacci (có / không nhớ), Tháp Hà Nội, N quân hậu. Cả 4 dùng chung ngăn xếp lời gọi, cây đệ quy và bảng giải thích.

**Architecture:**
- Thuật toán là generator từng bước trong `js/dsa/cpu/recursion.js`. Hàm thuần `callState` tính ngăn xếp và giá trị trả về ở bước k.
- `js/cs/recursion/frame.js` vẽ ngăn xếp và cây cho mọi thuật toán.
- Mỗi thuật toán có một file "mặt trái" riêng (`*-view.js`), cùng một giao diện chung.
- `js/cs/recursion.js` là khung: chọn thuật toán, phát / tua, ghép cảnh.

**Tech Stack:** JS module, NetV.js (WebGL 2) qua `render/hybrid.js`, Canvas 2D (`render/cpu-part.js`), `node --test`.

**Spec:** `Documents/ke-hoach/THIET_KE_DE_QUY.md` (A duyệt 06/12/2026).

## Global Constraints

- n giai thừa 1–10; Fibonacci n 1–10, công tắc "Có nhớ"; N quân hậu 4–8, "Tìm mọi lời giải" chỉ khi N ≤ 6; Tháp Hà Nội 1–8 đĩa.
- Màu:
  - lời gọi đang chạy `COLOR.accent`;
  - đang chờ trên ngăn xếp `COLOR.orange`;
  - đã trả về `COLOR.green`;
  - chưa gọi `COLOR.muted`.
- Vẽ hình bằng NetV.js, chữ bằng Canvas 2D, PixiJS chỉ làm giao diện. Không commit (A tự commit).
- Không làm hỏng Tháp Hà Nội (hình, test `hanoi.test.mjs`), bài Sắp xếp, bài Tìm kiếm. Hiện có 121 test.

## Review Focus

1. Fibonacci có nhớ: lời gọi lấy từ bảng nhớ vẫn phải có cặp call / return (ngăn xếp cân bằng) → test trong Task 1.
2. N quân hậu ở chế độ 1 lời giải: dừng ngay sau lời giải đầu, không gỡ hậu của lời giải → test trong Task 1.
3. Tua lùi qua lúc trả về: thẻ cha trở lại dấu `?` (callState thuần) → test trong Task 1.
4. Đổi thuật toán khi đang chạy: tạm dừng, về bước 0, ô chọn cỡ đổi đúng loại → kiểm trên trình duyệt (Task 4).
5. Nút "Chạy hết lời gọi này" ở bước 0 hoặc khi đã xong: không làm gì → kiểm trên trình duyệt (Task 2).

---

### Task 1: Thuật toán từng bước `js/dsa/cpu/recursion.js`

**Files:** Create `Source code/js/dsa/cpu/recursion.js`; Test `Source code/tests/recursion.test.mjs`.

**Interfaces – Produces:**
- `CODE.fact`, `CODE.fib`, `CODE.queens`: mã giả như spec mục 6.
- Bước chung:
  - `{ t: 'call', id, parent, depth, label, args, line, via? }`;
  - `{ t: 'return', id, depth, value, line, base?, memo? }`.
- `factSteps(n)`: call → (n ≤ 1: return `base: true`, line 2) / call con, return `n × con`, line 3.
- `fibSteps(n, { memo = false } = {})`: lấy từ bảng thì phát call rồi return `memo: true`, line 3; bước `{ t: 'store', id, n, value, line: 4 }` khi ghi bảng.
- `queensSteps(N, { all = false } = {})`: thêm các bước sau, line theo mã giả:
  - `{ t: 'try', id, row, col }`;
  - `{ t: 'conflict', id, row, col, by: [r, c] }`;
  - `{ t: 'place', id, row, col }`;
  - `{ t: 'unplace', id, row, col }`;
  - `{ t: 'solution', id, cols }`.
- `callState(steps, k)` → `{ stack: [id], done: Set, calls: Map(id → call), values: Map(id → value), got: Map(id → [giá trị con theo thứ tự]), maxDepth, called }`. Chạy được với bước của `hanoi.js`.
- `queensState(steps, k, N)` → `{ cols: Int8Array(N) (−1 = trống), trying: {row, col} | null, conflict: { row, col, by } | null, solutions }`.

- [ ] Viết test:
  - fact(5) = 120, đúng 5 lời gọi, base ở fact(1);
  - fib không nhớ: số lời gọi = 2·F(n+1) − 1 (n = 1…10), giá trị gốc = F(n);
  - fib có nhớ: n = 10 → 19 lời gọi, có return `memo`;
  - call / return cân nhau, ngăn xếp rỗng ở cuối (cả 3 thuật toán);
  - queens: 1 lời giải với N = 4…8 hợp lệ (không hai hậu cùng cột / chéo); số lời gọi N = 4 → 9, N = 6 → 32, N = 8 → 114; mọi lời giải N = 6 → 4 bước solution, 153 lời gọi; N = 4 → 2;
  - callState thuần: tính thẳng tới k và tính sau k + 5 cho cùng kết quả; `got` của cha rỗng trước khi con trả về;
  - callState chạy với hanoiSteps(3): ngăn xếp sâu nhất 3;
  - mọi dòng mã giả được đi qua.
- [ ] Chạy test → FAIL (chưa có file). Viết code. `npm test` xanh.

### Task 2: Khung chung + Tháp Hà Nội chuyển sang khung

**Files:**
- Create `js/cs/recursion/frame.js` và `js/cs/recursion/hanoi-view.js`.
- Rewrite `js/cs/recursion.js` (host).
- Modify `js/core/controls.js`: `select`, `checkbox` trả về phần tử `<label>`.

**Interfaces – Produces:**
- `frameLayout(size) → { left, stack, tree }`: mỗi vùng là `{ left, right, top, bottom }`; khung trái 62 %, dải dưới 30 %.
- `treeSlots(steps, depthMax = 5) → { slot: Map(id → x), slots, depth }`: thứ tự giữa (con trái → cha → con phải; nhiều con thì chia đôi danh sách con).
- `writeStack(ctx, region, cs, { card(id) → { text, wait } })` và `writeTree(ctx, region, cs, tree, { node(id) → text, last, t })`.
  - `ctx = { scene, at, texts, nl }`.
  - Thẻ trên cùng là `COLOR.orangeSoft` có vạch `COLOR.orange`.
  - Bước vừa rồi là return: chữ giá trị bay từ nút con lên nút cha (`x → x1`, `y → y1`).
  - Nút base có vòng `COLOR.label` phía sau; nút memo bán kính 0,7×.
- View: `{ id, name, sizes: { label, options, value }, toggle?: { label, value, enabledFor(size) }, code, badges, steps(size, toggle), left(ctx, region, steps, k, cs, anim), card(id, cs), node(id, cs), explain(s, cs, k, steps) → { tag, title, text }, counters(cs, steps, k), summary(cs, steps) }`.
- Host: ô "Thuật toán" (Giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu – theo thứ tự này, mặc định Giai thừa); mỗi view một ô chọn cỡ, chỉ hiện ô của view đang chọn; nút "Chạy hết lời gọi này" nhảy tới bước sau return của thẻ trên cùng.

- [ ] Chuyển phần cọc / đĩa của Tháp Hà Nội hiện có vào `hanoi-view.js`, giữ nguyên hình.
- [ ] `npm test` xanh. Mở `#recursion`, chọn Tháp Hà Nội 3 đĩa bước 8: giống `hinh-3-6-thap-ha-noi.png`. Thử nút "Chạy hết lời gọi này" ở bước 0, giữa chừng và lúc xong.

### Task 3: Giai thừa và Fibonacci (`fact-view.js`, `fib-view.js`)

- [ ] Giai thừa, khung trái là dãy thẻ n … 1:
  - thẻ của lời gọi đang chạy hoặc đang chờ thì sáng `COLOR.orange`;
  - lời gọi đã trả về: thẻ ghi tích riêng (`= 6`) và màu `COLOR.green`.
  - Thẻ ngăn xếp:
    - đang chờ: `fact(3) = 3 × ?`;
    - đã có giá trị con: `fact(3) = 3 × 2 = 6`;
    - trường hợp dừng: `fact(1) = 1 (dừng)`.
- [ ] Fibonacci, khung trái là bảng nhớ F(0) … F(n):
  - ô được điền ở bước `store` (có nhớ) hoặc ở return đầu tiên của fib(k) (không nhớ);
  - bước return `memo`: ô nháy `COLOR.accent`.
  - Thẻ ngăn xếp: `fib(4) = fib(3) + fib(2)`, sau đó `2 + ?`, rồi `2 + 1 = 3`.
  - Bộ đếm: Gọi trùng (call fib(k) mà k đã trả về trước đó; không nhớ) / Lấy từ bảng nhớ (có nhớ).
  - Thẻ giải thích ghi "fib(2) đã tính 3 lần trước đó".
- [ ] Công tắc "Có nhớ" (checkbox) chỉ hiện ở Fibonacci.
- [ ] Bảng so sánh khi xong (spec mục 5.6).
- [ ] Kiểm trên trình duyệt: fact(1), fact(10), fib(10) có và không nhớ, tua lùi, chủ đề tối. Chụp `Documents/bao-cao/hinh/hinh-3-7-fibonacci.png`: ghép 2 ảnh fib(6) không nhớ và có nhớ, khi đã xong.

### Task 4: N quân hậu (`queens-view.js`)

- [ ] Bàn cờ N × N, ô vuông `COLOR.cell` / `COLOR.cellSide` xen kẽ:
  - hậu là hình tròn `COLOR.accentInk` có chữ ♛;
  - ô bị khống chế pha `COLOR.accent` 25 %;
  - ô đang thử viền `COLOR.orange` (khung 4 hình chữ nhật mảnh);
  - bước conflict: hình chữ nhật mảnh màu `COLOR.accent` nối hậu ăn tới ô, bong bóng "bị hậu (r, c) ăn chéo / cùng cột";
  - lời giải: mọi hậu `COLOR.green`.
- [ ] Thẻ ngăn xếp `place(2) · thử cột 3`. Nút cây ghi cột đã đặt. Nhánh quay lui (return false) tô `mixColor(COLOR.accent, COLOR.muted, 0.5)`.
- [ ] Bộ đếm: Lần thử ô, Lần quay lui, Lời giải. Công tắc "Tìm mọi lời giải" chỉ bật được khi N ≤ 6.
- [ ] Đổi thuật toán khi đang chạy: tạm dừng, về bước 0 (Review Focus 4).
- [ ] Kiểm N = 4, 8, mọi lời giải N = 6; chụp `hinh-3-8-n-quan-hau.png` (N = 6, đang quay lui).

### Task 5: Báo cáo và tài liệu

- [ ] Đổi "16 thuật toán" thành "19 thuật toán" (sắp xếp 9, tìm kiếm 2, đệ quy 4, đồ thị 4) ở các chỗ sau:
  - Ch0, Ch1 (mục 1.3.1, Bảng 1.2, mục 1.4), Ch2 mục 2.7, Ch4 mục 4.3, Ch5;
  - KE_HOACH_DSA, PLAN_PHAN_CONG, KIEM_TRA_YEU_CAU, BAN_GIAO_CLAUDE, README, lessons.js.
- [ ] Ch3 mục 3.5: thêm Hình 3.7, 3.8; ảnh Đồ thị lùi thành Hình 3.9. Ch5: bỏ dòng "Fibonacci có nhớ, N quân hậu" khỏi hướng phát triển.
- [ ] `npm test` xanh, grep sạch "16 thuật toán"; đưa A lệnh commit.
