// FILE KHUNG – người làm: C (GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2.
// C thay phần thân, GIỮ NGUYÊN tên hàm, rồi đặt READY = true.
//
// Tổng tiền tố (scan) Hillis–Steele trên GPU (Ch3 mục 3.5): log₂n lượt vẽ; lượt d, điểm ảnh i cộng
// thêm giá trị ở i − 2ᵈ. Kết quả là tổng tiền tố bao gồm (inclusive).
export const READY = false;

/**
 * @param {WebGL2RenderingContext} gl
 * @returns {{ scan(a: Float32Array): { result: Float32Array, times: { upload: number, scan: number, download: number } }, destroy(): void }}
 */
export function createGpuScan(gl) {
  void gl;
  throw new Error('createGpuScan: chưa làm – phần của C (js/dsa/gpu/scan.js)');
}
