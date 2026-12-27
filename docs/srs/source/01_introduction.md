# 1. Introduction

## 1.1 Purpose

Tài liệu này đặc tả yêu cầu phần mềm (Software Requirements Specification, SRS) cho phiên bản 1.0 của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử. Tài liệu mô tả các yêu cầu chức năng và phi chức năng của hệ thống.

Người dùng tài liệu gồm người phát triển web, người kiểm thử và giảng viên. Người phát triển web dựa vào tài liệu để xây dựng hệ thống. Người kiểm thử dựa vào tài liệu để kiểm tra hệ thống hoạt động đúng. Test Plan mục 2 lấy ID yêu cầu từ tài liệu này.

## 1.2 Document Conventions

| Type | Format | Example |
|---|---|---|
| Tính năng | FE-x (như bộ mẫu COS [3]) | FE-1 |
| Use Case | UC-xx, đánh số liên tục, định nghĩa ở [18] | UC-01 |
| Yêu cầu chức năng | Nhóm.Việc.ChiTiết (như bộ mẫu COS [3]), kèm mã FR-x trong ngoặc để truy vết. FR-1 đến FR-14 (3.1), FR-15 đến FR-29 (3.2), FR-30 đến FR-40 (3.3), FR-41 đến FR-43 (3.4.1), FR-44 đến FR-50 (3.4.2), FR-51 đến FR-59 (3.5) | Order.Create.Receiver (FR-3) |
| Ngoại lệ trong UC | x.0.Ey (như bộ mẫu COS [3]) | 3.0.E2 |
| Quy tắc nghiệp vụ | BR-xx, đánh số liên tục, định nghĩa ở [19] | BR-01 |
| Yêu cầu phi chức năng | RT-x, SEC-x, ROB-x | RT-1 |
| Giao diện | UI-x, SI-x, CI-x | CI-1 |
| Môi trường / Ràng buộc / Giả định / Phụ thuộc | OE-x, CO-x, AS-x, DE-x | AS-1 |
| Dữ liệu | DI-x | DI-1 |

Yêu cầu chức năng nằm ở mục 3. Tiêu đề nhóm ghi phần Nhóm.Việc, mỗi yêu cầu ghi phần .ChiTiết (cột ID) và đúng một mã FR-x (cột FR); ví dụ .Receiver, FR-3 trong nhóm Order.Create là Order.Create.Receiver. Use Case, Test Plan và Test Specification dẫn tới mã FR-x. Yêu cầu phi chức năng gồm các mã OE, CO, UI, SI, CI, DI, RT, SEC, ROB. Mã AS, DE là giả định và phụ thuộc, không phải yêu cầu.

Use Case (UC-xx, kể cả luồng và ngoại lệ) được định nghĩa ở tài liệu [18], quy tắc nghiệp vụ (BR-xx) ở tài liệu [19] (xem mục 1.4). SRS chỉ dẫn tới mã, không viết lại nội dung.

Luật viết:

- Câu yêu cầu viết "Hệ thống phải …" (dịch từ "shall"). Mỗi câu chỉ chứa 1 yêu cầu.
- Thuật ngữ dùng đúng Phụ lục B. Lần đầu xuất hiện có thể ghi kèm tiếng Anh trong ngoặc.
- Tham chiếu chứ không chép lại: "(xem BR-03)", "(xem Hình A.2)".
- Không tự đặt số liệu. Chưa có thì ghi "chưa có số liệu".

Chỗ nhóm chưa chốt ghi TBD (xem C-x); mọi vấn đề này được liệt kê ở Phụ lục C. Phiên bản này không còn chỗ TBD.

## 1.3 Project Scope and Product Features

Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử là web riêng của một cửa hàng, không phải sàn có nhiều người bán. Customer (người mua) tạo đơn hàng, theo dõi tình trạng vận chuyển và yêu cầu hoàn hàng; Admin (nhân viên cửa hàng) tạo vận đơn, phân công Shipper, duyệt yêu cầu hoàn hàng và xử lý sự cố; Shipper giao hàng và cập nhật trạng thái. Trạng thái đơn hàng được cập nhật theo sự kiện (real-time) trên màn hình người dùng đang mở, không cần tải lại trang (xem RT-1).

Phiên bản 1.0 gồm 4 tính năng. Cả 4 có độ ưu tiên Cao, vì đề bài [1] bắt buộc cả 4.

- **FE-1:** Tạo đơn hàng (xem 3.1).
- **FE-2:** Theo dõi tình trạng vận chuyển (xem 3.2).
- **FE-3:** Hoàn hàng (xem 3.3).
- **FE-4:** Xử lý ngoại lệ: hỏng, trả lại, thất lạc (xem 3.4).

