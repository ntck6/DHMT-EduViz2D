# Nhập n và giá trị phần tử – Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Người học tự nhập n, cả dãy, hoặc bấm đúp sửa giá trị từng phần tử ở 4 bài.

**Architecture:** Một module `js/core/value-input.js` gồm hàm thuần (phân tích dãy, kẹp số, khoảng cho nhị phân) và một ô `<input>` HTML nổi trên canvas. `controls.textInput` thêm ô gõ + nút Áp dụng ở bảng điều khiển. Mỗi bài gọi hai thứ này; bấm đúp dùng `createDoubleTap` đã có.

**Tech Stack:** JavaScript ES module, PixiJS (sự kiện chuột), DOM input, node --test.

**Spec:** `Documents/ke-hoach/THIET_KE_NHAP_GIA_TRI.md`

## Global Constraints
- Giá trị Sắp xếp: số nguyên 1–100. Bấm đúp khi n ≤ 64. n tự nhập 2–65.536.
- Tìm nhị phân: a[i] chỉ nhận từ a[i − 1] đến a[i + 1]; ngoài khoảng → từ chối, giữ giá trị cũ, cảnh báo. Dãy chưa tăng dần → từ chối, chỉ vị trí sai đầu tiên.
- Đồ thị: trọng số 1–9; bấm 1 lần vẫn +1.
- Đệ quy: giữ giới hạn cũ (n 1–10, 1–8 đĩa, N 4–8).
- Sửa khi đang chạy → tự về bước 0.
- Enter = lưu, Esc / bấm ra ngoài = bỏ.

## Review Focus
- Đổi sang Bitonic khi n không phải lũy thừa 2 (n tự nhập 20) → không được ném lỗi; làm tròn n + nhắc.
- "Nhập dãy" có chữ, dấu thừa, số thực, rỗng → báo lỗi rõ, không đổi dữ liệu.
- Bấm đúp trên tam giác x khi đang kéo → không mở hai ô nhập chồng nhau.
- Đổi sang nhị phân khi dãy tự nhập chưa sắp → tự sắp + ghi chú (như mẫu "chưa sắp").
- Mở ô nhập rồi đổi bài / đổi cỡ khung → ô nhập đóng, không treo trên trang.

---

### Task 1: Ô nhập chung và hàm thuần
**Files:** Create `js/core/value-input.js`; Modify `js/core/controls.js`; Test `tests/value-input.test.mjs`
**Produces:**
- `parseList(text, { min, max }) → { values: number[] } | { error: string }` – tách theo dấu phẩy / khoảng trắng / chấm phẩy; mỗi mục phải là số nguyên trong [min, max]; ≥ 2 số; lỗi nêu mục sai đầu tiên.
- `parseIntIn(text, min, max) → { value } | { error }`.
- `sortedSlot(values, i) → [lo, hi]` – lo = values[i − 1] (hoặc −∞), hi = values[i + 1] (hoặc +∞).
- `firstDescent(values) → i | −1` – i đầu tiên có values[i] < values[i − 1].
- `openValueInput({ canvas, x, y, value, hint, onCommit(text) → string | null })` – onCommit trả chuỗi lỗi thì giữ ô mở và hiện lỗi; trả null thì đóng. `closeValueInput()`.
- `controls.textInput(label, placeholder, onApply(text) → string | null) → el` – lỗi hiện dưới ô.
- [ ] Test: `parseList('5, 12 8;3', {min:1,max:100})` → `[5,12,8,3]`; `'5, a'` → error chứa "a"; `'5'` → error; `'0, 5'` → error; `'2.5, 3'` → error; `parseIntIn('20', 2, 65536)` → 20; `sortedSlot([1,5,9],1)` → `[1,9]`; `sortedSlot([1,5,9],0)` → `[-Infinity,5]`; `firstDescent([1,3,2])` → 2.
- [ ] Chạy test → đỏ; viết code → xanh; `npm test` xanh.

### Task 2: Sắp xếp
**Files:** Modify `js/cs/sorting.js`
- Số phần tử thêm mục "Tự nhập…" → hiện `textInput` 2–65.536; Bitonic → làm tròn lũy thừa 2 + nhắc.
- `textInput('Nhập dãy', …)` 1–100; Bitonic mà độ dài không phải lũy thừa 2 → từ chối.
- Đổi thuật toán sang Bitonic khi n không phải lũy thừa 2 → `setData(preset, n)` (làm tròn) + nhắc.
- Bấm đúp cột (n ≤ 64) → `openValueInput` 1–100; sửa giữa chừng → về bước 0.
- [ ] Trình duyệt: gõ n = 20, Nhập dãy, bấm đúp, Bitonic với n = 20 không lỗi console.

### Task 3: Tìm kiếm
**Files:** Modify `js/cs/search.js`
- "Tự nhập…" n, "Nhập dãy" 1–999 (máy sinh tới 3n); nhị phân + dãy chưa tăng → từ chối, chỉ `firstDescent`.
- Bấm đúp ô (n ≤ 64) → sửa; nhị phân → kiểm `sortedSlot`, ngoài khoảng → từ chối + câu "Tìm nhị phân cần mảng tăng dần: a[i] phải từ lo đến hi".
- Bấm đúp tam giác hoặc ô "Số cần tìm x" → gõ x 0–1000.
- Đổi sang nhị phân khi dãy chưa sắp → sắp lại + ghi chú (`autoSorted`).
- [ ] Trình duyệt: gõ sai thứ tự bị chặn; x không có → "Không có x".

### Task 4: Đồ thị và Đệ quy
**Files:** Modify `js/cs/graph.js`, `js/cs/graph/net-view.js`, `js/cs/recursion.js`, `js/dsa/cpu/recursion.js`, `js/cs/recursion/queens-view.js`; Test `tests/recursion.test.mjs`
- Đồ thị: bấm đúp số trọng số → gõ 1–9 (lần bấm thứ nhất đã +1 thì trả lại giá trị cũ trước khi mở ô). View nhận `ask(x, y, opts)` từ bài.
- Đệ quy: bấm đúp vùng hình bên trái → gõ n / số đĩa / N trong giới hạn của `view.size.options`; cập nhật ô chọn.
- N quân hậu: `queensSteps(N, { all, first })` – first ≥ 0 thì place(0) chỉ thử cột first. Bấm 1 ô hàng 0 ở bước 0 → đặt / bỏ hậu đầu.
- [ ] Test: `queensSteps(4, { first: 1 })` – mọi bước `try` ở hàng 0 có col 1; tìm được lời giải [1, 3, 0, 2].
- [ ] Trình duyệt: gõ trọng số, gõ n, đặt hậu đầu.

### Task 5: Rà soát, tài liệu
- [ ] `npm test` xanh; console sạch ở 4 bài; ghi sổ; cập nhật BAN_GIAO (số test, tính năng), Ch1 Bảng 1.2 dòng "Chức năng"; đưa lệnh commit tách phần.
