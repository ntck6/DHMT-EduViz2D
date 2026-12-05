// Phần CPU của bộ vẽ Lai (js/render/hybrid.js) – A. Viết ngày 01/12/2026; từ 05/12/2026 CHỈ VẼ CHỮ
// (mọi hình do thư viện NetV.js vẽ – render/netv-part.js).
// Vẽ bằng Canvas 2D trên canvas nằm TRÊN canvas WebGL 2 của NetV.js (core/canvas2d-layer.js):
//   - TOÀN BỘ chữ (texts) → fillText. WebGL không có sẵn chữ, nên chữ luôn ở phần này.
// NGUỒN [3] (N4) mục 3.2.5, trang 4 (Reference/Han-et-al-2021.pdf): WebGL vẽ nút và cạnh, nhãn cho ít phần tử
// vẽ bằng SVG trên CPU. NHÓM ĐỔI sang Canvas 2D để cùng là canvas HTML5 và đo được bằng ms.
// Vị trí lúc t: p = p0 + (p1 − p0) · t − arc · sin(πt) – cùng cách tính với netv-part.js, để chữ đi theo hình
// khi trượt / nảy.
// Mỗi lần draw xóa canvas rồi vẽ lại; canvas trong suốt để thấy lớp NetV.js bên dưới.
// Khung pipeline theo [6] Parisi: bước 1–3 (canvas, context '2d', kích thước) ở canvas2d-layer.js, bước 8 ở đây.
//
// Định dạng chữ:
//   { x, y, x1?, y1?, arc?, text, color: số 0xrrggbb hoặc chuỗi CSS, size, align?: 'center'|'left'|'right',
//     baseline?: 'bottom'|'top'|'middle'|'alphabetic', font?: 'mono'|'label', weight?, alpha?,
//     box?: { fill, stroke?, lineWidth?, padX?, padY?, tail?: boolean, tailX? } }
//   box: nền bo tròn quanh chữ (viên nhãn i / j, bong bóng so sánh); (x, y) là TÂM của nền, tail = thêm đuôi
//   nhọn ở cạnh dưới chỉ xuống hình bên dưới (giống bong bóng của Bài mẫu); tailX: hoành độ của đuôi khi nền
//   bị đẩy lệch vào trong khung (mặc định ở giữa nền).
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

  // Nền bo tròn (hình viên thuốc) tâm (cx, cy) ôm chữ rộng textW; tail: đuôi nhọn ở giữa cạnh dưới.
  function drawBox(box, cx, cy, textW, size) {
    const w = textW + 2 * (box.padX ?? 8);
    const h = size + 2 * (box.padY ?? 4);
    const x = cx - w / 2;
    const y = cy - h / 2;
    const r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    if (box.tail) {
      const tx = Math.min(Math.max(box.tailX ?? cx, x + r), x + w - r);
      ctx.lineTo(tx + 6, y + h); ctx.lineTo(tx, y + h + 7); ctx.lineTo(tx - 6, y + h);
    }
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    fill(css(box.fill));
    ctx.fill();
    if (box.stroke !== undefined) {
      ctx.lineWidth = box.lineWidth ?? 1.5;
      ctx.strokeStyle = css(box.stroke);
      ctx.stroke();
    }
  }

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
        const y = (item.y1 === undefined ? item.y : item.y + (item.y1 - item.y) * t) - (item.arc ? item.arc * Math.sin(Math.PI * t) : 0);
        const size = item.size ?? 13;
        ctx.globalAlpha = item.alpha ?? 1;
        ctx.font = `${item.weight ?? 700} ${size}px ${FONTS[item.font ?? 'label']}`;
        if (item.box) {
          drawBox(item.box, x, y, ctx.measureText(item.text).width, size);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
        } else {
          ctx.textAlign = item.align ?? 'center';
          ctx.textBaseline = item.baseline ?? 'alphabetic';
        }
        fill(css(item.color));
        ctx.fillText(item.text, x, item.box ? y + size * 0.06 : y);
      }
      ctx.globalAlpha = 1;
    },

    destroy() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    },
  };
}