Ngoài phạm vi phiên bản 1.0 (mã trong ngoặc là dòng backlog, xem [2]):

- Nhiều cửa hàng (xem AS-1).
- Báo cáo thống kê (A41, A54–A57, A70).
- Quản lý tài khoản người dùng / Shipper (A33, A34).
- Sửa / hủy / tìm kiếm đơn hàng đã lưu (A35–A37).
- Thanh toán, phí, hoàn tiền, bồi thường. Hệ thống chỉ ghi nhận kết quả xử lý (xem BR-07).
- Danh mục sản phẩm, đánh giá sản phẩm, kho trung chuyển.
- Hoàn hàng hoặc báo sự cố cho từng sản phẩm trong đơn hàng. Yêu cầu hoàn hàng và sự cố áp dụng cho cả đơn hàng.
- Báo sự cố khi đơn hàng không ở trạng thái "Đang giao", ví dụ hàng hỏng hoặc thất lạc lúc đơn ở "Đang hoàn hàng" (xem Hình A.2).

Đăng ký, đăng nhập, đăng xuất không thuộc 4 tính năng của đề bài. Yêu cầu của chúng nằm ở mục 3.5 (Tài khoản), SEC-1, SEC-9 đến SEC-11 và PRE-1 của các Use Case.

## 1.4 References

1. E-commerce Shipping Service Management.png
2. BackLogPlan.xlsx
3. COS Vision and Scope.docx; COS Use Cases.docx; COS SRS.docx; COS Business Rules.docx; PearlsFromSand.com SRS Example.docx
4. 4_Test-Plan_v1.0.pdf
5. (S1) Shopee Blog – Cách trả hàng hoàn tiền trên Shopee. https://shopee.vn/blog/cach-tra-hang-hoan-tien-tren-shopee/
6. (S2) Shopee Blog – Kiểm tra đơn hàng Shopee. https://shopee.vn/blog/kiem-tra-don-hang-shopee/
7. (S3) Công ty TNHH Shopee Express – Điều khoản sử dụng SPX Express. https://spx.vn/T&C.pdf
8. (S4) VnExpress 13/3/2024 – Shopee cập nhật chính sách đổi trả hàng. https://vnexpress.net/shopee-cap-nhat-chinh-sach-doi-tra-hang-4721617.html
9. (S5) BigSeller 16/07/2026 – SPX Express là gì? Tra cứu đơn hàng. https://www.bigseller.com/blog/articleDetails/spx-express-la-gi-tra-cuu-don-hang.4760.htm
10. (S6) GHN – Chính sách bồi thường của GHN (Mới), áp dụng cho đơn hàng tạo từ 20/05/2026. https://ghn.vn/pages/chinh-sach-boi-thuong-cua-ghn-moi
11. (S7) GHTK Blog 13/10/2025 – Đơn hàng giao lại tối đa mấy lần? Chi tiết chính sách giao lại tại GHTK. https://ghtk.vn/blog/giao-lai/
12. (S8) LuatVietnam 04/06/2018 – Đã cập nhật Quyết định chuyển thuê bao 11 số sang 10 số (Quyết định 798/QĐ-BTTTT). https://luatvietnam.vn/tin-van-ban-moi/da-cap-nhat-quyet-dinh-chuyen-thue-bao-11-so-sang-10-so-186-16629-article.html
13. (S9) WHATWG – HTML Living Standard, mục 4.10.5 The input element (định nghĩa valid e-mail address). https://html.spec.whatwg.org/multipage/input.html
14. (S10) OWASP Cheat Sheet Series – Authentication Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
15. (S11) OWASP Cheat Sheet Series – Password Storage Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
16. (S12) IETF – RFC 5321 Simple Mail Transfer Protocol, mục 4.5.3.1.3 (độ dài đường dẫn 256 octet), và errata 1690 của RFC 3696 (địa chỉ email tối đa 254 ký tự). https://www.rfc-editor.org/rfc/rfc5321 ; https://www.rfc-editor.org/errata/eid1690
17. (S13) Quốc hội – Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, hiệu lực từ 01/01/2026. https://chinhphu.vn/?pageid=27160&docid=214590&classid=1&typegroupid=3
18. use-cases.docx
19. business-rules.docx
20. vision-and-scope.docx
21. Mockup giao diện A8 đến A16

Các nguồn S1–S13 chỉ dùng để tham khảo nghiệp vụ và kỹ thuật. Mọi con số trong tài liệu là quyết định của nhóm; nguồn tham khảo của con số ghi ở cột Source của quy tắc nghiệp vụ (xem [19]) hoặc ở từ điển dữ liệu (xem mục 4.2).
