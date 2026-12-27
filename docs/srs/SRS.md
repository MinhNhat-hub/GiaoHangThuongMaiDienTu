# Đặc tả yêu cầu phần mềm cho Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử, phiên bản 1.0

Phiên bản 1.3

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

27/12/2026

## Revision History

| **Name** | **Date** | **Reason For Changes** | **Version** |
|---|---|---|---|
| TV1 | 31/10/2026 | Bản nháp đầu tiên, gửi TV2 review | 1.0 nháp 1 |
| TV1 | 02/11/2026 | Sửa theo review: tách, thêm và đổi nội dung một số ID | 1.0 nháp 2 |
| TV2 | 03/11/2026 | Sửa theo review: đóng C-15, thêm luồng 3.2 của UC-03, SEC-8, SEC-9; tách bước 3 của luồng 7.0; đổi Return.Review.Issue thành Return.Review.OrderStatus; bản Markdown thành bản gốc | 1.0 nháp 3 |
| TV1 | 10/11/2026 | Chốt C-1 đến C-14: điền các chỗ TBD; thêm CO-2, ngoại lệ 5.0.E4 của UC-05; thêm phần tử dữ liệu email, mật khẩu, số điện thoại, mô tả lý do; thêm mục 2.6 Tài liệu người dùng, mục 3.5 Tài khoản, SEC-10, SEC-11; chốt độ dài và định dạng ngày giờ ở mục 4.2; thêm thuật ngữ Tài khoản, giả định AS-5; thêm tài liệu tham khảo S6–S13 | 1.0 nháp 4 |
| TV1 | 13/11/2026 | Thêm DI-2 (từ chối chuỗi vượt độ dài ở 4.2); xuất lại Hình 1, Hình 2 và bản Word; bản chính thức | 1.0 |
| TV1 | 14/11/2026 | Liệt kê ở Phụ lục C các vấn đề C-16 đến C-37 tìm ra khi viết Test Specification và khi review; chưa sửa yêu cầu nào; xuất lại bản Word | 1.0.1 |
| TV1 | 18/12/2026 | Ghi rõ ở 5.0.E1 của UC-05: giao diện không hiển thị lựa chọn gửi yêu cầu hoàn hàng với đơn "Đã hoàn về người bán", "Hư hỏng", "Thất lạc"; yêu cầu gửi thẳng tới hệ thống vẫn bị từ chối | 1.0.2 |
| TV1 | 19/12/2026 | Chốt hướng xử lý C-34 đến C-37 ở Phụ lục C; chưa sửa yêu cầu nào | 1.0.3 |
| TV1 | 20/12/2026 | Ghi rõ ở C-36 (Phụ lục C) mật khẩu được chuẩn hóa NFC trước khi đếm và trước khi băm; chưa sửa yêu cầu nào | 1.0.4 |
| TV1 | 21/12/2026 | Ghi C-16 đến C-37 vào các mục liên quan và bỏ khỏi Phụ lục C; thêm Track.View.Shipper theo C-38 (Customer thấy họ tên, không thấy email Shipper); ghi C-39 vào Order.Create.Phone | 1.1 |
| TV1 | 22/12/2026 | Đổi mã yêu cầu chức năng từ dạng Nhóm.Việc.ChiTiết sang FR-1 đến FR-59; không đổi nội dung yêu cầu nào | 1.2 |
| TV1 | 27/12/2026 | Bổ sung theo SRS 1.3 ở tài liệu yêu cầu: FR-13, UI-1, bốn phần tử ở mục 4.2, mục 2.6, tài liệu tham khảo 20 và 21; Nhóm.Việc.ChiTiết là mã chính, kèm mã FR-x | 1.3 |

## 1. Introduction

### 1.1 Purpose

Tài liệu này đặc tả yêu cầu phần mềm (Software Requirements Specification, SRS) cho phiên bản 1.0 của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử. Tài liệu mô tả các yêu cầu chức năng và phi chức năng của hệ thống.

Người dùng tài liệu gồm người phát triển web, người kiểm thử và giảng viên. Người phát triển web dựa vào tài liệu để xây dựng hệ thống. Người kiểm thử dựa vào tài liệu để kiểm tra hệ thống hoạt động đúng. Test Plan mục 2 lấy ID yêu cầu từ tài liệu này.

### 1.2 Document Conventions

| **Type** | **Format** | **Example** |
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

### 1.3 Project Scope and Product Features

Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử là web riêng của một cửa hàng, không phải sàn có nhiều người bán. Customer (người mua) tạo đơn hàng, theo dõi tình trạng vận chuyển và yêu cầu hoàn hàng; Admin (nhân viên cửa hàng) tạo vận đơn, phân công Shipper, duyệt yêu cầu hoàn hàng và xử lý sự cố; Shipper giao hàng và cập nhật trạng thái. Trạng thái đơn hàng được cập nhật theo sự kiện (real-time) trên màn hình người dùng đang mở, không cần tải lại trang (xem RT-1).

Phiên bản 1.0 gồm 4 tính năng. Cả 4 có độ ưu tiên Cao, vì đề bài [1] bắt buộc cả 4.

**FE-1:** Tạo đơn hàng (xem 3.1).

**FE-2:** Theo dõi tình trạng vận chuyển (xem 3.2).

**FE-3:** Hoàn hàng (xem 3.3).

**FE-4:** Xử lý ngoại lệ: hỏng, trả lại, thất lạc (xem 3.4).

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

### 1.4 References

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

## 2. Overall Description

### 2.1 Product Perspective

Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử là một hệ thống phần mềm mới. Hệ thống là web riêng của một cửa hàng, không phải sàn có nhiều người bán (xem AS-1). Ba lớp người dùng làm việc với hệ thống: Customer, Admin và Shipper (xem 2.2). Sơ đồ ngữ cảnh ở Hình 1 thể hiện các lớp người dùng và dữ liệu trao đổi giữa từng lớp với hệ thống. Phiên bản này không kết nối với hệ thống bên ngoài nào (xem 5.2).

![Hình 1. Sơ đồ ngữ cảnh của hệ thống](diagrams/context.png)

*Hình 1. Sơ đồ ngữ cảnh của hệ thống*

### 2.2 User Classes and Characteristics

| **User Class** | **Description** |
|---|---|
| Customer | Customer là người mua của cửa hàng, tương tự người mua trên Shopee. Customer tạo đơn hàng, theo dõi đơn hàng và yêu cầu hoàn hàng. Customer tự đăng ký tài khoản (xem AS-2). Số lượng: chưa có số liệu (xem AS-1). |
| Admin | Admin là nhân viên cửa hàng, gộp vai trò của người bán và sàn trên Shopee. Admin tạo vận đơn và phân công Shipper; duyệt hoặc từ chối yêu cầu hoàn hàng; xử lý sự cố. Có thể có nhiều tài khoản Admin, tất cả thuộc cùng một cửa hàng. Tài khoản Admin đã có sẵn (xem AS-2). Số lượng: chưa có số liệu. |
| Shipper | Shipper là nhân viên giao hàng, tương tự nhân viên SPX Express. Shipper lấy hàng, giao hàng, cập nhật trạng thái và báo sự cố. Tài khoản Shipper đã có sẵn (xem AS-2). Số lượng: chưa có số liệu (xem AS-1). |

