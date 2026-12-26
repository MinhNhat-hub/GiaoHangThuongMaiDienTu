# Báo cáo Kiểm thử Đơn vị (Unit Test Report) - Lab 2
**Môn học**: Kiểm chứng phần mềm (SE113)  
**Đề tài**: Hệ thống Quản lý Giao hàng Thương mại Điện tử  
**Người thực hiện**: TV3 (`@binss-AUG` - Frontend) & TV4 (`@prime-2k12` - Backend)  
**Phạm vi**: Mã nguồn giao diện (Frontend), ma trận quy tắc dùng chung và máy chủ (Backend) theo `Test Plan §6`  
**Framework**: Vitest v2.1.9 | Node.js v20+ | TypeScript 5.6  
**Mốc đo gần nhất**: 26/12/2026 trên `main` (`deeaf23`)  

---

## 1. Mục tiêu và Phạm vi Kiểm thử

Báo cáo này tổng hợp kết quả thực thi bộ kiểm thử đơn vị (Unit Test) của cả Frontend (TV3) và Backend (TV4) theo phân công trong Backlog Giai đoạn 2 và `Test Plan §4.1, §6`:
- **A73**: Unit Test – Authentication & User Profiles
- **A74**: Unit Test – Admin Operations & Issue Resolution
- **A76**: Unit Test – Order Management & Failure Rollback Simulation
- **A77**: Unit Test – Return Management & Timeframe Eligibility
- **A79**: Unit Test – Shipment Management & State Machine Transitions

---

## 2. Thống kê Tổng quan Kết quả Thực thi

### 2.1. Tổng hợp chạy Vitest trên `main` (`deeaf23`, 26/12/2026)

| Tổng số tệp kiểm thử | Tổng số Test Cases | Số lượng Đạt (Passed) | Số lượng Lỗi (Failed) | Tỷ lệ Đạt (%) | Thời gian thực thi |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **46 tệp** | **237 tests** | **237** | **0** | **100%** | **125,71 giây** |

| Nhóm kiểm thử | Phụ trách | Số tệp | Chi tiết tệp | Số ca (Passed / Tổng) | Tỷ lệ Đạt |
| :--- | :---: | :---: | :--- | :---: | :---: |
| Frontend (màn hình, thành phần, API client, validation, realtime) | TV3 | 25 | 18 tệp `.tsx`, 7 tệp `.ts` | 114 / 114 | 100% |
| Ma trận quy tắc nghiệp vụ dùng chung (`domain-rules-matrix.test.ts`) | TV3 & TV4 | 1 | 1 tệp `.ts` | 20 / 20 | 100% |
| Backend (HTTP router, storage, auth, SSE, seed, giả lỗi) | TV4 | 20 | 20 tệp `server-*.test.ts` | 103 / 103 | 100% |
| **Tổng cộng** | **TV3 & TV4** | **46** | **18 `.tsx`, 28 `.ts`** | **237 / 237** | **100%** |

*(Số liệu đo ngày 26/12/2026 trên `main` `deeaf23` bằng `npm run build` (exit 0) và `npx vitest run --no-file-parallelism` (46/46 tệp, 237/237 tests đạt, 125,71 giây). Các lần đo trước gồm mốc 21/12/2026 trên `main` `fa9652b` với 40 tệp / 215 tests; từ mốc đó đến `deeaf23` bổ sung thêm 6 tệp / 22 tests từ các PR `#112` (`validation-unicode-length.test.ts`, 5 ca), `#113` (`server-unicode-length.test.ts`, 6 ca), `#115` (`server-order-broadcast-failure.test.ts`, 2 ca), `#116` (`create-order-uncertain-error.test.tsx`, 3 ca), `#120` (`timeline-actor-visibility.test.tsx`, 3 ca) và `#121` (`server-customer-actor-redaction.test.ts`, 3 ca). Không dùng kết quả unit test để thay kết quả System Test trong `docs/testing/system-test-cases.xlsx`.)*

### 2.2. Đối chiếu Workbook `docs/testing/unit-test-cases.xlsx` (mẫu Lab 2, phiên bản 1.3)

