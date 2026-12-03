// Lớp Canvas 2D cho phần CPU của bộ vẽ Lai (js/render/cpu-part.js).
// Thứ tự trong khung vẽ, từ dưới lên: canvas WebGL thuần (core/gl-layer.js, phần GPU) → canvas 2D này
// (phần CPU: mark còn lại + chữ) → canvas PixiJS (tooltip, tay nắm kéo-thả).
// Bài học dùng create2DLayer() nhận được trong mount(); khung tự đổi kích thước và tự xóa lớp khi chuyển bài.
// Bước 1–3 của [5] Parisi chương 2: tạo canvas, lấy context '2d', đặt kích thước theo devicePixelRatio.
export function create2DLayer(host, before) {
  const canvas = document.createElement('canvas');
  canvas.className = 'gl-layer';
  host.insertBefore(canvas, before ?? null);
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;

  return {
    canvas,
    ctx,
    get width() { return width; },
    get height() { return height; },
    resize(nextWidth, nextHeight, pixelRatio = window.devicePixelRatio || 1) {
      width = nextWidth;
      height = nextHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const w = Math.max(1, Math.round(width * pixelRatio));
      const h = Math.max(1, Math.round(height * pixelRatio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    },
    destroy() {
      canvas.remove();
    },
  };
}