### 2.3 Operating Environment

**OE-1:** Hệ thống phải là một ứng dụng web mà người dùng truy cập qua trình duyệt.

**OE-2:** Hệ thống phải hoạt động đúng trên Google Chrome dành cho máy tính, bản ổn định mới nhất tại thời điểm kiểm thử.

### 2.4 Design and Implementation Constraints

**CO-1:** Hệ thống phải cập nhật trạng thái theo sự kiện, không dùng cơ chế tự tải lại theo chu kỳ (xem RT-1, RT-2).

**CO-2:** Hệ thống phải hiển thị giao diện bằng tiếng Việt, dùng đúng tên trạng thái, lý do hoàn hàng, loại sự cố và tên màn hình trong tài liệu này (xem Hình A.2, BR-04, FR-41, UI-1).

### 2.5 Assumptions and Dependencies

**AS-1:** Hệ thống phục vụ một cửa hàng; mọi sản phẩm và đơn hàng thuộc cửa hàng đó. Customer và Shipper không giới hạn số lượng. Admin có thể có nhiều tài khoản, tất cả là nhân viên của cùng cửa hàng.

**AS-2:** Tài khoản Admin và Shipper đã có sẵn; Customer tự đăng ký tài khoản.

**AS-3:** Danh sách sản phẩm có sẵn dưới dạng dữ liệu mẫu.

**AS-4:** Thanh toán nằm ngoài hệ thống (xem BR-07).

**AS-5:** Cửa hàng chịu trách nhiệm đặt thời hạn lưu và việc xóa dữ liệu cá nhân của người dùng (họ tên, email, số điện thoại, địa chỉ giao) theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (xem S13 ở mục 1.4). Phiên bản 1.0 không có chức năng xóa dữ liệu cá nhân.

Phiên bản này không có phụ thuộc bên ngoài (xem 5.2).

### 2.6 User Documentation

Phiên bản 1.0 kèm hướng dẫn sử dụng cho các Use Case ở [18]; hướng dẫn nằm ở tài liệu User Manual (dòng A85 của backlog [2]).

## 3. System Features

### 3.1 FE-1: Tạo đơn hàng

#### 3.1.1 Description and Priority

Customer đã đăng nhập chọn sản phẩm từ danh sách sản phẩm của cửa hàng, nhập số lượng, thông tin người nhận và địa chỉ giao để tạo đơn hàng. Đơn tạo thành công được gán mã đơn hàng và ở trạng thái "Chờ xác nhận" (xem Hình A.2). Customer có thể sửa hoặc hủy thao tác tạo đơn trước khi xác nhận. Sửa, hủy đơn đã tạo và thanh toán nằm ngoài phạm vi phiên bản này (xem 1.3).

Priority: Cao.

Related Use Cases: UC-01 (xem [18]).

#### 3.1.2 Functional Requirements

**Order.Create: Customer tạo đơn hàng (UC-01; FR-1 đến FR-7)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Product | Hệ thống phải cho Customer chọn một hoặc nhiều sản phẩm từ danh sách sản phẩm của cửa hàng (xem AS-3), mỗi sản phẩm một dòng và không có hai dòng cùng một sản phẩm. Khi có hai dòng cùng một sản phẩm, hệ thống phải từ chối và chỉ ra dòng trùng. | FR-1 |
| .Quantity | Hệ thống phải cho Customer nhập số lượng cho mỗi sản phẩm đã chọn, là số nguyên lớn hơn hoặc bằng 1. | FR-2 |
| .Receiver | Hệ thống phải cho Customer nhập tên người nhận. | FR-3 |
| .Phone | Hệ thống phải cho Customer nhập số điện thoại người nhận, gồm đúng 10 chữ số và bắt đầu bằng chữ số 0, sau khi bỏ khoảng trắng hai đầu. | FR-4 |
| .Address | Hệ thống phải cho Customer nhập địa chỉ giao dưới dạng một chuỗi văn bản tự do. | FR-5 |
| .Required | Hệ thống phải kiểm tra Customer đã nhập đủ các trường bắt buộc (ít nhất một dòng sản phẩm, số lượng của mỗi dòng, tên người nhận, số điện thoại người nhận, địa chỉ giao) và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu. | FR-6 |
| .Format | Hệ thống phải kiểm tra định dạng của số lượng và số điện thoại người nhận theo FR-2, FR-4 và chỉ ra trường sai định dạng. | FR-7 |

**Order.Confirm: Xác nhận đơn (UC-01; FR-8, FR-9)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Display | Hệ thống phải hiển thị lại sản phẩm, số lượng, người nhận và địa chỉ giao trước khi lưu đơn. | FR-8 |
| .Prompt | Hệ thống phải yêu cầu Customer chọn xác nhận đơn, sửa đơn (xem luồng 1.1 của UC-01) hoặc hủy thao tác tạo đơn. | FR-9 |

**Order.Done: Khi Customer xác nhận đơn, hệ thống phải làm các bước sau như 1 giao dịch (UC-01; FR-10 đến FR-14).**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Store | Hệ thống phải gán mã đơn hàng duy nhất và lưu đơn với trạng thái "Chờ xác nhận" (T1, xem Hình A.2). Nếu request tạo đơn gửi kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó. | FR-10 |
| .History | Hệ thống phải ghi bản ghi đầu tiên vào lịch sử trạng thái của đơn (xem FR-24). | FR-11 |
| .Success | Hệ thống phải hiển thị thông báo tạo đơn thành công kèm mã đơn hàng. Nếu đơn đã lưu mà trình duyệt không hiển thị được thông báo, hệ thống phải giữ đơn. | FR-12 |
| .Failure | Hệ thống phải hoàn tác (rollback) giao dịch nếu một bước bất kỳ của FR-10 đến FR-12 lỗi trước khi server trả kết quả. | FR-13 |
| .Reason | Hệ thống phải báo Customer tạo đơn không thành công kèm lý do khi FR-13 xảy ra. | FR-14 |

### 3.2 FE-2: Theo dõi tình trạng vận chuyển

#### 3.2.1 Description and Priority

Admin tạo vận đơn và phân công đơn ở trạng thái "Chờ xác nhận" cho một Shipper. Shipper cập nhật trạng thái đơn khi lấy hàng và giao hàng, và báo sự cố khi hàng bị hỏng, giao không thành công hoặc hàng thất lạc (xem 3.4.1). Mọi lần đổi trạng thái đều theo Hình A.2 (xem BR-01) và được ghi vào lịch sử trạng thái. Customer theo dõi trạng thái hiện tại và lịch sử trạng thái của đơn của mình; trạng thái mới hiển thị mà không cần tải lại trang (xem RT-1).

Priority: Cao.

