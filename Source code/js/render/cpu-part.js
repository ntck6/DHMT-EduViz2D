// Phần CPU của bộ vẽ Lai (js/render/hybrid.js) – A. Viết ngày 01/12/2026.
// Vẽ bằng Canvas 2D trên canvas nằm TRÊN canvas WebGL (core/canvas2d-layer.js):
//   - các mark B giao cho CPU (phần 1 − gpuShare của mỗi lớp): rects → fillRect, circles → arc, lines → lineTo;
//   - TOÀN BỘ chữ (texts) → fillText. WebGL không có sẵn chữ, nên chữ luôn ở phần này – đúng cách lai của
//     [2] Stardust mục 3 (D3/Canvas vẽ nhãn và ít phần tử, GPU vẽ nhiều mark).
// Vị trí lúc t: p = p0 + (p1 − p0) · t – giống hệt phần GPU, để mọi gpuShare cho cùng một ảnh.
// Mỗi lần draw xóa canvas rồi vẽ lại; canvas trong suốt để thấy phần GPU bên dưới.
// Khung pipeline theo [5] Parisi: bước 1–3 (canvas, context '2d', kích thước) ở canvas2d-layer.js, bước 8 ở đây.
//
// Định dạng mark: MARK_FLOATS trong hybrid.js. Định dạng chữ:
//   { x, y, x1?, y1?, text, color: số 0xrrggbb hoặc chuỗi CSS, size, align?: 'center'|'left'|'right',
//     baseline?: 'bottom'|'top'|'middle'|'alphabetic', font?: 'mono'|'label', weight?, alpha? }
export const READY = true;

const FONTS = {
  label: '"Segoe UI", system-ui, sans-serif',
  mono: '"Cascadia Code", Consolas, monospace',
};

const css = (color) => (typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color);
const rgba = (data, o) => `rgba(${Math.round(data[o] * 255)},${Math.round(data[o + 1] * 255)},${Math.round(data[o + 2] * 255)},${data[o + 3]})`;

/**
 * @param {CanvasRenderingContext2D} ctx
 */
export function createCpuPart(ctx) {
  // Đặt fillStyle là phép tốn kém (trình duyệt phải đọc chuỗi màu) → chỉ đặt lại khi màu đổi.
  let lastStyle = '';
  const fill = (style) => { if (style !== lastStyle) { ctx.fillStyle = style; lastStyle = style; } };

  return {
    draw(marks, texts, t) {
      const canvas = ctx.canvas;
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastStyle = '';

      // Đoạn thẳng: ax, ay, bx, by, width, r, g, b, a
      const lines = marks.lines;
      for (let o = 0; o + 9 <= lines.length; o += 9) {
        ctx.strokeStyle = rgba(lines, o + 5);
        ctx.lineWidth = lines[o + 4];
        ctx.beginPath();
        ctx.moveTo(lines[o], lines[o + 1]);
        ctx.lineTo(lines[o + 2], lines[o + 3]);
        ctx.stroke();
      }

      // Hình chữ nhật: x0, y0, x1, y1, w, h, r, g, b, a
      const rects = marks.rects;
      for (let o = 0; o + 10 <= rects.length; o += 10) {
        fill(rgba(rects, o + 6));
        ctx.fillRect(rects[o] + (rects[o + 2] - rects[o]) * t, rects[o + 1] + (rects[o + 3] - rects[o + 1]) * t, rects[o + 4], rects[o + 5]);
      }

      // Hình tròn: x0, y0, x1, y1, radius, r, g, b, a
      const circles = marks.circles;
      for (let o = 0; o + 9 <= circles.length; o += 9) {
        fill(rgba(circles, o + 5));
        ctx.beginPath();
        ctx.arc(circles[o] + (circles[o + 2] - circles[o]) * t, circles[o + 1] + (circles[o + 3] - circles[o + 1]) * t, circles[o + 4], 0, Math.PI * 2);
        ctx.fill();
      }

      // Chữ – luôn ở phần CPU.
      for (const item of texts) {
        const x = item.x1 === undefined ? item.x : item.x + (item.x1 - item.x) * t;
        const y = item.y1 === undefined ? item.y : item.y + (item.y1 - item.y) * t;
        ctx.globalAlpha = item.alpha ?? 1;
        ctx.font = `${item.weight ?? 700} ${item.size ?? 13}px ${FONTS[item.font ?? 'label']}`;
        ctx.textAlign = item.align ?? 'center';
        ctx.textBaseline = item.baseline ?? 'alphabetic';
        fill(css(item.color));
        ctx.fillText(item.text, x, y);
      }
      ctx.globalAlpha = 1;
    },

    destroy() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    },
  };
}
