# Bàn giao công việc cho phiên Claude mới

Cập nhật ngày 28/11/2026, sau khi đồ án **chuyển hẳn sang DSA** (27–28/11). Phiên mới hãy đọc file này trước.

Lệnh mở đầu gợi ý:
> Đọc `BAN_GIAO_CLAUDE.md`, rồi `Documents/ke-hoach/KE_HOACH_DSA.md`, sau đó làm tiếp theo timeline.

---

## 1. Người dùng và cách làm việc

- Người dùng là **A, trưởng nhóm** của nhóm 3 người (A, B, C), đồ án môn Đồ họa máy tính.
  - Bắt đầu đồ án ngày 21/10 mà chưa từng dùng HTML5 hay WebGL.
  - Từ 28/11 chia việc theo tầng: A (người dùng) làm CPU + khung bài học + ghép, B làm phần lai CPU+GPU, C làm GPU.
- **Trả lời bằng tiếng Việt**, viết dễ hiểu; dùng ví dụ, bảng, hình khi giải thích.
- **Liệt kê thay đổi trước rồi mới sửa** khi việc lớn.
- **Kiểm chứng thông tin:** số liệu, công thức, nguồn phải đúng; cái gì chưa kiểm được thì ghi rõ, không bịa. Trích số liệu bài báo phải kèm bảng/hình/trang.
- Người dùng gõ nhanh nên hay sai chính tả. Đoán theo ngữ cảnh.
- **Git:** chỉ commit/push khi được bảo. "Push lên main" = push thẳng `main`.

## 2. Đồ án hiện tại

- Đề tài chính thức (giữ nguyên tên): *Xây dựng ứng dụng 2D (tĩnh và động) dựa vào HTML5 + WebGL hỗ trợ giáo dục* (`Documents/yeu-cau/PROJECT_NAME.md`).
- Nội dung: **DSA**, so sánh chạy trên CPU, GPU (WebGL 2) và lai CPU+GPU. 3 bài: Sắp xếp ★ (kèm scan) → Tìm kiếm hàng loạt → Đồ thị (BFS, DFS, Dijkstra, A*; BFS lưới trên GPU). Chia việc theo tầng: **A = CPU (trưởng nhóm), B = CPU+GPU, C = GPU** (KE_HOACH_DSA.md mục 2).
- Chương 2: 3 bài báo [1] Chhugani 2008 (CPU), [2] Satish 2009 (GPU), [3] Gowanlock & Karsin 2019 (lai) + [4] DaMoN 2019 (cũng là cơ sở bài Tìm kiếm), [5] SAC 2021. [8] Harish & Narayanan 2007 cho bài Đồ thị trên GPU; [9] Hong 2011 chỉ ở Ch5. Chương 3 cài đặt cách lai [3]. Bài Đồ thị không làm bản lai (chốt 30/11). Ch4 kiểm 4 giả thuyết G1–G4. Danh sách chốt: `Documents/bao-cao/Tai lieu tham khao.md`.
- **Hạn:** bài báo T2 30/11/2026; nộp T5 10/12/2026. Timeline chi tiết: `Documents/ke-hoach/KE_HOACH_DSA.md`.
- Báo cáo mẫu người dùng thích: *[DA-1.1] GeminiGPT* (Ch1–2 có Input/Output dạng công thức, ba hướng tiếp cận, mỗi công trình có quy trình – kết quả có nguồn – hạn chế, bảng tổng hợp công đoạn).

### Đã xóa ngày 28/11 (không khôi phục, không nhắc lại)
Phần Vật lý (ném xiên, con lắc, sóng), Loop & Blinn, bài Pipeline WebGL, trang đo vẽ hình cũ, báo cáo cũ Ch1–Ch5 theo hướng vật lý, `THAO_TAC_NGUOI_DUNG.md`.

## 3. Bản đồ file

| File | Nội dung |
|---|---|
| `Documents/ke-hoach/KE_HOACH_DSA.md` | 3 bài, bài báo, chia việc CPU/GPU/Lai, giao diện hàm, timeline |
| `Documents/ke-hoach/KIEM_TRA_YEU_CAU.md` | Đối chiếu yêu cầu của thầy |
| `Documents/bao-cao/` | Ch0–Ch5 + Tài liệu tham khảo (Ch1, Ch2 là nháp đầy đủ; Ch3–Ch5 là khung) |
| `Reference/` | PDF bài [1], [2], [4], [5]; **thiếu [3]** |
| `Source code/js/cs/` | `sorting.js` (có cột vẽ bằng WebGL + kéo thả), `search.js`, `graph.js` (file khung; A* nằm trong bài Đồ thị) |
| `Source code/js/webgl/` | `gl-utils.js`, `matrix.js`, `instanced-rects.js` |
| `Source code/js/core/` | Khung bài học, Play/Pause/Step, kéo thả, phím tắt |

## 4. Việc tiếp theo
Theo `KE_HOACH_DSA.md` mục 2. Chưa có code thuật toán (`js/dsa/cpu|gpu|hybrid/`). Toàn văn [3] cần B tải qua thư viện trường. Các file slide cũ trong `Slide/` thuộc hướng vật lý, chưa xóa.

## 5. Lưu ý kỹ thuật cho Claude

- Đường dẫn có dấu tiếng Việt và khoảng trắng: luôn đặt trong ngoặc kép.
- Chạy Python bằng `python -X utf8` để in tiếng Việt.
- Đọc PDF bài báo: tải về rồi chạy `pdftotext -layout` (trợ lý web không đọc được chữ trong PDF).
- Xem trước: `.claude/launch.json` có cấu hình `eduviz2d` (cổng 5173, `serve.py`).
- `npm test` trong `Source code/` chạy toàn bộ kiểm thử.