Related Use Cases: UC-02, UC-03, UC-04 (xem [18]).

#### 3.2.2 Functional Requirements

**Track.Assign: Admin tạo vận đơn và phân công đơn cho Shipper (UC-02; FR-15 đến FR-18)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Admin danh sách đơn ở trạng thái "Chờ xác nhận". | FR-15 |
| .Shipment | Hệ thống phải tạo vận đơn có mã vận đơn duy nhất cho đơn Admin chọn. | FR-16 |
| .Shipper | Hệ thống phải cho Admin chọn một Shipper để phân công cho đơn. Khi Admin lưu phân công mà chưa chọn Shipper, hệ thống phải từ chối và chỉ ra phải chọn Shipper. | FR-17 |
| .Status | Hệ thống phải chuyển đơn sang trạng thái "Chờ lấy hàng" (xem Hình A.2) khi Admin lưu phân công. | FR-18 |

**Track.Update: Shipper cập nhật trạng thái giao hàng (UC-03; FR-19 đến FR-24)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Shipper danh sách đơn được phân công cho chính Shipper đó. | FR-19 |
| .Next | Hệ thống phải chỉ cho Shipper chọn trạng thái kế tiếp của đơn theo các bước chuyển T3, T4, T6 trên Hình A.2 (xem BR-01, BR-06). | FR-20 |
| .Confirm | Hệ thống phải yêu cầu Shipper xác nhận trước khi lưu trạng thái mới. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì. | FR-21 |
| .Status | Hệ thống phải chuyển đơn sang trạng thái Shipper đã chọn (T3, T4, T6, xem Hình A.2) khi Shipper xác nhận. | FR-22 |
| .Valid | Hệ thống phải từ chối mọi thao tác chuyển trạng thái đơn hàng không có trên Hình A.2 và báo lý do (xem BR-01). | FR-23 |
| .History | Hệ thống phải lưu người đổi, thời điểm, trạng thái cũ và trạng thái mới mỗi khi trạng thái đơn thay đổi, bất kể ai thay đổi. | FR-24 |

**Track.View: Customer theo dõi đơn hàng (UC-04; FR-25 đến FR-28)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Customer danh sách đơn của chính Customer đó. | FR-25 |
| .Current | Hệ thống phải hiển thị trạng thái hiện tại của đơn được chọn. | FR-26 |
| .History | Hệ thống phải hiển thị lịch sử trạng thái của đơn được chọn theo thứ tự thời gian, từ cũ đến mới. Mỗi bản ghi hiển thị thời điểm, trạng thái cũ và trạng thái mới; không hiển thị người đổi. | FR-27 |
| .Shipper | Khi đơn đã được phân công, hệ thống phải hiển thị họ tên Shipper được phân công. Hệ thống không được cung cấp email của Shipper cho Customer. | FR-28 |

**Track.Admin: Admin theo dõi đơn hàng (dùng ở UC-07 luồng 7.1, 7.2; xem RT-2; FR-29)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Admin danh sách đơn hàng ở mọi trạng thái, kèm trạng thái hiện tại của mỗi đơn. | FR-29 |

### 3.3 FE-3: Hoàn hàng

#### 3.3.1 Description and Priority

Mục này mô tả chức năng "Hoàn hàng" theo Phụ lục B, khác với "Trả lại" ở mục 3.4.2 (xem Phụ lục B). Customer gửi yêu cầu hoàn hàng cho đơn của mình ở trạng thái "Đã giao" (xem BR-02), trong thời hạn yêu cầu hoàn hàng (xem BR-03), kèm một lý do (xem BR-04). Admin chấp nhận hoặc từ chối yêu cầu, rồi ghi nhận "Hoàn tất" cho yêu cầu đã chấp nhận (xem Hình A.2). Chấp nhận yêu cầu có lý do thuộc BR-05 là ngả thứ hai phát hiện hỏng hoặc thất lạc (xem 3.4). Hệ thống không xử lý tiền (xem BR-07).

Priority: Cao.

Related Use Cases: UC-05, UC-06 (xem [18]).

#### 3.3.2 Functional Requirements

**Return.Request: Customer gửi yêu cầu hoàn hàng (UC-05; quyền: xem SEC-3; FR-30 đến FR-33)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Eligible | Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng với đơn đang ở trạng thái "Đã giao" (xem BR-02) và chưa có yêu cầu hoàn hàng nào. | FR-30 |
| .Window | Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng khi còn trong thời hạn yêu cầu hoàn hàng (xem BR-03). | FR-31 |
| .Reason | Hệ thống phải bắt buộc Customer chọn một lý do hoàn hàng từ danh sách ở BR-04, và nhập mô tả lý do khi chọn lý do "Khác", trước khi gửi yêu cầu. Với lý do không phải "Khác", mô tả lý do không bắt buộc; nếu Customer có nhập, hệ thống phải lưu mô tả đó. | FR-32 |
| .Store | Hệ thống phải lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình A.2). Nếu request gửi yêu cầu kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó. | FR-33 |

**Return.View: Customer xem yêu cầu hoàn hàng (UC-05, luồng 5.1; FR-34)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Status | Hệ thống phải hiển thị cho Customer trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer đó gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối". | FR-34 |

**Return.Review: Admin duyệt / từ chối yêu cầu hoàn hàng (UC-06; FR-35 đến FR-40)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Admin danh sách yêu cầu hoàn hàng ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng của mỗi yêu cầu. | FR-35 |
| .Approve | Hệ thống phải chuyển yêu cầu sang trạng thái "Đã chấp nhận" khi Admin chấp nhận yêu cầu đó (R2, xem Hình A.2). | FR-36 |
| .Reject | Hệ thống phải chuyển yêu cầu sang trạng thái "Bị từ chối" khi Admin từ chối yêu cầu đó (R3, xem Hình A.2), chỉ khi Admin đã nhập lý do từ chối. | FR-37 |
| .OrderStatus | Hệ thống phải chuyển đơn hàng sang trạng thái "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 khi Admin chấp nhận yêu cầu có lý do thuộc BR-05 (xem Hình A.2). | FR-38 |
| .Complete | Hệ thống phải cho Admin ghi nhận "Hoàn tất" cho yêu cầu ở trạng thái "Đã chấp nhận" (R4, xem Hình A.2) mà không xử lý tiền (xem BR-07). | FR-39 |
| .Valid | Hệ thống phải từ chối mọi thao tác chuyển trạng thái yêu cầu hoàn hàng không có trên Hình A.2 và báo lý do (xem BR-01). | FR-40 |

### 3.4 FE-4: Xử lý ngoại lệ

Đề bài yêu cầu xử lý 3 ngoại lệ: hàng hỏng, trả lại và thất lạc. Mục 3.4.1 mô tả việc Shipper báo sự cố khi giao hàng; mục 3.4.2 mô tả việc Admin xử lý sự cố và trả lại hàng. Hỏng và thất lạc còn được phát hiện qua yêu cầu hoàn hàng của Customer (xem 3.3, BR-05); hai ngả dẫn về cùng trạng thái "Hư hỏng" hoặc "Thất lạc" (xem Hình A.2).

