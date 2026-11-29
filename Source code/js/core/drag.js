// Cho phép kéo-thả một đối tượng PixiJS (Graphics, Sprite, Container…).
//
//   makeDraggable(point, {
//     onStart: (pos) => { ... },  // tùy chọn: lúc nhấn xuống (ví dụ chọn đối tượng)
//     onDrag: (pos) => { ... },   // pos: tọa độ điểm ảnh trên canvas
//     onEnd: () => { ... },       // tùy chọn: lúc thả tay
//     onCancel: () => { ... },    // tùy chọn: nhấn Esc khi đang kéo → bài trả đối tượng về chỗ cũ
//   });
//
// Hàm không tự di chuyển đối tượng: bài học tự quyết định (ví dụ đổi pos sang
// tọa độ thế giới, giới hạn vùng kéo, rồi vẽ lại). Trả về hàm để tắt kéo-thả.
//
// Quy ước chung: rê chuột tới thì đối tượng phóng to một chút để báo "cầm được";
// đang kéo mà nhấn Esc thì hủy lần kéo đó.
import { dragAction } from './interaction.js';

const HOVER_SCALE = 1.3;

export function makeDraggable(target, { onStart, onDrag, onEnd, onCancel } = {}) {
  let dragging = false;
  let hovering = false;

  function setScale() {
    target.scale.set(dragging || hovering ? HOVER_SCALE : 1);
  }

  function stop() {
    dragging = false;
    removeEventListener('keydown', onKey, true);
    removeEventListener('pointercancel', end, true);
    if (target.destroyed) return; // bài đã bị đóng giữa lúc kéo
    target.cursor = 'grab';
    setScale();
  }

  // Nghe ở pha capture rồi chặn lan tiếp: Esc lúc đang kéo chỉ hủy lần kéo, không tới
  // phím tắt Esc của bài (core/input.js, thường là "bỏ chọn").
  function onKey(event) {
    if (event.key !== 'Escape' || !dragging) return;
    event.stopImmediatePropagation();
    const cancelled = !target.destroyed;
    stop();
    if (cancelled) onCancel?.();
  }

  function start(event) {
    // Quy ước chung: chỉ chuột trái (hoặc ngón tay, bút) mới di chuyển đối tượng;
    // chuột phải dành cho "kéo để đổi giá trị" (core/interaction.js, dragAction).
    if (dragAction(event) !== 'move') return;
    dragging = true;
    target.cursor = 'grabbing';
    addEventListener('keydown', onKey, true);
    // Trình duyệt cắt ngang lần chạm (cuộn trang, cuộc gọi đến…): coi như thả tay.
    addEventListener('pointercancel', end, true);
    setScale();
    onStart?.(event.global.clone());
  }

  function move(event) {
    if (dragging) onDrag?.(event.global.clone());
  }

  function end() {
    if (!dragging) return;
    stop();
    onEnd?.();
  }

  function over() {
    hovering = true;
    setScale();
  }

  function out() {
    hovering = false;
    setScale();
  }

  target.eventMode = 'static';
  target.cursor = 'grab';
  target.on('pointerdown', start);
  target.on('globalpointermove', move);
  target.on('pointerup', end);
  target.on('pointerupoutside', end);
  target.on('pointerover', over);
  target.on('pointerout', out);

  return () => {
    removeEventListener('keydown', onKey, true);
    removeEventListener('pointercancel', end, true);
    target.off('pointerdown', start);
    target.off('globalpointermove', move);
    target.off('pointerup', end);
    target.off('pointerupoutside', end);
    target.off('pointerover', over);
    target.off('pointerout', out);
  };
}