Workbook gồm **20 đơn vị** với tổng **119/119 UTCID Passed** (`0 Failed`, `0 Untested`), được kiểm chứng tự động qua `tests/unit/domain-rules-matrix.test.ts`:
- **TV3 (`Executed By = TV3`) — 9 đơn vị, 45/45 UTCID Passed**: `PhoneFormat` (7), `Quantity` (8), `RequiredText` (3), `OrderLines` (4), `MaxLength` (8), `EmailFormat` (5), `PasswordLength` (5), `HistoryOrder` (2), `DateTimeFormat` (3).
- **TV4 (`Executed By = TV4`) — 11 đơn vị, 74/74 UTCID Passed**: `EmailMatch` (3), `ReturnReason` (7), `ReturnEligibility` (7), `OrderTransition` (16), `ReturnTransition` (7), `FailedDeliveryLimit` (3), `ReturnApprovalStatus` (3), `IssueReportStatus` (5), `RequiredReason` (3), `ResolveAllowed` (6), `RolePermission` (14).

---

## 3. Ma trận Chi tiết Các Bài Kiểm Thử Backend (TV4 Phụ trách — 20 tệp, 103 tests)

### 3.1. Phân hệ Xác thực & Quản lý Người dùng (Khớp A73)
*Tệp kiểm thử: `tests/unit/server-api-endpoints.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 1 | `test_registers_customer_and_logs_in_with_events_cookie` | Đăng ký tài khoản tự động gán vai trò Customer, đăng nhập thành công cấp token và gắn cookie sự kiện SSE | **PASS** |
| 2 | `test_returns_unauthorized_when_credentials_do_not_match` | Trả về mã lỗi 401 với thông điệp đồng nhất khi sai email hoặc mật khẩu | **PASS** |

### 3.2. Phân hệ Quản lý Đơn hàng & Cơ chế Rollback (Khớp A76)
*Tệp kiểm thử: `tests/unit/server-seed-and-failure-injection.test.ts` & `tests/unit/server-api-endpoints.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 3 | `test_seed_dataset_contains_all_required_roles_products_and_order_states` | Xác thực tính toàn vẹn của dữ liệu mẫu: đủ vai trò, sản phẩm AS-2, AS-3, đủ các trạng thái đơn hàng | **PASS** |
| 4 | `test_order_creation_rolls_back_when_order_storage_fails` | Giả lập lỗi ở bước lưu trữ đơn hàng: giao dịch rollback hoàn toàn, không tạo bản ghi rác | **PASS** |
| 5 | `test_order_creation_rolls_back_when_history_storage_fails` | Giả lập lỗi ở bước ghi lịch sử: hoàn tác bản ghi đơn hàng đã tạo tạm | **PASS** |
| 6 | `test_order_creation_succeeds_and_persists_when_no_failure_injected` | Tạo đơn hàng thành công khi không có lỗi mô phỏng, trạng thái khởi tạo PENDING_CONFIRMATION | **PASS** |
| 7 | `test_resolves_failure_point_from_header_values` | Trích xuất chính xác điểm giả lập lỗi từ header `X-Simulate-Failure` | **PASS** |
| 8 | `test_resets_storage_to_clean_seed_dataset` | Đưa trạng thái bộ nhớ về dữ liệu mẫu ban đầu phục vụ các kịch bản kiểm thử độc lập | **PASS** |
| 9 | `test_creates_order_and_handles_storage_failure_simulation` | Kiểm thử tích hợp qua HTTP POST `/api/v1/orders` kích hoạt mô phỏng lỗi qua header trả về 500 | **PASS** |