#### 3.4.1 Report Delivery Issues

##### 3.4.1.1 Description and Priority

Shipper báo sự cố khi đơn đang ở trạng thái "Đang giao" (xem Hình A.2). Các bước báo sự cố nằm ở ngoại lệ của UC-03 (xem [18]): 3.0.E1 Hàng bị hỏng khi giao, 3.0.E2 Giao không thành công, 3.0.E3 Hàng thất lạc; mục này không viết lại. Báo sự cố khi đơn ở trạng thái khác nằm ngoài phạm vi phiên bản này (xem 1.3).

Priority: Cao.

Related Use Cases: UC-03 (ngoại lệ 3.0.E1, 3.0.E2, 3.0.E3) (xem [18]).

##### 3.4.1.2 Functional Requirements

**Issue.Report: Shipper báo sự cố khi giao hàng (UC-03, xem 3.0.E1, 3.0.E2, 3.0.E3; FR-41 đến FR-43)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Type | Hệ thống phải cho Shipper chọn một trong các loại sự cố "Hàng hỏng", "Giao không thành công", "Thất lạc" cho đơn ở trạng thái "Đang giao". | FR-41 |
| .Store | Hệ thống phải lưu mỗi sự cố gồm đơn hàng, loại sự cố, người báo và thời điểm báo. | FR-42 |
| .Status | Hệ thống phải chuyển đơn sang trạng thái tương ứng với loại sự cố: "Hàng hỏng" sang "Hư hỏng" (T9), "Giao không thành công" sang "Giao không thành công" (T5), "Thất lạc" sang "Thất lạc" (T10) (xem Hình A.2). | FR-43 |

#### 3.4.2 Resolve Issues and Return Goods

##### 3.4.2.1 Description and Priority

Admin xử lý các sự cố Shipper đã báo ở mục 3.4.1, gồm cả ngoại lệ "Trả lại" (xem Phụ lục B). Đơn giao không thành công chưa đạt giới hạn ở BR-06 thì Shipper giao lại (xem luồng 3.1 của UC-03). Đạt giới hạn thì Admin chuyển đơn sang "Đang hoàn hàng", và khi đã nhận lại hàng thì xác nhận để đơn sang "Đã hoàn về người bán" (xem Hình A.2). Admin cũng xác nhận được thất lạc với đơn "Đang giao", và ghi kết quả xử lý cho từng sự cố mà không xử lý tiền (xem BR-07).

Priority: Cao.

Related Use Cases: UC-07 (xem [18]).

##### 3.4.2.2 Functional Requirements

**Issue.Resolve: Admin xử lý sự cố (UC-07; FR-44 đến FR-50)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .List | Hệ thống phải hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý. | FR-44 |
| .Return | Hệ thống phải cho Admin chuyển đơn từ trạng thái "Giao không thành công" sang "Đang hoàn hàng" (T7, xem Hình A.2) chỉ khi số lần giao không thành công của đơn đạt giới hạn ở BR-06. | FR-45 |
| .Returned | Hệ thống phải cho Admin xác nhận đã nhận lại hàng và chuyển đơn từ trạng thái "Đang hoàn hàng" sang "Đã hoàn về người bán" (T8, xem Hình A.2). Nếu Admin không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì. | FR-46 |
| .Lost | Hệ thống phải cho Admin xác nhận thất lạc một đơn ở trạng thái "Đang giao". | FR-47 |
| .LostStore | Hệ thống phải ghi sự cố loại "Thất lạc" với người báo là Admin khi Admin xác nhận thất lạc. | FR-48 |
| .LostStatus | Hệ thống phải chuyển đơn sang "Thất lạc" (T10, xem Hình A.2) khi Admin xác nhận thất lạc. | FR-49 |
| .Result | Hệ thống phải cho Admin ghi kết quả xử lý của một sự cố, trừ mọi sự cố "Giao không thành công" của đơn đã đạt giới hạn ở BR-06 mà đơn chưa sang "Đang hoàn hàng"; kết quả bắt buộc nhập và không được rỗng; kết quả chỉ được ghi nhận, không xử lý tiền (xem BR-07). Mỗi sự cố chỉ được ghi kết quả một lần. | FR-50 |

### 3.5 Account

#### 3.5.1 Description and Priority

Customer tự đăng ký tài khoản (xem AS-2); mọi người dùng đăng nhập trước khi thực hiện các Use Case (xem PRE-1, SEC-1). Mục này không phải một tính năng của đề bài (xem 1.3) mà là phần mọi tính năng đều cần; mục tương ứng các dòng A19, A20, A21 của backlog [2]. Đăng xuất là SEC-9.

Priority: Cao.

#### 3.5.2 Functional Requirements

**Account.Register: Customer đăng ký tài khoản (FR-51 đến FR-57)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Fields | Hệ thống phải cho người chưa có tài khoản đăng ký tài khoản Customer bằng họ tên, email, mật khẩu và số điện thoại. | FR-51 |
| .Required | Hệ thống phải kiểm tra đủ bốn trường và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu. | FR-52 |
| .Email | Hệ thống phải kiểm tra email, sau khi bỏ khoảng trắng hai đầu như ở FR-54, theo định nghĩa "valid e-mail address" của chuẩn HTML (xem S9 ở mục 1.4). | FR-53 |
| .Unique | Hệ thống phải từ chối đăng ký khi email đã thuộc một tài khoản khác và báo lý do; email được so khớp sau khi bỏ khoảng trắng hai đầu và không phân biệt chữ hoa, chữ thường. | FR-54 |
| .Password | Hệ thống phải kiểm tra mật khẩu dài từ 8 đến 64 ký tự (cách đếm: xem 4.2) và chỉ ra khi mật khẩu sai độ dài. | FR-55 |
| .Phone | Hệ thống phải kiểm tra số điện thoại theo quy tắc ở FR-4. | FR-56 |
| .Role | Hệ thống phải gán vai trò Customer cho mọi tài khoản được tạo qua đăng ký (xem AS-2). Nếu request đăng ký gửi kèm trường vai trò, hệ thống phải bỏ qua trường đó và vẫn gán vai trò Customer. | FR-57 |

**Account.Login: Người dùng đăng nhập (FR-58, FR-59)**

| **ID** | **Requirement** | **FR** |
|---|---|---|
| .Credentials | Hệ thống phải cho người dùng đăng nhập bằng email và mật khẩu; email được so khớp như ở FR-54; mật khẩu được chuẩn hóa như ở SEC-10 và so khớp có phân biệt chữ hoa, chữ thường. | FR-58 |
| .Fail | Hệ thống phải báo đăng nhập không thành công theo SEC-11 khi email hoặc mật khẩu không đúng. Khi email hoặc mật khẩu để trống, hệ thống phải chỉ ra trường còn thiếu. | FR-59 |

## 4. Data Requirements

