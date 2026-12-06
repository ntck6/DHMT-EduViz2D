# Bàn giao cho phiên Claude tiếp theo – EduViz2D

Viết ngày 04/12/2026, sửa ngày 05/12/2026 (dùng thư viện NetV.js, bỏ `gpuShare`). Đọc file này trước, rồi đọc `Documents/ke-hoach/KE_HOACH.md` (kế hoạch, lịch, chia việc) và `Documents/ke-hoach/THIET_KE_BAI_HOC.md` (quyết định của 4 bài).

---

## 0. Quy tắc làm việc với người dùng (bắt buộc)

| Quy tắc | Chi tiết |
|---|---|
| Ngôn ngữ | Trả lời **tiếng Việt**, câu đơn giản, dùng **bảng**. Người dùng mới học HTML5/WebGL. |
| Git | **Không tự commit, không tự push.** Soạn lệnh PowerShell cho người dùng tự chạy, mỗi lệnh một khối code riêng. Lời nhắn commit bằng tiếng Anh, dùng here-string `@' ... '@` (dòng `'@` sát lề trái), kết thúc bằng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Nhánh làm việc: `TaiLe`, remote `origin` (github.com/ntck6/DHMT-EduViz2D). |
| Trước khi sửa lớn | Liệt kê sẽ sửa gì trước. |
| Kiểm chứng | Số liệu, trích dẫn bài báo phải kiểm từ PDF trong `Reference/`; cái nào chưa kiểm ghi **"chưa kiểm"**. |
| Riêng tư | Không đưa email hay thông tin cá nhân của người dùng ra dịch vụ ngoài. |
| Không được nói | "Lai nhanh hơn GPU thuần" (app không có GPU thuần). "Cải tiến thuật toán" (nhóm dùng thư viện NetV.js; phần tự viết là nạp từng bước và chuyển động, không phải cải tiến thuật toán). "Stardust là bài GPU mới nhất" (GraphWaGu 2022 mới hơn). "NetV.js nhanh hơn Stardust ở mọi cỡ" (Hình 6 của [3]: cùng cỡ thì Stardust cao fps hơn). "Bài NetV.js viết về WebGL 2/instancing" (chỉ có trong mã nguồn). "NetV.js là thư viện vẽ lai" (bài [3] không có chữ hybrid; phần CPU chỉ là plugin nhãn). "NetV.js nhanh hơn PixiJS" (chưa đo). |

---

## 1. Đồ án là gì

- Môn Đồ họa máy tính, đề tài: **"Xây dựng ứng dụng 2D (tĩnh và động) dựa vào HTML5 + WebGL hỗ trợ giáo dục"**.
- Tên app: **EduViz2D**. Nhóm 3 người: **A** (trưởng nhóm, là người dùng; nhận phần việc nặng nhất), **B**, **C**.
- **Hạn nộp: T5 10/12/2026.** Quy định nộp: `Documents/yeu-cau/REGULATION.md`. Mẫu báo cáo: `FORMAT_PRESENTATION.md`, `MANUAL_FAULT.md`.

**Phần mềm:** dạy 19 thuật toán DSA bằng hoạt cảnh, gồm 4 bài (đổi ngày 06/12):

| Bài | Thuật toán | Trạng thái |
|---|---|---|
| Sắp xếp | 9 thuật toán | ✅ xong, dùng bộ vẽ lai |
| Tìm kiếm | 2: tuần tự, nhị phân (`js/dsa/cpu/search.js`, `js/cs/search.js`) | ✅ xong 06/12 |
| Đệ quy | 4 thuật toán từ dễ đến khó: giai thừa n!, Fibonacci (công tắc "Có nhớ"), Tháp Hà Nội, N quân hậu (quay lui); chung khung ngăn xếp lời gọi + cây đệ quy (`js/dsa/cpu/recursion.js`, `hanoi.js`; `js/cs/recursion.js`, `js/cs/recursion/`) | ✅ xong 06/12 |
| Đồ thị | 4: BFS, DFS, Dijkstra, Prim | ✅ `js/cs/graph.js` + `js/cs/graph/` (lưới, đồ thị nhỏ, khung hàng đợi / ngăn xếp / heap); Hình 3.9–3.10 |

- **Thuật toán chạy trên CPU.** Phần nghiên cứu là **cách vẽ** hoạt cảnh (rendering), không phải thuật toán.

