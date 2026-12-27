# Gửi TV2 – Thay đổi ID của SRS so với danh sách ngày 31/10/2026

Nguồn đối chiếu: `srs/source/00_id_index.md` bản 02/11/2026 (61 FR, C-1..C-15). Mỗi dòng dưới đây cần một dòng mới hoặc dòng sửa trong Test Plan §2.

## 1. ID mới

| ID | Ở đâu | Nội dung |
|---|---|---|
| `Order.Create.Phone` | 3.1.3 | Nhập số điện thoại người nhận (tách khỏi `.Receiver`) |
| `Order.Done.Reason` | 3.1.3 | Báo tạo đơn không thành công kèm lý do (tách khỏi `.Failure`) |
| `Track.Update.Status` | 3.2.3 | Chuyển đơn sang trạng thái Shipper đã chọn (T3, T4, T6) khi Shipper xác nhận |
| `Track.Admin` / `Track.Admin.List` | 3.2.3 | Admin xem danh sách đơn ở mọi trạng thái (dùng ở UC-07 7.1, 7.2; RT-2) |
| `Return.Request.Window` | 3.3.3 | Chỉ cho gửi yêu cầu khi còn trong thời hạn BR-03 (tách khỏi `.Eligible`) |
| `Return.Review.Valid` | 3.3.3 | Từ chối bước chuyển trạng thái yêu cầu hoàn hàng không có trên Hình A.2 |
| `Issue.Resolve.LostStore` | 3.4.2.3 | Ghi sự cố "Thất lạc" với người báo là Admin (tách khỏi `.Lost`) |
| `Issue.Resolve.LostStatus` | 3.4.2.3 | Chuyển đơn sang "Thất lạc" (T10) khi Admin xác nhận (tách khỏi `.Lost`) |
| Luồng `7.2` | UC-07 | Admin xác nhận đã nhận lại hàng (T8) |
| `C-13`, `C-14`, `C-15` | Phụ lục C | Thứ tự hiển thị lịch sử; kết quả xử lý có được để trống không; ngày họp nhóm (cột Nguồn của BR) |

## 2. ID giữ nguyên, nội dung đổi

| ID | Thay đổi |
|---|---|
| `Order.Create.Receiver` | Chỉ còn tên người nhận |
| `Order.Create.Quantity` | Bỏ "số nguyên lớn hơn 0"; ràng buộc là TBD (C-1) |
| `Order.Done.Failure` | Chỉ còn hoàn tác (rollback) |
| `Track.Update.Next` | Chỉ các bước T3, T4, T6; T5, T9, T10 chỉ qua `Issue.Report` |
| `Track.Update.Valid` | Chỉ cho đơn hàng (yêu cầu hoàn hàng chuyển sang `Return.Review.Valid`) |
| `Track.View.History` | Chiều sắp xếp TBD (C-13) |
| `Return.Request.Eligible` | Chỉ còn điều kiện "Đã giao"; quyền của Customer xem SEC-3 |
| `Return.Review.List` | Hiện cả yêu cầu "Đã chấp nhận" |
| `Issue.Resolve.Lost` | Chỉ còn việc cho Admin xác nhận thất lạc |
| `Issue.Resolve.Result` | Không cho ghi kết quả sự cố "Giao không thành công" khi đơn đã đạt BR-06 mà chưa sang "Đang hoàn hàng"; bắt buộc nhập hay không: TBD (C-14) |
| `RT-1`, `RT-2` | RT-1 chỉ còn "hiển thị" (bỏ "lưu"); tên màn hình theo UI-1; RT-2 áp dụng cho `Track.Admin.List` |
| `ROB-1` | Áp dụng cho mọi màn hình ở RT-1, RT-2 |
| `SEC-2` | Thêm "chỉ tạo đơn đứng tên chính mình" |
| `SEC-6` | Thêm "ghi nhận hoàn tất" |
| Luồng `1.0` (UC-01) | Bước 8 có nhánh hủy thao tác tạo đơn |
| Luồng `3.0`, `3.1` (UC-03) | Bước 4 trỏ `Track.Update.Next`; bước 7, 11 (3.0) và bước 5 (3.1) trỏ `Track.Update.Status` |
| `2.0.E1` | Trỏ thêm `Track.Update.Valid` |
| Luồng `6.0`, `6.2` (UC-06) | 6.0 bước 1 hiện cả "Đã chấp nhận"; 6.2 bắt đầu "Tại bước 2 của luồng chính" |
| Luồng `7.0` (UC-07) | Viết lại: bước 3 kiểm BR-06 (đạt → bước 4, chưa đạt → bước 5); bước 4 bắt buộc chuyển trả lại trước khi ghi kết quả |
| `7.0.E1` | Đổi tên: "Admin yêu cầu chuyển trả lại khi chưa đạt số lần giao không thành công ở BR-06" |
| `C-1`, `C-4` | C-1 thêm "ràng buộc số lượng"; C-4 thêm "mốc hết hạn có tính vào thời hạn không" |
| `BR-01`..`BR-07` | Cột Nguồn: "Quyết định nhóm ngày TBD (xem C-15)" |

## 3. Không còn

- Hai phần tử dữ liệu "Admin xử lý", "thời điểm xử lý" (§4.2, ERD): bỏ vì không FR nào tạo ra. Không phải ID, chỉ ảnh hưởng ca kiểm dữ liệu nếu đã viết.

## 4. Đổi mã yêu cầu chức năng ở SRS 1.2 (27/12/2026)

