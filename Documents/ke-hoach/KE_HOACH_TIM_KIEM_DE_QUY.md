# Kế hoạch làm: bài Tìm kiếm (tuần tự, nhị phân) và bài Đệ quy (Tháp Hà Nội)

> **Cho người thực hiện:** làm lần lượt Task 1 → 6. Mỗi task kết thúc bằng `npm test` xanh. **Không tự commit** – đưa lệnh PowerShell cho A (trưởng nhóm) chạy.

**Mục tiêu:** thêm 2 bài người học chọn được trong menu: Tìm kiếm (tuần tự, nhị phân) và Đệ quy (Tháp Hà Nội); sửa báo cáo theo.

**Cách làm:** thuật toán viết thành generator từng bước trong `js/dsa/cpu/` (không DOM, kiểm bằng `node --test`), giống `steps.js` của bài Sắp xếp. Mỗi bài trong `js/cs/` chạy hết thuật toán một lần, lưu mọi bước, mỗi bước dựng một cảnh (`createScene`) rồi vẽ bằng `createHybridRenderer({ gpuPart: createNetVPart(...), cpuPart: createCpuPart(...) })` – y như `js/cs/sorting.js`. Khối bo góc dùng chung qua `js/render/block.js` (tách từ `sorting.js`).

**Công nghệ:** JavaScript ES module, thư viện NetV.js (WebGL 2) vẽ hình, Canvas 2D vẽ chữ, PixiJS chỉ cho giao diện; `node --test`.

**Thiết kế:** `Documents/ke-hoach/THIET_KE_TIM_KIEM_DE_QUY.md` (đọc trước).

## Ràng buộc chung

