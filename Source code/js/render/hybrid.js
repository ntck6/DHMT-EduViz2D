// BỘ VẼ DUY NHẤT của phần mềm: bộ vẽ LAI theo [2] Stardust (Ren, Lee, Höllerer, EuroVis 2017), mục 3.
// Người phụ trách: B (chia, ghép, đo). A viết bản đầu ngày 01/12/2026. Không dùng DOM → splitMarks và
// các hàm ghi mark kiểm tra được bằng node --test.
//
// Thuật toán DSA chạy trên CPU và sinh ra các bước; mỗi bước được đổi thành một CẢNH (scene) rồi vẽ bằng
// hai phần chồng lên nhau trên cùng khung vẽ:
//   - phần GPU (gpu-part.js): canvas WebGL 2 nằm dưới – vẽ gpuShare × số mark của mỗi lớp;
//   - phần CPU (cpu-part.js): canvas 2D nằm trên – vẽ số mark còn lại + TOÀN BỘ chữ.
// gpuShare (0 → 1) = phần mark giao GPU vẽ:
//   0            mọi mark do Canvas 2D vẽ – đầu mút "CPU", giống mốc "standard HTML5 Canvas" của [2] mục 6.1;
//   1 (mặc định) mọi mark do GPU vẽ, chữ do Canvas 2D vẽ – đúng cách lai của [2] mục 3.
// Chia mỗi lớp: round(gpuShare · số mark) mark ĐẦU của lớp → phần GPU, phần còn lại → phần CPU.
//
// Vòng lặp (theo [5] Parisi chương 5): mỗi khung requestAnimationFrame gọi draw(t), t ∈ [0, 1] là tiến độ
// chuyển động của bước hiện tại. setScene / setGpuShare chỉ gọi khi cảnh hoặc tham số đổi – lúc đó mới tải
// buffer lên GPU; draw(t) không tải lại buffer (ý chính của [2] mục 4).
//
// Đo (Ch4, theo [2] mục 6.1): times() trả về thời gian (ms) của khung vừa vẽ: cpu (phần Canvas 2D),
// gpu (phần WebGL, đo sau gl.finish() để GPU vẽ xong thật), frame (cả khung); setup = thời gian setScene
// gần nhất (chia + tải buffer).
export const READY = true;

/**
 * ĐỊNH DẠNG CẢNH – số float của MỘT mark trong mỗi lớp:
 *   rects   x0, y0, x1, y1, w, h, r, g, b, a   – góc trên trái đi từ (x0, y0) tới (x1, y1) theo t
 *   circles x0, y0, x1, y1, radius, r, g, b, a – tâm đi từ (x0, y0) tới (x1, y1) theo t
 *   lines   ax, ay, bx, by, width, r, g, b, a  – đoạn thẳng đứng yên
 * Tọa độ: điểm ảnh CSS, gốc ở góc trên trái, y hướng xuống. Màu: 0..1, chưa nhân alpha.
 * Ngoài ba lớp mark, cảnh có texts (định dạng ở cpu-part.js) – luôn do phần CPU vẽ.
 */
export const MARK_FLOATS = Object.freeze({ rects: 10, circles: 9, lines: 9 });
const LAYERS = Object.keys(MARK_FLOATS);

/**
 * @typedef {{ rects: Float32Array, circles: Float32Array, lines: Float32Array }} Marks
 * @typedef {Marks & { texts: object[] }} Scene
 */

