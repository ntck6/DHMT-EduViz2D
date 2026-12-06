# EduViz2D – mã nguồn

Ứng dụng web minh họa cấu trúc dữ liệu và giải thuật (sắp xếp, tìm kiếm, đồ thị) và so sánh cách chạy trên CPU, trên GPU (WebGL 2) và lai CPU+GPU. Giao diện dùng HTML5 + PixiJS; hình (cột, ô, nút, cạnh) vẽ bằng thư viện NetV.js [3] (WebGL 2), chữ vẽ bằng Canvas 2D. Viết bằng HTML, CSS và JavaScript thuần: hai thư viện đã tải sẵn trong `lib/`, không cần cài, không cần build.

## Chạy thử
Không mở `index.html` bằng cách nhấp đúp, vì lệnh `import` không chạy trên `file://`. Dùng một trong hai cách:

- **VS Code:** cài tiện ích **Live Server**, nhấp phải `index.html` → *Open with Live Server*.
- **Python:** chạy lệnh sau trong thư mục này rồi mở http://localhost:5173

```bash
python serve.py
```

`serve.py` giống `python -m http.server` nhưng báo trình duyệt không giữ bản cũ của file, nên sửa code xong chỉ cần F5. Nếu thấy trang vẫn chạy code cũ (ví dụ sửa rồi mà không đổi gì), nhấn **Ctrl+F5** một lần.

Thêm `?dev` vào địa chỉ (ví dụ `http://localhost:5173/?dev#template`) để thấy **Bài mẫu** trong menu.

Kiểm tra thuật toán (cần Node.js), chạy trong thư mục này:

```bash
npm test
```

`package.json` chỉ khai báo ES modules và hai lệnh tắt (`npm start` chạy `python serve.py`, `npm test` chạy `node --test`); không có thư viện nào phải cài.

## Cấu trúc thư mục
```
package.json            Khai báo ES modules, lệnh npm start / npm test
serve.py                Máy chủ tĩnh khi phát triển (không cho trình duyệt giữ file cũ)
index.html              Trang chính: menu, khung vẽ, bảng điều khiển
css/style.css
lib/pixi.min.js         PixiJS 8.22.0, tải sẵn để chạy offline
lib/netv.min.js         NetV.js [3] (bản build UMD, giấy phép MIT ở lib/netv.LICENSE), gán window.NetV
js/
  main.js               Khung ứng dụng: nạp bài, vòng lặp vẽ (không cần sửa)
  lessons.js            Danh sách bài học → menu
  pixi.js               Mọi file import PixiJS từ đây
  core/                 Phần dùng chung cho mọi bài
    controls.js           Bảng điều khiển: slider, button, checkbox, select, readout, note
    playback.js           Làm lại / Lùi / Chạy / Tiếp + tốc độ ở thanh dưới khung vẽ
    view.js               Đổi tọa độ thế giới ↔ điểm ảnh (fitView)
    draw.js               Vẽ hệ trục, mũi tên, nhãn chữ
    drag.js               Kéo-thả đối tượng (sáng lên khi rê chuột tới, Esc để hủy lần kéo)
    input.js              Phím tắt chung (Esc, Delete, giữ Shift) và lăn chuột trên khung vẽ
    interaction.js        Tính toán cho thao tác chung: chọn, bấm đúp, hệ số phóng khi lăn chuột, cạnh gần con trỏ
    theme.js              Màu khung vẽ cho chủ đề sáng / tối (khớp biến CSS)
    placeholder.js        Màn hình tạm cho bài chưa làm
    panel.js              Thẻ giải thích, mã giả + biến, bộ đếm, độ phức tạp, thanh các bước
    icons.js              Biểu tượng SVG (chạy được khi tắt mạng)
    fx.js                 Lò xo, khối có chiều sâu, sọc chéo, gợn sóng (xem Bài mẫu)
    netv-layer.js         Thẻ <div> chứa NetV.js, nằm dưới cùng khung vẽ
    canvas2d-layer.js     Canvas 2D vẽ chữ, nằm giữa NetV.js và PixiJS
    hit-test.js           Chọn cột / ô lưới từ vị trí chuột (tính toán)
    export.js             Xuất PNG, quay video WebM, tải file
    stage.js, fps.js      Khởi tạo PixiJS, đếm FPS
  render/               Bộ vẽ Lai theo [3] NetV.js
    hybrid.js             Định dạng cảnh (cột, hình tròn, cạnh, chữ) + vòng đời setScene / draw(t) + đo thời gian
    netv-part.js          Phần GPU: đổi cảnh thành nút / cạnh của thư viện NetV.js, chỉ cập nhật phần tử đổi
    cpu-part.js           Phần CPU: vẽ chữ bằng Canvas 2D
  cs/                   Giao diện 4 bài: sorting.js (Sắp xếp), search.js (Tìm kiếm), recursion.js + recursion/ (Đệ quy – giai thừa, Fibonacci, Tháp Hà Nội, N quân hậu), graph.js (Đồ thị, có chế độ lưới)
  dsa/                  (sẽ tạo) Thuật toán, không import PixiJS: cpu/ (A), gpu/ (C), hybrid/ (B) – xem KE_HOACH_DSA.md mục 2
  _template/            Bài mẫu để sao chép
benchmark/env.js        Ghi tên GPU, trình duyệt, kích thước khung vẽ vào mỗi lần đo
tests/                  Kiểm tra bằng node --test
```