---

## 2. Hướng đã chốt (01–05/12/2026), đừng mở lại

1. **Pipeline:** chỉ một nguồn là [6] **Parisi 2014, chương 2**, gồm 8 bước: canvas → context → viewport → buffer → ma trận → shader → tham số shader → vẽ. Thêm vòng lặp requestAnimationFrame (chương 5) và Canvas 2D (chương 7). Sách là 3D nhưng pipeline WebGL dùng chung; Hình 2-1 của sách vẽ một hình vuông 2D. Trong báo cáo viết "áp dụng cho 2D".
2. **Ch2** chỉ bàn **số liệu** của các bài: [1] D3 → [2] Stardust → [3] NetV.js → [4] GraphWaGu → [5] Sengupta.
3. **Ch3** chỉ trình bày **[3] NetV.js** (đổi từ Stardust ngày 04/12/2026 theo yêu cầu người dùng). **Stardust [2] chỉ còn dùng để so số liệu ở Ch2**, cùng cách đo mục 6.1 cho Ch4.
4. **Phần mềm chỉ có MỘT bộ vẽ lai** theo NetV.js. **Từ 05/12/2026 dùng thư viện NetV.js** (`Source code/lib/netv.min.js`, MIT, bản 1.2.0-alpha.0 nhánh `dev`) theo yêu cầu người dùng; **bỏ tham số `gpuShare`**:
   - NetV.js (WebGL 2) vẽ **mọi** mark; Canvas 2D vẽ **chữ** (dựa vào cách chia việc của [3] mục 3.2.5 – nhãn là plugin SVG – và [2] mục 3; hai bài không dùng chữ "lai", đó là cách nhóm gọi);
   - **Không có** bộ vẽ CPU riêng hay GPU riêng; mốc CPU (D3-Canvas) và WebGL 1 (Stardust) lấy từ số liệu [3] Hình 6 ở Ch2, không đo lại.
   - Code WebGL tự viết cũ (`gpu-part.js`, `gl-layer.js`, `webgl/`, `splitMarks`, uniform `uT`) **đã xóa** ngày 05/12.
5. Code cũ của hướng "sắp xếp lai" (GPUTeraSort, bitonic, k-way merge) **đã gỡ hết** ở commit a394686.

### Tài liệu tham khảo (6, PDF trong `Reference/`, xếp theo năm)

| Số | File | Bài | Dùng ở |
|---|---|---|---|
| [1] | `Bostock-Ogievetsky-Heer-2011.pdf` | D3, IEEE TVCG 2011, DOI 10.1109/TVCG.2011.185 | Ch2 (CPU) |
| [2] | `Ren-Lee-Hollerer-2017.pdf` | Stardust, EuroVis 2017 / CGF 36(3), DOI 10.1111/cgf.13178 | Ch2 (số liệu), Ch4 (cách đo) |
| [3] | `Han-et-al-2021.pdf` | **NetV.js ★**, Visual Informatics 5(1): 61–66, 2021, DOI 10.1016/j.visinf.2021.01.002 | Ch2, **Ch3**, **Ch4** |
| [4] | `Dyken-et-al-2022.pdf` | GraphWaGu, EGPGV 2022, DOI 10.2312/pgv.20221067 | Ch2 (GPU mới, WebGPU) |
| [5] | `Sengupta-et-al-2025.pdf` | IMC '25, DOI 10.1145/3730567.3764504 (do Tài Lê tìm) | Ch2 (đo WebGL và WebGPU) |
| [6] | `Parisi-2014.pdf` | *Programming 3D Applications with HTML5 and WebGL* | Ch1, Ch3 (pipeline) |

Danh sách đầy đủ và bảng ánh xạ mục: `Documents/bao-cao/Tai lieu tham khao.md`. Số cũ trước 04/12: [3] GraphWaGu, [4] Sengupta, [5] Parisi – đã đánh số lại ở mọi file báo cáo và kế hoạch (trừ `KIEM_TRA_YEU_CAU.md`, file cũ theo danh sách đã bỏ).

### Số liệu đã kiểm từ PDF

