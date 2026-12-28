# Lab 4: Báo cáo kết quả kiểm thử

Nhóm 10, Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử.

## 1. Tổng quan

| Mục | Unit test (Lab3) | System test (Lab1) |
|---|---|---|
| Nội dung | Test tự động cho 20 hàm | Test hộp đen cho 7 module |
| Tổng số test case | 119 | 443 |
| **Đạt** | **119 (100%)** | **443 (100%)** |
| Không đạt | 0 | 0 |
| Chưa chạy | 0 | 0 |
| Lỗi đã ghi | 0 | 5, đã đóng cả 5 |
| Ngày chạy | 27/12/2026, chạy lại 28/12/2026 | 02/12/2026 đến 27/12/2026 |
| File kết quả | `Unit Test Case.xls` | `System Test Case.xls` |
| File ghi lỗi | `Unit Test Defect Log.xls` | `System Test Defect Log.xls` |

Đây là kết quả lần chạy gần nhất của từng test case. Trước đó có 5 test case không đạt, nêu ở mục 4.

## 2. Môi trường

| Mục | Giá trị |
|---|---|
| Mã nguồn | Nhánh main vào ngày chạy từng test case |
| Unit test | Vitest 2.1.9, môi trường jsdom, Windows 11, Node.js 24.21.0 |
| System test tự động | Playwright, chạy trên Google Chrome |
| System test thủ công | Thao tác trên giao diện, hoặc gửi request thẳng tới server |

Cột Note của `System Test Case.xls` ghi cách chạy của từng test case, trừ 13 test case đăng nhập (TC-ACC-040 đến 048, 050, 055 đến 057) đang để trống cột này.

## 3. Kết quả

### 3.1. Unit test

N là trường hợp thường, A là trường hợp bất thường, B là giá trị biên.

| STT | Hàm | Nội dung kiểm | N | A | B | Đạt |
|---|---|---|---|---|---|---|
| 1 | PhoneFormat | Kiểm số điện thoại | 2 | 3 | 2 | 7/7 |
| 2 | Quantity | Kiểm số lượng | 2 | 4 | 2 | 8/8 |
| 3 | RequiredText | Trường bắt buộc | 0 | 2 | 1 | 3/3 |
| 4 | OrderLines | Dòng sản phẩm | 2 | 2 | 0 | 4/4 |
| 5 | MaxLength | Độ dài tối đa | 0 | 0 | 8 | 8/8 |
| 6 | EmailFormat | Định dạng email | 2 | 3 | 0 | 5/5 |
| 7 | EmailMatch | So khớp email | 3 | 0 | 0 | 3/3 |
| 8 | PasswordLength | Độ dài mật khẩu | 1 | 0 | 4 | 5/5 |
| 9 | ReturnReason | Lý do hoàn hàng | 2 | 4 | 1 | 7/7 |
| 10 | ReturnEligibility | Được gửi yêu cầu hoàn hàng | 1 | 2 | 4 | 7/7 |
| 11 | OrderTransition | Bước chuyển trạng thái đơn | 12 | 4 | 0 | 16/16 |
| 12 | ReturnTransition | Bước chuyển trạng thái yêu cầu hoàn hàng | 4 | 3 | 0 | 7/7 |
| 13 | FailedDeliveryLimit | Giao lại hay trả lại | 0 | 0 | 3 | 3/3 |
| 14 | ReturnApprovalStatus | Trạng thái đơn khi chấp nhận hoàn hàng | 3 | 0 | 0 | 3/3 |
| 15 | IssueReportStatus | Trạng thái đơn khi báo sự cố | 3 | 2 | 0 | 5/5 |
| 16 | RequiredReason | Lý do từ chối, kết quả xử lý | 1 | 2 | 0 | 3/3 |
| 17 | ResolveAllowed | Được ghi kết quả xử lý | 3 | 0 | 3 | 6/6 |
| 18 | HistoryOrder | Thứ tự lịch sử trạng thái | 2 | 0 | 0 | 2/2 |
| 19 | DateTimeFormat | Hiển thị thời điểm | 2 | 0 | 1 | 3/3 |
| 20 | RolePermission | Quyền theo vai trò | 7 | 7 | 0 | 14/14 |
| | **Tổng** | | **52** | **38** | **29** | **119/119** |

