# Báo cáo thực thi kiểm thử hệ thống — Module RET và ISS

- **Môn học:** Kiểm chứng phần mềm (SE113)
- **Đề tài:** Hệ thống Quản lý Dịch vụ Giao hàng Thương mại Điện tử
- **Người thực hiện:** TV4 (`@prime-2k12`)
- **Commit kiểm thử:** `efcf042` (30 TC API thủ công), `fa2ac89` (chạy thử Playwright 10/12/2026), `281f45f` (cập nhật hiện trạng 18/12/2026) và `6b00426` (7 TC biên 15 ngày 19/12/2026)
- **Ngày cập nhật:** 19/12/2026

## 1. Phạm vi và cách tách biệt Unit Test với System Test

Theo [test-assignment.xlsx](./test-assignment.xlsx) và Test Plan §3.2–§3.3, TV4 phụ trách chạy kiểm thử hệ thống cho hai module:
- **RET (Hoàn hàng):** 100 test case (`TC-RET-001` đến `TC-RET-100`), gồm 78 TC tự động (Playwright) và 22 TC thủ công (15 TC gửi request trực tiếp tới API, 7 TC biên thời hạn 15 ngày cần chỉnh đồng hồ máy chủ).
- **ISS (Xử lý ngoại lệ):** 70 test case (`TC-ISS-001` đến `TC-ISS-070`), gồm 55 TC tự động (Playwright) và 15 TC thủ công (đều là TC gửi request trực tiếp tới API).

**Lưu ý phân tách kết quả theo review PR #40:**
- Tệp `tests/unit/server-ret-iss-system-execution.test.ts` (11 test gọi trực tiếp `AppStorage` trong bộ nhớ) được tính vào **Unit test phía server (A73–A79)**, **không** dùng để ghi cột `Result` trong workbook System Test.
- Cột `Result` trong [system-test-cases.xlsx](./system-test-cases.xlsx) chỉ ghi nhận cho các TC đã chạy đúng Procedure trên máy chủ HTTP đang chạy (`http://127.0.0.1:3140/api/v1`). Các TC chưa chạy đúng Procedure được để trống (`Untested`).

## 2. Thống kê kết quả thực thi thực tế (đếm khớp `system-test-cases.xlsx`)

| Module | Tổng TC | Pass | Fail | Untested | Trạng thái | Ghi chú phạm vi |
|---|---:|---:|---:|---:|---|---|
| **RET** | 100 | **22** | 0 | **78** | Đang làm | Đạt đủ 22/22 TC thủ công (15 TC gọi API trực tiếp + 7 TC biên 15 ngày `TC-RET-003..006`, `TC-RET-077..079`); còn 78 TC Playwright chờ PR `#60`, `#82`, `#83` lên `main`. |
| **ISS** | 70 | **15** | 0 | **55** | Đang làm | Đạt đủ 15/15 TC thủ công gọi API trực tiếp; còn 55 TC Playwright chờ PR `#60`, `#82` và PR xử lý `#68` lên `main`. |
| **Tổng cộng** | **170** | **37** | **0** | **133** | **Đang làm** | Đạt đủ 37/37 TC thủ công (RET + ISS); 133 TC Playwright sẽ chạy trọn bộ sau khi các PR sửa E2E và `#60` merge lên `main`. |

## 3. Chi tiết 30 TC thủ công gọi API trực tiếp đã chạy (02/12/2026)

Môi trường chạy: khởi động server thật từ nhánh `main` (`efcf042`) bằng `RUN_STANDALONE=true PORT=3140 npx vite-node src/server/index.ts`, đăng nhập bằng các tài khoản seed (`cust@example.com`, `cust2@example.com`, `shipper@store.vn`, `admin@store.vn`), gửi request HTTP kèm Bearer token và kiểm tra lại trạng thái không đổi qua các endpoint `GET /api/v1/orders/:id`, `GET /api/v1/returns`, `GET /api/v1/issues`.

