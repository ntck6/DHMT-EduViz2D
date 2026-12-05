// Tập dữ liệu thử nghiệm của trang đo (Ch4 mục 4.4) – B. Không dùng DOM nên kiểm được bằng node --test
// (tests/bench-scenes.test.mjs).
//
// Ba cảnh dựng theo bố cục của ba bài học, ghi đúng định dạng cảnh của js/render/hybrid.js:
//   - bars:  n cột liền nhau phủ kín chiều ngang (bài Sắp xếp);
//   - cells: n ô vuông xếp lưới + một đường đi truy vấn gồm tối đa 64 nút tròn nối liền (bài Tìm kiếm);
//   - graph: n nút tròn, số cạnh = density × n (mặc định 20, giống [3, mục 5, tr. 4–5], Hình 6), không có cạnh
//            trùng, không có cạnh tự nối (bài Đồ thị).
// Mọi số ngẫu nhiên lấy từ một seed cố định để hai máy đo cùng một dữ liệu.
// "Chuyển động" theo [2, mục 6.1, tr. 8]: mỗi khung mark ở vị trí ngẫu nhiên khác – ở đây mỗi mark có vị trí
// đầu (x0, y0) và vị trí cuối (x1, y1) ngẫu nhiên; bộ vẽ tính vị trí lúc t mỗi khung (như khi bài học chạy).
import { createScene, writeCircleMark, writeLinkMark, writeRectMark } from '../js/render/hybrid.js';

/** Số ngẫu nhiên giả trong [0, 1) – mulberry32, cùng seed thì cùng dãy. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTE = [0x0f766e, 0x14b8a6, 0xf59e0b, 0xf97316, 0x6366f1, 0x64748b];
const pick = (random) => PALETTE[Math.floor(random() * PALETTE.length)];

/**
 * n cột liền nhau, mỗi cột rộng W / n, chiều cao ngẫu nhiên trong [0,1·H, H], đáy ở cạnh dưới khung.
 * moving: mỗi cột trượt tới chỗ của một cột khác (hoán vị ngẫu nhiên) – giống lúc đổi chỗ trong bài Sắp xếp.
 * Trả về thêm `area`: tổng diện tích các cột (px² CSS) để kiểm độ đúng.
 */
export function barsScene(n, W, H, { seed = 1, moving = false } = {}) {
  const random = rng(seed);
  const scene = createScene({ rects: n });
  const w = W / n;
  const target = moving ? shuffle(Array.from({ length: n }, (_, i) => i), random) : null;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const h = H * (0.1 + 0.9 * random());
    const x0 = i * w;
    const x1 = moving ? target[i] * w : x0;
    writeRectMark(scene.rects, i, x0, H - h, x1, H - h, w, h, pick(random));
    area += w * h;
  }
  return { scene, area };
}

/**
 * n ô vuông xếp lưới (cột × hàng gần với tỉ lệ khung), cách nhau 1/8 cạnh ô; cộng một đường đi truy vấn:
 * q = min(64, n) nút tròn đặt ở tâm các ô ngẫu nhiên, nút k nối nút k + 1.
 */
export function cellsScene(n, W, H, { seed = 1, moving = false } = {}) {
  const random = rng(seed);
  const cols = Math.max(1, Math.ceil(Math.sqrt((n * W) / H)));
  const rows = Math.max(1, Math.ceil(n / cols));
  const size = Math.min(W / cols, H / rows);
  const gap = size / 8;
  const q = Math.min(64, n);
  const scene = createScene({ rects: n, circles: q, links: Math.max(0, q - 1) });
  const center = (i) => ({ x: (i % cols) * size + size / 2, y: Math.floor(i / cols) * size + size / 2 });
  for (let i = 0; i < n; i++) {
    const x = (i % cols) * size + gap / 2;
    const y = Math.floor(i / cols) * size + gap / 2;
    writeRectMark(scene.rects, i, x, y, x, y, size - gap, size - gap, pick(random));
  }
  const radius = Math.max(1, Math.min(6, size / 3));
  for (let k = 0; k < q; k++) {
    const a = center(Math.floor(random() * n));
    const b = moving ? center(Math.floor(random() * n)) : a;
    writeCircleMark(scene.circles, k, a.x, a.y, b.x, b.y, radius, 0xf59e0b);
  }
  for (let k = 0; k + 1 < q; k++) writeLinkMark(scene.links, k, k, k + 1, 1.5, 0xf97316, 0.9);
  return { scene, cols, rows };
}