Dữ liệu vào và kết quả của từng test nằm ở `TEST-REPORT.md` của Lab3.

### 3.2. System test theo module

| Module | Nội dung | Phụ trách | Test date | Đạt |
|---|---|---|---|---|
| ORD | Tạo đơn hàng | TV3 | 10/12/2026 đến 27/12/2026 | 58/58 |
| TRK | Theo dõi tình trạng vận chuyển | TV2 | 24/12/2026 đến 27/12/2026 | 51/51 |
| RET | Hoàn hàng | TV4 | 02/12/2026 đến 27/12/2026 | 103/103 |
| ISS | Xử lý ngoại lệ | TV4 | 02/12/2026 đến 27/12/2026 | 71/71 |
| ACC | Tài khoản | TV1 | 24/12/2026 đến 27/12/2026 | 57/57 |
| NFR | Yêu cầu phi chức năng | TV1 | 24/12/2026 đến 27/12/2026 | 69/69 |
| BCT | Chu trình trạng thái (Business Cycle Testing) | TV2 | 24/12/2026 đến 27/12/2026 | 34/34 |
| | **Tổng** | | | **443/443** |

### 3.3. System test theo nhóm yêu cầu

| Module | Nhóm yêu cầu trong SRS | Đạt |
|---|---|---|
| ORD | FR-1 đến FR-7: Nhập đơn hàng | 32/32 |
| ORD | FR-8, FR-9: Xác nhận đơn | 6/6 |
| ORD | FR-10 đến FR-14: Lưu đơn | 12/12 |
| ORD | 1.0.E1: Thiếu trường bắt buộc hoặc sai định dạng | 6/6 |
| ORD | 1.0.E2: Lưu đơn thất bại | 2/2 |
| TRK | FR-15 đến FR-18: Phân công đơn cho Shipper | 9/9 |
| TRK | FR-19 đến FR-24: Cập nhật trạng thái giao hàng | 24/24 |
| TRK | FR-25 đến FR-28: Customer theo dõi đơn hàng | 10/10 |
| TRK | FR-29: Admin theo dõi đơn hàng | 2/2 |
| TRK | 2.0.E1: Đơn không còn ở "Chờ xác nhận" | 3/3 |
| TRK | 4.0.E1: Mất kết nối khi đang theo dõi | 3/3 |
| RET | FR-30 đến FR-33: Customer gửi yêu cầu hoàn hàng | 18/18 |
| RET | FR-34: Customer xem yêu cầu hoàn hàng | 10/10 |
| RET | FR-35 đến FR-40: Admin duyệt, từ chối, hoàn tất yêu cầu hoàn hàng | 39/39 |
| RET | 5.0.E1: Đơn chưa ở "Đã giao" | 11/11 |
| RET | 5.0.E2: Quá thời hạn yêu cầu hoàn hàng | 4/4 |
| RET | 5.0.E3: Chưa chọn lý do hoặc "Khác" chưa nhập mô tả | 7/7 |
| RET | 5.0.E4: Đơn đã có yêu cầu hoàn hàng | 8/8 |
| RET | 6.0.E1: Yêu cầu không còn ở "Chờ duyệt" | 6/6 |
| ISS | FR-41 đến FR-43: Shipper báo sự cố khi giao hàng | 13/13 |
| ISS | 3.0.E1: Hàng bị hỏng khi giao | 4/4 |
| ISS | 3.0.E2: Giao không thành công | 6/6 |
| ISS | 3.0.E3: Hàng thất lạc | 4/4 |
| ISS | FR-44 đến FR-50: Admin xử lý sự cố | 40/40 |
| ISS | 7.0.E1: Chuyển trả lại khi chưa đủ số lần giao không thành công | 4/4 |
| ACC | FR-51 đến FR-57: Customer đăng ký tài khoản | 43/43 |
| ACC | FR-58, FR-59: Người dùng đăng nhập | 14/14 |
| NFR | RT: Cập nhật thời gian thực (RT-1, RT-2) | 5/5 |
| NFR | SRS mục 6.3: Phân quyền, đăng xuất, mật khẩu | 31/31 |
| NFR | ROB: Hồi phục sau mất kết nối (ROB-1) | 2/2 |
| NFR | UI: Chín màn hình giao diện (UI-1) | 9/9 |
| NFR | CI: Thông báo trong ứng dụng (CI-1) | 4/4 |
| NFR | DI: Lịch sử chỉ thêm và giới hạn độ dài (DI-1, DI-2) | 8/8 |
| NFR | OE: Môi trường vận hành (OE-1, OE-2) | 2/2 |
| NFR | CO: Không tải lại theo chu kỳ, ngôn ngữ tiếng Việt (CO-1, CO-2) | 8/8 |
| BCT | Ma trận chuyển trạng thái đơn hàng 9 × 9 (Test Plan §3.1.2(a)) | 20/20 |
| BCT | Ma trận yêu cầu hoàn hàng 4 × 4 (Test Plan §3.1.2(b)) | 5/5 |
| BCT | Vòng đời đơn hàng và yêu cầu hoàn hàng (Test Plan §3.1.2(d)) | 9/9 |