| Bài | Số liệu |
|---|---|
| [2] | So với Canvas, D3, Vega: khung đầu nhanh khoảng **2×**, các khung sau nhanh **10–100×**; khởi tạo **chậm hơn** khi n nhỏ (mục 6.2, Hình 7, trang 8–9). Đồ thị lực: 60 fps so với 1,6 fps (mục 5.4). Cách đo: rAF, trung bình 30 khung, 10 lần chạy, n = 100…1M (mục 6.1, trang 8). D3 chỉ chạy kịp khoảng 2.000 điểm (mục 1). Shader kiểu WebGL 1 (`attribute`), **chép mỗi mark thành nhiều đỉnh kèm `emitIndex`** vì WebGL không có geometry shader (mục 4, Hình 3-6, trang 5–6); không dùng instancing. |
| [3] | Mục 5, Hình 6 (trang 5): GTX 1060, màn 144 Hz, số cạnh = 20 × số nút; so với D3-SVG, D3-Canvas, Cytoscape.js, Sigma.js, Stardust.js. Số đọc trên hình (xấp xỉ): 5.000 nút – Stardust ~64, NetV ~47, D3-Canvas ~23 fps; 10.000 nút – ~33 (điểm cuối của Stardust), ~21, ~11; 50.000 nút / 1M cạnh – NetV ~3 fps. **Ở cùng cỡ, Stardust có fps cao hơn NetV**; NetV chỉ hơn ở quy mô. Mốc tương tác: 30 fps với >100.000 phần tử (R2, mục 3.1). Nhãn bằng SVG cho ít phần tử (mục 3.2.5). Cập nhật buffer bị động (mục 3.2.2). Bài có nhắc PixiJS (mục 2) nhưng **không nhắc WebGL 2 hay instancing** – hai ý này chỉ thấy trong **mã nguồn** (nhánh `dev`: `getContext('webgl2')`, `#version 300 es`, `vertexAttribDivisor`, `drawArraysInstanced(TRIANGLE_STRIP, 0, 4, n)`). Mâu thuẫn nhỏ: văn bản mục 5 nói D3-Canvas tới 100.000 phần tử, Hình 6 vẽ tới 20.000 nút – trích theo hình. |
| [4] | Vẽ nhanh hơn thư viện xếp thứ hai (NetV.js) **4×** ở 100k nút và 2M cạnh (NetV ~3 fps); Stardust ngang GraphWaGu tới 10.000 nút / 200.000 cạnh (giới hạn của Stardust); bố cục tính bằng compute shader WebGPU. |
| [5] | WebGL nhanh hơn WebGPU **>25%** khi dữ liệu nhỏ (thời gian khởi tạo WebGPU gấp đôi); CPU tốt hơn GPU khi dữ liệu nhỏ. |

---

## 3. Lấy gì từ NetV.js, và nằm ở đâu trong code

- Nhóm **dùng thư viện NetV.js** để vẽ hình (yêu cầu Ch4 của thầy: "tận dụng source code có sẵn và tự viết"). `lib/` có `pixi.min.js` (giao diện) và `netv.min.js` + `netv.LICENSE`.
- Ghi chú nguồn **(N1)–(N5)** nằm ở đầu `js/render/netv-part.js` (N1–N3), `hybrid.js` (N4, N5), `cpu-part.js` (N4).

| Mã | Chỗ trong [3] (trang theo file PDF) | Ý | Trong app |
|---|---|---|---|
| N1 | Mục 3.2.2 (tr.3) | Rendering Engine: kiểu, vị trí → biến shader → buffer WebGL → GPU vẽ | bên trong thư viện; `netv-part.js` chỉ đưa dữ liệu vào |
| N2 | Mục 3.2.2 (tr.3) | Cập nhật buffer bị động | thư viện ghi lại buffer lúc vẽ; nhóm chỉ gọi `upload()` khi cảnh đổi, và chỉ sửa phần tử đổi |
| N3 | **Mã nguồn** `renderer/` (bài không ghi) | WebGL 2, hình chữ nhật mẫu, `vertexAttribDivisor`, một `drawArraysInstanced` mỗi loại, fragment cắt hình | bên trong thư viện (C đọc để viết Ch3) |
| N4 | Mục 3.2.5 (tr.4) | WebGL vẽ nút/cạnh, nhãn bằng SVG (CPU) cho ít phần tử | `hybrid.js` `draw()`: NetV.js vẽ trước, `cpu-part.js` vẽ chữ chồng lên |
| N5 | Mục 5, Hình 6 (tr.4–5) | Đo fps theo số phần tử | `hybrid.js` `times()`; Ch4 làm lại Hình 6. Cách lấy trung bình theo [2] mục 6.1 vì [3] không ghi số lần chạy |

