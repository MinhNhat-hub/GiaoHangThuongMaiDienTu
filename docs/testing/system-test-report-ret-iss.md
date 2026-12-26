# Báo cáo thực thi kiểm thử hệ thống — Module RET và ISS

- **Môn học:** Kiểm chứng phần mềm (SE113)
- **Đề tài:** Hệ thống Quản lý Dịch vụ Giao hàng Thương mại Điện tử
- **Người thực hiện:** TV4 (`@prime-2k12`)
- **Commit kiểm thử:** `efcf042` (30 TC API thủ công), `6b00426` (7 TC biên 15 ngày 19/12/2026) và `fa9652b` (chạy trọn bộ 133 TC Playwright RET + ISS 21/12/2026), `e9d04b7` kèm thay đổi testid của nút Hủy bỏ ở màn hình phân công (chạy lại 3 ca RET ngày 24/12/2026).
- **Ngày cập nhật:** 24/12/2026

## 1. Phạm vi và cách tách biệt Unit Test với System Test

Theo [test-assignment.xlsx](./test-assignment.xlsx) và Test Plan §3.2–§3.3, TV4 phụ trách chạy kiểm thử hệ thống cho hai module:
- **RET (Hoàn hàng):** 100 test case (`TC-RET-001` đến `TC-RET-100`), gồm 78 TC tự động (Playwright) và 22 TC thủ công (15 TC gửi request trực tiếp tới API, 7 TC biên thời hạn 15 ngày cần chỉnh đồng hồ máy chủ).
- **ISS (Xử lý ngoại lệ):** 70 test case (`TC-ISS-001` đến `TC-ISS-070`), gồm 55 TC tự động (Playwright) và 15 TC thủ công (đều là TC gửi request trực tiếp tới API).

**Lưu ý phân tách kết quả theo review PR #40:**
- Tệp `tests/unit/server-ret-iss-system-execution.test.ts` (11 test gọi trực tiếp `AppStorage` trong bộ nhớ) được tính vào **Unit test phía server (A73–A79)**, **không** dùng để ghi cột `Result` trong workbook System Test.
- Cột `Result` trong [system-test-cases.xlsx](./system-test-cases.xlsx) chỉ ghi nhận cho các TC đã chạy đúng Procedure trên máy chủ HTTP cục bộ đang chạy (gọi API trực tiếp hoặc qua Vite + Chrome Playwright). Các TC chưa chạy đúng Procedure được để trống (`Untested`).

## 2. Thống kê kết quả thực thi thực tế (đếm khớp `system-test-cases.xlsx`)

| Module | Tổng TC | Pass | Fail | Untested | Trạng thái | Ghi chú phạm vi |
|---|---:|---:|---:|---:|---|---|
| **RET** | 100 | **100** | **0** | **0** | Hoàn thành | 22 ca thủ công và 78 ca Playwright đạt. Ba ca chạy lại sau PR #97 được ghi ở mục 5. |
| **ISS** | 70 | **70** | **0** | **0** | Hoàn thành (100% Pass) | 15/15 TC thủ công gọi API trực tiếp Pass; 55/55 TC Playwright Pass (gồm `@isolated`). |
| **Tổng cộng** | **170** | **170** | **0** | **0** | **100% đã chạy** | Kết quả gần nhất của từng ca qua các đợt kiểm thử. |

## 3. Chi tiết 37 TC thủ công đã chạy (02/12/2026 và 19/12/2026)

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

## 4. Kết quả chạy trọn bộ 133 TC Playwright trên `main` (`fa9652b`, 21/12/2026)

Môi trường chạy: `E2E_API_COMMAND="npm run server"`, `E2E_API_URL="http://localhost:3000/api/v1/auth/me"`, Vite (`:5173`), Chrome Playwright, dùng tài khoản seed gốc trong `src/server/seedData.ts` (với `E2E_ADMIN_2_EMAIL=admin@store.vn` mở phiên trình duyệt độc lập thứ hai vì seed gốc có 1 tài khoản Admin).

- **Đợt 1 (131 ca thường — `return.spec.ts` 77 ca + `issue.spec.ts` 54 ca, 29,2 phút):**
  - `tests/e2e/issue.spec.ts`: **54/54 PASS (100%)**.
  - `tests/e2e/return.spec.ts`: **74/77 PASS**, **3 FAIL**.
- **Đợt 2 (2 ca `@isolated` trên server khởi động mới sạch dữ liệu, 14,2 giây):**
  - `tests/e2e/issue.spec.ts:296` (`@isolated`) → **PASS**.
  - `tests/e2e/return.spec.ts:353` (`@isolated`) → **PASS**.
- **Phân tích nguyên nhân 3 ca Fail duy nhất (`TC-RET-095`, `TC-RET-096`, `TC-RET-097` — `return.spec.ts:646, :662, :675`, ngoại lệ `6.0.E1`):**
  - Khi Admin 1 bấm Chấp nhận hoặc Từ chối yêu cầu hoàn hàng đang `Chờ duyệt`, server lập tức đẩy sự kiện SSE realtime sang tab Admin 2 (đúng `RT-2`), làm nút `admin-approve-return-btn` / `admin-reject-return-btn` trên hàng tương ứng của Admin 2 biến mất ngay trước khi kịch bản test kịp bấm vào nút cũ → timeout 240s ở `helpers/return-flows.ts:186, :202`.
  - Ngày 21/12, ba ca này được ghi Fail trong workbook (PR #93).

## 5. Chạy lại ba ca có hai Admin cùng xử lý một yêu cầu (24/12/2026)

PR #97 giữ danh sách cũ trên tab Admin thứ hai bằng cách tạm giữ kết nối SSE của tab đó. Cả hai thao tác vẫn gửi tới API thật trên server cục bộ. Lần chạy này dùng thêm một tài khoản Admin tạm trong bộ nhớ.

`npm run test:e2e -- tests/e2e/return.spec.ts:647 tests/e2e/return.spec.ts:664 tests/e2e/return.spec.ts:678 --reporter=list` cho kết quả **3 passed (1.9m)**.

| Ca | Admin thứ nhất | Admin thứ hai | Kết quả |
|---|---|---|---|
| TC-RET-095 | Chấp nhận | Chấp nhận | Báo lỗi ở tab thứ hai. Lịch sử chỉ ghi một lần chuyển sang Hư hỏng. |
| TC-RET-096 | Chấp nhận | Từ chối | Báo lỗi ở tab thứ hai. Yêu cầu vẫn ở trạng thái Đã chấp nhận. |
| TC-RET-097 | Từ chối | Chấp nhận | Báo lỗi ở tab thứ hai. Yêu cầu vẫn bị từ chối và đơn vẫn ở trạng thái Đã giao. |