### 4.1 Logical Data Model

Hình 2 thể hiện các thực thể dữ liệu của hệ thống và quan hệ giữa chúng. Mô hình không có thực thể Cửa hàng vì hệ thống chỉ phục vụ một cửa hàng (xem AS-1).

![Hình 2. Mô hình dữ liệu logic của hệ thống](diagrams/erd.png)

*Hình 2. Mô hình dữ liệu logic của hệ thống*

Một đơn hàng có một hoặc nhiều dòng đơn hàng (xem FR-1) và có tối đa một yêu cầu hoàn hàng (xem FR-30).

### 4.2 Data Dictionary

Cột Length đếm số ký tự Unicode (code point) sau khi bỏ khoảng trắng hai đầu và chuẩn hóa NFC. Riêng mật khẩu giữ nguyên khoảng trắng: chỉ chuẩn hóa NFC, và khoảng trắng tính vào độ dài. Giao diện và server đếm giống nhau.

| **Data Element** | **Description** | **Composition or Data Type** | **Length** | **Values** |
|---|---|---|---|---|
| Customer đặt | Customer đã tạo đơn hàng | mã người dùng |  | Người dùng có vai trò Customer |
| dòng đơn hàng | một sản phẩm trong đơn hàng, kèm số lượng đặt | sản phẩm<br>+ số lượng |  |  |
| địa chỉ giao | nơi giao đơn hàng cho người nhận | chuỗi | 255 | Bắt buộc. Chuỗi tự do, không được rỗng sau khi bỏ khoảng trắng hai đầu (xem FR-5) |
| đơn hàng | thông tin về một đơn hàng do Customer tạo | mã đơn hàng<br>+ Customer đặt<br>+ thời điểm tạo<br>+ 1:m{dòng đơn hàng}<br>+ người nhận<br>+ địa chỉ giao<br>+ trạng thái đơn hàng<br>+ 0:1{vận đơn} |  | Có ít nhất một dòng đơn hàng; không có hai dòng cùng một sản phẩm (xem FR-1) |
| email | địa chỉ email người dùng dùng để đăng nhập | chuỗi | 254 | Duy nhất (xem FR-54). Bắt buộc khi Customer đăng ký; định dạng theo FR-53; tối đa 254 ký tự (tham khảo S12); so khớp không phân biệt chữ hoa, chữ thường. |
| họ tên | họ tên của người dùng | chuỗi | 100 | Bắt buộc khi Customer đăng ký (xem FR-52) |
| kết quả xử lý | kết quả Admin ghi cho một sự cố | chuỗi, do Admin nhập | 500 | Bắt buộc, không được rỗng sau khi bỏ khoảng trắng hai đầu. Chỉ ghi nhận, không xử lý tiền (xem BR-07) |
| lịch sử trạng thái | bản ghi một lần thay đổi trạng thái của đơn hàng | đơn hàng<br>+ người đổi<br>+ thời điểm<br>+ trạng thái cũ<br>+ trạng thái mới |  | Chỉ được thêm (xem DI-1). Bản ghi đầu tiên: trạng thái cũ để trống |
| loại sự cố | loại sự cố được báo cho một đơn hàng | chuỗi | Không áp dụng | "Hàng hỏng", "Giao không thành công", "Thất lạc" |
| lý do hoàn hàng | lý do Customer chọn khi gửi yêu cầu hoàn hàng | chuỗi | Không áp dụng | Một trong các lý do ở BR-04 |
| lý do từ chối | lý do Admin ghi khi từ chối một yêu cầu hoàn hàng | chuỗi | 500 | Bắt buộc khi yêu cầu bị từ chối; không được rỗng sau khi bỏ khoảng trắng hai đầu (xem FR-37) |
| mã đơn hàng | mã hệ thống gán cho mỗi đơn hàng khi lưu đơn | chuỗi | Không áp dụng | Duy nhất |
| mã người dùng | mã hệ thống gán cho mỗi người dùng | chuỗi | Không áp dụng | Duy nhất |
| mã sản phẩm | mã của một sản phẩm trong dữ liệu mẫu | chuỗi | Không áp dụng | Duy nhất |
| mã sự cố | mã hệ thống gán cho mỗi sự cố | chuỗi | Không áp dụng | Duy nhất |
| mã vận đơn | mã hệ thống gán cho mỗi vận đơn | chuỗi | Không áp dụng | Duy nhất (xem FR-16) |
| mã yêu cầu | mã hệ thống gán cho mỗi yêu cầu hoàn hàng | chuỗi | Không áp dụng | Duy nhất |
| mật khẩu | mật khẩu người dùng dùng để đăng nhập | chuỗi | 64 | Bắt buộc khi Customer đăng ký; lưu theo SEC-10. Tối thiểu 8 ký tự; cho phép mọi ký tự, không bắt buộc chữ hoa, số hay ký tự đặc biệt (xem FR-55; quyết định nhóm 10/11/2026, tham khảo S10). "Mọi ký tự" áp cho mật khẩu có ký tự khác khoảng trắng; mật khẩu chỉ gồm khoảng trắng được coi là còn thiếu (xem FR-52; quyết định nhóm 13/11/2026) |
| mô tả lý do | mô tả Customer nhập kèm lý do hoàn hàng | chuỗi | 500 | Bắt buộc khi lý do hoàn hàng là "Khác"; không được rỗng sau khi bỏ khoảng trắng hai đầu (xem FR-32) |
| người báo | người dùng đã báo một sự cố | mã người dùng |  | Shipper được phân công cho đơn hàng, hoặc Admin (xem FR-47) |
| người dùng | người có tài khoản trong hệ thống | mã người dùng<br>+ họ tên<br>+ số điện thoại<br>+ vai trò<br>+ thông tin đăng nhập |  | Customer đăng ký bằng họ tên, số điện thoại, email và mật khẩu (xem AS-2) |
| người đổi | người dùng đã làm trạng thái đơn hàng thay đổi | mã người dùng |  |  |
| người nhận | người nhận hàng của đơn hàng | tên người nhận<br>+ số điện thoại người nhận |  | Cả hai thành phần bắt buộc (xem FR-6) |
| sản phẩm | sản phẩm của cửa hàng mà Customer chọn khi tạo đơn hàng | mã sản phẩm<br>+ tên sản phẩm |  | Dữ liệu mẫu (xem AS-3) |
| Shipper được phân công | Shipper được Admin phân công giao đơn hàng | mã người dùng |  | Người dùng có vai trò Shipper |
| số điện thoại | số điện thoại của người dùng | chuỗi | 10 | Bắt buộc khi Customer đăng ký. Cùng quy tắc với số điện thoại người nhận (xem FR-56) |
| số điện thoại người nhận | số điện thoại của người nhận hàng | chuỗi | 10 | Bắt buộc. Đúng 10 chữ số, bắt đầu bằng chữ số 0, tức số thuê bao di động (xem FR-4, tham khảo S8) |
| số lần giao không thành công | dùng để quyết định giao lại hay trả lại một đơn hàng | số nguyên, tính ra, không lưu | Không áp dụng | Tính theo BR-06 |
| số lượng | số đơn vị của một sản phẩm trong một dòng đơn hàng | số nguyên | Không áp dụng | Số nguyên lớn hơn hoặc bằng 1, không có giới hạn trên (xem FR-2) |
| sự cố | sự cố khi giao hàng được báo cho một đơn hàng | mã sự cố<br>+ đơn hàng<br>+ loại sự cố<br>+ người báo<br>+ thời điểm báo<br>+ 0:1{kết quả xử lý} |  |  |
| tên người nhận | tên của người nhận hàng | chuỗi | 100 | Bắt buộc, không được rỗng sau khi bỏ khoảng trắng hai đầu (xem FR-6) |
| tên sản phẩm | tên của một sản phẩm | chuỗi | Không áp dụng | Dữ liệu mẫu (xem AS-3) |
| thời điểm | ngày giờ trạng thái đơn hàng thay đổi, trong một bản ghi lịch sử trạng thái | ngày giờ, hiển thị dạng dd/MM/yyyy HH:mm theo giờ Việt Nam (UTC+7) | 16 |  |
| thời điểm báo | ngày giờ một sự cố được báo | ngày giờ, hiển thị dạng dd/MM/yyyy HH:mm theo giờ Việt Nam (UTC+7) | 16 |  |
| thời điểm gửi | ngày giờ Customer gửi yêu cầu hoàn hàng | ngày giờ, hiển thị dạng dd/MM/yyyy HH:mm theo giờ Việt Nam (UTC+7) | 16 |  |
| thời điểm tạo | ngày giờ đơn hàng được lưu | ngày giờ, hiển thị dạng dd/MM/yyyy HH:mm theo giờ Việt Nam (UTC+7) | 16 |  |
| thời điểm tạo vận đơn | ngày giờ Admin tạo vận đơn | ngày giờ, hiển thị dạng dd/MM/yyyy HH:mm theo giờ Việt Nam (UTC+7) | 16 |  |
| thông tin đăng nhập | thông tin người dùng dùng để đăng nhập | email<br>+ mật khẩu |  | Mỗi email chỉ thuộc một tài khoản |
| trạng thái cũ | trạng thái đơn hàng trước một lần thay đổi | trạng thái đơn hàng |  | Để trống ở bản ghi lịch sử đầu tiên |
| trạng thái đơn hàng | trạng thái hiện tại của một đơn hàng | chuỗi | Không áp dụng | "Chờ xác nhận", "Chờ lấy hàng", "Đang giao", "Đã giao", "Giao không thành công", "Đang hoàn hàng", "Đã hoàn về người bán", "Hư hỏng", "Thất lạc" (xem Hình A.2) |
| trạng thái mới | trạng thái đơn hàng sau một lần thay đổi | trạng thái đơn hàng |  |  |
| trạng thái yêu cầu hoàn hàng | trạng thái hiện tại của một yêu cầu hoàn hàng | chuỗi | Không áp dụng | "Chờ duyệt", "Đã chấp nhận", "Bị từ chối", "Hoàn tất" (xem Hình A.2) |
| vai trò | vai trò của người dùng, quyết định thao tác được phép (xem mục 6.2) | chuỗi | Không áp dụng | Customer, Shipper, Admin |
| vận đơn | thông tin Admin tạo cho một đơn hàng khi phân công Shipper | mã vận đơn<br>+ Shipper được phân công<br>+ thời điểm tạo vận đơn |  |  |
| yêu cầu hoàn hàng | yêu cầu Customer gửi để hoàn hàng cho một đơn hàng đã giao | mã yêu cầu<br>+ đơn hàng<br>+ lý do hoàn hàng<br>+ 0:1{mô tả lý do}<br>+ trạng thái yêu cầu hoàn hàng<br>+ thời điểm gửi<br>+ 0:1{lý do từ chối} |  | Mỗi đơn hàng có tối đa một yêu cầu hoàn hàng (xem FR-30) |