**Nhóm tự viết (không có trong thư viện):**
- đổi bước thuật toán thành cảnh (`MARK_FLOATS`), đổi cảnh thành nút / cạnh của NetV.js;
- mỗi bước chỉ sửa phần tử đổi (`node.fill`, `node.position`…); đổi hơn 1/4 thì `netv.data()` lại;
- chuyển động: CPU tính vị trí các hình đang trượt mỗi khung (thư viện không nội suy trên GPU);
- lớp chữ Canvas 2D (thay SVG); đo riêng phần NetV.js bằng `gl.finish()` (qua `netv.$_renderer.gl`, thuộc tính nội bộ).

**Giới hạn thư viện đã gặp (05/12):**
- không đổi kích thước được → `netv-part.js` tạo lại NetV.js khi khung đổi cỡ;
- không cho truyền tùy chọn context → bọc `getContext` lúc tạo để thêm `preserveDrawingBuffer` (cho Xuất PNG / Quay video);
- **hình hẹp dưới khoảng 0,5 điểm ảnh bị bỏ mất** (16.384 cột trở lên không hiện gì) → nâng kích thước tối thiểu lên 1 điểm ảnh (`MIN_SIZE`);
- cạnh luôn nối hai nút → cạnh trong cảnh nối hai hình tròn theo chỉ số.

**Nhóm không dùng:** chọn phần tử bằng canvas ẩn (mục 3.2.3, nhóm dùng PixiJS ở trên cùng), kéo / phóng to của NetV.js, plugin bố cục và chọn vùng.

**Câu mẫu cho Ch3/Ch4:**
> "Nhóm dùng thư viện NetV.js của tác giả [3] để vẽ các phần tử bằng WebGL 2 và vẽ chữ bằng Canvas 2D theo cách chia việc của [2, mục 3] và [3, mục 3.2.5]; nhóm tự viết phần đổi từng bước thuật toán thành dữ liệu của thư viện (chỉ sửa phần tử thay đổi) và chuyển động."

**Vòng lặp:** chạy bằng ticker của PixiJS (`main.js`), bên trong ticker dùng requestAnimationFrame. Khi viết báo cáo phải ghi đúng như vậy.

---

## 4. Cấu trúc code (`Source code/`)

| Đường dẫn | Vai trò |
|---|---|
| `index.html`, `serve.py` | Chạy bằng `python serve.py` hoặc preview `eduviz2d` (cổng 5173, khai báo trong `.claude/launch.json` ở thư mục gốc Project) |
| `js/main.js` | Khởi động PixiJS, menu bài, ticker; `addNetVLayer()` và `add2DLayer()` truyền vào `mount(context)` của mỗi bài (tên `createNetVLayer`, `create2DLayer`) |
| `js/lessons.js` | Danh sách bài: `status: 'done' \| 'todo'`. cả 4 bài = done |
| `lib/netv.min.js` | Thư viện NetV.js (UMD, gán `window.NetV`), nạp bằng thẻ `<script>` trong `index.html` |
| `js/render/hybrid.js` | **Bộ vẽ lai.** `MARK_FLOATS` (rects 12, circles 10, links 7; thêm h0 và arc để mọc / nảy), `createScene`, `writeRectMark`/`writeCircleMark`/`writeLinkMark`, `markCounts`, `createHybridRenderer({gpuPart, cpuPart})` → `{setScene(scene, counts), draw(t), times(), destroy()}` |
| `js/render/netv-part.js` | `createNetVPart(layer)` → `{upload, draw(t), finish, destroy}`. Tạo / tạo lại NetV.js, `netv.data()` hoặc chỉ sửa phần tử đổi, dời hình đang trượt |
| `js/render/cpu-part.js` | `createCpuPart(ctx)` → `{draw(texts, t), destroy}`. Định dạng chữ: `{x, y, x1?, y1?, text, color, size, align, baseline, font:'mono'\|'label', weight, alpha}` |
| `js/core/netv-layer.js` | Thẻ `<div class="netv-layer">` chứa NetV.js, dưới cùng, `pointer-events: none` |
| `js/core/canvas2d-layer.js` | Canvas 2D chữ, giữa `<div>` NetV.js và canvas PixiJS |
| `js/cs/sorting.js` | **Bài mẫu dùng bộ vẽ lai**: `buildScene()` → `renderer.setScene`; `update(dt)` gọi `renderer.draw(slideT())`; dòng "NetV.js (WebGL 2) vẽ n cột · Canvas 2D vẽ chữ" và thời gian ms |
| `js/cs/search.js`, `js/cs/graph.js` | File khung. Phần chú thích đầu file mô tả thiết kế cần làm (giao diện, định dạng bước `yield`) |
| `js/core/value-input.js` | Người học tự nhập dữ liệu: `parseIntIn`, `parseList`, `sortedSlot`, `firstDescent` (hàm thuần, có test); `openValueInput` (ô `<input>` nổi trên canvas, Enter lưu, Esc / bấm ngoài bỏ). `controls.textInput` = ô gõ + nút Áp dụng |
| `js/dsa/cpu/sort.js`, `steps.js`, `heap.js` | Thuật toán sắp xếp (bản nhanh + bản từng bước + mã giả), heap |
| `js/_template/lesson-template.js` | Bài mẫu, mở bằng `?dev#template` |
| `benchmark/env.js` | Chỉ có thông tin môi trường; **trang đo chưa làm** |
| `tests/` | `npm test` (node --test): **152/152 đạt** (06/12/2026); `netv-part.test.mjs` dùng lớp NetV giả |

