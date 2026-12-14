# DHMT – EduViz2D

Đồ án môn Đồ họa máy tính: xây dựng ứng dụng 2D (tĩnh và động) dựa vào HTML5 + WebGL hỗ trợ giáo dục. Nội dung: trực quan hóa 19 thuật toán cấu trúc dữ liệu và giải thuật; thuật toán chạy trên CPU, hình vẽ bằng thư viện NetV.js (WebGL 2), chữ vẽ bằng Canvas 2D (kế hoạch: `Documents/ke-hoach/KE_HOACH.md`).

| Thư mục | Nội dung |
|---|---|
| `Documents/` | Tài liệu làm việc nội bộ, chia 4 thư mục con (mục lục ở `Documents/README.md`) |
| `Documents/yeu-cau/` | Yêu cầu của thầy: quy định nộp, khung 5 chương, cách làm, lỗi thường gặp, tên đề tài |
| `Documents/ke-hoach/` | Kế hoạch, lịch, phân công, dàn ý báo cáo (`KE_HOACH.md`), thiết kế 4 bài (`THIET_KE_BAI_HOC.md`), bảng đối chiếu yêu cầu (`KIEM_TRA_YEU_CAU.md`) |
| `Documents/bao-cao/` | **Bản viết của từng chương** (`Ch0`–`Ch5`, `Tai lieu tham khao.md`), nguồn để ghép file Word trong `Doc/` |
| `Documents/ghi-chu-doc/` | Phiếu tóm tắt tài liệu đã đọc của các thành viên |
| `Source code/` | Web app minh họa; hướng dẫn code ở `Source code/README.md` |

**8 thư mục nộp bài** theo `Documents/yeu-cau/REGULATION.md` (mỗi thư mục có `README.md` ghi cần đặt gì, ai làm): `Doc/`, `BTLopNha/`, `Slide/`, `Reference/`, `Data/`, `Source code/`, `Video clip/`, `Personal Information/`. Khi nộp, chép 8 thư mục này lên Google Drive; thư mục `Documents/` là tài liệu nội bộ, không nộp.

## Bắt đầu (cho thành viên mới)
1. Cài **Git**, **VS Code** + tiện ích **Live Server**. Cài thêm **Node.js** nếu muốn chạy test.
2. Clone repo:

```bash
git clone https://github.com/ntck6/DHMT-EduViz2D.git
```

3. Mở thư mục `Source code` bằng VS Code → nhấp phải `index.html` → *Open with Live Server*.
4. Đọc `Source code/README.md`, rồi mở trang với `?dev#template` để xem bài mẫu.
5. Xem việc đang làm trong `Documents/ke-hoach/KE_HOACH.md` mục 2 (bắt đầu) và mục 3 (việc theo từng người).

## Quy trình làm việc với Git
Mỗi bài làm trên một nhánh riêng, không commit thẳng vào `main`.

1. Lấy bản mới nhất và tạo nhánh:

```bash
git switch main
```

```bash
git pull
```

```bash
git switch -c ten-bai-hoc
```

2. Code, chạy thử, chạy `node --test` trong thư mục `Source code`.
3. Commit và đẩy nhánh lên GitHub:

```bash
git add -A
```

```bash
git commit -m "Mô tả ngắn việc đã làm"
```

```bash
git push -u origin ten-bai-hoc
```

4. Trên GitHub, mở **Pull Request** vào `main` và nhờ A review. Sau khi gộp, quay lại bước 1 cho việc tiếp theo.

**Tự động chạy test và đưa lên web** (`.github/workflows/deploy.yml`):
- Mở Pull Request vào `main`: GitHub chạy `npm test`. Dấu ✗ đỏ thì sửa trước khi gộp.
- Gộp vào `main`: chạy test, nếu đạt thì đưa `Source code/` lên https://ntck6.github.io/DHMT-EduViz2D/ (chỉ khi đã bật **Settings → Pages → Source: GitHub Actions**).

**Tránh xung đột:** mỗi người chỉ sửa file bài của mình. Cần sửa file dùng chung (`js/core/`, `js/main.js`, `js/lessons.js`, `css/`) thì báo nhóm trước. Riêng dòng `status` của bài mình trong `js/lessons.js` thì tự sửa được.
