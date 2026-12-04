// Tìm kiếm hàng loạt – bài 2 (xem Documents/ke-hoach/KE_HOACH_DSA.md, sửa tối 01/12/2026).
// 6 thuật toán chạy trên CPU (A). Mảng đã sắp vẽ thành ô, nhiều truy vấn chạy cùng lúc.
// VẼ bằng bộ vẽ Lai duy nhất dùng THƯ VIỆN NetV.js [3] (js/render/hybrid.js, sửa 05/12/2026):
//   ô của mảng (rects), điểm dò của truy vấn (circles) → thư viện NetV.js (C); số trong ô, lo / mid / hi → Canvas 2D (A).
//
// Thuật toán (bản chạy nhanh + bản từng bước) nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/search.js    (A) băm, nội suy, nhị phân, mũ, nhảy bước, tuần tự
//                             *xxxSearchSteps(sorted, q) → yield { type: 'probe', i, line }
// Vẽ: mỗi bước → cảnh (MARK_FLOATS trong js/render/hybrid.js) → createHybridRenderer (B).
//
// Đo cho Ch.4 (theo [3] mục 5 và [2] mục 6.1): thời gian mỗi khung theo số ô. Mỗi ô là một nút NetV.js
// (khoảng 120 byte buffer / nút) → thử trước khi hứa n lớn hơn 65.536 ô.
//
// Helper có sẵn: render/hybrid.js (bộ vẽ Lai: ô, đường đi), core/hit-test.js, core/playback.js.
// Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (thuật toán, chữ) · C (gọi NetV.js) · B (cảnh, đo)',
    todo: [
      'Chọn 1 trong 6 thuật toán tìm kiếm; chạy từng bước, tô ô đang dò',
      'Bấm lên ô để đặt giá trị cần tìm; đếm số lần dò',
      'Chạy hàng loạt truy vấn, vẽ đường đi của từng truy vấn',
      'NetV.js vẽ ô và điểm dò, Canvas 2D vẽ số; hiện fps, thời gian mỗi khung',
    ],
  });
}
