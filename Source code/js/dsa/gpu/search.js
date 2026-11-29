// FILE KHUNG – người làm: C (GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2.
// C thay phần thân, GIỮ NGUYÊN tên hàm và dạng kết quả, rồi đặt READY = true.
//
// Tìm kiếm hàng loạt trên GPU (Ch3 mục 3.6, theo [4]): mảng đã sắp nằm trong một texture, các truy vấn
// trong texture khác; mỗi điểm ảnh của framebuffer kết quả xử lý MỘT truy vấn.
// Kết quả: vị trí phần tử lớn nhất ≤ truy vấn (−1 nếu không có) – cùng nghĩa với binarySearch của A.
export const READY = false;

/**
 * @param {WebGL2RenderingContext} gl
 * @param {{ method?: 'binary' | 'interpolation' | 'linear' }} [options]
 * @returns {{ search(sorted: Float32Array, queries: Float32Array): { result: Int32Array, times: { upload: number, search: number, download: number } }, destroy(): void }}
 */
export function createGpuSearch(gl, { method = 'binary' } = {}) {
  void gl;
  throw new Error(`createGpuSearch (${method}): chưa làm – phần của C (js/dsa/gpu/search.js)`);
}