## 4. Lỗi tìm được

| Defect ID | Test case | Lỗi | Mức độ | Ngày ghi | Cách xử lý | Chạy lại |
|---|---|---|---|---|---|---|
| 1 | TC-ACC-049 | Ba lần đăng nhập sai cho ba thông báo khác nhau ở dòng "Mã truy vết" | Medium | 20/11/2026 | Ứng dụng bỏ dòng "Mã truy vết" | Đạt |
| 2 | TC-NFR-038 | Màn hình Đăng nhập lệch mockup A8 | Cosmetic | 27/12/2026 | Cập nhật mockup A8 theo màn hình | Đạt |
| 3 | TC-ORD-004 | Đơn có sản phẩm trùng bị chặn nhưng không chỉ ra dòng trùng | Medium | 27/12/2026 | Ứng dụng tô viền đỏ và ghi rõ dòng trùng | Đạt |
| 4 | TC-NFR-039 | Màn hình Đăng ký lệch mockup A9 | Cosmetic | 27/12/2026 | Cập nhật mockup A9 theo màn hình | Đạt |
| 5 | TC-NFR-043 | Nhãn ô mô tả ghi "tùy chọn" dù lý do "Khác" bắt buộc có mô tả | Medium | 19/12/2026 | Ứng dụng sửa nhãn theo mockup A14 | Đạt |

Có 3 lỗi Medium và 2 lỗi Cosmetic, đều thuộc loại User Interface. Cả 5 lỗi ở trạng thái Closed. Unit test không có lỗi nào phải ghi.

## 5. Giới hạn của kết quả

- System test chưa chạy lại toàn bộ trong cùng một ngày. Ngày của từng test case ở cột Test date.
- Có 24 test case (TC-ORD-010, 015 đến 030, 048 đến 053 và TC-TRK-043) chỉ kiểm rằng thông báo lỗi có hiện ra, không so nội dung chữ, vì SRS không quy định lời văn.
- TC-TRK-012 kiểm việc không có ba lựa chọn "Giao không thành công", "Hư hỏng", "Thất lạc" bằng chữ trên thẻ đơn, chưa kiểm riêng từng lựa chọn.
- Thư mục `login-test-app` giữ bản ứng dụng ngày 20/11/2026 để xem lại Defect ID 1. Chạy TC-ACC-049 bằng gói này vẫn không đạt.

## 6. Kết luận

- 119 unit test case và 443 system test case đều đã chạy và đạt ở lần chạy gần nhất.
- 5 lỗi tìm được đã đóng, không còn lỗi nào đang mở trong hai Defect Log.
