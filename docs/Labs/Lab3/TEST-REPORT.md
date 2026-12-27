# Lab 3: Báo cáo kết quả kiểm thử tự động

Nhóm 10, Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử.

## 1. Tổng quan

| Mục | Giá trị |
|---|---|
| Ngày chạy | 27/12/2026 |
| Mã nguồn | Nhánh main ngày 27/12/2026 |
| Công cụ | Vitest 2.1.9, môi trường jsdom |
| Máy chạy | Windows 11, Node.js 24.21.0 |
| Số hàm được kiểm | 20 |
| Tổng số test | 119 |
| **Đạt** | **119 (100%)** |
| Không đạt | 0 |
| Chưa chạy | 0 |

Kết quả lấy từ log `results/vitest-result.txt`. Nhóm chạy lại lần nữa trong ngày sau khi cài mới thư viện, vẫn đạt 119/119. Cách chạy ở `RUN-GUIDE.md`.

Loại test: N là trường hợp thường, A là trường hợp bất thường, B là giá trị biên.

## 2. Kết quả theo hàm

| STT | Hàm | Nội dung kiểm | File test | N | A | B | Đạt |
|---|---|---|---|---|---|---|---|
| 1 | PhoneFormat | Kiểm số điện thoại | `phone-format.test.ts` | 2 | 3 | 2 | 7/7 |
| 2 | Quantity | Kiểm số lượng | `quantity.test.ts` | 2 | 4 | 2 | 8/8 |
| 3 | RequiredText | Trường bắt buộc | `required-text.test.ts` | 0 | 2 | 1 | 3/3 |
| 4 | OrderLines | Dòng sản phẩm | `order-lines.test.ts` | 2 | 2 | 0 | 4/4 |
| 5 | MaxLength | Độ dài tối đa | `max-length.test.ts` | 0 | 0 | 8 | 8/8 |
| 6 | EmailFormat | Định dạng email | `email-format.test.ts` | 2 | 3 | 0 | 5/5 |
| 7 | EmailMatch | So khớp email | `email-match.test.ts` | 3 | 0 | 0 | 3/3 |
| 8 | PasswordLength | Độ dài mật khẩu | `password-length.test.ts` | 1 | 0 | 4 | 5/5 |
| 9 | ReturnReason | Lý do hoàn hàng | `return-reason.test.ts` | 2 | 4 | 1 | 7/7 |
| 10 | ReturnEligibility | Được gửi yêu cầu hoàn hàng | `return-eligibility.test.ts` | 1 | 2 | 4 | 7/7 |
| 11 | OrderTransition | Bước chuyển trạng thái đơn | `order-transition.test.ts` | 12 | 4 | 0 | 16/16 |
| 12 | ReturnTransition | Bước chuyển trạng thái yêu cầu hoàn hàng | `return-transition.test.ts` | 4 | 3 | 0 | 7/7 |
| 13 | FailedDeliveryLimit | Giao lại hay trả lại | `failed-delivery-limit.test.ts` | 0 | 0 | 3 | 3/3 |
| 14 | ReturnApprovalStatus | Trạng thái đơn khi chấp nhận hoàn hàng | `return-approval-status.test.ts` | 3 | 0 | 0 | 3/3 |
| 15 | IssueReportStatus | Trạng thái đơn khi báo sự cố | `issue-report-status.test.ts` | 3 | 2 | 0 | 5/5 |
| 16 | RequiredReason | Lý do từ chối, kết quả xử lý | `required-reason.test.ts` | 1 | 2 | 0 | 3/3 |
| 17 | ResolveAllowed | Được ghi kết quả xử lý | `resolve-allowed.test.ts` | 3 | 0 | 3 | 6/6 |
| 18 | HistoryOrder | Thứ tự lịch sử trạng thái | `history-order.test.ts` | 2 | 0 | 0 | 2/2 |
| 19 | DateTimeFormat | Hiển thị thời điểm | `date-time-format.test.ts` | 2 | 0 | 1 | 3/3 |
| 20 | RolePermission | Quyền theo vai trò | `role-permission.test.ts` | 7 | 7 | 0 | 14/14 |
| | **Tổng** | | 20 file | **52** | **38** | **29** | **119/119** |