### 4.3 Reports

Không thuộc phiên bản này. Đề bài không yêu cầu báo cáo thống kê nên báo cáo nằm ngoài phạm vi (xem mục 1.3).

### 4.4 Data Integrity, Retention, and Disposal

**DI-1:** Hệ thống phải chỉ cho phép thêm bản ghi lịch sử trạng thái, không cho phép sửa hay xóa bản ghi đã có. Yêu cầu này áp cho mọi kênh: giao diện không có chức năng sửa, xóa bản ghi lịch sử trạng thái, và server từ chối mọi request sửa, xóa.

**DI-2:** Hệ thống phải từ chối lưu chuỗi do người dùng nhập dài hơn giá trị ở cột Length của mục 4.2 và chỉ ra tất cả các trường vượt độ dài. Số điện thoại sai độ dài được báo là sai định dạng (xem FR-4, FR-56), không áp yêu cầu này.

Việc ghi lịch sử mỗi khi trạng thái đơn hàng thay đổi là yêu cầu FR-24 ở mục 3.2, mục này không viết lại.

Thời hạn lưu dữ liệu: xem AS-5.

## 5. External Interface Requirements

### 5.1 User Interfaces

**UI-1:** Hệ thống phải cung cấp các màn hình: Đăng nhập, Đăng ký, Trang chủ Customer, Tạo đơn hàng, Chi tiết đơn hàng, Yêu cầu hoàn hàng, Theo dõi vận chuyển, Bảng điều khiển Admin, Màn hình giao hàng của Shipper. Bố cục từng màn hình theo mockup [21].


### 5.2 Software Interfaces

Không có.

> [Ghi chú: Hệ thống không kết nối với hệ thống phần mềm bên ngoài. Thông báo cho Customer nằm trong ứng dụng (xem CI-1).]

### 5.3 Hardware Interfaces

Không có.

### 5.4 Communications Interfaces

**CI-1:** Hệ thống phải hiển thị thông báo trong ứng dụng cho Customer đang đăng nhập, ở bất kỳ màn hình nào, mỗi khi trạng thái một đơn hàng của Customer đó thay đổi.

> [Ghi chú: Thông báo không được lưu thành danh sách. Customer không đăng nhập lúc trạng thái thay đổi thì xem trạng thái mới ở FR-25 đến FR-28.]

## 6. Quality Attributes

### 6.1 Real-time Status Update Requirements

Trạng thái được cập nhật theo sự kiện (xem CO-1), nên các yêu cầu dưới đây được kiểm theo kiểu có/không (trạng thái mới có hiện mà không cần tải lại trang hay không), không đo thời gian.

**RT-1:** Khi trạng thái một đơn hàng thay đổi do Shipper hoặc Admin xác nhận, hệ thống phải hiển thị trạng thái mới trên màn hình Theo dõi vận chuyển hoặc Chi tiết đơn hàng (xem UI-1) của đơn hàng đó đang mở trên máy Customer, mà không cần người dùng tải lại trang.

