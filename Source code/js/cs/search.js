// Tìm kiếm hàng loạt – bài 2 (xem Documents/ke-hoach/KE_HOACH_DSA.md, sửa tối 01/12/2026).
// 6 thuật toán chạy trên CPU (A). Mảng đã sắp vẽ thành ô, nhiều truy vấn chạy cùng lúc.
// VẼ bằng bộ vẽ Lai duy nhất theo [2] Stardust (js/render/hybrid.js), thanh trượt gpuShare = phần mark giao GPU:
//   ô của mảng, đường đi của truy vấn → phần GPU (C) / phần CPU (A); số trong ô, lo / mid / hi luôn ở phần CPU.
//
// Thuật toán (bản chạy nhanh + bản từng bước) nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/search.js    (A) băm, nội suy, nhị phân, mũ, nhảy bước, tuần tự
//                             *xxxSearchSteps(sorted, q) → yield { type: 'probe', i, line }
// Vẽ: mỗi bước → cảnh (MARK_FLOATS trong js/render/hybrid.js) → createHybridRenderer (B).
//
// Đo cho Ch.4 (theo [2] mục 6.1): thời gian mỗi khung khi quét gpuShare 0 → 1, n tới 2²⁰ ô.
//
// Helper có sẵn: render/hybrid.js (bộ vẽ Lai: ô, đường đi), core/hit-test.js, core/playback.js.
// Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (thuật toán, phần CPU) · C (phần GPU) · B (chia, ghép, đo)',
    todo: [
      'Chọn 1 trong 6 thuật toán tìm kiếm; chạy từng bước, tô ô đang dò',
      'Bấm lên ô để đặt giá trị cần tìm; đếm số lần dò',
      'Chạy hàng loạt truy vấn, vẽ đường đi của từng truy vấn',
      'Thanh trượt gpuShare: phần mark giao GPU vẽ (bộ vẽ Lai theo Stardust); hiện fps, thời gian mỗi khung',
    ],
  });
}