### 3.1. Module RET — 15/15 Pass
- `TC-RET-002`: `POST /api/v1/returns` cho đơn đang `DELIVERING` → HTTP `400`, 0 yêu cầu được lưu.
- `TC-RET-013`: `POST /api/v1/returns` với `reason="INVALID_REASON"` → HTTP `400`, 0 yêu cầu được lưu.
- `TC-RET-026`: Customer B gọi `GET /api/v1/returns` không thấy `ret_1` của Customer A; `GET /api/v1/returns/ret_1` → HTTP `404`.
- `TC-RET-044`: `PATCH /api/v1/returns/ret_1/review` (`REJECT` thiếu lý do) → HTTP `400`, `ret_1` giữ `PENDING_APPROVAL`.
- `TC-RET-061`, `TC-RET-062`, `TC-RET-063`: `PATCH /api/v1/returns/{ret_1,ret_3,ret_4}/complete` từ `PENDING_APPROVAL` / `REJECTED` / `COMPLETED` → HTTP `400`, trạng thái không đổi.
- `TC-RET-064`, `TC-RET-065`, `TC-RET-066`: `PATCH /api/v1/returns/{ret_2,ret_3,ret_4}/review` với `action="PENDING_APPROVAL"` → HTTP `400`, trạng thái không đổi.
- `TC-RET-086`: `POST /api/v1/returns` thiếu `reason` → HTTP `400`, 0 yêu cầu được lưu.
- `TC-RET-091`: `POST /api/v1/returns` lần 2 cho `ord_4` đang có `ret_1` → HTTP `400`, giữ nguyên 1 yêu cầu.
- `TC-RET-098`, `TC-RET-099`, `TC-RET-100`: `PATCH /api/v1/returns/{ret_2,ret_4,ret_3}/review` trên yêu cầu không ở `PENDING_APPROVAL` → HTTP `400`, trạng thái yêu cầu và đơn không đổi.

### 3.2. Module ISS — 15/15 Pass
- `TC-ISS-005`: Shipper gửi `POST /api/v1/issues` với `issueType="UNKNOWN_TYPE"` cho `ord_3` → HTTP `400`, `ord_3` giữ `DELIVERING`.
- `TC-ISS-017`, `TC-ISS-023`, `TC-ISS-027`: Shipper báo `DAMAGED` / `LOST` cho đơn `DELIVERED` (`ord_4`) và báo `FAILED_DELIVERY` cho đơn đang `FAILED_DELIVERY` (`ord_6`) → HTTP `400`, số sự cố và `failedAttempts` không đổi.
- `TC-ISS-035`, `TC-ISS-036`, `TC-ISS-068`: Admin gọi `POST /api/v1/shipments/{ord_7,ord_3}/return` khi mới 2 lần thất bại hoặc đang `DELIVERING` → HTTP `409` (`RETURN_THRESHOLD_NOT_REACHED`), trạng thái và lịch sử đơn không đổi.
- `TC-ISS-040`, `TC-ISS-041`, `TC-ISS-042`: Admin gọi `POST /api/v1/shipments/{ord_6,ord_3,ord_10}/confirm-returned` từ `FAILED_DELIVERY` / `DELIVERING` / `RETURNED_TO_SELLER` → HTTP `409` (`INVALID_TRANSITION`), trạng thái không đổi.
- `TC-ISS-045`, `TC-ISS-046`, `TC-ISS-047`: Admin gọi `POST /api/v1/issues` (`LOST`) cho đơn `WAITING_PICKUP` (`ord_2`), `FAILED_DELIVERY` (`ord_6`), `DELIVERED` (`ord_4`) → HTTP `400`, trạng thái không đổi.
- `TC-ISS-058`: Admin gọi `PATCH /api/v1/issues/:id/resolve` với `resolutionNotes` rỗng → HTTP `400`, sự cố vẫn chưa xử lý.
- `TC-ISS-062`: Admin gọi `PATCH /api/v1/issues/iss_2/resolve` khi `ord_8` (3 lần thất bại) chưa chuyển `RETURNING` → HTTP `409`, `iss_2` giữ chưa xử lý.

### 3.3. Module RET — 7/7 TC biên thời hạn 15 ngày (19/12/2026)

Môi trường chạy: khởi động HTTP server thật (`:3000`) + Vite (`:5173`) từ `main` (`6b00426`), dùng Chrome Playwright và chỉnh mốc thời gian giao thành công / đóng băng đồng hồ máy chủ theo đúng Procedure trong `system-test-cases.xlsx`:

- `TC-RET-003` (`15 × 24h − 1 phút`): UI hiển thị danh sách lý do hoàn hàng (`return-reason-select`), không có banner lỗi, `POST /api/v1/returns` trả HTTP `201`.
- `TC-RET-004` (đóng băng đúng mốc `15 × 24h`): UI hiển thị danh sách lý do hoàn hàng (`return-reason-select`), không có banner lỗi, `POST /api/v1/returns` trả HTTP `201`.
- `TC-RET-005` (`15 × 24h + 1 phút`, gọi API trực tiếp): `POST /api/v1/returns` trả HTTP `400`; kiểm tra `/returns` xác nhận 0 yêu cầu được lưu.
- `TC-RET-006` (đơn tạo cách 16 ngày nhưng giao cách 1 ngày): UI hiển thị danh sách lý do hoàn hàng (`return-reason-select`), không có banner lỗi.
- `TC-RET-077` (UI đơn quá hạn `15 × 24h + 1 phút`): UI hiển thị thông báo quá thời hạn 15 ngày, không hiển thị danh sách lý do, 0 yêu cầu được lưu.
- `TC-RET-078` (quá hạn D1 rồi chuyển sang đơn hợp lệ D2): UI qua kiểm tra trên D2 và hiển thị danh sách lý do hoàn hàng, không có banner lỗi.
- `TC-RET-079` (quá hạn D1 rồi bấm Hủy bỏ): thao tác kết thúc, kiểm tra `/returns` xác nhận 0 yêu cầu được lưu.

## 4. Kết quả chạy thử Playwright trên `main` (`fa2ac89`, 10/12/2026) và phần còn lại

- **`tests/e2e/return.spec.ts` (77 ca không gắn `@isolated`)**: 10 ca đầu (`[1..10/77]`) qua liên tiếp; tới ca `[11/77]` (`return.spec.ts:200`, tạo 2 đơn liên tiếp) bị chặn do `main` chưa có PR `#62` (nút `order-create-btn` trên màn báo tạo đơn thành công) và chưa có PR `#58`/`#59` (`?all=true`, khiến danh sách đơn bị cắt ở 20 đơn sau 10 ca đầu).
- **`tests/e2e/issue.spec.ts` (55 ca)**: chạy thử 30 ca đầu ghi nhận **18 Pass / 12 Fail**, nguyên nhân tập trung ở 3 nhóm trên `main`: (1) `POST /shipments/:id/return` và `confirm-returned` trả 404 khi nhận `shipmentId` (đã sửa ở PR `#60`), (2) thiếu SSE/danh sách đầy đủ (đã sửa ở PR `#57`, `#58`, `#59`), và (3) API danh sách Shipper đang lọc bỏ đơn `DAMAGED`/`LOST`/`DELIVERED` (chờ TV1 chốt SRS `Track.Update.List`).
- **Nguyên tắc ghi workbook & cập nhật 19/12/2026:** Các PR `#57`, `#58`, `#59`, `#61`, `#62`, `#63`, `#70`, `#71`, `#73`, `#75`, `#76`, `#77`, `#78`, `#79` (đóng `#66`), `#80` đã merge lên `main` (`9ba1243`). TV4 đã hoàn tất toàn bộ 37/37 TC thủ công (22/22 RET + 15/15 ISS). Việc chạy trọn bộ 133 ca Playwright RET/ISS vẫn chờ:
  1. PR `#60` (`returnShipment` / `confirmReturnedShipment`, đóng `#54` và `#81`) chờ `@MinhNhat-hub` duyệt lại và merge.
  2. PR `#82` (sửa `#65`: `ConfirmDialog` và quay về `/admin`), PR `#83` (sửa `#72`: nút hoàn hàng ẩn ở 3 trạng thái kết thúc) và PR xử lý `#68` (`issue.spec.ts:498, :506`) được merge lên `main`.
  3. Theo `AGENTS.md`, chưa đánh `Pass` trước vào `system-test-cases.xlsx` cho 133 ca Playwright RET/ISS khi chưa chạy trọn bộ trên `main` sau các PR trên.