**Khung vẽ (từ dưới lên):** `<div>` NetV.js (WebGL 2, mọi hình) · Canvas 2D (chữ) · PixiJS (trên, tooltip, tay nắm kéo-thả, nhận chuột).

**Đã kiểm trên trình duyệt (05/12, khung xem của Claude, chưa đo đúng cách):**
- Bài Sắp xếp vẽ bằng NetV.js, không lỗi console; đổi cỡ khung vẽ lại đúng; canvas NetV.js có `preserveDrawingBuffer` nên Xuất PNG có hình.
- 1.024 – 65.536 cột đều hiện đủ (sau khi nâng hình hẹp lên 1 điểm ảnh).
- 65.536 cột: nạp cảnh lần đầu ~550 ms; mỗi bước ~5 ms; mỗi khung ~2–5 ms.
- Số 02/12 (45,8 ms so với 0,8 ms) là của code tự viết cũ, **không dùng nữa**.
- Chưa thử: màn hình DPR 2 (NetV.js tự nhân `devicePixelRatio`), máy thứ 2, màn hình nhỏ hơn 1280 px cho bài Đồ thị.

---

## 5. Thư mục khác

| Thư mục | Nội dung |
|---|---|
| `Documents/bao-cao/` | `Ch0`–`Ch5`, `Tai lieu tham khao.md`: đã có khung theo mẫu của thầy, **chưa viết nội dung** (trừ số liệu Ch2 đã kiểm) |
| `Documents/ke-hoach/` | `KE_HOACH.md` (việc còn lại theo ngày và người, trạng thái báo cáo, G1–G4), `THIET_KE_BAI_HOC.md` (quyết định của 4 bài và phần tự nhập), `KIEM_TRA_YEU_CAU.md` (đối chiếu yêu cầu) |
| `Data/` | Chỗ chứa CSV đo (`render/`) và ảnh chụp (`screenshots/`); hiện chưa có dữ liệu |
| `Slide/`, `Video clip/` | Chỉ có README; slide cũ đã xóa (lấy lại được từ git) |
| `BTLopNha/`, `Personal Information/`, `Doc/` | Theo REGULATION; chưa làm |

---

## 6. Trạng thái git

- Nhánh `TaiLe`. Commit mới nhất: **a394686** "Switch to hybrid CPU+GPU rendering after Stardust and clean up the old direction" (người dùng đã push).
- **Chưa commit (04–05/12):** (1) đổi bài cải tiến từ Stardust sang NetV.js – đánh số lại tài liệu, thêm `Reference/Han-et-al-2021.pdf`, sửa Ch0–Ch5; (2) dùng thư viện NetV.js, bỏ `gpuShare`, xóa code WebGL tự viết, thêm `lib/netv.*`, `netv-layer.js`, `netv-part.js`, test mới, sửa tài liệu. Lệnh commit đưa cho người dùng cuối phiên 05/12.

---

## 7. Việc còn lại (theo lịch trong KE_HOACH.md)

