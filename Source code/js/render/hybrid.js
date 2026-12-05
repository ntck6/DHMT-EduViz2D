// BỘ VẼ DUY NHẤT của phần mềm: bộ vẽ LAI theo [3] NetV.js (Han, Pan, Zhao, Chen, Visual Informatics 2021).
// Người phụ trách: B. A viết bản đầu ngày 01/12/2026; ngày 05/12/2026 chuyển sang DÙNG THƯ VIỆN NetV.js
// (lib/netv.min.js) và bỏ tham số gpuShare. Không dùng DOM → các hàm ghi mark và vòng đời setScene / draw
// kiểm tra được bằng node --test.
//
// NGUỒN [3] (Reference/Han-et-al-2021.pdf, số trang theo file PDF):
//   (N4) Mục 3.2.5, trang 4: WebGL vẽ nút và cạnh, nhãn vẽ trên CPU (SVG) và chỉ cho ít phần tử.
//        → ở đây: phần GPU = thư viện NetV.js vẽ MỌI mark (render/netv-part.js); phần CPU = Canvas 2D chỉ
//          vẽ chữ (render/cpu-part.js). Nhóm dùng Canvas 2D thay SVG để cùng là canvas HTML5.
//   (N5) Mục 5, Hình 6, trang 4–5: đo fps theo số phần tử.
//        → ở đây: times() trả thời gian từng phần để Ch4 làm lại thí nghiệm Hình 6. Cách lấy trung bình
//          (30 khung, chạy 10 lần) theo [2] Stardust mục 6.1, trang 8, vì [3] không ghi số lần chạy.
//
// Thuật toán DSA chạy trên CPU và sinh ra các bước; mỗi bước được đổi thành một CẢNH (scene) rồi vẽ bằng
// hai phần chồng lên nhau trên cùng khung vẽ:
//   - phần GPU (netv-part.js): thư viện NetV.js, canvas WebGL 2 nằm dưới – vẽ mọi hình;
//   - phần CPU (cpu-part.js): canvas 2D nằm trên – vẽ toàn bộ chữ.
//
// Vòng lặp (theo [6] Parisi chương 5): mỗi khung (ticker PixiJS → requestAnimationFrame) gọi draw(t),
// t ∈ [0, 1] là tiến độ chuyển động của bước hiện tại. setScene chỉ gọi khi cảnh đổi – lúc đó mới đưa dữ liệu
// vào NetV.js; trong lúc trượt, draw(t) chỉ dời các hình đang di chuyển (NetV.js không nội suy trên GPU, xem
// netv-part.js).
//
// Đo (Ch4): times() trả về thời gian (ms) của khung vừa vẽ: gpu (phần NetV.js, có gl.finish() để GPU vẽ xong
// thật), cpu (phần chữ Canvas 2D), frame (cả khung); setup = thời gian setScene gần nhất.
export const READY = true;

/**
 * ĐỊNH DẠNG CẢNH – số float của MỘT mark trong mỗi lớp:
 *   rects   x0, y0, x1, y1, w, h0, h1, arc, r, g, b, a – góc trên trái đi từ (x0, y0) tới (x1, y1) theo t,
 *           chiều cao đổi từ h0 tới h1; arc: độ nảy (px) – hình nhấc lên arc·sin(πt) rồi đáp xuống
 *   circles x0, y0, x1, y1, radius, arc, r, g, b, a   – tâm đi từ (x0, y0) tới (x1, y1) theo t, nảy như trên
 *   links   a, b, width, r, g, b, a            – cạnh nối hình tròn thứ a với hình tròn thứ b
 * Cạnh phải nối hai hình tròn vì cạnh của NetV.js luôn nối hai nút (mã nguồn NetV.js: link có source,
 * target); cạnh tự đi theo nút khi nút di chuyển.
 * Tọa độ: điểm ảnh CSS, gốc ở góc trên trái, y hướng xuống. Màu: 0..1, chưa nhân alpha.
 * Ngoài ba lớp hình, cảnh có texts (định dạng ở cpu-part.js) – luôn do phần CPU vẽ.
 *
 * THỨ TỰ VẼ: NetV.js vẽ mọi nút bằng một lệnh, nút thêm sau nằm trên. Mặc định mọi hình tròn vẽ sau mọi
 * hình chữ nhật. circleAfter[k] = i (≥ 0) cho hình tròn thứ k vẽ ngay sau hình chữ nhật thứ i – dùng khi một
 * hình ghép từ chữ nhật + tròn (khối bo góc) phải nằm dưới hình ghép vẽ sau nó. -1 = cuối cùng như mặc định.
 */
