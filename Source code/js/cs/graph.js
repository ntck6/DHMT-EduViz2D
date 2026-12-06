// Đồ thị – bài 4 (xem Documents/ke-hoach/KE_HOACH_DSA.md; đổi thuật toán ngày 06/12/2026).
// 4 thuật toán chạy trên CPU (A): BFS, DFS (duyệt), Dijkstra (đường ngắn nhất), Prim (cây khung nhỏ nhất).
// VẼ bằng bộ vẽ Lai duy nhất dùng THƯ VIỆN NetV.js [3] (js/render/hybrid.js, sửa 05/12/2026):
//   ô lưới (rects), nút (circles), cạnh (links nối hai nút tròn), đường đi → thư viện NetV.js (C, WebGL 2);
//   nhãn khoảng cách, trọng số cạnh, hàng đợi / heap → Canvas 2D (A). Đây đúng là việc NetV.js làm tốt nhất.
//
// Hai chế độ: (1) lưới – rê chuột vẽ tường, chi phí ô, đặt điểm đầu / đích (BFS, DFS, Dijkstra);
//             (2) đồ thị nhỏ có trọng số – bấm đúp thêm node, kéo nối cạnh (Dijkstra, Prim).
//
// Thuật toán nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/graph.js   (A) bfs, dfs, dijkstra, prim
//                          *xxxSteps(graph, …) → yield { type: 'visit'|'frontier'|'relax'|'path'|'tree', node, edge, line }
//                          graph = { n, adj: [[{ to, w }]] }; gridToGraph(walls, costs)
// Vẽ: mỗi bước → cảnh (định dạng MARK_FLOATS trong js/render/hybrid.js) → createHybridRenderer (B),
//   gồm js/render/netv-part.js (C, gọi NetV.js) và js/render/cpu-part.js (A, chữ). Cạnh phải nối hai hình tròn.
//
// Đo cho Ch.4 (làm lại [3] mục 5, Hình 6; trung bình theo [2] mục 6.1): fps theo số nút, số cạnh = 20 × số nút,
// 1.000 → 50.000 nút. Lưới lớn (mỗi ô một nút) chưa thử với NetV.js – thử trước khi hứa 1024 × 1024.
// Quy ước lưới: đi 4 hướng; xét ô kề theo thứ tự lên, phải, xuống, trái; Dijkstra, Prim gặp hai đỉnh cùng khóa thì chọn chỉ số nhỏ hơn.
//
// Nhãn node và trọng số cạnh là texts của cảnh – do phần CPU (Canvas 2D) vẽ.
// Helper có sẵn: core/drag.js, core/playback.js, core/hit-test.js (cellAt), render/hybrid.js (bộ vẽ Lai: lưới, nút, cạnh),
// controls.select (chọn thuật toán). Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (thuật toán, chữ) · C (gọi NetV.js) · B (cảnh, đo)',
    todo: [
      'Chọn 1 trong 4 thuật toán (BFS, DFS, Dijkstra, Prim); chạy từng bước, hiện hàng đợi / ngăn xếp / heap đang dùng',
      'Chế độ lưới: rê chuột vẽ / xóa tường, chi phí ô, kéo điểm đầu và đích',
      'Chế độ đồ thị nhỏ có trọng số (Dijkstra, Prim): bấm đúp thêm node, kéo nối cạnh',
      'Tô màu ô đã thăm, đang xét, đường ngắn nhất / cây khung (NetV.js vẽ ô, nút, cạnh; Canvas 2D vẽ chữ); hiện fps, thời gian mỗi khung',
    ],
  });
}