## 3. Chi tiết từng test

Dữ liệu vào và kết quả mong đợi lấy từ `lab2-team10.xls`.

### 3.1. PhoneFormat: Kiểm số điện thoại

| UTCID | Số điện thoại | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | `"0123456789"` | Hợp lệ | N | Đạt |
| 02 | `"0912345678"` | Hợp lệ | N | Đạt |
| 03 | `"012345678"` | Không hợp lệ | B | Đạt |
| 04 | `"01234567890"` | Không hợp lệ | B | Đạt |
| 05 | `"1912345678"` | Không hợp lệ | A | Đạt |
| 06 | `"09123a5678"` | Không hợp lệ | A | Đạt |
| 07 | `""` | Không hợp lệ | A | Đạt |

### 3.2. Quantity: Kiểm số lượng

| UTCID | Số lượng | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | 1 | Hợp lệ | B | Đạt |
| 02 | 2 | Hợp lệ | N | Đạt |
| 03 | 1000 | Hợp lệ | N | Đạt |
| 04 | 0 | Không hợp lệ | B | Đạt |
| 05 | -1 | Không hợp lệ | A | Đạt |
| 06 | 1.5 | Không hợp lệ | A | Đạt |
| 07 | `"abc"` | Không hợp lệ | A | Đạt |
| 08 | `""` | Không hợp lệ | A | Đạt |

### 3.3. RequiredText: Trường bắt buộc

| UTCID | Chuỗi nhập | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | `"a"` | Đủ | B | Đạt |
| 02 | `""` | Thiếu | A | Đạt |
| 03 | `"   "` | Thiếu | A | Đạt |

### 3.4. OrderLines: Dòng sản phẩm

| UTCID | Danh sách dòng | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | 1 dòng (SP A) | Hợp lệ | N | Đạt |
| 02 | 2 dòng khác sản phẩm (A, B) | Hợp lệ | N | Đạt |
| 03 | 0 dòng | Không hợp lệ | A | Đạt |
| 04 | 2 dòng cùng sản phẩm (A, A) | Không hợp lệ | A | Đạt |

### 3.5. MaxLength: Độ dài tối đa

| UTCID | Trường | Độ dài chuỗi | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | Họ tên (tối đa 100) | 100 ký tự | Nhận | B | Đạt |
| 02 | Họ tên (tối đa 100) | 101 ký tự | Từ chối, chỉ ra trường vượt độ dài | B | Đạt |
| 03 | Email (tối đa 254) | 254 ký tự | Nhận | B | Đạt |
| 04 | Email (tối đa 254) | 255 ký tự | Từ chối, chỉ ra trường vượt độ dài | B | Đạt |
| 05 | Địa chỉ giao (tối đa 255) | 255 ký tự | Nhận | B | Đạt |
| 06 | Địa chỉ giao (tối đa 255) | 256 ký tự | Từ chối, chỉ ra trường vượt độ dài | B | Đạt |
| 07 | Mô tả lý do (tối đa 500) | 500 ký tự | Nhận | B | Đạt |
| 08 | Mô tả lý do (tối đa 500) | 501 ký tự | Từ chối, chỉ ra trường vượt độ dài | B | Đạt |

### 3.6. EmailFormat: Định dạng email

| UTCID | Email | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | `"an@gmail.com"` | Hợp lệ | N | Đạt |
| 02 | `"an@localhost"` | Hợp lệ | N | Đạt |
| 03 | `"angmail.com"` | Không hợp lệ | A | Đạt |
| 04 | `"an@"` | Không hợp lệ | A | Đạt |
| 05 | `"an @gmail.com"` | Không hợp lệ | A | Đạt |

### 3.7. EmailMatch: So khớp email

