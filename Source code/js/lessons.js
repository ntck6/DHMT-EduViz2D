// Danh sách bài học, menu bên trái được tạo từ đây.
//   owner:   người phụ trách
//   task:    bài minh họa gì (khớp 3 bài trong Documents/ke-hoach/KE_HOACH_DSA.md)
//   status:  'todo' = mới có file khung, 'done' = đã chạy được
//   devOnly: chỉ hiện khi mở trang với ?dev (dùng cho bài mẫu, không nộp)
export const lessons = [
  {
    id: 'sorting', group: 'DSA', title: 'Sắp xếp', owner: 'A', status: 'todo',
    task: '9 thuật toán sắp xếp; sắp xếp mảng lớn trên CPU, GPU (WebGL 2) và lai CPU+GPU, đo thời gian từng công đoạn',
    load: () => import('./cs/sorting.js'),
  },
  {
    id: 'search', group: 'DSA', title: 'Tìm kiếm hàng loạt', owner: 'A', status: 'todo',
    task: '6 thuật toán tìm kiếm trên mảng đã sắp xếp; nhiều truy vấn cùng lúc trên CPU, GPU và lai',
    load: () => import('./cs/search.js'),
  },
  {
    id: 'graph', group: 'DSA', title: 'Đồ thị', owner: 'A', status: 'todo',
    task: '8 thuật toán đồ thị chạy từng bước (BFS, DFS, tô-pô, Dijkstra, A*, Prim, Bellman–Ford, Floyd–Warshall); lưới chạy trên CPU và GPU',
    load: () => import('./cs/graph.js'),
  },
  {
    id: 'template', group: 'Mẫu cho nhóm', title: 'Bài mẫu', owner: 'A', status: 'done', devOnly: true,
    task: 'Ví dụ dùng đủ các helper: generator từng bước, kéo-thả, Play/Pause/Step, thanh trượt (tìm kiếm nhị phân)',
    load: () => import('./_template/lesson-template.js'),
  },
];
