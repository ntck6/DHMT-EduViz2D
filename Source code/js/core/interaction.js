// Phần tính toán của các quy ước thao tác chung (chọn, bấm đúp, lăn chuột, cạnh gần
// con trỏ). Không dùng DOM hay PixiJS nên kiểm tra được bằng node --test.
// Phần nghe sự kiện của trình duyệt nằm ở core/input.js.
//
// Quy ước chung cho mọi bài (xem Source code/README.md, đoạn "Quy ước thao tác chung"):
//   bấm để chọn · kéo để di chuyển · bấm đúp chỗ trống để thêm · Delete để xóa
//   Esc để bỏ chọn / hủy khi đang kéo · lăn chuột để phóng to tại con trỏ

// Trạng thái "đang chọn" của một bài: một số thứ tự, -1 là không chọn gì.
export function createSelection(onChange = () => {}) {
  let id = -1;
  // Viết bằng hàm thường (không dùng this) để tách ra dùng riêng vẫn đúng:
  //   const { clear } = selection; clear();
  function set(next) {
    if (next === id) return;
    id = next;
    onChange(id);
  }
  return {
    get id() { return id; },
    get has() { return id >= 0; },
    set,
    clear: () => set(-1),
  };
}

// Kéo bằng nút chuột nào thì làm gì (quy ước chung):
//   chuột trái kéo  → 'move'  : di chuyển đối tượng (ví dụ kéo-thả đổi chỗ cột)
//   chuột phải kéo  → 'value' : kéo lên / xuống để đổi giá trị (ví dụ chiều cao cột)
// Màn hình cảm ứng và bút không có nút phải, nên dùng touchAction do người dùng chọn
// trong bảng điều khiển. Bút có nút bên thân (button = 2) vẫn tính là nút phải.
// Trả về null với nút giữa và các nút khác.
export function dragAction({ button, pointerType }, touchAction = 'move') {
  if (button === 2) return 'value';
  if (pointerType === 'mouse') return button === 0 ? 'move' : null;
  return touchAction;
}

// Nhận biết bấm đúp / chạm đúp: hai lần nhấn cách nhau không quá maxMs và không
// lệch quá maxPx. Tự viết thay cho sự kiện dblclick của DOM vì dblclick không có
// trên màn hình cảm ứng, còn pointerdown thì có ở cả chuột, ngón tay và bút.
//   const isDouble = createDoubleTap();
//   root.on('pointerdown', (e) => { if (isDouble(e.global.x, e.global.y, performance.now())) ... });
export function createDoubleTap({ maxMs = 350, maxPx = 8 } = {}) {
  let last = null;
  return (x, y, timeMs) => {
    const isDouble = last !== null && timeMs - last.t <= maxMs && Math.hypot(x - last.x, y - last.y) <= maxPx;
    last = isDouble ? null : { x, y, t: timeMs }; // lần thứ ba không tính là bấm đúp nữa
    return isDouble;
  };
}

// Hệ số phóng to cho một nấc lăn chuột. deltaY > 0 (lăn xuống) là thu nhỏ.
// deltaMode theo chuẩn WheelEvent: 0 = điểm ảnh, 1 = dòng, 2 = trang.
export function wheelZoomFactor(deltaY, deltaMode = 0) {
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? 800 : 1);
  const clamped = Math.max(-200, Math.min(200, pixels)); // chuột cảm ứng có thể gửi số rất lớn
  return Math.exp(-clamped * 0.002);
}

// Cạnh gần điểm p nhất của một đa giác kín (cạnh i nối đỉnh i với đỉnh i + 1).
// Trả về { index, distance, point } với point là điểm chiếu của p lên cạnh đó.
export function nearestEdge(points, p) {
  let best = { index: -1, distance: Infinity, point: null };
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length2 = dx * dx + dy * dy;
    const t = length2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length2)) : 0;
    const point = { x: a.x + t * dx, y: a.y + t * dy };
    const distance = Math.hypot(p.x - point.x, p.y - point.y);
    if (distance < best.distance) best = { index: i, distance, point };
  }
  return best;
}