**RT-2:** Khi trạng thái một đơn hàng thay đổi do Shipper hoặc Admin xác nhận, hệ thống phải hiển thị trạng thái mới trong danh sách đơn hàng (xem FR-29) trên màn hình Bảng điều khiển Admin (xem UI-1) đang mở, mà không cần người dùng tải lại trang.

### 6.2 Security Requirements

**SEC-1:** Hệ thống phải yêu cầu người dùng đăng nhập cho mọi thao tác, trừ đăng ký tài khoản Customer và đăng nhập.

**SEC-2:** Hệ thống phải chỉ cho phép Customer tạo đơn hàng đứng tên chính mình, và chỉ xem đơn hàng, yêu cầu hoàn hàng do chính mình tạo.

**SEC-3:** Hệ thống phải chỉ cho phép Customer gửi yêu cầu hoàn hàng cho đơn hàng do chính Customer đó tạo.

**SEC-4:** Hệ thống phải chỉ cho phép Shipper xem và cập nhật đơn hàng được phân công cho chính Shipper đó.

**SEC-5:** Hệ thống phải chỉ cho phép Admin tạo vận đơn và phân công đơn hàng cho Shipper.

**SEC-6:** Hệ thống phải chỉ cho phép Admin duyệt, từ chối và ghi nhận hoàn tất yêu cầu hoàn hàng.

**SEC-7:** Hệ thống phải chỉ cho phép Admin xử lý sự cố (xem UC-07).

**SEC-8:** Hệ thống phải chỉ cho phép Shipper được phân công cho một đơn hàng cập nhật trạng thái giao hàng của đơn đó (T3, T4, T6, xem Hình A.2) và báo sự cố cho đơn đó (xem FR-41 đến FR-43).

**SEC-9:** Hệ thống phải cho người dùng đã đăng nhập đăng xuất; sau khi đăng xuất, người dùng phải đăng nhập lại để thực hiện các thao tác ở SEC-1.

**SEC-10:** Hệ thống phải lưu mật khẩu dưới dạng băm bằng thuật toán băm mật khẩu thích ứng, không lưu ở dạng đọc lại được, và không cắt bớt mật khẩu dài tới 64 ký tự (xem S10, S11 ở mục 1.4). Mật khẩu phải được chuẩn hóa NFC trước khi băm, ở cả đăng ký và đăng nhập.

**SEC-11:** Khi đăng nhập không thành công, hệ thống phải báo cùng một thông báo chung, không cho biết sai email hay sai mật khẩu, hay tài khoản có tồn tại hay không (xem S10 ở mục 1.4). Phản hồi của server cho mọi lần đăng nhập không thành công phải có cùng mã trạng thái và cùng thông báo; yêu cầu này không đo thời gian phản hồi.

### 6.3 Robustness Requirements

**ROB-1:** Khi người dùng đang mở một màn hình hiển thị trạng thái đơn hàng (xem RT-1, RT-2) thì mất kết nối rồi kết nối lại, hệ thống phải tự hiển thị trạng thái mới nhất và lịch sử trạng thái của các đơn hàng trên màn hình đó, kể cả thay đổi xảy ra trong lúc mất kết nối, mà không cần người dùng tải lại trang.

Các thuộc tính chất lượng khác (hiệu năng, khả dụng, an toàn, dễ dùng) chưa có yêu cầu đo được ở phiên bản này. Vì vậy tài liệu không có yêu cầu hiệu năng (PER-x).

## Appendix A: Analysis Models

### A.1 Use Case Diagram

Hình A.1 là sơ đồ Use Case của hệ thống, gồm ba tác nhân Customer, Admin, Shipper và bảy Use Case từ UC-01 đến UC-07. Mỗi Use Case được mô tả chi tiết ở tài liệu Use Case [18].

![Hình A.1. Sơ đồ Use Case của hệ thống](diagrams/use-case.png)

*Hình A.1. Sơ đồ Use Case của hệ thống*

### A.2 State-Transition Diagram

Hình A.2 là sơ đồ trạng thái, cho thấy các trạng thái có thể có của (a) đơn hàng và (b) yêu cầu hoàn hàng, cùng các bước chuyển trạng thái được phép (xem BR-01). Đây là nơi duy nhất định nghĩa trạng thái; mọi mục khác của SRS, tài liệu Use Case [18] và Business Rules [19] chép đúng tên trạng thái ở đây.

![Hình A.2. Sơ đồ trạng thái đơn hàng và yêu cầu hoàn hàng](diagrams/state.png)

*Hình A.2. Sơ đồ trạng thái đơn hàng và yêu cầu hoàn hàng*

Bảng dưới đây liệt kê các bước chuyển trên Hình A.2. T1–T12 là bước chuyển của đơn hàng, R1–R4 là bước chuyển của yêu cầu hoàn hàng.

| **ID** | **From State** | **To State** | **Actor or Trigger** | **UC** |
|---|---|---|---|---|
| T1 | (bắt đầu) | "Chờ xác nhận" | Customer tạo đơn thành công | UC-01 |
| T2 | "Chờ xác nhận" | "Chờ lấy hàng" | Admin tạo vận đơn và phân công Shipper | UC-02 |
| T3 | "Chờ lấy hàng" | "Đang giao" | Shipper xác nhận đã lấy hàng, bắt đầu giao | UC-03 |
| T4 | "Đang giao" | "Đã giao" | Shipper xác nhận giao thành công | UC-03 |
| T5 | "Đang giao" | "Giao không thành công" | Shipper báo sự cố loại "Giao không thành công" | UC-03 (3.0.E2) |
| T6 | "Giao không thành công" | "Đang giao" | Shipper giao lại, khi số lần giao không thành công chưa đạt giới hạn ở BR-06 | UC-03 (3.1) |
| T7 | "Giao không thành công" | "Đang hoàn hàng" | Admin chuyển đơn sang trả lại, khi số lần giao không thành công đạt giới hạn ở BR-06 | UC-07 |
| T8 | "Đang hoàn hàng" | "Đã hoàn về người bán" | Admin (người bán) xác nhận đã nhận lại hàng | UC-07 (7.2) |
| T9 | "Đang giao" | "Hư hỏng" | Shipper báo sự cố loại "Hàng hỏng" | UC-03 (3.0.E1) |
| T10 | "Đang giao" | "Thất lạc" | Shipper báo sự cố loại "Thất lạc", hoặc Admin xác nhận thất lạc | UC-03 (3.0.E3), UC-07 (7.1) |
| T11 | "Đã giao" | "Hư hỏng" | Admin chấp nhận yêu cầu hoàn hàng có lý do "Hàng lỗi / hư hỏng" (xem BR-05) | UC-06 |
| T12 | "Đã giao" | "Thất lạc" | Admin chấp nhận yêu cầu hoàn hàng có lý do "Chưa nhận được hàng" (xem BR-05) | UC-06 |
| R1 | (bắt đầu) | "Chờ duyệt" | Customer gửi yêu cầu hoàn hàng | UC-05 |
| R2 | "Chờ duyệt" | "Đã chấp nhận" | Admin chấp nhận | UC-06 |
| R3 | "Chờ duyệt" | "Bị từ chối" | Admin từ chối | UC-06 (6.1) |
| R4 | "Đã chấp nhận" | "Hoàn tất" | Admin ghi nhận đã hoàn tất hoàn hàng (không xử lý tiền, xem BR-07) | UC-06 (6.2) |