### 3.3. Phân hệ Vận chuyển & Máy trạng thái Giao hàng (Khớp A79)
*Tệp kiểm thử: `tests/unit/server-order-statemachine.test.ts` & `tests/unit/server-api-endpoints.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 10 | `test_transitions_pending_order_to_waiting_pickup_when_admin_creates_shipment` | Admin tạo vận đơn chuyển đơn hàng sang WAITING_PICKUP và gán mã Shipper | **PASS** |
| 11 | `test_transitions_waiting_pickup_order_to_delivering_when_shipper_starts_delivery` | Shipper xác nhận lấy hàng chuyển trạng thái đơn sang DELIVERING | **PASS** |
| 12 | `test_transitions_delivering_order_to_delivered_when_shipper_confirms_delivery` | Shipper xác nhận giao hàng thành công chuyển trạng thái sang DELIVERED | **PASS** |
| 13 | `test_rejects_confirming_delivery_when_order_is_not_in_delivering_state` | Chặn cập nhật DELIVERED nếu đơn hàng chưa trong trạng thái DELIVERING | **PASS** |
| 14 | `test_increments_failed_attempts_counter_when_shipper_reports_failed_delivery` | Shipper báo sự cố không giao được: tăng biến đếm số lần giao thất bại | **PASS** |
| 15 | `test_allows_restarting_delivery_from_failed_state_when_under_max_attempts` | Cho phép giao lại từ trạng thái FAILED_DELIVERY khi số lần thất bại < 3 | **PASS** |
| 16 | `test_transitions_returning_order_to_returned_to_seller_on_warehouse_receipt` | Kho xác nhận nhận lại hàng chuyển trạng thái từ RETURNING sang RETURNED_TO_SELLER *(ca cũ tự gán trạng thái; bước gọi mã thật `storage.confirmReturnedShipment` và HTTP được kiểm ở `server-return-transitions.test.ts`)* | **PASS** |
| 17 | `test_executes_shipment_assignment_and_status_transitions` | Kiểm thử tích hợp toàn bộ chu trình phân công, lấy hàng và giao hàng qua REST API | **PASS** |

### 3.4. Phân hệ Đổi trả Hàng hóa (Khớp A77)
*Tệp kiểm thử: `tests/unit/server-business-rules.test.ts` & `tests/unit/server-api-endpoints.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 18 | `test_allows_return_submission_only_for_delivered_order_within_timeframe` | Chỉ cho phép gửi yêu cầu đổi trả đối với đơn hàng DELIVERED | **PASS** |
| 19 | `test_rejects_return_request_when_delivered_order_exceeds_window` | Từ chối yêu cầu đổi trả đối với đơn hàng đã giao quá thời hạn 15 ngày | **PASS** |
| 20 | `test_blocks_customer_from_submitting_return_for_another_customers_order` | Ngăn chặn khách hàng gửi yêu cầu trả hàng cho đơn của khách hàng khác | **PASS** |
| 21 | `test_prevents_duplicate_active_return_requests_for_same_order` | Chặn tạo nhiều hơn 1 yêu cầu đổi trả đang xử lý trên cùng một đơn hàng | **PASS** |
| 22 | `test_approving_return_request_transitions_order_status_to_damaged_for_defect_reason` | Admin duyệt yêu cầu hoàn hàng lý do hàng hỏng/lỗi: chuyển trạng thái đơn sang `DAMAGED` (BR-05) | **PASS** |
| 23 | `test_rejecting_return_request_requires_non_empty_reason_and_preserves_order_status` | Admin từ chối hoàn hàng bắt buộc có lý do không rỗng và giữ nguyên trạng thái DELIVERED của đơn | **PASS** |
| 24 | `test_rejects_return_notes_and_rejection_reason_exceeding_max_length` | Từ chối mô tả hoàn hàng và lý do từ chối vượt quá độ dài tối đa 500 ký tự | **PASS** |
| 25 | `test_executes_return_review_and_maps_status_to_damaged` | Kiểm thử tích hợp duyệt hoàn hàng qua HTTP PATCH `/api/v1/returns/:id/review` và kiểm đơn chuyển sang `DAMAGED` | **PASS** |