| UTCID | Email a | Email b | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | `"  An@Gmail.com "` | `"an@gmail.com"` | Trùng | N | Đạt |
| 02 | `"AN@GMAIL.COM"` | `"an@gmail.com"` | Trùng | N | Đạt |
| 03 | `"an2@gmail.com"` | `"an@gmail.com"` | Không trùng | N | Đạt |

### 3.8. PasswordLength: Độ dài mật khẩu

| UTCID | Mật khẩu | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | 8 ký tự | Hợp lệ | B | Đạt |
| 02 | 64 ký tự | Hợp lệ | B | Đạt |
| 03 | 7 ký tự | Không hợp lệ, chỉ ra sai độ dài | B | Đạt |
| 04 | 65 ký tự | Không hợp lệ, chỉ ra sai độ dài | B | Đạt |
| 05 | `"Ab 1#x!y"` | Hợp lệ | N | Đạt |

### 3.9. ReturnReason: Lý do hoàn hàng

| UTCID | Lý do hoàn hàng | Mô tả lý do | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | Hàng lỗi / hư hỏng | (không nhập) | Hợp lệ | N | Đạt |
| 02 | Chưa nhận được hàng | (không nhập) | Hợp lệ | N | Đạt |
| 03 | Khác | `"a"` | Hợp lệ | B | Đạt |
| 04 | Khác | `""` | Không hợp lệ | A | Đạt |
| 05 | Khác | `"   "` | Không hợp lệ | A | Đạt |
| 06 | (không chọn) | (không nhập) | Không hợp lệ | A | Đạt |
| 07 | Đổi ý | (không nhập) | Không hợp lệ | A | Đạt |

### 3.10. ReturnEligibility: Được gửi yêu cầu hoàn hàng

| UTCID | Trạng thái đơn | Thời gian từ lúc Đã giao | Đã có yêu cầu hoàn hàng | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|---|
| 01 | Đã giao | 15×24 giờ − 1 phút | Chưa có | Được gửi | B | Đạt |
| 02 | Đã giao | 15×24 giờ | Chưa có | Được gửi | B | Đạt |
| 03 | Đã giao | 15×24 giờ + 1 phút | Chưa có | Không được gửi | B | Đạt |
| 04 | Đã giao | 1 giờ | Chưa có | Được gửi | N | Đạt |
| 05 | Đã giao | 1 giờ | Đã có 1 yêu cầu | Không được gửi | B | Đạt |
| 06 | Đang giao | (không áp dụng) | Chưa có | Không được gửi | A | Đạt |
| 07 | Hư hỏng | (không áp dụng) | Chưa có | Không được gửi | A | Đạt |

### 3.11. OrderTransition: Bước chuyển trạng thái đơn

| UTCID | Từ trạng thái | Sang trạng thái | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | (bắt đầu) | Chờ xác nhận | Hợp lệ | N | Đạt |
| 02 | Chờ xác nhận | Chờ lấy hàng | Hợp lệ | N | Đạt |
| 03 | Chờ lấy hàng | Đang giao | Hợp lệ | N | Đạt |
| 04 | Đang giao | Đã giao | Hợp lệ | N | Đạt |
| 05 | Đang giao | Giao không thành công | Hợp lệ | N | Đạt |
| 06 | Giao không thành công | Đang giao | Hợp lệ | N | Đạt |
| 07 | Giao không thành công | Đang hoàn hàng | Hợp lệ | N | Đạt |
| 08 | Đang hoàn hàng | Đã hoàn về người bán | Hợp lệ | N | Đạt |
| 09 | Đang giao | Hư hỏng | Hợp lệ | N | Đạt |
| 10 | Đang giao | Thất lạc | Hợp lệ | N | Đạt |
| 11 | Đã giao | Hư hỏng | Hợp lệ | N | Đạt |
| 12 | Đã giao | Thất lạc | Hợp lệ | N | Đạt |
| 13 | Đã giao | Đang giao | Không hợp lệ | A | Đạt |
| 14 | Chờ xác nhận | Đang giao | Không hợp lệ | A | Đạt |
| 15 | Thất lạc | Đã giao | Không hợp lệ | A | Đạt |
| 16 | Chờ lấy hàng | Giao không thành công | Không hợp lệ | A | Đạt |

