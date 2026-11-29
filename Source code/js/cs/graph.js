// Đồ thị – bài 3 (xem Documents/ke-hoach/KE_HOACH_DSA.md). Giao diện: A; GPU: C (theo [8]); so sánh CPU với GPU: B.
// Không làm bản lai (chốt 30/11/2026, để Ch5 theo [9]).
// Tác vụ 2D minh họa: tương tác chọn, kéo-thả node; lưới nhiều ô cập nhật theo từng bước.
//
// Hai chế độ: (1) đồ thị tự vẽ – bấm đúp thêm node, kéo nối cạnh;
//             (2) lưới – rê chuột vẽ tường, đặt điểm đầu / đích (dùng cho A*, BFS lưới, GPU).
//
// Thuật toán nằm ở js/dsa/, không import PixiJS:
//   dsa/cpu/graph.js   (A) bfs, dfs, topoSort, dijkstra, astar, prim, bellmanFord, floydWarshall
//                          *xxxSteps(graph, …) → yield { type: 'visit'|'frontier'|'relax'|'path'|'tree', node, edge, line }
//                          graph = { n, adj: [[{ to, w }]] }; gridToGraph(walls, costs)
//   dsa/gpu/grid.js    (C) createGridPaths(gl, { method: 'bfs'|'bellman-ford' }) – mỗi lượt vẽ lan một tầng
//   dsa/gpu/floyd.js   (C) createGpuFloyd(gl) – nếu kịp
//
// Đo cho Ch.4 (mục 4.7): số ô duyệt của A* so với Dijkstra trên lưới 20², 50², 100², tường 0 / 20 / 30 %,
// 10 cặp điểm ngẫu nhiên (seed cố định), độ dài đường phải bằng nhau; BFS, Bellman–Ford lưới CPU so với GPU.
// Quy ước lưới: đi 4 hướng; xét ô kề theo thứ tự lên, phải, xuống, trái; A* gặp hai ô cùng f thì chọn ô có g lớn hơn.
//
// Nhãn node và trọng số cạnh nên dùng BitmapText (chữ thường làm tụt hiệu năng WebGL).
// Helper có sẵn: core/drag.js, core/playback.js, core/hit-test.js (cellAt), webgl/instanced-rects.js (vẽ lưới),
// controls.select (chọn thuật toán). Xem bài mẫu: mở trang với ?dev#template.
import { showPlaceholder } from '../core/placeholder.js';

export function mount(context) {
  return showPlaceholder(context, {
    owner: 'A (CPU) · C (GPU) · B (so sánh)',
    todo: [
      'Chọn 1 trong 8 thuật toán; chạy từng bước, hiện hàng đợi / ngăn xếp / heap đang dùng',
      'Chế độ đồ thị: bấm đúp thêm node, kéo nối cạnh, kéo node (trọng số = độ dài)',
      'Chế độ lưới: rê chuột vẽ / xóa tường, kéo điểm đầu và đích',
      'Tô màu node đã thăm, đang xét, đường ngắn nhất, cây khung',
      'Đếm số ô duyệt (A* so với Dijkstra); BFS lưới CPU so với GPU',
    ],
  });
}
