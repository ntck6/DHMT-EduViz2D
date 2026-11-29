# Đối chiếu với yêu cầu của thầy

Làm lại ngày 28/11/2026 sau khi chuyển sang DSA. Kế hoạch và timeline: `KE_HOACH_DSA.md`.

✅ đã có · 🟡 đang làm · ❌ chưa có

## 1. TUTORIAL.md – các bước làm đồ án
| Mục | Yêu cầu | Trạng thái | Bằng chứng / còn thiếu |
|---|---|---|---|
| 1 | Đọc, hiểu, cài đặt lại | 🟡 | Cài lại cách sắp xếp lai của [3] trên WebGL 2 |
| 2.3 | Tài liệu từ hội nghị/tạp chí uy tín | 🟡 | PVLDB, IEEE IPDPS, Parallel Computing, ACM DaMoN, ACM SAC. **Thiếu toàn văn [3]** |
| 2.3 | Luận văn Thạc sĩ / luận án Tiến sĩ | ❌ | Chưa có. Gợi ý từ khóa: `thesis GPU sorting`, `thesis heterogeneous CPU GPU sorting` |
| 2.4 | Phát biểu bài toán: Input, Output | ✅ | `../bao-cao/Ch1. Gioi thieu.md` mục 1.2 (về đồ án, về ứng dụng, có công thức) |
| 2.4 | Tập dữ liệu thử nghiệm | 🟡 | Mảng tự sinh n = 2¹⁰…2²², 4 phân bố (Ch1 mục 1.2.1); chưa sinh |
| 2.5 | Người ta đã làm gì / mình làm gì | ✅ | `../bao-cao/Ch2. Cac cong trinh lien quan.md` mục 2.1, 2.5, 2.6 |
| 2.6 | Chọn phương pháp đã công bố để trình bày lại | ✅ | [3] Gowanlock & Karsin 2019 (Ch1 mục 1.5) |
| 2.7 | Môi trường, bảng kết quả | ❌ | Đo CN 6/12 |
| 2.8 | Viết báo cáo, slide | 🟡 | Ch1, Ch2 nháp; Ch3–Ch5 khung; chưa có slide mới |
| 2.9 | Bảng phân công có mốc thời gian | ✅ | `KE_HOACH_DSA.md` mục 2, 3 (A CPU, B lai, C GPU) |

## 2. FORMAT_PRESENTATION.md – dàn ý 5 chương
| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Ch.1 bối cảnh, động lực khoa học và thực tiễn, Input/Output, đóng góp | 🟡 | Đủ mục; còn Hình 1.1 |
| Ch.2 công trình liên quan, quá trình phát triển, bảng so sánh | 🟡 | Đủ mục; mục 2.4 chờ toàn văn [3] |
| Ch.3 phương pháp đã chọn, sơ đồ, giải thuật, minh họa | ❌ | Khung; viết 7–8/12 |
| Ch.4 cài đặt, thử nghiệm, bàn luận | ❌ | Khung; đo 6/12 |
| Ch.5 kết luận, hướng phát triển | ❌ | Khung |

## 3. MANUAL_FAULT.md – 8 lỗi thường gặp
| Mục | Cách tránh trong đồ án này |
|---|---|
| 1. Framework gắn sẵn phương pháp | Ch1 chỉ nêu công đoạn: chia dữ liệu → chép → sắp xếp khối → trộn; chưa nói dùng thuật toán nào |
| 2. Ẩn số từng công đoạn | Kích thước khối, số khối k, phần việc chia cho CPU/GPU |
| 3. So sánh trên cùng tiêu chí | Ch2 mục 2.5, 2.6: cùng cột công đoạn, phần cứng, dữ liệu, kết quả |
| 4. Groundtruth | Mảng đã sắp xếp đúng: kiểm tra không giảm và là hoán vị của mảng vào |
| 5. Tiến trình hệ thống | Ch3: sơ đồ 3 bài và các công đoạn của cách lai |
| 6. Độ đo chính xác và độ phức tạp | Đúng/sai + thời gian từng công đoạn; độ phức tạp O(n log n), bitonic O(n log² n) |
| 7. Mô tả dữ liệu | n, phân bố, số lần chạy lặp, máy đo |
| 8. Khuyết điểm của công trình liên quan | Ch2: hạn chế từng bài và hướng khắc phục |

## 4. REGULATION.md – cách nộp
| Thư mục / việc | Trạng thái | Còn thiếu |
|---|---|---|
| Doc (.doc + .pdf) | ❌ | Ghép Word sau khi đủ 5 chương |
| BTLopNha | ❌ | **Chưa có đề**, cần hỏi thầy |
| Slide (.ppt + .pdf) | ❌ | Làm 9/12 |
| Reference | 🟡 | Có [1], [2], [4], [5]; thiếu [3] (B tải), [8] (A tải); [9] không cần PDF |
| Data | ❌ | CSV đo 6/12 |
| Source code | 🟡 | Khung app, lớp WebGL 2, 24 kiểm thử; chưa có thuật toán |
| Video clip | ❌ | Quay 9/12 |
| Personal Information | ❌ | Họ tên, MSSV, bảng phân công |
| Nộp: Google Drive + email `[K2024-CLC-DHMT-TEN NHOM]` | ❌ | **Chốt tên nhóm**; nộp đúng ngày thi lý thuyết |