/**
 * Đồ thị nút–cạnh: n nút tròn ở vị trí ngẫu nhiên trong khung, round(density × n) cạnh ngẫu nhiên không trùng
 * (cặp a < b). Nếu n quá nhỏ để có đủ cạnh không trùng thì lấy hết các cặp.
 */
export function graphScene(n, W, H, { seed = 1, density = 20, moving = false } = {}) {
  const random = rng(seed);
  const maxLinks = (n * (n - 1)) / 2;
  const m = Math.min(Math.round(density * n), maxLinks);
  const scene = createScene({ circles: n, links: m });
  const radius = n <= 2000 ? 3 : 2;
  const margin = radius + 1;
  const place = () => ({ x: margin + random() * (W - 2 * margin), y: margin + random() * (H - 2 * margin) });
  for (let i = 0; i < n; i++) {
    const a = place();
    const b = moving ? place() : a;
    writeCircleMark(scene.circles, i, a.x, a.y, b.x, b.y, radius, 0x0f766e);
  }
  const seen = new Set();
  let k = 0;
  if (m === maxLinks) {
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) writeLinkMark(scene.links, k++, a, b, 0.5, 0x64748b, 0.35);
  } else {
    while (k < m) {
      let a = Math.floor(random() * n);
      let b = Math.floor(random() * n);
      if (a === b) continue;
      if (a > b) [a, b] = [b, a];
      const key = a * n + b;
      if (seen.has(key)) continue;
      seen.add(key);
      writeLinkMark(scene.links, k++, a, b, 0.5, 0x64748b, 0.35);
    }
  }
  return { scene };
}

/** k chữ (giá trị số) rải đều trong khung, cỡ 12 px – phần CPU của thí nghiệm E4. */
export function labels(k, W, H, { seed = 1 } = {}) {
  const random = rng(seed);
  const out = [];
  for (let i = 0; i < k; i++) {
    out.push({ x: 20 + random() * (W - 40), y: 20 + random() * (H - 40), text: String(Math.floor(random() * 1000)), color: 0x111827, size: 12, align: 'center', baseline: 'middle' });
  }
  return out;
}

/**
 * Cảnh "một bước" của bài Sắp xếp từ cảnh cột `base`: hai cột i, j đổi chỗ (trượt sang chỗ của nhau) và đổi màu.
 * Chỉ 2 phần tử đổi – dùng cho E3 (G3: sửa từng phần tử so với nạp lại toàn bộ).
 */
export function swapStep(base, i, j, color = 0xf97316) {
  const step = { ...base, rects: base.rects.slice(), circles: base.circles, links: base.links, texts: base.texts };
  const F = 12;
  const xi = base.rects[i * F + 2];
  const xj = base.rects[j * F + 2];
  for (const [k, from, to] of [[i, xi, xj], [j, xj, xi]]) {
    const o = k * F;
    step.rects[o] = from; step.rects[o + 2] = to;
    step.rects[o + 8] = ((color >> 16) & 255) / 255;
    step.rects[o + 9] = ((color >> 8) & 255) / 255;
    step.rects[o + 10] = (color & 255) / 255;
  }
  return step;
}

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Trung bình, độ lệch chuẩn, nhỏ nhất, lớn nhất của một dãy số. */
export function summary(values) {
  const n = values.length;
  if (!n) return { mean: NaN, sd: NaN, min: NaN, max: NaN, count: 0 };
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const sd = n > 1 ? Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1)) : 0;
  return { mean, sd, min: Math.min(...values), max: Math.max(...values), count: n };
}

/** Một dòng CSV: chuỗi có dấu phẩy, ngoặc kép hoặc xuống dòng thì bọc trong ngoặc kép. */
export function csvRow(values) {
  return values.map((v) => {
    const s = typeof v === 'number' ? (Number.isFinite(v) ? String(Math.round(v * 1000) / 1000) : '') : String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(',');
}
