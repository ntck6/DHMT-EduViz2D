// FILE KHUNG – người làm: C (GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2.
// C thay phần thân, GIỮ NGUYÊN tên hàm và dạng kết quả, rồi đặt READY = true.
//
// Đường đi trên lưới bằng GPU (Ch3 mục 3.7, theo [8]): khoảng cách nằm trong texture; mỗi lượt vẽ,
// mỗi ô lấy min(khoảng cách 4 ô kề + chi phí ô) – lan một tầng. Lặp tới khi không ô nào đổi.
//   method 'bfs': mọi ô chi phí 1 · 'bellman-ford': chi phí theo `costs`.
// Lưới cols × rows, ô (r, c) ở chỉ số r * cols + c. walls[i] = 1 là tường. start là chỉ số ô bắt đầu.
// dist của ô không tới được = +∞.
export const READY = false;

/**
 * @param {WebGL2RenderingContext} gl
 * @param {{ method?: 'bfs' | 'bellman-ford', cols: number, rows: number }} options
 * @returns {{ run(walls: Uint8Array, costs: Float32Array | null, start: number): { dist: Float32Array, passes: number, times: { upload: number, run: number, download: number } }, destroy(): void }}
 */
export function createGridPaths(gl, { method = 'bfs', cols, rows } = {}) {
  void gl;
  throw new Error(`createGridPaths (${method}, ${cols}×${rows}): chưa làm – phần của C (js/dsa/gpu/grid.js)`);
}
