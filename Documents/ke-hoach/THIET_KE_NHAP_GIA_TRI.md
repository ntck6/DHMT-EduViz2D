# Thiết kế: người học tự nhập n và giá trị phần tử (06/12/2026)

## Vì sao
Bài chỉ chạy trên dữ liệu có sẵn thì người học không thử được dữ liệu của mình. Mục tiêu: ở mỗi bài, người học tự đặt số phần tử n và giá trị từng phần tử, rồi xem thuật toán chạy trên đúng dữ liệu đó.

## Hiện có
| Bài | Đã sửa được | Chưa có |
|---|---|---|
| Sắp xếp | Kéo trái đổi chỗ, kéo phải đổi chiều cao (bước 0) | Gõ số, gõ n |
| Tìm kiếm | Kéo tam giác chọn x, nút "Số có / Số không có" | Sửa ô, gõ x, gõ n |
| Đệ quy | Chọn n / số đĩa / N từ danh sách | Gõ trực tiếp |
| Đồ thị | Vẽ tường / bùn, kéo S Đ, thêm / xóa / nối đỉnh, bấm trọng số +1 | Gõ trọng số |

## Cách làm đã chọn
- **Ô nhập dùng chung** (`js/core/value-input.js`): một thẻ `<input type="number">` HTML nổi đúng chỗ phần tử trên khung vẽ. Enter = lưu, Esc / bấm ra ngoài = bỏ. Hiện dòng gợi ý khoảng cho phép.
- **Bấm đúp** = mở ô nhập (dùng `createDoubleTap` đã có, chạy được cả cảm ứng).
- **Chọn n:** danh sách cũ thêm mục "Tự nhập…" → ô số + nút Áp dụng.
- **Nhập dãy:** ô chữ `5, 12, 8, 3` + nút Áp dụng; n = số phần tử gõ vào.
- Đang chạy giữa chừng mà sửa → tự về bước 0 rồi áp giá trị mới (thay cho thông báo "bấm Làm lại").

Phương án đã cân nhắc: (1) chỉ ô "Nhập dãy" ở bảng điều khiển – đơn giản nhưng không sửa tại chỗ được; (2) chỉ bấm đúp – không nhập nhanh cả dãy và vô dụng khi n lớn. Chọn cả hai: bấm đúp cho n ≤ 64, "Nhập dãy" cho mọi n.

## Từng bài
| Bài | Bấm đúp vào | Giới hạn | Thêm |
|---|---|---|---|
| Sắp xếp | Cột → giá trị | Số nguyên 1–100 (Counting, Radix cần số nguyên; chiều cao = giá trị / 100); bấm đúp khi n ≤ 64 | n tự nhập 2–65.536; Nhập dãy; Bitonic: n không phải lũy thừa 2 → làm tròn + nhắc (như hiện nay) |
| Tìm kiếm | Ô → giá trị; tam giác x → x | Số nguyên 1–100; x 0–101 | n tự nhập 2–65.536; Nhập dãy |
| Đệ quy | Ô giá trị của hình (dãy n, cọc, bàn cờ) → n / số đĩa / N | Giữ giới hạn cũ: n 1–10, 1–8 đĩa, N 4–8 | N quân hậu: bấm ô hàng 0 để đặt sẵn hậu đầu |
| Đồ thị | Số trọng số → gõ | 1–9 | Bấm 1 lần vẫn +1 |

## Quy tắc tìm nhị phân (A quyết)
- Nhị phân cần mảng **tăng dần**. Khi đang chọn nhị phân, **không cho** gõ giá trị làm sai thứ tự: ô a[i] chỉ nhận từ a[i − 1] đến a[i + 1]; gõ ngoài khoảng → **từ chối, giữ giá trị cũ, cảnh báo** ("Tìm nhị phân cần mảng tăng dần: a[3] phải từ 12 đến 30").
- "Nhập dãy" khi đang chọn nhị phân mà dãy chưa tăng dần → từ chối, chỉ ra vị trí sai đầu tiên.
- Tìm tuần tự: nhận mọi dãy.
- Đổi từ tuần tự sang nhị phân khi mảng chưa sắp: giữ cách hiện có – bài tự sắp lại và ghi chú (`autoSorted`).
- x không có trong mảng: thuật toán chạy tới hết (tuần tự: hết mảng; nhị phân: lo > hi) rồi báo **"Không có x"** kèm số lần so sánh – đã đúng như hiện nay, giữ nguyên.

## Ngoài phạm vi
Số thực, số âm, n > 65.536, đệ quy vượt giới hạn cũ (cây không vẽ nổi), đổi tên đỉnh đồ thị.

## Kiểm chứng
- Test (node --test): hàm phân tích "Nhập dãy" (dấu phẩy / khoảng trắng, số sai, kẹp khoảng), hàm kiểm khoảng cho nhị phân.
- Trình duyệt: mỗi bài bấm đúp, gõ, Enter / Esc; tìm nhị phân gõ sai thứ tự bị chặn; x không có → "Không có".

## Thứ tự làm, cắt nếu trễ
Ô nhập chung → Sắp xếp → Tìm kiếm → Đồ thị (trọng số) → Đệ quy. Nếu trễ, cắt Đệ quy (đã có danh sách chọn).
