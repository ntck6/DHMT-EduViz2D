// Danh sách bài học, menu bên trái được tạo từ đây.
//   owner:   người phụ trách
//   icon:    tên biểu tượng trong core/icons.js
//   summary: dòng phụ ngắn dưới tên bài trong menu
//   task:    bài minh họa gì (khớp 4 bài trong Documents/ke-hoach/KE_HOACH_DSA.md)
//   status:  'todo' = mới có file khung, 'done' = đã chạy được (tính vào thanh tiến độ)
//   devOnly: chỉ hiện khi mở trang với ?dev (dùng cho bài mẫu, không nộp)
export const lessons = [
  {
    id: 'sorting', group: 'Giải thuật', title: 'Sắp xếp', icon: 'sort', summary: '9 thuật toán · vẽ lai CPU+GPU',
    owner: 'A', status: 'done',
    task: '9 thuật toán sắp xếp chạy trên CPU, vẽ bằng thư viện NetV.js (WebGL 2) cho cột, Canvas 2D cho chữ; hiện fps',
    load: () => import('./cs/sorting.js'),
  },
  {
    id: 'search', group: 'Giải thuật', title: 'Tìm kiếm', icon: 'search', summary: 'Tuần tự, nhị phân',
    owner: 'A', status: 'done',
    task: 'Tìm kiếm tuần tự và nhị phân chạy từng bước trên CPU; vẽ bằng thư viện NetV.js (ô) + Canvas 2D (chữ); tua tới / lùi',
    load: () => import('./cs/search.js'),
  },
  {
    id: 'recursion', group: 'Giải thuật', title: 'Đệ quy', icon: 'tower', summary: 'Giai thừa, Fibonacci, Hà Nội, N hậu',
    owner: 'A', status: 'done',
    task: '4 thuật toán từ dễ đến khó (giai thừa, Fibonacci có / không nhớ, Tháp Hà Nội, N quân hậu) chạy từng bước: hình riêng của bài, ngăn xếp lời gọi, cây đệ quy; vẽ bằng thư viện NetV.js (đĩa, thẻ, nút, cạnh) + Canvas 2D (chữ)',
    load: () => import('./cs/recursion.js'),
  },
  {
    id: 'graph', group: 'Giải thuật', title: 'Đồ thị', icon: 'graph', summary: 'BFS, DFS, Dijkstra, Prim',
    owner: 'A', status: 'todo',
    task: '4 thuật toán đồ thị chạy từng bước (BFS, DFS, Dijkstra, Prim); vẽ bằng thư viện NetV.js (nút, cạnh) + Canvas 2D (chữ)',
    load: () => import('./cs/graph.js'),
  },
  {
    id: 'template', group: 'Mẫu cho nhóm', title: 'Bài mẫu', icon: 'book', summary: 'Tìm kiếm nhị phân từng bước',
    owner: 'A', status: 'done', devOnly: true,
    task: 'Ví dụ dùng đủ khung: thanh bước, thẻ giải thích, mã giả tô dòng, bộ đếm, kéo-thả, chuyển động mượt',
    load: () => import('./_template/lesson-template.js'),
  },
];
