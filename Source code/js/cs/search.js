// Tìm kiếm hàng loạt – bài 2 (xem Documents/ke-hoach/KE_HOACH_DSA.md). Giao diện: A; GPU: C; lai: B.
// Tác vụ 2D minh họa: mảng đã sắp xếp vẽ thành cột, nhiều truy vấn chạy cùng lúc.
//
// Thuật toán (bản chạy nhanh + bản từng bước) nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/search.js    (A) băm, nội suy, nhị phân, mũ, nhảy bước, tuần tự
//                             *xxxSearchSteps(sorted, q) → yield { type: 'probe', i, line }
//   dsa/gpu/search.js    (C) createGpuSearch(gl, { method }) – mỗi điểm ảnh một truy vấn
//   dsa/hybrid/search.js (B) hybridSearch(sorted, queries, { f, gpuSearch }) – CPU làm phần f
//
// Đo cho Ch.4 (mục 4.6): thời gian CPU / GPU / Lai theo số truy vấn; số lần dò của 6 thuật toán
// trên dữ liệu phân bố đều và lệch.
//
// Helper có sẵn: webgl/instanced-rects.js (vẽ cột), core/hit-test.js, core/playback.js.
// Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (CPU) · C (GPU) · B (lai)',
    todo: [
      'Chọn 1 trong 6 thuật toán tìm kiếm; chạy từng bước, tô ô đang dò',
      'Bấm lên cột để đặt giá trị cần tìm; đếm số lần dò',
      'Chạy hàng loạt truy vấn: CPU / GPU / Lai, hiện thời gian từng công đoạn',
      'Thanh trượt tỉ lệ f chia việc CPU–GPU cho bản lai',
    ],
  });
}
