// Đồ thị – bài 3 (xem Documents/ke-hoach/KE_HOACH_DSA.md, sửa tối 01/12/2026).
// 4 thuật toán chạy trên CPU (A): BFS, A*, Bellman–Ford, Floyd–Warshall.
// VẼ bằng bộ vẽ Lai duy nhất theo [2] Stardust (js/render/hybrid.js), thanh trượt gpuShare = phần mark giao GPU:
//   mark (ô lưới, nút, cạnh, đường đi) → phần GPU (C) / phần CPU (A) theo gpuShare; nhãn khoảng cách,
//   hàng đợi / heap luôn ở phần CPU (Canvas 2D).
//
// Hai chế độ: (1) lưới – rê chuột vẽ tường, chi phí ô, đặt điểm đầu / đích (BFS, A*, Bellman–Ford);
//             (2) đồ thị nhỏ tự vẽ – bấm đúp thêm node, kéo nối cạnh (Floyd–Warshall).
//
// Thuật toán nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/graph.js   (A) bfs, astar, bellmanFord, floydWarshall
//                          *xxxSteps(graph, …) → yield { type: 'visit'|'frontier'|'relax'|'path'|'tree', node, edge, line }
//                          graph = { n, adj: [[{ to, w }]] }; gridToGraph(walls, costs)
// Vẽ: mỗi bước → cảnh (định dạng MARK_FLOATS trong js/render/hybrid.js) → createHybridRenderer (B),
//   gồm js/render/gpu-part.js (C) và js/render/cpu-part.js (A).
//
// Đo cho Ch.4 (theo [2] mục 6.1): thời gian mỗi khung khi quét gpuShare 0 → 1, lưới tới 1024 × 1024,
// đồ thị tới 10⁵ cạnh. A* dùng hàm ước lượng Manhattan.
// Quy ước lưới: đi 4 hướng; xét ô kề theo thứ tự lên, phải, xuống, trái; A* gặp hai ô cùng f thì chọn ô có g lớn hơn.
//
// Nhãn node và trọng số cạnh là texts của cảnh – do phần CPU (Canvas 2D) vẽ.
// Helper có sẵn: core/drag.js, core/playback.js, core/hit-test.js (cellAt), render/hybrid.js (bộ vẽ Lai: lưới, nút, cạnh),
// controls.select (chọn thuật toán). Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (thuật toán, phần CPU) · C (phần GPU) · B (chia, ghép, đo)',
    todo: [
      'Chọn 1 trong 4 thuật toán (BFS, A*, Bellman–Ford, Floyd–Warshall); chạy từng bước, hiện hàng đợi / heap đang dùng',
      'Thanh trượt gpuShare: phần mark (ô, nút, cạnh) giao GPU vẽ (bộ vẽ Lai theo Stardust)',
      'Chế độ lưới: rê chuột vẽ / xóa tường, chi phí ô, kéo điểm đầu và đích',
      'Chế độ đồ thị nhỏ (Floyd–Warshall): bấm đúp thêm node, kéo nối cạnh',
      'Tô màu ô đã thăm, đang xét, đường ngắn nhất; hiện fps, thời gian mỗi khung theo gpuShare',
    ],
  });
}
