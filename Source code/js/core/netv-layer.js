// Lớp chứa thư viện NetV.js [3] (lib/netv.min.js), nằm DƯỚI cùng của khung vẽ.
// NetV.js tự tạo <canvas> và context WebGL 2 bên trong một thẻ <div> (mã nguồn NetV.js: constructor
// yêu cầu `container: HTMLDivElement`). Vì vậy lớp này chỉ dựng thẻ <div> và giữ kích thước; việc vẽ
// do js/render/netv-part.js gọi thư viện.
//
// Thứ tự trong khung vẽ, từ dưới lên:
//   <div> của NetV.js (WebGL 2: cột, ô, nút, cạnh) → canvas 2D (core/canvas2d-layer.js: chữ) → canvas PixiJS.
// PixiJS nằm trên cùng nên nhận hết sự kiện chuột; <div> này đặt pointer-events: none cho chắc chắn,
// nhờ đó tính năng kéo / phóng to sẵn có của NetV.js không bao giờ chạy (nếu chạy, cột sẽ lệch khỏi chữ).
//
// Bài học dùng createNetVLayer() nhận được trong mount(); khung tự đổi kích thước và tự xóa lớp khi chuyển bài.
export function createNetVLayer(host) {
  const div = document.createElement('div');
  div.className = 'netv-layer';
  host.prepend(div); // đứng trước canvas 2D và canvas PixiJS trong DOM nên bị hai lớp đó đè lên
  let width = 0;
  let height = 0;

  return {
    div,
    get width() { return width; },
    get height() { return height; },
    // NetV.js không có hàm đổi kích thước: ma trận chiếu đặt một lần lúc tạo. netv-part.js thấy
    // kích thước khác thì tạo lại NetV.js ở lần tải cảnh kế tiếp.
    resize(nextWidth, nextHeight) {
      width = nextWidth;
      height = nextHeight;
      div.style.width = `${width}px`;
      div.style.height = `${height}px`;
    },
    destroy() {
      div.remove();
    },
  };
}
