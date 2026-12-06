# Đối chiếu với yêu cầu của thầy

Làm lại ngày 05/12/2026, sau khi đổi bài cải tiến sang **[3] NetV.js** (04/12) và dùng thư viện NetV.js (05/12). Kế hoạch và timeline: `KE_HOACH_DSA.md`. Bản trước (28/11) còn ghi hướng cũ "sắp xếp lai, Gowanlock & Karsin 2019", nay bỏ.

✅ đã có · 🟡 đang làm · ❌ chưa có

## 1. TUTORIAL.md – các bước làm đồ án
| Mục | Yêu cầu | Trạng thái | Bằng chứng / còn thiếu |
|---|---|---|---|
| 1 | Đọc, hiểu, cài đặt lại | 🟡 | Dùng thư viện NetV.js [3] vẽ bài Sắp xếp (9 thuật toán), Tìm kiếm (2), Đệ quy (4), chữ bằng Canvas 2D; còn bài Đồ thị |
| 2.3 | Tài liệu từ hội nghị/tạp chí uy tín | ✅ | [1] IEEE TVCG 2011, [2] Computer Graphics Forum 2017, [3] Visual Informatics 2021, [4] EGPGV 2022, [5] ACM IMC 2025, [6] sách O'Reilly (Parisi 2014) – đủ PDF trong `Reference/` |
| 2.3 | Luận văn Thạc sĩ / luận án Tiến sĩ | ❌ | Chưa có. Đã thấy một luận văn cử nhân so D3 với PixiJS (core.ac.uk/display/287837047) nhưng chưa mở được – cần tải tay nếu muốn dùng |
| 2.4 | Phát biểu bài toán: Input, Output | ✅ | `../bao-cao/Ch1. Gioi thieu.md` mục 1.3 (Input, Output, groundtruth, Bảng 1.1 framework + ẩn số, Hình 1.2) |
| 2.4 | Tập dữ liệu thử nghiệm | 🟡 | `../bao-cao/Ch4. Cai dat va thu nghiem.md` mục 4.4; sinh và đo CN 6/12 |
| 2.5 | Người ta đã làm gì / mình làm gì | ✅ | `../bao-cao/Ch2. Cac cong trinh lien quan.md` mục 2.1 (Hình 2.1), 2.6 (Bảng 2.1, 2.2), 2.7 |
| 2.6 | Chọn phương pháp đã công bố để trình bày lại | ✅ | [3] NetV.js (Han và cộng sự, Visual Informatics 2021) – Ch3 |
| 2.7 | Môi trường, bảng kết quả | ❌ | Đo CN 6/12 (G1–G4 ở Ch4) |
| 2.8 | Viết báo cáo, slide | 🟡 | Ch1–Ch3 có nội dung, đủ hình và bảng (05/12); Ch4, Ch5 khung; chưa có slide |
| 2.9 | Bảng phân công có mốc thời gian | ✅ | `KE_HOACH_DSA.md`, `PLAN_PHAN_CONG.md` |

## 2. FORMAT_PRESENTATION.md – dàn ý 5 chương
| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Ch.1 bối cảnh, động lực khoa học và thực tiễn, Input/Output, framework, đóng góp | ✅ | Hình 1.1, 1.2, Bảng 1.1. Còn: dòng groundtruth "đếm điểm ảnh" *(chưa kiểm)* – làm ở buổi đo hoặc bỏ |
| Ch.2 công trình liên quan, quá trình phát triển, bảng so sánh | ✅ | Hình 2.1, Bảng 2.1, 2.2 (dòng "Nhóm" điền sau đo), Bảng 2.3 tra nguồn (mục, hình, trang PDF). Máy đo của [2] đã điền (05/12, [2, mục 6.1, tr. 8]) |
| Ch.3 phương pháp đã chọn: sơ đồ → nguyên lý → phương pháp → giải thuật → minh họa | 🟡 | Hình 3.1–3.8, Bảng 3.1, mã giả 3.4. Còn Hình 3.9 (bài Đồ thị) |
| Ch.4 cài đặt, thử nghiệm, bàn luận | ❌ | Khung G1–G4; đo 6/12 |
| Ch.5 kết luận, hướng phát triển | ❌ | Khung |

## 3. MANUAL_FAULT.md – 8 lỗi thường gặp
| Mục | Cách tránh trong đồ án này |
|---|---|
| 1. Framework gắn sẵn phương pháp | Ch1: framework = 8 bước của [6] + vòng lặp; mỗi bước chỉ nêu việc phải làm, chưa nói dùng NetV.js hay Canvas 2D (Bảng 1.1, Hình 1.2) |
| 2. Ẩn số từng công đoạn | Bảng 1.1 cột "ẩn số": mấy lớp canvas, lớp nào 2D / WebGL, mỗi phần tử mấy số, nạp lại toàn bộ hay phần đổi, mấy lệnh vẽ mỗi khung … |
| 3. So sánh trên cùng tiêu chí | Ch2: mọi bài theo cùng dàn (a) 8 bước, (b) điều kiện đo, (c) số liệu, (d) khuyết điểm; Bảng 2.1 cột = bước của [6]; Bảng 2.2 cùng cột cho mọi bài |
| 4. Groundtruth | Kết quả thuật toán kiểm bằng `node --test` (121 test, 06/12); hình vẽ: đếm điểm ảnh *(chưa làm)* |
| 5. Tiến trình hệ thống | Ch3: Hình 3.1 (sơ đồ NetV.js), Hình 3.2 (8 bước + nhánh CPU + 3 lớp), mã giả mục 3.4 |
| 6. Độ đo chính xác và độ phức tạp | Ch1 mục 1.3: độ đúng (điểm ảnh thiếu), độ phức tạp (ms mỗi khung, số lệnh vẽ O(n) và O(1)); Ch3 mục 3.4: độ phức tạp từng phần |
| 7. Mô tả dữ liệu | Ch4 mục 4.4: n, phân bố, mật độ đồ thị 20, số lần chạy, máy đo |
| 8. Khuyết điểm của công trình liên quan | Ch2 mục (d) của từng bài và mục 2.7 "còn thiếu" |

Mục 4 (training phase) không áp dụng: đồ án không có mô hình học.

## 4. REGULATION.md – cách nộp
| Thư mục / việc | Trạng thái | Còn thiếu |
|---|---|---|
| Doc (.doc + .pdf) | ❌ | Ghép Word sau khi đủ 5 chương; hình nằm ở `../bao-cao/hinh/` (SVG, PNG) |
| BTLopNha | ❌ | **Chưa có đề**, cần hỏi thầy |
| Slide (.ppt + .pdf) | ❌ | Làm 9/12; dùng lại Hình 1.1, 2.1, 3.1–3.4 |
| Reference | ✅ | Đủ 6 PDF [1]–[6] trong `Reference/` |
| Data | ❌ | CSV đo 6/12 |
| Source code | 🟡 | Bài Sắp xếp, Tìm kiếm, Đệ quy xong (NetV.js + Canvas 2D + PixiJS giao diện), trang đo xong, 121 test; còn Đồ thị |
| Video clip | ❌ | Quay 9/12 (nút "Quay video" có sẵn trong ứng dụng) |
| Personal Information | ❌ | Họ tên, MSSV, bảng phân công |
| Nộp: Google Drive + email `[K2024-CLC-DHMT-TEN NHOM]` | ❌ | **Chốt tên nhóm**; nộp đúng ngày thi lý thuyết |