## Viết một bài học
Mỗi bài là một file xuất hàm `mount`. File khung của từng bài **đã có sẵn** trong `js/cs/`, phần đầu file ghi việc cần làm và gợi ý cách chia file.

```js
export function mount({ root, app, controls, panel, width, height, createNetVLayer, create2DLayer, setCaption }) {
  // root:     Container của bài; vẽ gì thì root.addChild(...). Khung tự xóa khi chuyển bài.
  // controls: bảng điều khiển bên phải.
  // width, height: kích thước khung vẽ (điểm ảnh).
  // createNetVLayer(): tạo thẻ <div> cho NetV.js nằm dưới cùng; truyền vào createNetVPart().
  // create2DLayer():   tạo canvas 2D { ctx, ... } cho chữ; truyền vào createCpuPart().
  //                    Khung tự đổi kích thước và tự xóa các lớp khi chuyển bài.
  // panel:    các ô quanh khung vẽ – độ phức tạp, bộ đếm, thẻ giải thích từng bước, mã giả tô
  //           dòng đang chạy, dải biến, thanh các bước để tua (xem đầu file core/panel.js).
  // setCaption(text): dòng chú thích bước ở góc trên trái khung vẽ, có trong PNG và video
  //                  (ví dụ 'Bước 3 · so sánh a[2] và a[5]'); '' để ẩn.
  return {
    update(dt) {},            // mỗi khung hình, dt tính bằng giây
    resize(width, height) {}, // khi khung vẽ đổi kích thước
    destroy() {},             // tùy chọn: chỉ cần khi có timer hay listener ngoài PixiJS
  };
}
```

**Các bước:**
1. Mở file bài của mình, xóa lời gọi `showPlaceholder(...)`.
2. Xem `js/_template/lesson-template.js` (mở trang với `?dev#template`) để biết cách dùng từng helper.
3. Tách phần thuật toán sang file riêng **không import PixiJS**, đặt trong `js/dsa/` (ví dụ `dsa/cpu/sort.js`), rồi viết test trong `tests/` (chạy bằng `npm test`).
4. Khi bài chạy được, đổi `status: 'todo'` thành `status: 'done'` trong `js/lessons.js`.

**Quy ước:**
- Import PixiJS qua `../pixi.js`, không import thẳng từ `lib/`.
- Màu lấy từ `core/theme.js`.
- Comment viết tiếng Việt, ngắn, giải thích *vì sao*.
- Tách lớp vẽ tĩnh (hệ trục, lưới) và lớp động (cột đang so sánh, ô đang duyệt): mỗi khung hình chỉ vẽ lại lớp động.
- Nhiều nhãn chữ thì dùng `BitmapText` thay cho `Text`.

## Helper dùng chung (tóm tắt)
| Helper | Dùng khi | Ví dụ |
|---|---|---|
| `controls.slider({ label, min, max, step, value, unit, onInput, onChange })` | Tham số số. `onInput` chạy liên tục khi kéo; `onChange` chạy một lần khi thả tay (dùng cho việc gây giật nếu làm liên tục, như co giãn lại hệ trục). Trả về hàm đặt lại giá trị | Số phần tử, số khối k |
| `controls.select(label, options, value, onChange)` | Chọn một trong nhiều | Thuật toán, cách chạy CPU / GPU / Lai |
| `controls.checkbox(label, checked, onChange)` | Bật/tắt | Hiện vector |
| `controls.readout(label)` → hàm `set(text)` | Hiện kết quả | `Thời gian = 12.4 ms` |
| `createPlayback(controls, { onPlay, onReset, onStep, speed })` | Bài có chuyển động | `if (playback.playing) ...` |
| `fitView({ width, height, needX, needY })` | Vẽ theo đơn vị thật, tỉ lệ x:y bằng nhau | `view.toScreen({ x, y })`, `view.toWorld(pos)` |
| `drawAxes(graphics, labelLayer, view, { xLabel, yLabel })` | Hệ trục có lưới | Biểu đồ thời gian theo n |
| `drawArrow(graphics, from, dx, dy, color)` | Mũi tên | Cạnh có hướng của đồ thị |
| `makeDraggable(target, { onStart, onDrag, onCancel })` | Kéo-thả; `onCancel` khi người dùng nhấn Esc lúc đang kéo | Node đồ thị |
| `createSelection(onChange)` | Đối tượng đang chọn (`id`, `set`, `clear`) | Đỉnh đang chọn |
| `createDoubleTap()` | Bấm đúp / chạm đúp (gọi trong `pointerdown`) | Thêm node |
| `listenShortcuts(controls, { onEscape, onDelete, onShift })` | Esc bỏ chọn, Delete xóa, giữ Shift | Xóa node đang chọn |
| `listenWheel(host, controls, (factor, pos) => …)` + `zoomViewAt(base, zoom, focus, anchor)` | Lăn chuột để phóng to tại con trỏ | Đồ thị lớn |