Trạng thái kết thúc của đơn hàng là "Đã hoàn về người bán", "Hư hỏng" và "Thất lạc". "Đã giao" kết thúc luồng bình thường, nhưng đơn vẫn có thể chuyển sang "Hư hỏng" hoặc "Thất lạc" qua T11, T12. Trạng thái kết thúc của yêu cầu hoàn hàng là "Bị từ chối" và "Hoàn tất".

Hàng hỏng và hàng thất lạc đều có hai ngả phát hiện nhưng về cùng một trạng thái: hỏng qua T9 (Shipper) hoặc T11 (người mua); thất lạc qua T10 (Shipper hoặc Admin) hoặc T12 (người mua).

Sự cố chỉ báo được khi đơn ở trạng thái "Đang giao" (T5, T9, T10). Báo sự cố ở trạng thái khác nằm ngoài phạm vi phiên bản này (xem 1.3).

## Appendix B: Glossary

| **Term** | **English** | **Shopee Equivalent** | **Definition** |
|---|---|---|---|
| Admin | — | Người bán + Sàn | Nhân viên cửa hàng, gộp vai trò người bán và sàn của Shopee. Có thể có nhiều tài khoản Admin, cùng thuộc một cửa hàng (xem 2.2). |
| Cập nhật theo sự kiện (real-time) | Real-time Order Status Update | — | Khi trạng thái đơn hàng thay đổi, hệ thống hiển thị trạng thái mới trên màn hình người dùng đang mở mà không cần tải lại trang; không dùng cơ chế tự tải lại theo chu kỳ (xem CO-1, RT-1, RT-2). |
| Customer | — | Người mua | Người mua của cửa hàng. Customer tạo đơn hàng, theo dõi đơn và yêu cầu hoàn hàng (xem 2.2). |
| Cửa hàng | — | Shop (S5) | Hệ thống là web riêng của một cửa hàng, không phải sàn có nhiều người bán (xem AS-1). |
| Đơn hàng | Order | — | Đơn do Customer tạo, gồm sản phẩm, số lượng, người nhận và địa chỉ giao (xem 4.2). |
| Giao không thành công | Failed Delivery | "Giao hàng không thành công" (S5) | Trạng thái đơn hàng, đồng thời là một loại sự cố: Shipper không giao được hàng cho người nhận khi đơn ở "Đang giao". Đơn được giao lại hoặc chuyển sang trả lại (xem BR-06). |
| Hoàn hàng | Return Order | "Trả hàng / Hoàn tiền" (S1) | Chức năng (xem 3.3): Customer yêu cầu trả hàng / hoàn tiền cho đơn ở trạng thái "Đã giao" (xem BR-02, BR-04). Customer kích hoạt. Lưu ý: trạng thái "Đang hoàn hàng" thuộc ngả Trả lại, không thuộc chức năng Hoàn hàng. |
| Hư hỏng | Damaged Order | Hư hỏng (S3) | Trạng thái kết thúc của đơn hàng khi hàng bị hỏng. Phát hiện qua 2 ngả: Shipper báo sự cố, hoặc qua yêu cầu hoàn hàng (xem BR-05, Hình A.2). |
| Lịch sử trạng thái | Shipment History | — | Danh sách các lần trạng thái đơn hàng thay đổi. Mỗi bản ghi gồm người đổi, thời điểm, trạng thái cũ, trạng thái mới. Chỉ được thêm, không được sửa hay xóa (xem DI-1). |
| Người bán | — | Người bán (S4) | Bên bán hàng trên Shopee. Trong hệ thống, vai trò người bán do Admin đảm nhận (xem Admin, AS-1); dùng trong tên trạng thái "Đã hoàn về người bán". |
| Shipper | — | Nhân viên SPX | Nhân viên giao hàng. Shipper lấy hàng, giao hàng, cập nhật trạng thái và báo sự cố (xem 2.2). |
| Sự cố | Delivery Issue | — | Vấn đề ghi nhận trong lúc giao hàng, gồm 3 loại: "Hàng hỏng", "Giao không thành công", "Thất lạc". Shipper báo sự cố (Admin cũng ghi được sự cố "Thất lạc"); Admin xử lý (xem 3.4). |
| Tài khoản | Account | — | Thông tin để một người dùng đăng nhập vào hệ thống (email và mật khẩu), gắn với một vai trò Customer, Admin hoặc Shipper. Customer tự tạo tài khoản; tài khoản Admin và Shipper có sẵn (xem 3.5, AS-2). |
| TBD | To Be Determined | — | Nhóm chưa chốt, không có nguồn. Mỗi TBD trỏ tới 1 dòng ở Phụ lục C. Phiên bản này không còn chỗ TBD. |
| Thất lạc | Lost Order | Mất hàng, thất lạc (S3) | Trạng thái kết thúc của đơn hàng khi không tìm thấy hàng. Phát hiện qua 2 ngả: Shipper hoặc Admin xác nhận khi giao, hoặc qua yêu cầu hoàn hàng (xem BR-05, Hình A.2). |
| TMĐT | E-commerce | — | Viết tắt của "thương mại điện tử", dùng trong tên hệ thống ở Hình 1 và Hình A.1. |
| Trả lại | Returned Order | "Giao hàng không thành công" → "Đang hoàn hàng" (S5); "hoàn trả hàng" (S3) | Ngoại lệ (xem 3.4): giao không thành công, hàng quay về người bán. Shipper báo, Admin xử lý. Đơn chuyển qua "Đang hoàn hàng" rồi "Đã hoàn về người bán" (xem BR-06, Hình A.2). |
| Vận đơn | Shipment | Đơn vận chuyển (S5) | Đơn vận chuyển do Admin tạo cho một đơn hàng, có mã vận đơn duy nhất và Shipper được phân công (xem 3.2). |
| Yêu cầu hoàn hàng | Return Request | Yêu cầu "Trả hàng / Hoàn tiền" (S1) | Yêu cầu Customer gửi cho một đơn "Đã giao", kèm lý do hoàn hàng (xem BR-02, BR-04). Admin chấp nhận hoặc từ chối (xem 3.3). |

## Appendix C: Issues List

Nhóm đã chốt C-1 đến C-14 ngày 10/11/2026 (C-15 đã đóng ở bản 1.0 nháp 3), C-16 đến C-33 ngày 13/11/2026, C-34 đến C-37 ngày 19/12/2026. C-38 và C-39 do TV1 quyết định ngày 21/12/2026, nhóm xác nhận qua review. Kết quả đã ghi vào các mục liên quan (xem Revision History).

Phiên bản này không còn vấn đề mở.
