// Danh sách bài học, menu bên trái được tạo từ đây.
//   owner:   người phụ trách
//   icon:    tên biểu tượng trong core/icons.js
//   summary: dòng phụ ngắn dưới tên bài trong menu
//   task:    bài minh họa gì (khớp 3 bài trong Documents/ke-hoach/KE_HOACH_DSA.md)
//   status:  'todo' = mới có file khung, 'done' = đã chạy được (tính vào thanh tiến độ)
//   devOnly: chỉ hiện khi mở trang với ?dev (dùng cho bài mẫu, không nộp)
export const lessons = [
  {
    id: 'sorting', group: 'Giải thuật', title: 'Sắp xếp', icon: 'sort', summary: '9 thuật toán · vẽ lai CPU+GPU',
    owner: 'A', status: 'done',
    task: '9 thuật toán sắp xếp chạy trên CPU, vẽ bằng bộ vẽ Lai theo Stardust: thanh trượt gpuShare = phần cột giao GPU vẽ, chữ do Canvas 2D vẽ; hiện fps',
    load: () => import('./cs/sorting.js'),
  },
  {
    id: 'search', group: 'Giải thuật', title: 'Tìm kiếm hàng loạt', icon: 'search', summary: '6 thuật toán · nhiều truy vấn',
    owner: 'A', status: 'todo',
    task: '6 thuật toán tìm kiếm trên mảng đã sắp xếp, nhiều truy vấn cùng lúc; vẽ bằng bộ vẽ Lai (thanh trượt gpuShare)',
    load: () => import('./cs/search.js'),
  },
  {
    id: 'graph', group: 'Giải thuật', title: 'Đồ thị', icon: 'graph', summary: '4 thuật toán · vẽ lai CPU+GPU',
    owner: 'A', status: 'todo',
    task: '4 thuật toán đồ thị chạy từng bước (BFS, A*, Bellman–Ford, Floyd–Warshall); vẽ bằng bộ vẽ Lai (thanh trượt gpuShare)',
    load: () => import('./cs/graph.js'),
  },
  {
    id: 'template', group: 'Mẫu cho nhóm', title: 'Bài mẫu', icon: 'book', summary: 'Tìm kiếm nhị phân từng bước',
    owner: 'A', status: 'done', devOnly: true,
    task: 'Ví dụ dùng đủ khung: thanh bước, thẻ giải thích, mã giả tô dòng, bộ đếm, kéo-thả, chuyển động mượt',
    load: () => import('./_template/lesson-template.js'),
  },
];
