# Báo cáo thực thi kiểm thử hệ thống — Module RET và ISS

- **Môn học:** Kiểm chứng phần mềm (SE113)
- **Đề tài:** Hệ thống Quản lý Dịch vụ Giao hàng Thương mại Điện tử
- **Người thực hiện:** TV4 (`@prime-2k12`)
- **Commit kiểm thử:** `efcf042` (30 TC API thủ công), `fa2ac89` (chạy thử Playwright 10/12/2026) và `281f45f` (cập nhật hiện trạng 18/12/2026)
- **Ngày cập nhật:** 18/12/2026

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
| **RET** | 100 | **15** | 0 | **85** | Đang làm | 15/15 TC thủ công gọi API trực tiếp đạt; 78 TC Playwright chờ PR `#47` lên `main`; 7 TC biên đồng hồ (`TC-RET-003..006`, `TC-RET-077..079`) chưa chạy. |
| **ISS** | 70 | **15** | 0 | **55** | Đang làm | 15/15 TC thủ công gọi API trực tiếp đạt; 55 TC Playwright chờ PR `#47` lên `main`. |
| **Tổng cộng** | **170** | **30** | **0** | **140** | **Đang làm** | Cập nhật khớp hai sheet `By Member` và `By Module` trong `test-assignment.xlsx`. |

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

## 4. Kết quả chạy thử Playwright trên `main` (`fa2ac89`, 10/12/2026) và phần còn lại

- **`tests/e2e/return.spec.ts` (77 ca không gắn `@isolated`)**: 10 ca đầu (`[1..10/77]`) qua liên tiếp; tới ca `[11/77]` (`return.spec.ts:200`, tạo 2 đơn liên tiếp) bị chặn do `main` chưa có PR `#62` (nút `order-create-btn` trên màn báo tạo đơn thành công) và chưa có PR `#58`/`#59` (`?all=true`, khiến danh sách đơn bị cắt ở 20 đơn sau 10 ca đầu).
- **`tests/e2e/issue.spec.ts` (55 ca)**: chạy thử 30 ca đầu ghi nhận **18 Pass / 12 Fail**, nguyên nhân tập trung ở 3 nhóm trên `main`: (1) `POST /shipments/:id/return` và `confirm-returned` trả 404 khi nhận `shipmentId` (đã sửa ở PR `#60`), (2) thiếu SSE/danh sách đầy đủ (đã sửa ở PR `#57`, `#58`, `#59`), và (3) API danh sách Shipper đang lọc bỏ đơn `DAMAGED`/`LOST`/`DELIVERED` (chờ TV1 chốt SRS `Track.Update.List`).
- **Nguyên tắc ghi workbook & cập nhật 18/12/2026:** Các PR `#57`, `#58`, `#59`, `#61`, `#62`, `#63`, `#70`, `#71` đã merge lên `main` (`281f45f`). Tuy nhiên việc chạy trọn bộ Playwright RET/ISS/TRK/BCT vẫn đang bị chặn bởi:
  1. PR `#60` (`returnShipment` / `confirmReturnedShipment`) còn chờ `@MinhNhat-hub` duyệt lại sau commit `8977218`.
  2. Các lỗi/mâu thuẫn helper & test E2E đã mở Issue (`#65`, `#66`, `#68`, `#72`), cộng thêm quan sát ngày 18/12/2026: `tests/e2e/helpers/flows.ts:291` và `tests/e2e/helpers/return-flows.ts:133` không quay lại `/admin` trước khi bấm tab; `tests/e2e/helpers/issue-flows.ts` chưa xác nhận `ConfirmDialog` (`Chuyển đơn sang hoàn hàng`) gây timeout 240s/720s trên `business-cycle.spec.ts` và `tracking.spec.ts:79`.
  3. Theo `AGENTS.md`, chưa tự sửa test/helper E2E do TV1 viết và chưa đánh `Pass` trước vào `system-test-cases.xlsx` cho 133 ca Playwright RET/ISS cũng như 7 ca biên 15 ngày (`TC-RET-003`–`TC-RET-006`, `TC-RET-077`–`TC-RET-079`).