/** Cảnh rỗng có sẵn chỗ cho n hình chữ nhật. */
export function createScene({ rects = 0, circles = 0, lines = 0 } = {}) {
  return {
    rects: new Float32Array(rects * MARK_FLOATS.rects),
    circles: new Float32Array(circles * MARK_FLOATS.circles),
    lines: new Float32Array(lines * MARK_FLOATS.lines),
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

/** Ghi hình chữ nhật thứ i: góc trên trái đi từ (x0, y0) tới (x1, y1). */
export function writeRectMark(data, i, x0, y0, x1, y1, w, h, color, alpha = 1) {
  const o = i * MARK_FLOATS.rects;
  data[o] = x0; data[o + 1] = y0; data[o + 2] = x1; data[o + 3] = y1; data[o + 4] = w; data[o + 5] = h;
  writeColor(data, o + 6, color, alpha);
}

/** Ghi hình tròn thứ i: tâm đi từ (x0, y0) tới (x1, y1). */
export function writeCircleMark(data, i, x0, y0, x1, y1, radius, color, alpha = 1) {
  const o = i * MARK_FLOATS.circles;
  data[o] = x0; data[o + 1] = y0; data[o + 2] = x1; data[o + 3] = y1; data[o + 4] = radius;
  writeColor(data, o + 5, color, alpha);
}

/** Ghi đoạn thẳng thứ i từ (ax, ay) tới (bx, by). */
export function writeLineMark(data, i, ax, ay, bx, by, width, color, alpha = 1) {
  const o = i * MARK_FLOATS.lines;
  data[o] = ax; data[o + 1] = ay; data[o + 2] = bx; data[o + 3] = by; data[o + 4] = width;
  writeColor(data, o + 5, color, alpha);
}

/**
 * Chia mark mỗi lớp theo gpuShare: round(gpuShare · số mark) mark ĐẦU → GPU, còn lại → CPU.
 * Không chép dữ liệu (subarray). `counts` (tùy chọn) giới hạn số mark thật của mỗi lớp khi mảng dài hơn.
 * @returns {{ gpu: Marks, cpu: Marks }}
 */
export function splitMarks(scene, gpuShare, counts = {}) {
  const share = Math.min(1, Math.max(0, gpuShare));
  const gpu = {};
  const cpu = {};
  for (const name of LAYERS) {
    const floats = MARK_FLOATS[name];
    const data = scene[name] ?? new Float32Array(0);
    const count = Math.min(counts[name] ?? Infinity, Math.floor(data.length / floats));
    const g = Math.round(share * count);
    gpu[name] = data.subarray(0, g * floats);
    cpu[name] = data.subarray(g * floats, count * floats);
  }
  return { gpu, cpu };
}

/**
 * @param {{
 *   gl: WebGL2RenderingContext,
 *   cpuPart: { draw(marks: Marks, texts: object[], t: number): void, destroy(): void },
 *   gpuPart: { upload(marks: Marks): void, draw(t: number): void, destroy(): void },
 *   measureGpu?: boolean,
 * }} parts
 */
export function createHybridRenderer({ gl, cpuPart, gpuPart, measureGpu = true } = {}) {
  if (!gl || !cpuPart || !gpuPart) throw new Error('createHybridRenderer: cần gl, cpuPart, gpuPart');
  let gpuShare = 1;
  let scene = null;
  let counts = {};
  let split = { gpu: {}, cpu: { rects: new Float32Array(0), circles: new Float32Array(0), lines: new Float32Array(0) } };
  const last = { cpu: 0, gpu: 0, frame: 0, setup: 0 };

  function apply() {
    const start = performance.now();
    split = splitMarks(scene, gpuShare, counts);
    gpuPart.upload(split.gpu);
    last.setup = performance.now() - start;
  }

  return {
    /** counts: số mark thật mỗi lớp khi mảng của cảnh được cấp dư (dùng lại giữa các bước). */
    setScene(nextScene, nextCounts = {}) {
      scene = nextScene;
      counts = nextCounts;
      apply();
    },
    setGpuShare(value) {
      gpuShare = Math.min(1, Math.max(0, value));
      if (scene) apply();
    },
    get gpuShare() { return gpuShare; },
    draw(t) {
      if (!scene) return;
      const start = performance.now();
      gpuPart.draw(t);
      if (measureGpu) gl.finish();
      const mid = performance.now();
      cpuPart.draw(split.cpu, scene.texts, t);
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