### 3.5. Phân hệ Quản trị & Xử lý Sự cố (Khớp A74)
*Tệp kiểm thử: `tests/unit/server-business-rules.test.ts` & `tests/unit/server-api-endpoints.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 26 | `test_admin_resolves_delivery_issue_with_recorded_timestamp_and_actor` | Admin giải quyết sự cố giao hàng: ghi nhận thời điểm và mã nhân viên xử lý | **PASS** |
| 27 | `test_shipper_and_admin_reporting_lost_issue_rules` | Kiểm quy tắc Shipper và Admin báo sự cố thất lạc khi đơn đang giao | **PASS** |
| 28 | `test_executes_issue_reporting_and_admin_resolution` | Kiểm thử tích hợp shipper báo cáo sự cố và Admin xử lý sự cố qua API | **PASS** |
| 29 | `test_enforces_three_attempt_threshold_before_processing_return_to_seller` | Chặn Admin chuyển trạng thái hoàn trả nếu chưa đủ 3 lần giao thất bại (409 Conflict) | **PASS** |
| 30 | `test_enforces_authentication_and_role_boundaries_on_protected_endpoints` | Kiểm tra xác thực 401 và ranh giới phân quyền 403/200 trên `/products`, `/users`, `/shipments` và `/issues` | **PASS** |

### 3.6. Phân quyền, Bảo mật và Lọc SSE (Bổ sung Giai đoạn 2)
*Tệp kiểm thử: `tests/unit/server-security-and-gaps.test.ts`*

| STT | Tên ca kiểm thử | Hành vi nghiệp vụ được kiểm tra | Kết quả |
| :--- | :--- | :--- | :---: |
| 31 | `test_hashes_and_verifies_passwords_using_adaptive_scrypt` | Băm và kiểm tra mật khẩu bằng `scrypt`, từ chối mật khẩu sai hoặc chuỗi hash lỗi | **PASS** |
| 32 | `test_issues_unpredictable_tokens_and_invalidates_token_after_logout` | Sinh token ngẫu nhiên không đoán được và trả 401 sau khi đăng xuất | **PASS** |
| 33 | `test_validates_registration_fields_and_rejects_case_insensitive_duplicate_email` | Kiểm tra trường bắt buộc, định dạng email/SĐT/mật khẩu, từ chối trùng email không phân biệt hoa thường (409) | **PASS** |
| 34 | `test_enforces_role_and_ownership_boundaries_across_orders_shipments_returns_and_issues` | Chặn 403 khi truy cập/thao tác đơn không thuộc quyền và 409 khi chuyển trạng thái sai điều kiện | **PASS** |
| 35 | `test_rejects_invalid_shipment_actions_duplicate_shipments_and_invalid_return_transitions` | Chặn action lạ (409), tạo vận đơn trùng, lý do hoàn hàng ngoài danh mục và bước duyệt hoàn sai | **PASS** |
| 36 | `test_filters_sse_events_by_admin_role_and_target_user_and_confirms_admin_lost_order` | Admin xác nhận thất lạc và lọc SSE `adminOnly` / `targetUserId` đúng đối tượng | **PASS** |

### 3.7. Sự kiện trạng thái đơn và vòng đời phiên SSE (09/12/2026)

- `tests/unit/server-order-events.test.ts` (9 tests): gọi HTTP thật qua router/storage, kiểm sự kiện đổi trạng thái khi Shipper báo ba loại sự cố, Admin xác nhận thất lạc, chấp nhận hai lý do hoàn hàng làm đổi trạng thái đơn; không phát khi đơn không đổi hoặc request bị từ chối.
- `tests/unit/server-sse-session.test.ts` (5 tests): kiểm logout với stream cookie-only và Bearer, giữ phiên khác cùng người dùng, từ chối kết nối lại bằng cookie cũ, đóng stream hết hạn và dọn timer khi ngắt kết nối, đóng toàn bộ hoặc ghi thất bại.
- Kiểm thử trước sửa: 10/13 test mới thất bại đúng các lỗi cần sửa. Sau sửa và bổ sung test dọn timer: 14/14 test mới đạt; toàn bộ bộ test tại mốc đó đạt 140/140. `npm run build` đạt.

### 3.8. Bảng tổng hợp đủ 20 tệp kiểm thử Backend trên `main` (`deeaf23`)

| STT | Tệp kiểm thử | Số ca | Phạm vi kiểm tra chính | Kết quả |
| :---: | :--- | :---: | :--- | :---: |
| 1 | `tests/unit/server-api-endpoints.test.ts` | 8 | Đăng ký, đăng nhập, phân quyền, tạo đơn, giả lỗi lưu, vòng đời vận đơn/hoàn hàng/sự cố qua HTTP | 8/8 PASS |
| 2 | `tests/unit/server-assigned-shipments.test.ts` | 2 | Lọc danh sách đơn được phân công của Shipper | 2/2 PASS |
| 3 | `tests/unit/server-autostart.test.ts` | 5 | Cơ chế tự khởi động và kiểm tra entrypoint của HTTP server | 5/5 PASS |
| 4 | `tests/unit/server-business-rules.test.ts` | 9 | Quy tắc hoàn hàng (đủ điều kiện, 15 ngày, trùng yêu cầu, duyệt/từ chối) và xử lý sự cố | 9/9 PASS |
| 5 | `tests/unit/server-complete-lists.test.ts` | 2 | Trả đủ danh sách đơn và sự cố khi có `all=true` và phân trang | 2/2 PASS |
| 6 | `tests/unit/server-history-notes.test.ts` | 4 | Ghi nhận ghi chú trong lịch sử chuyển trạng thái | 4/4 PASS |
| 7 | `tests/unit/server-order-broadcast-failure.test.ts` | 2 | Trả 201 khi `sseManager.broadcast` lỗi sau lưu đơn; hoàn tác 500 khi lỗi lưu `ORDER_STORE` | 2/2 PASS |
| 8 | `tests/unit/server-order-events.test.ts` | 9 | Phát sự kiện `order.status_changed` theo các bước chuyển hợp lệ và không phát khi bị từ chối | 9/9 PASS |
| 9 | `tests/unit/server-order-statemachine.test.ts` | 7 | Máy trạng thái vận chuyển và hoàn trả kho | 7/7 PASS |
| 10 | `tests/unit/server-order-success-failure.test.ts` | 3 | Giả lỗi tại điểm `ORDER_SUCCESS` khi tạo đơn, hoàn tác lưu trữ và không phát SSE | 3/3 PASS |
| 11 | `tests/unit/server-realtime-payload.test.ts` | 2 | Đủ trường `changedBy`, `changedByName`, `changedByEmail` trong payload SSE phân công và giao hàng | 2/2 PASS |
| 12 | `tests/unit/server-resolve-returned-issue.test.ts` | 2 | Cho phép lưu kết quả sự cố khi đơn đã hoàn về người bán | 2/2 PASS |
| 13 | `tests/unit/server-ret-iss-system-execution.test.ts` | 11 | Kiểm tra logic hoàn hàng và sự cố phía server (tính vào unit test A73–A79, không tính vào System Test) | 11/11 PASS |
| 14 | `tests/unit/server-return-transitions.test.ts` | 6 | Hai bước chuyển hoàn hàng và xác nhận nhận hàng trả qua `storage`, nhận `shipment.id`, SSE và hoàn tác | 6/6 PASS |
| 15 | `tests/unit/server-security-and-gaps.test.ts` | 6 | `scrypt`, token ngẫu nhiên, trùng email không phân biệt hoa thường, phân quyền 403/409 và lọc SSE | 6/6 PASS |
| 16 | `tests/unit/server-seed-and-failure-injection.test.ts` | 6 | Dữ liệu seed, điểm giả lỗi qua header `X-Simulate-Failure` và rollback | 6/6 PASS |
| 17 | `tests/unit/server-sse-session.test.ts` | 5 | Vòng đời phiên SSE, đăng xuất thu hồi cookie/token, dọn timer hết hạn | 5/5 PASS |
| 18 | `tests/unit/server-tracking-and-return-window.test.ts` | 5 | Sinh mã vận đơn và `shipment.id` không trùng trong cùng mili-giây; mốc biên thời hạn hoàn hàng 15 ngày | 5/5 PASS |
| 19 | `tests/unit/server-unicode-length.test.ts` | 6 | Đếm độ dài theo Unicode code point sau NFC ở server, chuẩn hóa NFC mật khẩu trong `auth.ts` | 6/6 PASS |
| 20 | `tests/unit/server-customer-actor-redaction.test.ts` | 3 | Lọc bỏ `changedBy`, `changedByName`, `changedByEmail` khỏi lịch sử đơn ở API (`POST/GET /orders`, `GET /orders/:id`, `GET /shipments/track/:code`) và SSE trả cho Customer | 3/3 PASS |
| **Tổng** | **20 tệp Backend** | **103** | | **103/103 PASS** |

---

## 4. Ma trận Chi tiết Các Bài Kiểm Thử Frontend (TV3 Phụ trách — 25 tệp, 114 tests)

### 4.1. Xác thực, Đăng ký và Phiên làm việc (Khớp A73)

| STT | Tệp kiểm thử | Số ca | Hành vi giao diện và client được kiểm tra | Kết quả |
| :---: | :--- | :---: | :--- | :---: |
| 1 | `tests/unit/auth-login.test.tsx` | 6 | Tiêu đề màn hình đăng nhập, báo lỗi thiếu trường, chuẩn hóa email, thông báo lỗi đồng nhất, chặn sai vai trò và đăng xuất | 6/6 PASS |
| 2 | `tests/unit/auth-register.test.tsx` | 5 | Không cắt ngắn bằng `maxLength`, biên tối thiểu/tối đa, mật khẩu toàn khoảng trắng, báo lỗi trùng email từ server | 5/5 PASS |
| 3 | `tests/unit/login-error-banner.test.tsx` | 2 | Hiện banner lỗi khi mật khẩu trống/chỉ có khoảng trắng và thông điệp giống nhau giữa các lần từ chối | 2/2 PASS |
| 4 | `tests/unit/client-invalid-token-cleanup.test.ts` | 2 | Dọn phiên an toàn khi token lưu chứa ký tự non-ASCII hoặc chuỗi rỗng nhận 401 | 2/2 PASS |
| 5 | `tests/unit/expired-session-handling.test.ts` | 4 | Dọn phiên khi request được bảo vệ trả 401, không xóa phiên khi login/register lỗi, bảo vệ phiên mới hơn và giới hạn kiểm tra SSE | 4/4 PASS |
| 6 | `tests/unit/realtime-session.test.ts` | 4 | Mở kênh SSE dùng cookie thay vì token trên URL, mở lại khi đổi tài khoản hoặc đổi tab, đóng khi đăng xuất | 4/4 PASS |

### 4.2. Tạo đơn hàng, Chi tiết đơn và Theo dõi vận chuyển (Khớp A76, A79)

| STT | Tệp kiểm thử | Số ca | Hành vi giao diện và client được kiểm tra | Kết quả |
| :---: | :--- | :---: | :--- | :---: |
| 7 | `tests/unit/customer-orders.test.tsx` | 7 | Danh sách đơn Customer, kiểm tra sản phẩm trùng/số lượng/người nhận, giữ bản nháp, lịch sử theo thứ tự thời gian, hộp thoại xác nhận Admin, lỗi 500 | 7/7 PASS |
| 8 | `tests/unit/create-order-uncertain-error.test.tsx` | 3 | Hiện thông báo nhắc kiểm tra danh sách đơn kèm liên kết khi gặp `NETWORK_DISCONNECTED` hoặc `INVALID_RESPONSE_FORMAT`; giữ nguyên banner thường cho lỗi 500 | 3/3 PASS |
| 9 | `tests/unit/order-detail-back-link.test.tsx` | 3 | Liên kết quay lại danh sách ở `OrderDetailPage` trỏ đúng route của Admin, Shipper và Customer | 3/3 PASS |
| 10 | `tests/unit/shipment-tracking.test.tsx` | 3 | Tải tiến trình vận chuyển, cập nhật real-time khi kết nối lại, tra cứu theo mã vận đơn và giữ đúng đơn vừa tra | 3/3 PASS |
| 11 | `tests/unit/shipper-delivery.test.tsx` | 4 | Ma trận nút thao tác theo trạng thái của Shipper, hộp thoại xác nhận trước khi đổi trạng thái/báo sự cố, mở lịch sử và tải lại khi giao lại bị từ chối | 4/4 PASS |
| 12 | `tests/unit/shipment-id-guards.test.tsx` | 7 | Chặn gửi nhầm `orderId` khi thiếu hoặc rỗng `shipmentId`, tự tải lại chi tiết đơn trước khi gọi API trên OrderDetail, Shipper và Admin | 7/7 PASS |
| 13 | `tests/unit/delivery-progress-stepper.test.tsx` | 4 | Nhãn tiếng Việt chuẩn cho trạng thái giao không thành công (gồm alias cũ), đã giao và các trạng thái ngoại lệ kết thúc | 4/4 PASS |

### 4.3. Hoàn hàng và Bảng điều khiển Admin (Khớp A74, A77)

| STT | Tệp kiểm thử | Số ca | Hành vi giao diện và client được kiểm tra | Kết quả |
| :---: | :--- | :---: | :--- | :---: |
| 14 | `tests/unit/admin-dashboard.test.tsx` | 6 | Tab phân công chỉ hiện đơn Chờ xác nhận, tab theo dõi cập nhật real-time, kiểm ngưỡng 3 lần thất bại trước chuyển hoàn, duyệt/từ chối/hoàn tất hoàn hàng | 6/6 PASS |
| 15 | `tests/unit/admin-error-banner-preserve.test.tsx` | 1 | Giữ nguyên banner lỗi trên bảng điều khiển Admin sau khi tải lại danh sách đơn khi phân công thất bại | 1/1 PASS |
| 16 | `tests/unit/customer-returns-realtime.test.tsx` | 4 | Kiểm điều kiện hoàn hàng, mô tả lý do Khác, hiển thị lý do từ chối và cập nhật real-time sau khi kết nối lại | 4/4 PASS |
| 17 | `tests/unit/order-detail-return-button.test.tsx` | 10 | Ẩn nút yêu cầu hoàn hàng với 3 trạng thái kết thúc (`RETURNED_TO_SELLER`, `DAMAGED`, `LOST`) và giữ nút ở các trạng thái còn lại | 10/10 PASS |
| 18 | `tests/unit/return-request-notes-label.test.tsx` | 2 | Nhãn ô mô tả bắt buộc khi chọn lý do Khác và báo lỗi khi gửi mô tả rỗng | 2/2 PASS |

### 4.4. Kiểm tra dữ liệu, Tiện ích và API Client dùng chung

| STT | Tệp kiểm thử | Số ca | Hành vi giao diện và client được kiểm tra | Kết quả |
| :---: | :--- | :---: | :--- | :---: |
| 19 | `tests/unit/api-client-and-status.test.tsx` | 13 | Chuẩn hóa alias trạng thái, encode tham số URL, gửi credentials, lỗi mạng/JSON hỏng, sắp xếp lịch sử, định dạng ngày giờ UTC+7, biên dữ liệu | 13/13 PASS |
| 20 | `tests/unit/client-complete-lists.test.ts` | 2 | Gửi `all=true` mặc định khi lấy danh sách đơn/sự cố và bỏ `all` khi truyền tham số phân trang | 2/2 PASS |
| 21 | `tests/unit/copy-button.test.tsx` | 2 | Sao chép mã vận đơn/đơn hàng, đổi nhãn phản hồi, chặn lan sự kiện click và xử lý lỗi clipboard | 2/2 PASS |
| 22 | `tests/unit/textarea-resize.test.ts` | 5 | Tự co giãn chiều cao textarea theo `scrollHeight`, tính viền `border-box`, giới hạn chiều cao tối đa và thu gọn lại | 5/5 PASS |
| 23 | `tests/unit/validation-and-date.test.ts` | 7 | Định dạng ngày giờ `dd/mm/yyyy HH:mm` (UTC+7), biên 15 ngày hoàn hàng, kiểm tra đăng nhập/đăng ký, dòng sản phẩm, người nhận và văn bản 500 ký tự | 7/7 PASS |
| 24 | `tests/unit/validation-unicode-length.test.ts` | 5 | Đếm độ dài theo Unicode code point sau NFC (gồm NFD và emoji `\u{1F600}`), bỏ khoảng trắng hai đầu ở trường thường và giữ khoảng trắng ở mật khẩu | 5/5 PASS |
| 25 | `tests/unit/timeline-actor-visibility.test.tsx` | 3 | Ẩn dòng người đổi trên `OrderStatusTimeline` khi người xem là Customer ở cả hai tab `OrderDetailPage` và `ShipmentTrackingPage`; giữ nguyên cho Admin | 3/3 PASS |
| **Tổng** | **25 tệp Frontend** | **114** | **18 tệp `.tsx` + 7 tệp `.ts`** | **114/114 PASS** |

---

## 5. Kết luận Đánh giá Chất lượng

1. **Tuân thủ `AGENTS.md`**:
   - Toàn bộ mã nguồn và tên test viết bằng tiếng Anh, mô tả rõ hành vi kiểm tra.
   - Không chứa ID SRS (`UC-`, `FR-`, `BR-`, `NFR-`, `TC-`) trong mã nguồn hay tên test; đối chiếu yêu cầu ghi trong tài liệu và workbook `docs/testing/unit-test-cases.xlsx`.
2. **Độ bao phủ Unit Test và kiểm soát hồi quy**:
   - Trên `main` (`deeaf23`), toàn bộ **46/46 tệp** và **237/237 ca** Vitest (gồm 114 ca Frontend của TV3, 20 ca ma trận quy tắc dùng chung và 103 ca Backend của TV4) đều đạt, `npm run build` đạt exit 0.
   - Workbook `docs/testing/unit-test-cases.xlsx` (phiên bản 1.3) ghi nhận đủ **119/119 UTCID Passed** cho cả 20 đơn vị (TV3 thực thi 9 đơn vị / 45 UTCID, TV4 thực thi 11 đơn vị / 74 UTCID).
3. **Liên kết với Kiểm thử Hệ thống (System Test)**:
   - Kết quả Unit Test không thay thế kết quả System Test; kết quả **423/423 System Test Cases Pass** trên `main` (`deeaf23`, sau khi gộp `#104`) được theo dõi riêng ở `docs/testing/system-test-cases.xlsx` và `docs/testing/system-test-report-ret-iss.md`.