| Ưu tiên | Việc | Người | Hạn |
|---|---|---|---|
| 1 | ✅ Bài Tìm kiếm (tuần tự, nhị phân) và bài Đệ quy (Tháp Hà Nội), 121 test – xong 06/12; Đệ quy mở rộng lên 4 thuật toán (thêm giai thừa, Fibonacci, N quân hậu), 131 test, Hình 3.7–3.8 | A | – |
| 2 | `js/dsa/cpu/graph.js`: BFS, DFS, Dijkstra, Prim; `gridToGraph`; kèm test | A | CN 6/12 – T2 7/12 |
| 3 | ✅ Bài Đồ thị (BFS, DFS, Dijkstra, Prim; lưới + đồ thị nhỏ), 145 test, Hình 3.9–3.10 – xong 06/12 | A | – |
| 3b | ✅ Tự nhập dữ liệu ở 4 bài (Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 5): n tự nhập, Nhập dãy, bấm đúp sửa phần tử; tìm nhị phân chặn giá trị sai thứ tự; gõ trọng số cạnh; gõ n / số đĩa / N, đặt sẵn hậu đầu; 151 test – xong 06/12 | A | – |
| 3c | ✅ Mã giả viết đầy đủ theo kiểu giáo trình (mỗi dòng một lệnh; N quân hậu có `safe()`, đồ thị có `đường(t)`, Fibonacci có nhớ có hàm bọc); chú thích hiện ở hàng riêng dưới lệnh; sửa vẽ: quân hậu, nhãn i / j, bong bóng, cây đệ quy nhỏ; 152 test – xong 06/12 | A | – |
| 4 | Trang đo `benchmark/` theo [2] mục 6.1 và [3] mục 5 (đồ thị: số cạnh = 20 × số nút, 1.000 … 50.000 nút như [3] Hình 6): 3 cảnh (cột, ô mảng, nút/cạnh) × n = 10²…10⁶; đo khởi tạo, nạp một bước (sửa từng phần tử / `netv.data()`), mỗi khung; trung bình 30 khung × 10 lần; đo bằng `performance.now()` + `gl.finish()` (fps bị chặn ở 60); xuất CSV vào `Data/render/` | B | T7 5/12; đo 2 máy CN 6/12 |
| 5 | Rà `netv-part.js` và mã nguồn shader NetV.js; thử hình tròn và cạnh với n lớn (50.000 nút / 1 triệu cạnh); thử máy thứ 2 | C | T6 4/12 – CN 6/12 |
| 6 | Báo cáo: Ch1, Ch2 §2.1, 2.2, 2.6, 2.7, Ch5 (A) · Ch2 §2.3, 2.4, **Ch3 (NetV.js), Ch4** (B) · Ch2 §2.5, Ch3 phần shader (C) | cả nhóm | T2–T3 7–8/12 |
| 7 | Slide (.ppt + .pdf), video demo, BTLopNha, Personal Information, cập nhật `KIEM_TRA_YEU_CAU.md` | cả nhóm | T4 9/12 |

**Nếu trễ, cắt theo thứ tự:** Prim → Dijkstra → hình tròn, cạnh của bài Đồ thị.
**Không cắt:** bài Sắp xếp với bộ vẽ lai; bài Tìm kiếm; bài Đệ quy; BFS trên lưới; trang đo.

**Giả thuyết cho Ch4:**

| | Giả thuyết | Đối chiếu |
|---|---|---|
| G1 | Khởi tạo (tạo NetV.js + nạp toàn bộ cảnh) tăng theo n, tốn hơn một khung nhiều lần | [3] mục 3.2.2 · [5] mục 4.1 · [2] Hình 7 |
| G2 | Đồ thị mật độ 20: fps theo số nút cùng dạng [3] Hình 6; 50.000 nút / 1 triệu cạnh cùng bậc ~3 fps | [3] Hình 6 · [2] Hình 7 · [4] Hình 3 |
| G3 | Mỗi bước chỉ sửa phần tử đổi nhanh hơn `netv.data()` nhiều lần khi n lớn (nhóm thêm) | [3] mục 3.2.2 |
| G4 | Phần chữ (Canvas 2D) chỉ chiếm phần nhỏ thời gian khung khi n lớn; GPU tích hợp chậm hơn | [3] mục 3.2.5 · [4] Hình 4 |

**Lỗi nhỏ đã biết:**
- `KIEM_TRA_YEU_CAU.md` còn theo hướng cũ.