**Quy ước thao tác chung** (mọi bài làm giống nhau để người học chỉ học một lần): bấm để chọn · **chuột trái** kéo để di chuyển · **chuột phải** kéo lên / xuống để đổi giá trị (`dragAction`; menu chuột phải đã tắt chung cho mọi bài ngay trong `index.html`; `makeDraggable` chỉ kéo bằng chuột trái; màn hình cảm ứng chọn chế độ ở bảng điều khiển) · bấm đúp chỗ trống để thêm · Delete (và một nút "Xóa" cho máy cảm ứng) để xóa · Esc để bỏ chọn hoặc hủy lúc đang kéo · lăn chuột để phóng to tại con trỏ · Space / → / R cho Play / Step / Reset. Mẫu: `js/cs/sorting.js` (chuột trái / chuột phải), `js/_template/lesson-template.js` (kéo-thả, Play/Pause).

## Bộ vẽ Lai (NetV.js + Canvas 2D)
Mọi bài vẽ hình bằng bộ vẽ Lai trong `js/render/`:

```js
const renderer = createHybridRenderer({
  gpuPart: createNetVPart(createNetVLayer()), // NetV.js (WebGL 2) vẽ mọi hình
  cpuPart: createCpuPart(create2DLayer().ctx), // Canvas 2D vẽ chữ
});
const scene = createScene({ rects: n });       // ghi hình bằng writeRectMark / writeCircleMark / writeLinkMark
renderer.setScene(scene);                       // chỉ gọi khi cảnh đổi
renderer.draw(t);                               // mỗi khung, t ∈ [0, 1] là tiến độ chuyển động
```

- Mẫu: `js/cs/sorting.js` (kéo-thả cột bằng `core/hit-test.js`).
- NetV.js không đổi kích thước được: khung đổi cỡ thì `netv-part.js` tự tạo lại thư viện ở lần `setScene` kế tiếp.
- PixiJS vẫn vẽ tay nắm kéo-thả, nằm trên cùng.

**Tương tác với phần tử vẽ bằng NetV.js:** PixiJS nằm trên cùng nên nhận mọi sự kiện chuột; đặt `root.eventMode = 'static'` và `root.hitArea = app.screen`, rồi nghe `pointerdown` / `globalpointermove` / `pointerup` trên `root` (xem `sorting.js`). Phần tử xếp đều thì tính chỉ số bằng `core/hit-test.js`.

Phím tắt trong mọi bài có Play/Pause: **Space** = Play/Pause, **→** = Step, **R** = Reset. Thanh tiêu đề có nút **Xuất PNG**, **Quay video** (WebM; bấm lần nữa để dừng và tải về) và **Toàn màn hình**. Ảnh và video chỉ chụp khung vẽ: thông tin bước muốn có trong đó thì đưa vào `setCaption`, không chỉ để ở bảng điều khiển.

## Đo cho Ch.4
Kế hoạch đo nằm ở `Documents/ke-hoach/KE_HOACH_DSA.md`, mục 2 (ngày CN 6/12): ba cách sắp xếp với n = 2¹⁰ … 2²², tách thời gian sắp xếp, chép CPU↔GPU và trộn; chọn số khối k; đo tìm kiếm hàng loạt. Mỗi CSV ghi kèm thông tin máy lấy từ `benchmark/env.js`.

Khi đo phải để cửa sổ hiện trên màn hình và đóng các tab khác. Máy có 2 GPU thì kiểm tra cột tên GPU.

## Trước khi nộp
Bài mẫu chỉ hiện khi có `?dev` nên không cần xóa. Chép thư mục này sang máy khác, tắt mạng, chạy bằng Live Server và kiểm tra mọi bài.
