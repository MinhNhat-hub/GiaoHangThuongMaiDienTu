# AGENTS.md — quy tắc cho agent lập trình

Agent đọc tệp này trước khi làm việc trong kho. Agent xuyên qua ranh giới module nghĩa là ràng buộc viết chưa đủ rõ: sửa tệp này trước rồi hãy sửa mã.

## Quy tắc làm việc

1. Agent chỉ làm trên nhánh riêng, không merge, không đẩy thẳng lên `main`.
2. Không ghi vào cơ sở dữ liệu thật, không giữ khoá triển khai.
3. Không commit khoá API, mật khẩu, tệp `.env`.
4. Test do người viết là đặc tả: agent không sửa, không xoá, không đánh dấu bỏ qua, không nới assert, không viết mã xử lý riêng đúng đầu vào của test.
5. Test mâu thuẫn với SRS hoặc với test khác: dừng lại, báo test nào, mâu thuẫn chỗ nào. Không tự chọn cách hiểu.

## Khi nhận việc

- **Bắt buộc đọc `docs/requirements/srs.md` trước khi làm bất kỳ việc gì.** Đây là bản gốc của SRS: FR, yêu cầu phi chức năng, dữ liệu, trạng thái và thuật ngữ. Use Case (UC-xx, ngoại lệ) có bản gốc là `docs/requirements/use-cases.md`, quy tắc nghiệp vụ (BR-xx) là `docs/requirements/business-rules.md`, phạm vi là `docs/requirements/vision-and-scope.md`. `docs/srs/SRS.md` có cùng nội dung yêu cầu, lấy `Nhóm.Việc.ChiTiết` làm mã chính, kèm mã FR-x: sửa yêu cầu thì sửa cả hai bản và chương tương ứng trong `docs/srs/source/` trong cùng PR. Mọi sửa đổi làm trên các tệp `.md` này, qua PR. Tệp `.docx` cùng tên xuất từ `.md` để người đọc và để nộp, không sửa trực tiếp, không dùng làm nguồn. `docs/requirements/fr-nfr-br.md` lập từ SRS và quy tắc nghiệp vụ: hai bản gốc đó đổi thì lập lại tệp này trong cùng PR. Thêm, đổi hay bỏ ID thì cập nhật `docs/requirements/srs_id_index.md` trong cùng PR. Mọi yêu cầu (FR, BR-xx, UC-xx, NFR) đối chiếu với các bản gốc này. Việc cần một luật chưa có trong đó thì hỏi lại trước khi làm.
- Không tự thêm luật, giới hạn, con số hay trạng thái mà SRS chưa có. Thấy cần thì nêu trong phần trả lời, không đưa vào mã.
- Xong việc thì báo: đã sửa tệp nào, đã chạy gì và kết quả, chỗ nào còn chưa chắc.

## Quy ước chung

- Code viết bằng tiếng Anh: tên biến, hàm, lớp, tệp, comment trong code, log. Commit, PR, review, comment viết tiếng Việt được, thuật ngữ kỹ thuật giữ tiếng Anh (xem mục "Ngôn ngữ" trong `README.md`).
- Tên file và tên folder trong toàn repo (cả `docs/`, `diagrams/`) đặt bằng tiếng Anh, không dấu, không tiếng Việt không dấu.
- Code và test không chứa ID SRS (`UC-`, `FR-`, `NFR-`, `BR-`…) ở bất kỳ đâu: tên biến, hàm, lớp, tệp, tên test, comment, chuỗi, log. Chỉ mô tả làm gì. Truy vết ghi trong mô tả PR.
- Không comment trong thân hàm. Comment ngắn đặt trên hàm; header của file chỉ chứa TODO còn cần bổ sung (xem mục "Comment trong code" của `README.md`).
- Sơ đồ thiết kế viết bằng Mermaid trong `diagrams/`.
- Thuật ngữ dùng đúng Phụ lục B của `docs/requirements/srs.md`.
- Commit message theo mục "Quy ước commit" trong `README.md`. Agent chạy skill `humanizer:humanizer` trên phần mô tả trước khi commit.
- Mô tả PR (`docs/templates/pull-request.md`), bản review PR và comment (cùng mẫu `docs/templates/review-pr.md`): agent chạy `humanizer:humanizer` trên văn bản cuối cùng trước khi đưa cho người dùng.

## Kiến trúc

- **Client** (`src/`, trừ `src/server/`): React 18, Vite 5, TypeScript 5, Tailwind CSS 3. Màn hình theo tính năng ở `src/features/`, gọi server qua `src/api/client.ts`, nhận cập nhật real-time qua `src/realtime/event-client.ts`. Kiểm tra dữ liệu nhập ở `src/utils/validation.ts` chỉ để báo lỗi sớm cho người dùng, không thay cho kiểm tra ở server.
- **Server** (`src/server/`): Node.js `http`, TypeScript, API REST ở `/api/v1`, đẩy cập nhật trạng thái qua SSE ở `/api/v1/events`.
  - `router.ts`: chỉ xác thực và phân quyền theo vai trò (SEC-x), đọc request, gọi `storage.ts` và trả mã lỗi HTTP.
  - `storage.ts`: dữ liệu và quy tắc nghiệp vụ. Quy tắc nghiệp vụ và mọi bước chuyển trạng thái (Hình 3 của SRS, BR-01, BR-02 đến BR-07) phải đặt ở đây.
  - `auth.ts`: băm mật khẩu bằng scrypt (SEC-10). `events.ts`: kênh SSE. `seedData.ts`: dữ liệu seed. `failureInjection.ts`: giả lỗi lưu cho test, bật bằng header `X-Simulate-Failure`. `staticFiles.ts`: phục vụ client đã build khi `SERVE_CLIENT=true`.
- **Dữ liệu** giữ trong bộ nhớ của server, không có database server. Khởi động lại server thì dữ liệu nạp lại từ seed.
- Ranh giới: không đưa quy tắc nghiệp vụ hay kiểm tra phân quyền chỉ vào client. Không sửa `seedData.ts` hay `failureInjection.ts` để test qua.

## Kiểm thử

- Tên test mô tả hành vi, không chứa ID SRS, ví dụ `test_cannot_cancel_delivered_order`.
- Xong việc thì chạy toàn bộ test.
- Unit test dùng Vitest, đặt ở `tests/unit/`, cấu hình ở `vitest.config.ts`. Chạy toàn bộ: `npm test`.
- Test hệ thống tự động: `npm run test:e2e` (Playwright, chạy khi đã có server, tên biến môi trường ở mục "Chạy và kiểm thử" của `README.md`).
