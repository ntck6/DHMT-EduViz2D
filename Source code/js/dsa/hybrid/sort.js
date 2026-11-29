// FILE KHUNG – người làm: B (CPU+GPU). A tạo sẵn ngày 30/11/2026 theo KE_HOACH_DSA.md mục 2.
// B thay phần thân, GIỮ NGUYÊN tên hàm và dạng kết quả, rồi đặt READY = true.
//
// Sắp xếp lai CPU+GPU (Ch3 mục 3.4 ★, cài đặt theo [3]):
//   1. chia mảng thành k khối:         splitBlocks(a, k)            – js/dsa/cpu/merge.js (A, đã có)
//   2. GPU sắp từng khối:              gpuSorter.sort(khối)         – js/dsa/gpu/sort.js (C)
//   3. CPU trộn k khối:                kWayMerge(các khối) hoặc pairwiseMerge(các khối) – merge.js (A, đã có)
// T = T_sắp xếp (gpuSort) + T_chép (upload + download của các khối) + T_trộn (merge).
// Đo bằng performance.now(); phần GPU đo sau gl.finish().
//
// Trước khi C xong (T4 2/12): truyền gpuSorter giả có cùng dạng, ví dụ
//   { sort: (b) => ({ result: Float32Array.from(b).sort(), times: { upload: 0, sort: 0, download: 0 } }) }
// để làm và test phần chia khối, trộn, đo thời gian ngay.
// Kiểm tra: kết quả phải bằng mergeSort(a) của A trên nhiều n, nhiều k, nhiều phân bố.
//
// Ghi chú cho Ch4 (G1): trên Node, n = 2²⁰ … 2²³, pairwiseMerge nhanh hơn kWayMerge khi k ≥ 4
// (JavaScript một luồng, không SIMD). Nên cho chọn cách trộn bằng `merge` để đo cả hai trong trình duyệt.
export const READY = false;

/**
 * @param {Float32Array} a
 * @param {{ k: number, gpuSorter: { sort(b: Float32Array): { result: Float32Array, times: { upload: number, sort: number, download: number } } }, merge?: 'kway' | 'pairwise' }} options
 * @returns {{ result: Float32Array, times: { gpuSort: number, copy: number, merge: number } }}
 */
export function hybridSort(a, { k, gpuSorter, merge = 'kway' } = {}) {
  void a; void gpuSorter;
  throw new Error(`hybridSort (k = ${k}, trộn ${merge}): chưa làm – phần của B (js/dsa/hybrid/sort.js)`);
}