### 3.12. ReturnTransition: Bước chuyển trạng thái yêu cầu hoàn hàng

| UTCID | Từ trạng thái | Sang trạng thái | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | (bắt đầu) | Chờ duyệt | Hợp lệ | N | Đạt |
| 02 | Chờ duyệt | Đã chấp nhận | Hợp lệ | N | Đạt |
| 03 | Chờ duyệt | Bị từ chối | Hợp lệ | N | Đạt |
| 04 | Đã chấp nhận | Hoàn tất | Hợp lệ | N | Đạt |
| 05 | Bị từ chối | Đã chấp nhận | Không hợp lệ | A | Đạt |
| 06 | Hoàn tất | Chờ duyệt | Không hợp lệ | A | Đạt |
| 07 | Chờ duyệt | Hoàn tất | Không hợp lệ | A | Đạt |

### 3.13. FailedDeliveryLimit: Giao lại hay trả lại

| UTCID | Số sự cố "Giao không thành công" của đơn | Mong đợi T6 (giao lại) | Mong đợi T7 (trả lại) | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | 1 | Hợp lệ | Bị từ chối | B | Đạt |
| 02 | 2 | Hợp lệ | Bị từ chối | B | Đạt |
| 03 | 3 | Bị chặn | Hợp lệ | B | Đạt |

### 3.14. ReturnApprovalStatus: Trạng thái đơn khi chấp nhận hoàn hàng

| UTCID | Lý do hoàn hàng | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | Hàng lỗi / hư hỏng | Hư hỏng | N | Đạt |
| 02 | Chưa nhận được hàng | Thất lạc | N | Đạt |
| 03 | Khác | Không đổi (Đã giao) | N | Đạt |

### 3.15. IssueReportStatus: Trạng thái đơn khi báo sự cố

| UTCID | Trạng thái đơn | Loại sự cố | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|
| 01 | Đang giao | Hàng hỏng | Hư hỏng | N | Đạt |
| 02 | Đang giao | Giao không thành công | Giao không thành công | N | Đạt |
| 03 | Đang giao | Thất lạc | Thất lạc | N | Đạt |
| 04 | Chờ lấy hàng | Hàng hỏng | Bị từ chối | A | Đạt |
| 05 | Đã giao | Thất lạc | Bị từ chối | A | Đạt |

### 3.16. RequiredReason: Lý do từ chối, kết quả xử lý

| UTCID | Lý do từ chối hoặc kết quả xử lý | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | `"Không đủ điều kiện"` | Nhận | N | Đạt |
| 02 | `""` | Từ chối | A | Đạt |
| 03 | `"   "` | Từ chối | A | Đạt |

### 3.17. ResolveAllowed: Được ghi kết quả xử lý

| UTCID | Loại sự cố | Trạng thái đơn | Số sự cố "Giao không thành công" | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|---|
| 01 | Giao không thành công | Giao không thành công (Admin chuyển T7 rồi ghi) | 3 | Được ghi, sau khi chuyển sang Đang hoàn hàng (T7) | B | Đạt |
| 02 | Giao không thành công | Giao không thành công (chưa sang Đang hoàn hàng) | 3 | Không được ghi, phải chuyển sang Đang hoàn hàng (T7) trước | B | Đạt |
| 03 | Giao không thành công | Giao không thành công | 2 | Được ghi | B | Đạt |
| 04 | Giao không thành công | Đang giao | 1 | Được ghi | N | Đạt |
| 05 | Hàng hỏng | Hư hỏng | 0 | Được ghi | N | Đạt |
| 06 | Thất lạc | Đang giao | 0 | Được ghi | N | Đạt |

### 3.18. HistoryOrder: Thứ tự lịch sử trạng thái

