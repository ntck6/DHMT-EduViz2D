// Màu và kiểu chữ dùng chung cho khung vẽ PixiJS / WebGL, khớp với biến CSS trong css/style.css.
// Hai chủ đề: 'light' (giấy ấm) và 'dark' (than ấm). COLOR là một đối tượng được ĐỔI GIÁ TRỊ
// khi đổi chủ đề (setCanvasTheme), nên bài học cứ đọc COLOR.x lúc vẽ; khung tự nạp lại bài khi
// người dùng đổi chủ đề để mọi hình và chữ lấy màu mới.
//
// Bảng màu ấm, không dùng xanh dương: san hô (nhấn) + xanh mòng két (bình thường / xong) + hổ phách
// (so sánh). Theo gợi ý "education teal + amber" của bộ dữ liệu ui-ux-pro-max, đổi màu nhấn sang
// san hô cho hợp nền giấy.
//
// Ý nghĩa màu (dùng thống nhất ở mọi bài, luôn kèm chữ / hình dạng chứ không chỉ dựa vào màu):
//   primary – phần tử bình thường (cột)    accent – đang xét / đang dò
//   orange  – đang so sánh, pivot, đích thả  green  – tìm thấy / đã xong
//   cyan    – đang rê chuột                  muted  – đã loại / không còn xét
const PALETTES = {
  light: {
    grid: 0xe6dfd3,
    axis: 0x7a7266,
    label: 0x2c2a26,
    surface: 0xffffff,
    cell: 0xfffdf9,      // mặt trên khối
    cellSide: 0xe8dccb,  // mặt bên khối (tạo chiều sâu)
    shadow: 0x5a4630,
    primary: 0x2a9d8f,
    accent: 0xd85a30,
    accentInk: 0x9a3412,
    accentSoft: 0xfbe9e1,
    onAccent: 0xffffff,
    orange: 0xe9a23b,
    orangeSoft: 0xfcefd6,
    cyan: 0xf2c879,
    green: 0x15574f,     // đã xong: xanh mòng két ĐẬM, khác hẳn cột bình thường
    greenSoft: 0xdcf3ee,
    muted: 0xcfc6b8,
  },
  dark: {
    grid: 0x3a332d,
    axis: 0xa89f93,
    label: 0xf1ece4,
    surface: 0x2a2521,
    cell: 0x2f2925,
    cellSide: 0x1d1916,
    shadow: 0x000000,
    primary: 0x4fbfb0,
    accent: 0xf0997b,
    accentInk: 0xf8c6b3,
    accentSoft: 0x4a2c22,
    onAccent: 0x2a120a,
    orange: 0xf5c06a,
    orangeSoft: 0x4a3a1c,
    cyan: 0xf5d590,
    green: 0xb5f0e6,     // đã xong: xanh mòng két SÁNG
    greenSoft: 0x1d3c37,
    muted: 0x4a423b,
  },
};

export const COLOR = { ...PALETTES.light };

export const LABEL_STYLE = {
  fontFamily: '"Segoe UI", system-ui, sans-serif',
  fontSize: 13,
  fill: COLOR.label,
};

export const MONO_STYLE = {
  fontFamily: '"Cascadia Code", Consolas, monospace',
  fontSize: 13,
  fill: COLOR.label,
};

export function setCanvasTheme(name) {
  Object.assign(COLOR, PALETTES[name] ?? PALETTES.light);
  LABEL_STYLE.fill = COLOR.label;
  MONO_STYLE.fill = COLOR.label;
}

// Kiểm tra typeof để file vẫn import được trong node --test (không có DOM).
if (typeof document !== 'undefined') setCanvasTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

// Người dùng bật "giảm chuyển động" trong hệ điều hành → bài học nên nhảy thẳng tới trạng thái cuối.
export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
