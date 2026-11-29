// FILE KHUNG – người làm: B (CPU+GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2.
// B thay phần thân, GIỮ NGUYÊN tên hàm và dạng kết quả, rồi đặt READY = true.
//
// Tìm kiếm hàng loạt lai (Ch3 mục 3.6, theo mô hình chia việc của [4]): CPU làm tỉ lệ f của các truy vấn
// bằng binarySearch của A (js/dsa/cpu/search.js), GPU làm phần còn lại bằng createGpuSearch của C.
// Kết quả gộp lại đúng thứ tự truy vấn; phải bằng binarySearch(sorted, queries) của A.
export const READY = false;

/**
 * @param {Float32Array} sorted
 * @param {Float32Array} queries
 * @param {{ f: number, gpuSearch: { search(sorted: Float32Array, queries: Float32Array): { result: Int32Array, times: object } } }} options
 * @returns {{ result: Int32Array, times: { cpu: number, gpu: number, copy: number } }}
 */
export function hybridSearch(sorted, queries, { f, gpuSearch } = {}) {
  void sorted; void queries; void gpuSearch;
  throw new Error(`hybridSearch (f = ${f}): chưa làm – phần của B (js/dsa/hybrid/search.js)`);
}
