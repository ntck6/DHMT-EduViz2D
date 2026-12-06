// Người học tự nhập dữ liệu (06/12/2026, Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 5):
//   - hàm thuần (node --test): parseList, parseIntIn, sortedSlot, firstDescent;
//   - openValueInput: một ô <input> HTML nổi đúng chỗ phần tử trên canvas (bấm đúp phần tử thì mở).
//     Enter = lưu, Esc hoặc bấm ra ngoài = bỏ. onCommit(text) trả chuỗi lỗi thì ô vẫn mở và hiện lỗi.

/** Một số nguyên trong [min, max] từ chuỗi gõ vào. → { value } hoặc { error }. */
export function parseIntIn(text, min, max) {
  const t = String(text).trim();
  if (!/^-?\d+$/.test(t)) return { error: `"${t}" không phải số nguyên` };
  const value = Number(t);
  if (value < min || value > max) return { error: `cần số từ ${min} đến ${max}` };
  return { value };
}

/** Dãy số nguyên trong [min, max], tách theo dấu phẩy / chấm phẩy / khoảng trắng, ít nhất 2 số. */
export function parseList(text, { min, max }) {
  const parts = String(text).split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2) return { error: 'Cần ít nhất 2 số, cách nhau bằng dấu phẩy hoặc dấu cách' };
  const values = [];
  for (const [i, p] of parts.entries()) {
    const r = parseIntIn(p, min, max);
    if (r.error) return { error: `Số thứ ${i + 1} "${p}": ${r.error.replace(`"${p}" `, '')}` };
    values.push(r.value);
  }
  return { values };
}

/** Khoảng giá trị ô i được nhận để mảng vẫn tăng dần (cho tìm nhị phân). */
export function sortedSlot(values, i) {
  return [i > 0 ? values[i - 1] : -Infinity, i + 1 < values.length ? values[i + 1] : Infinity];
}

/** Vị trí i đầu tiên có values[i] < values[i − 1]; −1 nếu tăng dần (cho phép bằng nhau). */
export function firstDescent(values) {
  for (let i = 1; i < values.length; i++) if (values[i] < values[i - 1]) return i;
  return -1;
}

let open = null; // { box, close }

/** Đóng ô nhập đang mở (nếu có) mà không lưu. */
export function closeValueInput() {
  open?.close();
}

/**
 * Mở ô nhập tại (x, y) – tọa độ trong canvas (như event.global của PixiJS).
 * hint: dòng gợi ý dưới ô; onCommit(text) → chuỗi lỗi (giữ ô mở) hoặc null (đóng).
 */
export function openValueInput({ canvas, x, y, value = '', hint = '', onCommit }) {
  closeValueInput();
  const rect = canvas.getBoundingClientRect();
  const scale = rect.width / Math.max(1, canvas.clientWidth || rect.width);
  const box = document.createElement('div');
  box.className = 'value-input';
  box.style.left = `${rect.left + window.scrollX + x * scale}px`;
  box.style.top = `${rect.top + window.scrollY + y * scale}px`;
  const input = document.createElement('input');
  input.type = 'text';
  input.inputMode = 'numeric';
  input.value = String(value);
  input.setAttribute('aria-label', hint || 'Nhập giá trị');
  const note = document.createElement('div');
  note.className = 'value-input-note';
  note.textContent = hint;
  box.append(input, note);
  document.body.append(box);

  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    box.remove();
    document.removeEventListener('pointerdown', outside, true);
    window.removeEventListener('resize', close);
    window.removeEventListener('hashchange', close);
    if (open?.box === box) open = null;
  };
  const outside = (e) => { if (!box.contains(e.target)) close(); };
  input.addEventListener('keydown', (e) => {
    e.stopPropagation(); // phím trong ô không điều khiển bài (Space, ←, →)
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter') {
      const error = onCommit(input.value);
      if (error) { note.textContent = error; note.classList.add('is-error'); input.select(); } else close();
    }
  });
  // Bấm ra ngoài thì bỏ; chờ hết lượt bấm đúp hiện tại mới bắt đầu nghe.
  setTimeout(() => { if (!done) document.addEventListener('pointerdown', outside, true); }, 0);
  window.addEventListener('resize', close);
  window.addEventListener('hashchange', close);
  open = { box, close };
  // Mở trong lúc pointerdown: mousedown mặc định của trình duyệt sẽ lấy focus về trang → focus sau đó.
  const focus = () => { if (!done) { input.focus(); input.select(); } };
  focus();
  setTimeout(focus, 0);
  return close;
}
