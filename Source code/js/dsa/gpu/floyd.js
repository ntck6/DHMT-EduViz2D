// FILE KHUNG – người làm: C (GPU), làm nếu kịp (đứng thứ 2 trong danh sách cắt). A tạo sẵn ngày
// 30/11/2026 theo KE_HOACH_DSA.md mục 2. C thay phần thân, GIỮ NGUYÊN tên hàm, rồi đặt READY = true.
//
// Floyd–Warshall trên GPU: ma trận khoảng cách n × n là một texture; mỗi bước k là MỘT lượt vẽ,
// điểm ảnh (i, j) lấy min(d[i][j], d[i][k] + d[k][j]).
export const READY = false;

/**
 * @param {WebGL2RenderingContext} gl
 * @returns {{ run(matrix: Float32Array, n: number): { dist: Float32Array, times: { upload: number, run: number, download: number } }, destroy(): void }}
 */
export function createGpuFloyd(gl) {
  void gl;
  throw new Error('createGpuFloyd: chưa làm – phần của C (js/dsa/gpu/floyd.js)');
}
