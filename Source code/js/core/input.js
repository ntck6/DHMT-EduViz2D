// Nghe phím và lăn chuột của trình duyệt (HTML5) cho các quy ước thao tác chung.
// Phần tính toán (chọn, bấm đúp, hệ số phóng) nằm ở core/interaction.js.
//
//   const keys = listenShortcuts(controls, {
//     onEscape: () => selection.clear(),        // Esc: bỏ chọn
//     onDelete: () => removeSelected(),         // Delete hoặc Backspace: xóa đối tượng đang chọn
//     onShift: (down) => { lens.visible = down; },  // giữ Shift (dùng cho kính lúp)
//   });
//   keys.shift  // true khi đang giữ Shift
//
//   listenWheel(host, controls, (factor, pos) => { zoom *= factor; ... });  // pos: px trên khung vẽ
//
// Mọi listener gắn theo controls.signal nên tự bị gỡ khi chuyển bài.
// Esc lúc đang kéo do core/drag.js xử lý trước (hủy lần kéo) và không tới đây.
import { wheelZoomFactor } from './interaction.js';

// Đang đứng ở ô nhập, thanh trượt, nút… thì Space / R không được coi là phím tắt
// (Space trên nút đang được chọn sẽ bấm nút đó). Dùng cho Play / Step / Reset.
export function isTypingTarget(event) {
  return Boolean(event.target?.closest?.('input, select, textarea, button'));
}

// Chỉ những chỗ người dùng đang gõ chữ thật sự. Esc và Delete vẫn chạy khi vừa bấm
// một nút hay kéo một thanh trượt, nếu không người dùng phải bấm lại vào khung vẽ
// thì phím mới có tác dụng.
const NON_TEXT_INPUTS = new Set(['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color']);
export function isTextEntry(event) {
  const target = event.target;
  if (!target) return false;
  if (target.isContentEditable) return true;
  const tag = String(target.tagName ?? '').toUpperCase();
  if (tag === 'TEXTAREA') return true;
  return tag === 'INPUT' && !NON_TEXT_INPUTS.has(String(target.type ?? 'text').toLowerCase());
}

export function listenShortcuts(controls, { onEscape, onDelete, onShift } = {}) {
  const { signal } = controls;
  let shift = false;

  function setShift(next) {
    if (next === shift) return;
    shift = next;
    onShift?.(shift);
  }

  addEventListener('keydown', (event) => {
    if (event.key === 'Shift') setShift(true);
    if (isTextEntry(event) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'Escape') {
      onEscape?.();
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && onDelete) {
      event.preventDefault(); // Backspace không được làm trình duyệt quay lại trang trước
      if (!event.repeat) onDelete(); // giữ phím không xóa liên tục nhiều đối tượng
    }
  }, { signal });
  addEventListener('keyup', (event) => {
    if (event.key === 'Shift') setShift(false);
  }, { signal });
  // Chuyển sang cửa sổ khác khi đang giữ Shift thì không nhận được keyup.
  addEventListener('blur', () => setShift(false), { signal });

  return {
    get shift() { return shift; },
  };
}

// Lăn chuột trên khung vẽ. handler(factor, { x, y }) với factor > 1 là phóng to,
// { x, y } là vị trí con trỏ tính bằng px CSS từ góc trên trái vùng vẽ của target.
export function listenWheel(target, controls, handler) {
  target.addEventListener('wheel', (event) => {
    event.preventDefault(); // lăn trên khung vẽ thì phóng to, không cuộn trang
    const box = target.getBoundingClientRect();
    // Canvas nằm trong phần bên trong viền của target, nên trừ thêm bề dày viền.
    // Giữ Shift khi lăn, nhiều trình duyệt đổi sang cuộn ngang (deltaY = 0, deltaX ≠ 0).
    const delta = event.deltaY || event.deltaX;
    handler(wheelZoomFactor(delta, event.deltaMode), {
      x: event.clientX - box.left - target.clientLeft,
      y: event.clientY - box.top - target.clientTop,
    });
  }, { passive: false, signal: controls.signal });
}
