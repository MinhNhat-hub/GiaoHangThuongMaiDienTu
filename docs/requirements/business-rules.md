# Quy tắc nghiệp vụ của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử

Phiên bản 1.0 nháp 1

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

22/12/2026

## Revision History

| **Name** | **Date** | **Reason For Changes** | **Version** |
|---|---|---|---|
| TV1 | 22/12/2026 | Bản nháp đầu tiên, lập từ SRS phiên bản 1.2 | 1.0 nháp 1 |

## Business Rules

| **ID** | **Rule Definition** | **Type of Rule** | **Static or Dynamic** | **Source** |
|---|---|---|---|---|
| BR-01 | Trạng thái đơn hàng và trạng thái yêu cầu hoàn hàng chỉ được chuyển theo các bước chuyển trên Hình A.2. | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1, S2, S5 |
| BR-02 | Chỉ được yêu cầu hoàn hàng cho đơn hàng ở trạng thái "Đã giao". | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1 |
| BR-03 | Thời hạn yêu cầu hoàn hàng là 15 ngày (15 × 24 giờ), tính từ thời điểm đơn hàng chuyển sang trạng thái "Đã giao"; yêu cầu gửi đúng tại thời điểm hết hạn vẫn hợp lệ. Thời điểm được so tới phút, khớp định dạng hiển thị dd/MM/yyyy HH:mm (xem 4.2). | Ràng buộc | Động | Quyết định nhóm ngày 31/10/2026 (mốc tính), 10/11/2026 (con số) và 13/11/2026 (tính tới phút), tham khảo S1 |
| BR-04 | Lý do hoàn hàng gồm: "Hàng lỗi / hư hỏng", "Chưa nhận được hàng" và "Khác"; lý do "Khác" phải kèm mô tả. | Dữ kiện | Động | Quyết định nhóm ngày 31/10/2026 và 10/11/2026, tham khảo S1 |
| BR-05 | Khi yêu cầu hoàn hàng được chấp nhận: lý do "Hàng lỗi / hư hỏng" thì đơn hàng chuyển sang "Hư hỏng"; lý do "Chưa nhận được hàng" thì đơn hàng chuyển sang "Thất lạc". | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1 |
| BR-06 | Đơn hàng giao không thành công đủ 3 lần thì chuyển sang trả lại ("Đang hoàn hàng"); chưa đủ thì được giao lại. Số lần giao không thành công bằng số sự cố loại "Giao không thành công" đã ghi cho đơn hàng. | Ràng buộc | Động | Quyết định nhóm ngày 31/10/2026 (quy tắc) và 10/11/2026 (con số), tham khảo S3, S6, S7 |
| BR-07 | Hệ thống không xử lý tiền (thanh toán, phí giao, phí hoàn, hoàn tiền, bồi thường); hệ thống chỉ ghi nhận kết quả xử lý. | Dữ kiện | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1, S3 |

Tài liệu này là bản gốc của quy tắc nghiệp vụ. Use Case (UC) xem trong tài liệu Use Case. Số mục, Hình, mã nguồn S1–S13 và các mã khác (FR, SEC, RT…) xem trong SRS phiên bản 1.2. Cột Source chỉ ghi "Đề bài" hoặc "Quyết định nhóm ngày …", kèm mã nguồn tham khảo nếu có.