- Mọi hình của dữ liệu vẽ bằng NetV.js (qua cảnh của `hybrid.js`); mọi chữ vẽ bằng Canvas 2D (`texts` của cảnh). PixiJS chỉ: tooltip, nhận chuột, tay nắm kéo.
- Màu lấy từ `COLOR` trong `js/core/theme.js` (đổi chủ đề sáng / tối thì bài được nạp lại).
- Mã giả viết theo quy ước ở đầu `js/dsa/cpu/steps.js` (← để gán, thụt 4 dấu cách, chú thích tiếng Việt sau //).
- Bước có `line` (dòng mã giả, đếm từ 1) và `via` (các dòng đi qua), như `steps.js`.
- Báo cáo: **4 bài, 16 thuật toán** (sắp xếp 9, tìm kiếm 2, đệ quy 1, đồ thị 4: **BFS, DFS, Dijkstra, Prim** – đổi 06/12; bài Đồ thị làm sau kế hoạch này). Không viết các câu cấm trong `BAN_GIAO_CLAUDE.md`.
- Bài Sắp xếp phải trông y như trước sau Task 1.

## Chỗ dễ hỏng (mỗi dòng có test ở task tương ứng)

1. Nhị phân trên mảng **có số trùng**: trả về một chỉ số có giá trị bằng x (Task 2).
2. Số cần tìm **nhỏ hơn mọi số / lớn hơn mọi số / nằm giữa hai số**: kết thúc bằng `miss`, số lần so sánh ≤ ⌊log₂ n⌋ + 1 (Task 2).
3. Chọn nhị phân khi mẫu dữ liệu là **"chưa sắp"**: bài tự sắp mảng và ghi chú "nhị phân cần mảng đã sắp" (Task 4).
4. Tháp Hà Nội **1 đĩa**: đúng 1 lần chuyển, cây có 1 nút (Task 3, Task 5).
5. **Tua ngược** về bước bất kỳ rồi chạy tiếp: cọc / ngăn xếp / ô đúng như khi chạy thẳng (Task 3, Task 4, Task 5 – trạng thái của bước k tính được từ danh sách bước, không phụ thuộc đường đi).

---

### Task 1: Tách khối bo góc ra `js/render/block.js`

**Files:**
- Create: `Source code/js/render/block.js`
- Modify: `Source code/js/cs/sorting.js` (hàm `bar()` trong `buildScene`, khoảng dòng 239–268, và hằng `OV`, `RADIUS_MAX`)
- Test: `Source code/tests/block.test.mjs`

**Interfaces:**
- Produces: `writeBlock(scene, at, b)` trong `block.js`.
  - `at = { nr, nc }` – con trỏ ghi (số chữ nhật, số tròn đã ghi); hàm tăng hai số này.
  - `b = { x0, x1, top0, top1, w, h0, h1, face, side?, depth, radius, arc = 0 }` – mép trái đi từ x0 tới x1, đỉnh khối từ `top0` tới `top1`, cao `h0` → `h1`; `side` mặc định = `face` pha đen 28 %.
  - Ghi đúng các mảnh như `bar()` hiện tại: mép dưới, thân, dải trên, 2 hình tròn góc bán kính `rr + 1`, chồng nhau `OV = 1` px, đặt `scene.circleAfter[nc] = nr − 1`. `depth = 0` hoặc khối quá thấp → 1 hình chữ nhật.
  - Xuất thêm `mixColor(a, b, k)` (đang là `mix` trong `sorting.js`).

- [ ] **Step 1: Viết test** `tests/block.test.mjs`:
  - `writeBlock: khối thường ghi 3 chữ nhật + 2 tròn, tròn vẽ ngay sau chữ nhật cuối của khối` → `at` thành `{ nr: 3, nc: 2 }`, `circleAfter` = `[2, 2]`, bán kính tròn = `rr + 1`.
  - `writeBlock: depth = 0 ghi đúng 1 chữ nhật, không tròn`.
  - `writeBlock: hai khối liên tiếp – tròn của khối 2 có circleAfter = 5`.
  - `writeBlock: mọi mảnh cùng arc và cùng dời x0 → x1`.
- [ ] **Step 2:** `node --test tests/block.test.mjs` → FAIL (chưa có file).
- [ ] **Step 3:** Viết `block.js`; trong `sorting.js` thay thân `bar()` bằng một lời gọi `writeBlock(scene, at, {...})` (giữ nguyên nhánh `!rich` và `rr < 1.5`, hoặc chuyển vào `writeBlock`).
- [ ] **Step 4:** `npm test` → 97 + 4 test xanh. Mở bài Sắp xếp (n = 8 và 65.536), so với `Documents/bao-cao/hinh/hinh-3-3-bubble-doi-cho.png`: không chấm, không hở.

### Task 2: Thuật toán tìm kiếm từng bước `js/dsa/cpu/search.js`

**Files:**
- Create: `Source code/js/dsa/cpu/search.js`
- Test: `Source code/tests/search.test.mjs`

**Interfaces:**
- Produces:
  - `SEARCHES = [{ id: 'sequential', name: 'Tìm kiếm tuần tự', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', sorted: false }, { id: 'binary', name: 'Tìm kiếm nhị phân', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)', sorted: true }]`
  - `CODE.sequential`, `CODE.binary` – mảng dòng mã giả.
  - `STEP_SEARCHES[id](a, x)` – generator, yield:
    `{ t: 'probe', i, line, via?, msg }` (so a[i] với x) · `{ t: 'range', lo, hi, line, via? }` (nhị phân: đoạn còn xét) · `{ t: 'found', i, line }` · `{ t: 'miss', line }`.
  - `worstCompares(id, n)` → `n` hoặc `Math.floor(Math.log2(n)) + 1`.

Mã giả:

```
sequentialSearch(a, x):
    for i ← 0 to n − 1:
        if a[i] = x: return i
    return −1                              // không có x

binarySearch(a, x):                         // a đã sắp tăng dần
    lo ← 0, hi ← n − 1
    while lo ≤ hi:
        mid ← ⌊(lo + hi) / 2⌋
        if a[mid] = x: return mid
        if a[mid] < x: lo ← mid + 1        // bỏ nửa trái
        else: hi ← mid − 1                 // bỏ nửa phải
    return −1                              // không có x
```

- [ ] **Step 1: Viết test** `tests/search.test.mjs`:
  - `tuần tự: tìm thấy ở vị trí đầu tiên có x; số bước probe = vị trí + 1`.
  - `tuần tự: không có x → n lần probe rồi miss`.
  - `nhị phân: so với bản chạy nhanh trên 200 mảng ngẫu nhiên đã sắp (n 1…300), cả x có và không có` – `found.i` có `a[i] = x`; `miss` khi x không có.
  - `nhị phân: số probe ≤ worstCompares('binary', n)` với x nhỏ hơn min, lớn hơn max, nằm giữa hai số (Chỗ dễ hỏng 2).
  - `nhị phân: mảng có số trùng → a[found.i] = x` (Chỗ dễ hỏng 1).
  - `mỗi bước range có lo ≤ mid ≤ hi của probe kế tiếp; đoạn chỉ co lại`.
  - `mỗi dòng mã giả được đi qua (line hoặc via) ít nhất một lần trên tập test` – như test tương ứng của `sort.test.mjs`.
  - `msg của probe nói đúng a[i] và x` (ví dụ chứa `a[4] = 9` và `16`).
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** viết `search.js`. `msg` dạng `a[mid] = 9 < 16 → bỏ nửa trái`.
- [ ] **Step 4:** `npm test` xanh.

### Task 3: Tháp Hà Nội từng bước `js/dsa/cpu/hanoi.js`

**Files:**
- Create: `Source code/js/dsa/cpu/hanoi.js`
- Test: `Source code/tests/hanoi.test.mjs`

**Interfaces:**
- Produces:
  - `CODE.hanoi` – 5 dòng như trong file thiết kế mục 6.
  - `hanoiSteps(n, from = 'A', to = 'C', via = 'B')` – generator, yield:
    `{ t: 'call', id, parent, n, from, to, via, depth, line }` (id: số thứ tự lời gọi từ 0, parent: id cha hoặc −1) · `{ t: 'base', id, line: 2 }` (n = 0, trả về ngay) · `{ t: 'move', id, disk, from, to, line: 4, msg }` · `{ t: 'return', id, depth, line }`.
  - `hanoiState(steps, k)` → `{ pegs: { A: [..], B: [..], C: [..] }, stack: [id…], done: Set(id), moves }` – trạng thái sau bước k, tính lại từ đầu (đĩa ghi bằng cỡ, cọc liệt kê từ đáy lên).

- [ ] **Step 1: Viết test** `tests/hanoi.test.mjs`:
  - `n = 1…8: đúng 2ⁿ − 1 bước move`.
  - `mọi move hợp lệ: lấy đĩa trên cùng, không đặt đĩa lớn lên đĩa nhỏ; cuối cùng mọi đĩa ở C` (dùng `hanoiState`).
  - `call và return cân nhau; độ sâu lớn nhất = n`.
  - `n = 1: 1 move, 1 lời gọi có đĩa (n = 1)` (Chỗ dễ hỏng 4).
  - `hanoiState(steps, k) cho cùng kết quả khi tính thẳng từ 0 hay sau khi đã tính k + 5 rồi lùi` (Chỗ dễ hỏng 5).
  - `move nằm ở dòng có "chuyển"; call đệ quy ở dòng có "hanoi(n − 1"`.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** viết `hanoi.js`.
- [ ] **Step 4:** `npm test` xanh.

### Task 4: Bài Tìm kiếm `js/cs/search.js`

**Files:**
- Modify (viết lại, bỏ placeholder): `Source code/js/cs/search.js`
- Modify: `Source code/js/lessons.js` (bài `search`: `title: 'Tìm kiếm'`, `summary: 'Tuần tự, nhị phân'`, `status: 'done'`, `task` mới)

**Interfaces:**
- Consumes: `SEARCHES`, `CODE`, `STEP_SEARCHES`, `worstCompares` (Task 2); `writeBlock`, `mixColor` (Task 1); `createScene`, `writeRectMark`, `createHybridRenderer` (`hybrid.js`); `createPlayback`, `panel`, `controls`, `setCaption` (như `sorting.js`).
- Produces: `export function mount(context)` cùng chữ ký với `sorting.js` (`{ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }`), trả về `{ update(dt), resize(w, h), destroy() }`.

- [ ] **Step 1:** Bảng điều khiển: ô chọn thuật toán (2); số phần tử {8, 16, 32, 64, 128, 256, 1.024, 4.096, 16.384, 65.536}; mẫu dữ liệu: ngẫu nhiên đã sắp, cách đều, nhiều số trùng, chưa sắp; nút "Số có trong mảng", "Số không có"; Play / Tiếp / Lùi / Làm lại + tốc độ (`createPlayback`, `speed: { min: 0.25, max: 256 }`).
- [ ] **Step 2:** Chọn nhị phân khi mẫu là "chưa sắp" → sắp mảng, `panel.explain({ tag: 'Lưu ý', text: 'Tìm kiếm nhị phân cần mảng đã sắp, bài đã sắp lại mảng.' })` (Chỗ dễ hỏng 3).
- [ ] **Step 3:** `buildScene(k)` dựng cảnh từ bước k (không phụ thuộc bước trước – Chỗ dễ hỏng 5): ≤ 64 ô vẽ khối có số trong ô và chỉ số dưới ô; nhiều hơn vẽ cột mảnh không chữ. Ô đang dò nhấc lên 12 px, màu `COLOR.orange`; ô ngoài [lo..hi] pha `COLOR.muted` 65 % và hạ 6 px; tìm thấy: ô màu `COLOR.green`, nảy (`arc`); viên nhãn i (tuần tự) hoặc lo / mid / hi (nhị phân) và ngoặc [lo..hi] dưới mảng; bong bóng so sánh trên ô đang dò (chữ `msg` của bước, `box.tail = true`).
- [ ] **Step 4:** Tam giác dưới mảng (PixiJS, n ≤ 128) kéo được để chọn x – dùng `core/drag.js` như Bài mẫu; thả thì chạy lại từ bước 0.
- [ ] **Step 5:** Panel: `badges` (trung bình, xấu nhất, bộ nhớ, "cần mảng đã sắp"), `code`, `line`/`via`, `vars` (i hoặc lo, mid, hi, x), `counters({ 'So sánh': c, 'Xấu nhất': worstCompares(id, n) })`, `timeline`, `setCaption('Nhị phân · n = 32 · bước 3/5: a[7] = 40 > 25 → bỏ nửa phải')`.
- [ ] **Step 6:** `npm test` xanh; mở `#search` trong trình duyệt: chạy cả 2 thuật toán với n = 8, 64, 65.536; tua lùi giữa chừng; đổi chủ đề tối; không có lỗi console. Chụp `Documents/bao-cao/hinh/hinh-3-5-tim-kiem.png` (nhị phân, n = 32, đang giữa chừng).

### Task 5: Bài Đệ quy `js/cs/recursion.js`

**Files:**
- Create: `Source code/js/cs/recursion.js`
- Modify: `Source code/js/lessons.js` – thêm sau bài `search`: `{ id: 'recursion', group: 'Giải thuật', title: 'Đệ quy', icon: 'tower', summary: 'Tháp Hà Nội', owner: 'A', status: 'done', task: '…', load: () => import('./cs/recursion.js') }`
- Modify: `Source code/js/core/icons.js` – thêm `tower` (3 cọc + 2 đĩa, nét như các biểu tượng khác)

**Interfaces:**
- Consumes: `CODE.hanoi`, `hanoiSteps`, `hanoiState` (Task 3); `writeBlock` (Task 1); bộ vẽ như Task 4.
- Produces: `mount(context)` như Task 4.

- [ ] **Step 1:** Bảng điều khiển: số đĩa 1–8 (mặc định 3); Play / Tiếp / Lùi / Làm lại + tốc độ (max 64).
- [ ] **Step 2:** Bố cục khung: trái 62 % là 3 cọc A, B, C (đế + cọc là khối xám `COLOR.axis`), phải 38 % là ngăn xếp lời gọi, dải dưới cao 30 % là cây đệ quy.
- [ ] **Step 3:** `buildScene(k)` từ `hanoiState(steps, k)`: đĩa là khối (`writeBlock`), rộng từ 30 % đến 90 % bề rộng cọc theo cỡ, màu theo cỡ (thang từ `COLOR.accent` tới `COLOR.green`). Bước `move`: đĩa đi từ cọc cũ sang cọc mới với `arc` = chiều cao cọc + 20 px (nhấc, trượt, hạ).
- [ ] **Step 4:** Ngăn xếp: mỗi lời gọi trên `stack` là một thẻ (khối phẳng `depth = 0`) có chữ `hanoi(2, A→B qua C)`; thẻ trên cùng màu `COLOR.orangeSoft`, viền đậm; bước `call` thẻ mới rơi vào (y0 phía trên → y1), `return` thẻ rút ra.
- [ ] **Step 5:** Cây: nút tròn mỗi lời gọi có n ≥ 1, nối nút cha bằng cạnh (`writeLinkMark`); đang chạy `COLOR.orange`, đã xong `COLOR.green`, chưa tới `COLOR.muted`; từ 6 đĩa trở lên chỉ vẽ lời gọi có độ sâu ≤ 5; nhãn `n` trong nút khi bán kính ≥ 8 px.
- [ ] **Step 6:** Panel: `badges([['Số lần chuyển', '2ⁿ − 1'], ['Thời gian', 'O(2ⁿ)'], ['Bộ nhớ', 'O(n) ngăn xếp']])`, `code(CODE.hanoi)`, `line`, `vars({ n, from, to, via })`, `counters({ 'Lần chuyển': m, 'Tổng': 2ⁿ − 1, 'Độ sâu': d })`, `explain` theo loại bước (gọi / trường hợp dừng / chuyển / trả về), `timeline`, `setCaption`.
- [ ] **Step 7:** `npm test` xanh; mở `#recursion`: 1, 3, 8 đĩa; tua lùi; chủ đề tối; không lỗi console. Chụp `Documents/bao-cao/hinh/hinh-3-6-thap-ha-noi.png` (3 đĩa, đang ở độ sâu 3).

### Task 6: Sửa báo cáo và tài liệu

**Files:** `Documents/bao-cao/Ch0…Ch5`, `Documents/ke-hoach/KE_HOACH_DSA.md`, `PLAN_PHAN_CONG.md`, `KIEM_TRA_YEU_CAU.md`, `BAN_GIAO_CLAUDE.md`.

- [ ] **Step 1:** Thay "3 bài / 19 thuật toán / tìm kiếm hàng loạt (6)" → "4 bài / 16 thuật toán / tìm kiếm (tuần tự, nhị phân) / đệ quy (Tháp Hà Nội)" ở: Ch0 tóm tắt; Ch1 1.4 mục 2, 4 và Bảng 1.2 (dòng "Chọn bài, thuật toán"); Ch2 2.7; Ch4 4.3 (thêm dòng `js/dsa/cpu/search.js`, `hanoi.js`, `js/render/block.js`, `js/cs/recursion.js`); Ch5 (thêm nhảy bước, mũ, nội suy, băm, A*, Bellman–Ford, Floyd–Warshall vào hướng phát triển). Mọi chỗ ghi 4 thuật toán đồ thị đổi thành BFS, DFS, Dijkstra, Prim.
- [ ] **Step 2:** Ch3 mục 3.5: thêm Hình 3.5 (tìm kiếm), Hình 3.6 (Tháp Hà Nội) kèm chú thích "Nguồn: ảnh chụp ứng dụng EduViz2D của nhóm"; dòng ảnh đồ thị đổi thành Hình 3.7. Nêu ngắn: cây đệ quy dùng cạnh của NetV.js (nút tròn nối cạnh), cùng kiểu hình với [3, Hình 1, tr. 3].
- [ ] **Step 3:** Kế hoạch, phân công, bàn giao, kiểm tra yêu cầu: cập nhật trạng thái 2 bài, số test.
- [ ] **Step 4:** `grep` lại "19 thuật toán", "hàng loạt", "6 thuật toán" trong `Documents/` và `BAN_GIAO_CLAUDE.md` → không còn (trừ chỗ ghi lịch sử đổi hướng).
- [ ] **Step 5:** Đưa A lệnh commit (PowerShell, here-string, dòng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`).
