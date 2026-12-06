// Bảng điều khiển dùng control có sẵn của HTML5, mọi bài học dùng chung.
// transportRoot (tùy chọn): thanh dưới khung vẽ, nơi core/playback.js đặt nút Play / Step.
export function createControls(root, transportRoot = null) {
  let buttonRow = null;
  let lessonScope = new AbortController();

  function add(el) {
    root.append(el);
    return el;
  }

  return {
    // Thanh nút phát dưới khung vẽ (null nếu trang không có) – dùng bởi core/playback.js.
    transportEl: transportRoot,

    clear() {
      root.replaceChildren();
      transportRoot?.replaceChildren();
      buttonRow = null;
      lessonScope.abort(); // gỡ mọi listener đã đăng ký với signal của bài cũ
      lessonScope = new AbortController();
    },

    // Dùng khi bài học tự gắn listener lên window/document (ví dụ phím tắt):
    //   addEventListener('keydown', handler, { signal: controls.signal });
    // Listener tự bị gỡ khi chuyển bài.
    get signal() {
      return lessonScope.signal;
    },

    heading(text) {
      const el = document.createElement('h3');
      el.textContent = text;
      add(el);
      buttonRow = null;
    },

    // onInput: gọi liên tục trong lúc kéo. onChange (tùy chọn): gọi một lần khi THẢ tay
    // (sự kiện `change` của HTML5), dùng cho việc nặng hay gây giật nếu làm liên tục,
    // ví dụ co giãn lại hệ trục.
    slider({ label, min, max, step, value, unit = '', onInput, onChange }) {
      const el = document.createElement('label');
      el.className = 'ctl-slider';

      const caption = document.createElement('span');
      const output = document.createElement('output');
      output.textContent = `${value} ${unit}`.trim();
      caption.append(label, output);

      const input = document.createElement('input');
      input.type = 'range';
      Object.assign(input, { min, max, step, value });
      input.addEventListener('input', () => {
        output.textContent = `${input.value} ${unit}`.trim();
        onInput(Number(input.value));
      });
      if (onChange) input.addEventListener('change', () => onChange(Number(input.value)));

      el.append(caption, input);
      add(el);
      // Trả về hàm đặt lại giá trị từ code (ví dụ khi lăn chuột phóng to), không gọi onInput.
      return (next) => {
        input.value = next;
        output.textContent = `${input.value} ${unit}`.trim();
      };
    },

    button(label, onClick) {
      if (!buttonRow) {
        buttonRow = add(document.createElement('div'));
        buttonRow.className = 'ctl-buttons';
      }
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.addEventListener('click', onClick);
      buttonRow.append(el);
      return el;
    },

    checkbox(label, checked, onChange) {
      const el = document.createElement('label');
      el.className = 'ctl-check';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('change', () => onChange(input.checked));
      el.append(input, ` ${label}`);
      add(el);
      return el; // bài có thể ẩn / hiện (el.hidden) hoặc đọc el.querySelector('input')
    },

    // options: [{ value: 'bfs', label: 'BFS' }, ...]
    select(label, options, value, onChange) {
      const el = document.createElement('label');
      el.className = 'ctl-select';
      const input = document.createElement('select');
      for (const option of options) {
        input.append(new Option(option.label, option.value, false, option.value === value));
      }
      input.addEventListener('change', () => onChange(input.value));
      el.append(label, input);
      add(el);
      return el; // bài có thể ẩn / hiện (el.hidden)
    },

    note(text) {
      const el = document.createElement('p');
      el.className = 'ctl-note';
      el.textContent = text;
      add(el);
      return el; // bài có thể ẩn / hiện hoặc đổi chữ
    },

    // Ô gõ chữ + nút Áp dụng (Enter cũng áp dụng). onApply(text) → chuỗi lỗi (hiện dưới ô) hoặc null.
    textInput(label, placeholder, onApply) {
      const el = document.createElement('label');
      el.className = 'ctl-select ctl-text';
      const row = document.createElement('div');
      row.className = 'ctl-text-row';
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = placeholder;
      const apply = document.createElement('button');
      apply.type = 'button';
      apply.className = 'btn';
      apply.textContent = 'Áp dụng';
      const error = document.createElement('span');
      error.className = 'ctl-text-error';
      const run = () => {
        const msg = onApply(input.value);
        error.textContent = msg ?? '';
      };
      apply.addEventListener('click', run);
      input.addEventListener('keydown', (e) => {
        e.stopPropagation(); // Space, ←, → trong ô không điều khiển bài
        if (e.key === 'Enter') run();
      });
      row.append(input, apply);
      el.append(label, row, error);
      add(el);
      return el; // bài có thể ẩn / hiện (el.hidden)
    },

    // Trả về hàm để cập nhật giá trị hiển thị.
    readout(label) {
      const el = document.createElement('div');
      el.className = 'ctl-readout';
      const output = document.createElement('output');
      el.append(label, output);
      add(el);
      return (text) => {
        output.textContent = text;
      };
    },
  };
}