export const MARK_FLOATS = Object.freeze({ rects: 12, circles: 10, links: 7 });
export const LAYERS = Object.freeze(Object.keys(MARK_FLOATS));

/**
 * @typedef {{ rects: Float32Array, circles: Float32Array, links: Float32Array }} Marks
 * @typedef {Marks & { texts: object[] }} Scene
 */

/** Cảnh rỗng có sẵn chỗ cho số hình mỗi lớp. */
export function createScene({ rects = 0, circles = 0, links = 0 } = {}) {
  return {
    rects: new Float32Array(rects * MARK_FLOATS.rects),
    circles: new Float32Array(circles * MARK_FLOATS.circles),
    links: new Float32Array(links * MARK_FLOATS.links),
    circleAfter: new Int32Array(circles).fill(-1),
    texts: [],
  };
}

// color: số 0xrrggbb.
function writeColor(data, o, color, alpha) {
  data[o] = ((color >> 16) & 255) / 255;
  data[o + 1] = ((color >> 8) & 255) / 255;
  data[o + 2] = (color & 255) / 255;
  data[o + 3] = alpha;
}

/**
 * Ghi hình chữ nhật thứ i: góc trên trái đi từ (x0, y0) tới (x1, y1), rộng w, cao h (lúc t = 1).
 * h0: chiều cao lúc t = 0 (mặc định = h, không đổi); arc: độ nảy giữa chừng (px, mặc định 0).
 */
export function writeRectMark(data, i, x0, y0, x1, y1, w, h, color, alpha = 1, h0 = h, arc = 0) {
  const o = i * MARK_FLOATS.rects;
  data[o] = x0; data[o + 1] = y0; data[o + 2] = x1; data[o + 3] = y1;
  data[o + 4] = w; data[o + 5] = h0; data[o + 6] = h; data[o + 7] = arc;
  writeColor(data, o + 8, color, alpha);
}

/** Ghi hình tròn thứ i: tâm đi từ (x0, y0) tới (x1, y1); arc như writeRectMark. */
export function writeCircleMark(data, i, x0, y0, x1, y1, radius, color, alpha = 1, arc = 0) {
  const o = i * MARK_FLOATS.circles;
  data[o] = x0; data[o + 1] = y0; data[o + 2] = x1; data[o + 3] = y1; data[o + 4] = radius; data[o + 5] = arc;
  writeColor(data, o + 6, color, alpha);
}

/** Ghi cạnh thứ i nối hình tròn thứ a với hình tròn thứ b. */
export function writeLinkMark(data, i, a, b, width, color, alpha = 1) {
  const o = i * MARK_FLOATS.links;
  data[o] = a; data[o + 1] = b; data[o + 2] = width;
  writeColor(data, o + 3, color, alpha);
}

/** Số mark thật của mỗi lớp: `counts` (khi mảng được cấp dư để dùng lại) hoặc độ dài mảng. */
export function markCounts(scene, counts = {}) {
  const out = {};
  for (const name of LAYERS) {
    const capacity = Math.floor((scene[name]?.length ?? 0) / MARK_FLOATS[name]);
    out[name] = Math.min(counts[name] ?? Infinity, capacity);
  }
  return out;
}

/**
 * @param {{
 *   gpuPart: { upload(scene: Scene, counts: object): void, draw(t: number): void, finish?(): void, destroy(): void },
 *   cpuPart: { draw(texts: object[], t: number): void, destroy(): void },
 *   measureGpu?: boolean,
 * }} parts
 */
export function createHybridRenderer({ gpuPart, cpuPart, measureGpu = true } = {}) {
  if (!gpuPart || !cpuPart) throw new Error('createHybridRenderer: cần gpuPart, cpuPart');
  let scene = null;
  const last = { cpu: 0, gpu: 0, frame: 0, setup: 0 };

  return {
    /** counts: số mark thật mỗi lớp khi mảng của cảnh được cấp dư (dùng lại giữa các bước). */
    setScene(nextScene, counts = {}) {
      scene = nextScene;
      const start = performance.now();
      gpuPart.upload(scene, markCounts(scene, counts));
      last.setup = performance.now() - start;
    },
    draw(t) {
      if (!scene) return;
      const start = performance.now();
      gpuPart.draw(t);          // [3] (N4): NetV.js (WebGL 2) vẽ mọi hình …
      if (measureGpu) gpuPart.finish?.();
      const mid = performance.now();
      cpuPart.draw(scene.texts, t); // … Canvas 2D vẽ chữ chồng lên trên
      const end = performance.now();
      last.gpu = mid - start;
      last.cpu = end - mid;
      last.frame = end - start;
    },
    times() { return { ...last }; },
    destroy() {
      gpuPart.destroy();
      cpuPart.destroy();
    },
  };
}
