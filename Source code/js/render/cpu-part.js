// Phần CPU của bộ vẽ Lai (js/render/hybrid.js) – A. Viết ngày 01/12/2026; từ 05/12/2026 CHỈ VẼ CHỮ
// (mọi hình do thư viện NetV.js vẽ – render/netv-part.js).
// Vẽ bằng Canvas 2D trên canvas nằm TRÊN canvas WebGL 2 của NetV.js (core/canvas2d-layer.js):
//   - TOÀN BỘ chữ (texts) → fillText. WebGL không có sẵn chữ, nên chữ luôn ở phần này.
// NGUỒN [3] (N4) mục 3.2.5, trang 4 (Reference/Han-et-al-2021.pdf): WebGL vẽ nút và cạnh, nhãn cho ít phần tử
// vẽ bằng SVG trên CPU. NHÓM ĐỔI sang Canvas 2D để cùng là canvas HTML5 và đo được bằng ms.
// Vị trí lúc t: p = p0 + (p1 − p0) · t – cùng cách tính với netv-part.js, để chữ đi theo hình khi trượt.
// Mỗi lần draw xóa canvas rồi vẽ lại; canvas trong suốt để thấy lớp NetV.js bên dưới.
// Khung pipeline theo [6] Parisi: bước 1–3 (canvas, context '2d', kích thước) ở canvas2d-layer.js, bước 8 ở đây.
//
// Định dạng chữ:
//   { x, y, x1?, y1?, text, color: số 0xrrggbb hoặc chuỗi CSS, size, align?: 'center'|'left'|'right',
//     baseline?: 'bottom'|'top'|'middle'|'alphabetic', font?: 'mono'|'label', weight?, alpha? }
export const READY = true;

const FONTS = {
  label: '"Segoe UI", system-ui, sans-serif',
  mono: '"Cascadia Code", Consolas, monospace',
};

const css = (color) => (typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color);

/**
 * @param {CanvasRenderingContext2D} ctx
 */
export function createCpuPart(ctx) {
  // Đặt fillStyle là phép tốn kém (trình duyệt phải đọc chuỗi màu) → chỉ đặt lại khi màu đổi.
  let lastStyle = '';
  const fill = (style) => { if (style !== lastStyle) { ctx.fillStyle = style; lastStyle = style; } };

  return {
    draw(texts, t) {
      const canvas = ctx.canvas;
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastStyle = '';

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
