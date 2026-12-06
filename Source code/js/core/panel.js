// Các ô thông tin quanh khung vẽ, mọi bài dùng chung (nhận qua mount: { panel }).
// Học theo cách các video trực quan hóa giải thuật trình bày: độ phức tạp ở đầu, bộ đếm
// lớn dễ thấy, thẻ giải thích từng bước bằng lời thường, mã giả tô sáng dòng đang chạy,
// dải biến ngay dưới mã, và thanh các bước để tua.
//
//   panel.badges([['Thời gian', 'O(log n)'], ['Bộ nhớ', 'O(1)']]);
//   panel.counters({ 'So sánh': 4, 'Lần dò': 4 });         // số đổi thì nháy nhẹ
//   panel.code(['while lo ≤ hi:', '  mid = (lo + hi) / 2', ...]);
//   panel.line(2);                                          // tô dòng 2 (đếm từ 1), 0 để bỏ
//   panel.vars({ lo: 0, hi: 8, mid: 4 });                   // biến vừa đổi được tô màu
//   panel.explain({ step: 4, total: 7, tag: 'So sánh', title: 'Lại nhìn giữa',
//                   text: '…', note: 'Mảng phải đã sắp xếp.', list: [...],
//                   onPrev, onNext, nextLabel: 'Tiếp' });
//   const tl = panel.timeline({ labels: ['Bắt đầu', …], index: 0, onSeek: (i) => … });
//   tl.set(3);                                              // ≤ 9 bước: các chấm có tên; nhiều hơn: thanh kéo
//
// Ô nào bài không dùng thì tự ẩn. Khung gọi panel.clear() khi chuyển bài.
import { icon } from './icons.js';