Mọi mã dạng Nhóm.Việc.ChiTiết đổi sang FR-x, đánh số theo thứ tự ở mục 3 của SRS. Nội dung yêu cầu không đổi. Bản ghi cũ (lịch sử sửa đổi, Issue, PR trước ngày này) vẫn dùng mã cũ.

| Mã mới | Mã cũ |
|---|---|
| FR-1 | Order.Create.Product |
| FR-2 | Order.Create.Quantity |
| FR-3 | Order.Create.Receiver |
| FR-4 | Order.Create.Phone |
| FR-5 | Order.Create.Address |
| FR-6 | Order.Create.Required |
| FR-7 | Order.Create.Format |
| FR-8 | Order.Confirm.Display |
| FR-9 | Order.Confirm.Prompt |
| FR-10 | Order.Done.Store |
| FR-11 | Order.Done.History |
| FR-12 | Order.Done.Success |
| FR-13 | Order.Done.Failure |
| FR-14 | Order.Done.Reason |
| FR-15 | Track.Assign.List |
| FR-16 | Track.Assign.Shipment |
| FR-17 | Track.Assign.Shipper |
| FR-18 | Track.Assign.Status |
| FR-19 | Track.Update.List |
| FR-20 | Track.Update.Next |
| FR-21 | Track.Update.Confirm |
| FR-22 | Track.Update.Status |
| FR-23 | Track.Update.Valid |
| FR-24 | Track.Update.History |
| FR-25 | Track.View.List |
| FR-26 | Track.View.Current |
| FR-27 | Track.View.History |
| FR-28 | Track.View.Shipper |
| FR-29 | Track.Admin.List |
| FR-30 | Return.Request.Eligible |
| FR-31 | Return.Request.Window |
| FR-32 | Return.Request.Reason |
| FR-33 | Return.Request.Store |
| FR-34 | Return.View.Status |
| FR-35 | Return.Review.List |
| FR-36 | Return.Review.Approve |
| FR-37 | Return.Review.Reject |
| FR-38 | Return.Review.OrderStatus |
| FR-39 | Return.Review.Complete |
| FR-40 | Return.Review.Valid |
| FR-41 | Issue.Report.Type |
| FR-42 | Issue.Report.Store |
| FR-43 | Issue.Report.Status |
| FR-44 | Issue.Resolve.List |
| FR-45 | Issue.Resolve.Return |
| FR-46 | Issue.Resolve.Returned |
| FR-47 | Issue.Resolve.Lost |
| FR-48 | Issue.Resolve.LostStore |
| FR-49 | Issue.Resolve.LostStatus |
| FR-50 | Issue.Resolve.Result |
| FR-51 | Account.Register.Fields |
| FR-52 | Account.Register.Required |
| FR-53 | Account.Register.Email |
| FR-54 | Account.Register.Unique |
| FR-55 | Account.Register.Password |
| FR-56 | Account.Register.Phone |
| FR-57 | Account.Register.Role |
| FR-58 | Account.Login.Credentials |
| FR-59 | Account.Login.Fail |

Dẫn chiếu cả nhóm đổi thành dải mã:

| Nhóm cũ | Mã mới |
|---|---|
| Order.Create | FR-1 đến FR-7 |
| Order.Confirm | FR-8, FR-9 |
| Order.Done | FR-10 đến FR-14 |
| Track.Assign | FR-15 đến FR-18 |
| Track.Update | FR-19 đến FR-24 |
| Track.View | FR-25 đến FR-28 |
| Track.Admin | FR-29 |
| Return.Request | FR-30 đến FR-33 |
| Return.View | FR-34 |
| Return.Review | FR-35 đến FR-40 |
| Issue.Report | FR-41 đến FR-43 |
| Issue.Resolve | FR-44 đến FR-50 |
| Account.Register | FR-51 đến FR-57 |
| Account.Login | FR-58, FR-59 |

## 5. Đổi số mục và số hình ở SRS 1.3 (27/12/2026)

Mọi mã giữ nguyên. Nội dung FR-13 và UI-1 có sửa lời; DI-2 đổi "cột Độ dài" thành "cột Length" theo tên cột ở mục 4.2. Bản ghi cũ và tài liệu ghi rõ dựa trên SRS 1.2 trở về trước (workbook, Lab, Issue, PR) vẫn dùng số cũ; bảng này dùng để tra. SRS 1.2 giữ nguyên ở `docs/srs/`.

| SRS 1.2 (`docs/srs/SRS.md`) | Từ SRS 1.3 |
|---|---|
| Hình A.1, Phụ lục A.1 Sơ đồ Use Case | Hình 1 của `use-cases.md` |
| Hình A.2, Phụ lục A.2 Sơ đồ trạng thái | Hình 3, Phụ lục A của `srs.md` |
| §1.3, phần tính năng và ngoài phạm vi | Mục 2 của `vision-and-scope.md` |
| §3.x.2 Use Case | `use-cases.md` |
| §3.4.1, §3.4.2 | §3.4 |
| §6.1 Cập nhật trạng thái thời gian thực | §6.2 Yêu cầu về hiệu năng |
| §6.2 Bảo mật | §6.3 |
| §6.3 Độ bền vững | §6.6 |
| §7 Quy tắc nghiệp vụ | `business-rules.md` |
| Phụ lục C Danh sách vấn đề mở | Mục 9 của `srs_id_index.md` |
| `docs/srs/source/` | Không có bản chia chương |
