// FILE KHUNG – người làm: C (GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2 để giao diện
// và B gọi đúng tên hàm. C thay phần thân, GIỮ NGUYÊN tên hàm và dạng kết quả, rồi đặt READY = true.
//
// Sắp xếp trên GPU bằng WebGL 2 (Ch3 mục 3.3, theo [2]):
//   - tải mảng lên texture số thực (R32F), đệm +∞ cho đủ n = 2ᵏ;
//   - bitonic: mỗi bước (k, j) là MỘT lượt vẽ hình chữ nhật phủ kín vào framebuffer, fragment shader
//     so sánh điểm ảnh i với i XOR j; hai texture đổi vai đọc / ghi sau mỗi lượt (ping-pong);
//   - đọc về bằng readPixels, cắt bỏ phần đệm.
// Đo thời gian bằng performance.now() sau gl.finish() để GPU chạy xong thật.
// Kiểm tra: so kết quả với js/dsa/cpu/sort.js (bitonicSort, mergeSort) trên nhiều n, nhiều phân bố.
export const READY = false;

/**
 * @param {WebGL2RenderingContext} gl
 * @param {{ method?: 'bitonic' | 'odd-even' | 'counting' }} [options]
 * @returns {{ sort(a: Float32Array): { result: Float32Array, times: { upload: number, sort: number, download: number } }, destroy(): void }}
 */
export function createGpuSorter(gl, { method = 'bitonic' } = {}) {
  void gl;
  throw new Error(`createGpuSorter (${method}): chưa làm – phần của C (js/dsa/gpu/sort.js)`);
}