// Một dòng mã giả: thụt lề tính theo số dấu cách đầu dòng (4 dấu cách = 1 mức) và vẽ bằng CSS
// (padding + đường gióng) thay vì giữ dấu cách → dòng dài xuống dòng vẫn thẳng hàng với lệnh của nó.
// Từ khóa tô màu nhấn, phần "// chú thích" tô mờ – giống trình soạn mã, mắt quét nhanh hơn.
// Loại chữ trong mã giả: từ khóa | tên hàm (đứng trước dấu "(") | số | phép gán ←.
const TOKENS = /\b(for|to|downto|while|if|else|return|repeat|times|in|parallel|and|or|not|XOR|AND|mod|true|false|break|continue)\b|([A-Za-z_][A-Za-z0-9_]*)(?=\()|\b(\d+)\b|(←)/g;
const TOKEN_CLASS = ['kw', 'fn', 'num', 'op'];
function codeLine(line) {
  const li = document.createElement('li');
  const src = document.createElement('span');
  src.className = 'src';
  const indent = Math.floor((line.match(/^ */)[0].length) / 4);
  src.style.setProperty('--indent', indent);
  let text = line.trimStart();
  let comment = '';
  const cut = text.indexOf('//');
  if (cut >= 0) { comment = text.slice(cut); text = text.slice(0, cut).trimEnd(); }
  let at = 0;
  for (const m of text.matchAll(TOKENS)) {
    src.append(text.slice(at, m.index));
    const token = document.createElement('span');
    token.className = TOKEN_CLASS[[1, 2, 3, 4].findIndex((g) => m[g] !== undefined)];
    token.textContent = m[0];
    src.append(token);
    at = m.index + m[0].length;
  }
  src.append(text.slice(at));
  if (comment) {
    const cm = document.createElement('span');
    // Chú thích sau lệnh xuống một hàng nhỏ ngay dưới lệnh (cùng số dòng): cột mã hẹp ~38 ký tự,
    // để chung một hàng thì chú thích bị ngắt giữa chừng.
    cm.className = text ? 'cm cm-below' : 'cm';
    cm.textContent = comment;
    src.append(cm);
  }
  li.append(src);
  return li;
}

export function createPanel({ badgesEl, countersEl, timelineEl, explainEl, codeEl }) {
  let lastVars = {};
  let codeList = null;
  let linePos = null;
  let currentLine = 0;
  let varsEl = null;
  let explainBody = null;
  let navPrev = null;
  let navNext = null;
  let handlers = {};

  function chip(label, value, cls = 'chip') {
    const el = document.createElement('span');
    el.className = cls;
    const b = document.createElement('b');
    b.textContent = value;
    el.append(label, b);
    return el;
  }

  return {
    clear() {
      badgesEl.replaceChildren();
      countersEl.replaceChildren();
      delete countersEl.dataset.keys;
      timelineEl.replaceChildren();
      explainEl.replaceChildren();
      codeEl.replaceChildren();
      explainEl.hidden = true;
      codeEl.hidden = true;
      lastVars = {};
      codeList = varsEl = explainBody = navPrev = navNext = null;
      handlers = {};
    },

    badges(list) {
      badgesEl.replaceChildren(...list.map(([label, value]) => chip(label, value, 'chip badge')));
    },

    counters(values) {
      // Bộ nhãn đổi (ví dụ đổi thuật toán: "Đổi chỗ" → "Ghi") thì dựng lại từ đầu.
      const keys = Object.keys(values).join('|');
      if (countersEl.dataset.keys !== keys) { countersEl.replaceChildren(); countersEl.dataset.keys = keys; }
      for (const [label, value] of Object.entries(values)) {
        let el = countersEl.querySelector(`[data-key="${CSS.escape(label)}"]`);
        if (!el) {
          el = chip(label, '');
          el.dataset.key = label;
          countersEl.append(el);
        }
        const b = el.querySelector('b');
        const text = String(value);
        if (b.textContent !== text && b.textContent !== '') {
          el.classList.remove('bump');
          void el.offsetWidth; // chạy lại hiệu ứng nháy
          el.classList.add('bump');
        }
        b.textContent = text;
      }
    },

    code(lines, title = 'Mã giả') {
      codeEl.hidden = false;
      const label = document.createElement('p');
      label.className = 'card-label';
      label.innerHTML = `${icon('code')} `;
      label.append(title);
      linePos = document.createElement('span');
      linePos.className = 'tag line-pos';
      linePos.hidden = true;
      label.append(linePos);
      currentLine = 0;
      codeList = document.createElement('ol');
      for (const line of lines) codeList.append(codeLine(line));
      varsEl = document.createElement('div');
      varsEl.className = 'vars';
      codeEl.replaceChildren(label, codeList, varsEl);
      lastVars = {};
    },

    // Tô dòng n (▶ ở cột số dòng). via: các dòng vừa chạy qua để tới n (đầu vòng lặp, i ← i + 1…)
    // – tô vệt nhạt; không có via thì vệt nhạt ở dòng chạy ngay trước, để mắt theo được luồng chạy.
    line(n, via) {
      if (!codeList) return;
      const trail = new Set(via?.length ? via : n !== currentLine && currentLine > 0 ? [currentLine] : []);
      trail.delete(n);
      [...codeList.children].forEach((li, i) => {
        li.classList.toggle('trail', n > 0 && trail.has(i + 1));
        li.classList.toggle('hl', i === n - 1);
      });
      currentLine = n;
      linePos.hidden = !n;
      linePos.textContent = `dòng ${n} / ${codeList.children.length}`;
    },

    vars(values) {
      if (!varsEl) return;
      varsEl.replaceChildren();
      for (const [name, value] of Object.entries(values)) {
        const span = document.createElement('span');
        const b = document.createElement('b');
        b.textContent = String(value);
        if (name in lastVars && lastVars[name] !== value) b.className = 'changed';
        span.append(`${name} = `, b);
        varsEl.append(span);
      }
      lastVars = { ...values };
    },

    // tone: 'found' tô nhãn bằng màu thành công (xanh mòng két) thay cho màu nhấn.
    explain({ step, total, tag, tone, title, text, note, list, onPrev, onNext, nextLabel = 'Tiếp' }) {
      explainEl.hidden = false;
      handlers = { onPrev, onNext };
      if (!explainBody) {
        const label = document.createElement('p');
        label.className = 'card-label';
        explainBody = document.createElement('div');
        explainBody.className = 'explain-body';
        explainEl.replaceChildren(label, explainBody);
        if (onPrev || onNext) {
          const nav = document.createElement('div');
          nav.className = 'explain-nav';
          navPrev = document.createElement('button');
          navPrev.type = 'button';
          navPrev.className = 'btn';
          navPrev.innerHTML = `${icon('left')}<span>Lùi</span>`;
          navPrev.addEventListener('click', () => handlers.onPrev?.());
          navNext = document.createElement('button');
          navNext.type = 'button';
          navNext.className = 'btn primary';
          navNext.addEventListener('click', () => handlers.onNext?.());
          nav.append(navPrev, navNext);
          explainEl.append(nav);
        }
      }
      const label = explainEl.firstChild;
      label.innerHTML = `${icon('bulb')} `;
      label.append(step ? `Bước ${step}${total ? ` / ${total}` : ''}` : 'Giải thích');
      if (tag) {
        const t = document.createElement('span');
        t.className = tone ? `tag ${tone}` : 'tag';
        t.textContent = tag;
        label.append(t);
      }

      const body = [];
      if (title) { const h = document.createElement('h3'); h.textContent = title; body.push(h); }
      if (text) { const p = document.createElement('p'); p.textContent = text; body.push(p); }
      if (list?.length) {
        const ul = document.createElement('ul');
        for (const item of list) { const li = document.createElement('li'); li.textContent = item; ul.append(li); }
        body.push(ul);
      }
      if (note) {
        const n = document.createElement('div');
        n.className = 'note';
        n.innerHTML = icon('alert');
        const s = document.createElement('span');
        s.textContent = note;
        n.append(s);
        body.push(n);
      }
      // Đổi nội dung bằng hiệu ứng hiện dần ngắn (CSS animation) để mắt thấy "đã sang bước mới".
      // Dùng animation chứ không bật / tắt class theo khung hình: trang ở nền không chạy khung hình
      // thì chữ vẫn hiện đủ (trạng thái cuối của animation là hiện rõ).
      explainBody.replaceChildren(...body);
      explainBody.classList.remove('enter');
      void explainBody.offsetWidth;
      explainBody.classList.add('enter');

      if (navNext) {
        navNext.innerHTML = `<span>${nextLabel}</span>${icon('right')}`;
        navNext.disabled = !onNext;
        navPrev.disabled = !onPrev;
      }
    },

    timeline({ labels, count = labels?.length ?? 0, index = 0, onSeek }) {
      timelineEl.replaceChildren();
      if (count <= 0) return { set() {} };
      let set;
      if (labels && count <= 9) {
        const ol = document.createElement('ol');
        ol.className = 'steps';
        const items = labels.map((name, i) => {
          const li = document.createElement('li');
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = String(i + 1);
          button.setAttribute('aria-label', `Bước ${i + 1}: ${name}`);
          button.addEventListener('click', () => onSeek?.(i));
          const span = document.createElement('span');
          span.textContent = name;
          span.title = name;
          li.append(button, span);
          ol.append(li);
          return { li, button };
        });
        timelineEl.append(ol);
        set = (k) => items.forEach(({ li, button }, i) => {
          li.classList.toggle('done', i < k);
          li.classList.toggle('current', i === k);
          if (i === k) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
      } else {
        const wrap = document.createElement('label');
        wrap.className = 'scrub';
        const input = document.createElement('input');
        input.type = 'range';
        input.min = 0;
        input.max = count - 1;
        input.value = index;
        input.setAttribute('aria-label', 'Tua tới bước');
        const out = document.createElement('output');
        input.addEventListener('input', () => onSeek?.(Number(input.value)));
        wrap.append('Bước', input, out);
        timelineEl.append(wrap);
        set = (k) => { input.value = k; out.textContent = `${k + 1} / ${count}`; };
      }
      set(index);
      return { set };
    },
  };
}