| UTCID | Danh sách bản ghi | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | Lộn thứ tự: C (09:00), A (07:00), B (08:00) | A (07:00), B (08:00), C (09:00) | N | Đạt |
| 02 | Đã đúng thứ tự: A (07:00), B (08:00), C (09:00) | A (07:00), B (08:00), C (09:00) | N | Đạt |

### 3.19. DateTimeFormat: Hiển thị thời điểm

| UTCID | Thời điểm (UTC) | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|
| 01 | 2026-11-13T00:30Z | 13/11/2026 07:30 | N | Đạt |
| 02 | 2026-12-31T17:00Z | 01/01/2027 00:00 | B | Đạt |
| 03 | 2026-01-05T03:04Z | 05/01/2026 10:04 | N | Đạt |

### 3.20. RolePermission: Quyền theo vai trò

| UTCID | Vai trò | Thao tác | Quan hệ với đơn | Mong đợi | Loại | Kết quả |
|---|---|---|---|---|---|---|
| 01 | Customer | Tạo đơn hàng | Đứng tên chính Customer này | Cho phép | N | Đạt |
| 02 | Customer | Tạo đơn hàng | Đứng tên Customer khác | Từ chối (xem ghi chú) | A | Đạt |
| 03 | Customer | Gửi yêu cầu hoàn hàng | Đơn của chính Customer này | Cho phép | N | Đạt |
| 04 | Customer | Gửi yêu cầu hoàn hàng | Đơn của Customer khác | Từ chối | A | Đạt |
| 05 | Shipper | Xem đơn giao | Đơn phân công cho chính Shipper này | Cho phép | N | Đạt |
| 06 | Shipper | Xem đơn giao | Đơn phân công cho Shipper khác | Từ chối | A | Đạt |
| 07 | Admin | Tạo vận đơn và phân công Shipper | Không áp dụng | Cho phép | N | Đạt |
| 08 | Shipper | Tạo vận đơn và phân công Shipper | Không áp dụng | Từ chối | A | Đạt |
| 09 | Admin | Duyệt, từ chối hoặc hoàn tất yêu cầu hoàn hàng | Không áp dụng | Cho phép | N | Đạt |
| 10 | Customer | Duyệt, từ chối hoặc hoàn tất yêu cầu hoàn hàng | Không áp dụng | Từ chối | A | Đạt |
| 11 | Admin | Xử lý sự cố | Không áp dụng | Cho phép | N | Đạt |
| 12 | Shipper | Xử lý sự cố | Không áp dụng | Từ chối | A | Đạt |
| 13 | Shipper | Cập nhật trạng thái giao hàng hoặc báo sự cố | Đơn phân công cho chính Shipper này | Cho phép | N | Đạt |
| 14 | Shipper | Cập nhật trạng thái giao hàng hoặc báo sự cố | Đơn phân công cho Shipper khác | Từ chối | A | Đạt |

Ghi chú UTCID02: server không trả lỗi. Server bỏ qua tên Customer khác trong request và lưu đơn cho chính người gửi. Test kiểm rằng đơn thuộc về người gửi và Customer kia không có thêm đơn nào.

## 4. Test có bắt được lỗi không

Để thử, nhóm đổi độ dài mật khẩu tối đa trong code từ 64 thành 63 rồi chạy lại. Kết quả là 3 test không đạt và 116 test đạt:

| UTCID của PasswordLength | Vì sao không đạt |
|---|---|
| 02 | Mật khẩu 64 ký tự bị từ chối |
| 03, 04 | Thông báo lỗi ghi "từ 8 đến 63 ký tự" thay vì "từ 8 đến 64 ký tự" |

Sau khi đổi lại 64, cả 119 test đều đạt.

## 5. Kết luận

- Cả 119 unit test case của Lab2 đã có test tự động và đều đạt. Không có lỗi nào cần ghi vào Defect Log.
- Lab3 kiểm quy tắc trong từng hàm. Màn hình và các luồng nhiều bước do test case hệ thống ở Lab1 và Lab4 kiểm.
