# Tài liệu Tầm nhìn và Phạm vi (Vision and Scope) cho Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử, phiên bản 1.0

Phiên bản 1.1

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

27/12/2026

## Lịch sử sửa đổi

| **Tên** | **Ngày** | **Lý do thay đổi** | **Phiên bản** |
|---|---|---|---|
| TV1 | 27/12/2026 | Bản nháp đầu tiên, lập từ SRS phiên bản 1.2 | 1.0 nháp 1 |
| TV1 | 27/12/2026 | Sửa theo góp ý ở PR #144 | 1.0 |
| TV1 | 27/12/2026 | Đổi tham chiếu theo SRS 1.3; tiêu đề cột các bảng ở mục 2 và 3 viết bằng tiếng Anh như mẫu COS | 1.1 |

## 1 Yêu cầu nghiệp vụ

### 1.1 Bối cảnh

Người mua trên Shopee đặt đơn, theo dõi đơn qua các trạng thái "Chờ xác nhận", "Chờ lấy hàng", "Đang giao", "Đã giao" (S2) và gửi yêu cầu trả hàng, hoàn tiền trong thời hạn quy định (S1). Điều khoản của đơn vị giao hàng SPX Express có phần riêng cho đơn giao không thành công, hàng hư hỏng và hàng thất lạc (S3). Nhóm dựa vào các quy trình này để chốt nghiệp vụ cho web riêng của một cửa hàng.

Đề tài 20 của môn SE113 yêu cầu ba chức năng: tạo đơn hàng, theo dõi tình trạng vận chuyển, hoàn hàng. Đề tài còn yêu cầu cập nhật trạng thái đơn hàng theo real-time và đặc tả ba tình huống ngoại lệ: đơn hàng bị hỏng, trả lại, thất lạc.

Chưa có số liệu về số đơn, thời gian và chi phí xử lý đơn hiện tại của cửa hàng.

Số mục, Hình, mã nguồn S1–S13 và các mã không có ở đây xem trong `docs/requirements/srs.md`, phiên bản 1.3.

### 1.2 Cơ hội kinh doanh

Web riêng cho phép cửa hàng nhận đơn, phân công Shipper, duyệt yêu cầu hoàn hàng và xử lý sự cố trên cùng một hệ thống. Customer tự xem trạng thái đơn và lịch sử trạng thái của đơn. Mỗi lần trạng thái đơn thay đổi, hệ thống lưu người đổi và thời điểm (xem FR-24), nên cửa hàng có dữ liệu để đối chiếu khi hàng hỏng hoặc thất lạc.

### 1.3 Mục tiêu nghiệp vụ

> [Ghi chú: Đề bài và SRS không đặt mục tiêu doanh thu, chi phí hay thời gian. BO-1 đến BO-3 lấy từ phạm vi của SRS.]

**BO-1:** Customer tự tạo đơn hàng, theo dõi vận chuyển và gửi yêu cầu hoàn hàng trên web của cửa hàng.

- Thang đo: Số Use Case của Customer dùng được trên hệ thống
- Cách đo: Kết quả system test trong `docs/testing/system-test-cases.xlsx`
- Hiện tại: Chưa có số liệu
- Mục tiêu: Đủ 3 Use Case UC-01, UC-04, UC-05

**BO-2:** Cửa hàng phân công đơn, duyệt yêu cầu hoàn hàng và xử lý sự cố trên cùng một hệ thống (xem UC-02, UC-06, UC-07).

**BO-3:** Customer và Admin thấy trạng thái mới của đơn hàng trên màn hình đang mở mà không cần tải lại trang (xem RT-1, RT-2).

### 1.4 Chỉ số thành công

> [Ghi chú: SM-1 đến SM-4 lấy từ tiêu chí hoàn thành của Test Plan (`docs/test-plan/test_plan.md`). Chưa có số liệu về mức độ sử dụng và mức hài lòng của người dùng.]

**SM-1:** Mọi test case chức năng có kết quả `Pass`, hoặc `Fail` kèm Issue mức Thấp còn mở (Test Plan §3.1.1).

**SM-2:** Mỗi quy tắc BR-01 đến BR-07 có ít nhất một test case `Pass` (Test Plan §3.1.2).

**SM-3:** Không còn Issue mức Nghiêm trọng về phân quyền (Test Plan §3.1.5).

**SM-4:** Không có test case nào trước đó `Pass` chuyển sang `Fail` ở lần chạy cuối trước demo (Test Plan §3.1.6).

### 1.5 Tuyên bố tầm nhìn

Dành cho người mua hàng của một cửa hàng và nhân viên của cửa hàng đó, Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử là ứng dụng web nhận đơn hàng, theo dõi tình trạng vận chuyển, tiếp nhận yêu cầu hoàn hàng và xử lý đơn hàng bị hỏng, trả lại hoặc thất lạc. Khác với sàn có nhiều người bán như Shopee, hệ thống chỉ phục vụ một cửa hàng; nhân viên cửa hàng tự phân công Shipper và tự duyệt yêu cầu hoàn hàng. Khi trạng thái đơn hàng thay đổi, Customer và Admin thấy trạng thái mới trên màn hình đang mở mà không cần tải lại trang.

### 1.6 Rủi ro nghiệp vụ

> [Ghi chú: RI-1 đến RI-3 lấy từ giới hạn ghi trong SRS; RI-4 lấy từ Test Plan §1.6.]

**RI-1:** Hệ thống không xử lý tiền (xem BR-07). Kết quả xử lý ghi trên hệ thống có thể không khớp với việc hoàn tiền hoặc bồi thường cửa hàng làm ở ngoài.

**RI-2:** Phiên bản 1.0 không có chức năng xóa dữ liệu cá nhân (xem AS-5). Cửa hàng phải tự đáp ứng Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (S13).

**RI-3:** Thông báo trong ứng dụng không được lưu thành danh sách (xem CI-1). Customer không đăng nhập lúc trạng thái thay đổi chỉ biết trạng thái mới khi tự mở đơn.

**RI-4:** Server giữ dữ liệu trong bộ nhớ, không có database server. Dữ liệu mất khi server khởi động lại.

### 1.7 Giả định và phụ thuộc nghiệp vụ

**AS-1:** Hệ thống phục vụ một cửa hàng; mọi sản phẩm và đơn hàng thuộc cửa hàng đó. Customer và Shipper không giới hạn số lượng. Admin có thể có nhiều tài khoản, tất cả là nhân viên của cùng cửa hàng.

**AS-2:** Tài khoản Admin và Shipper đã có sẵn; Customer tự đăng ký tài khoản.

**AS-3:** Danh sách sản phẩm có sẵn dưới dạng dữ liệu mẫu.

**AS-4:** Thanh toán nằm ngoài hệ thống (xem BR-07).

**AS-5:** Cửa hàng chịu trách nhiệm đặt thời hạn lưu và việc xóa dữ liệu cá nhân của người dùng (họ tên, email, số điện thoại, địa chỉ giao) theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (xem S13 ở SRS §1.4). Phiên bản 1.0 không có chức năng xóa dữ liệu cá nhân.

Phiên bản này không có phụ thuộc bên ngoài (xem 5.2).

## 2 Phạm vi và giới hạn

### 2.1 Tính năng chính

**FE-1:** Tạo đơn hàng: chọn sản phẩm, nhập số lượng, người nhận và địa chỉ giao, xem lại rồi xác nhận.

**FE-2:** Theo dõi tình trạng vận chuyển: tạo vận đơn, phân công Shipper, cập nhật trạng thái, xem trạng thái và lịch sử trạng thái.

**FE-3:** Hoàn hàng: gửi, duyệt, từ chối yêu cầu hoàn hàng và ghi nhận hoàn tất.

**FE-4:** Xử lý ngoại lệ (hỏng, trả lại, thất lạc): báo sự cố, chuyển đơn sang trả lại và ghi kết quả xử lý.

![Hình 1. Cây tính năng của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử](diagrams/feature-tree.png)

*Hình 1. Cây tính năng của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử.*

### 2.2 Phạm vi của phiên bản đầu và các phiên bản sau

| **Feature** | **Release 1.0** | **Not in Release 1.0** | **Later Releases** |
|---|---|---|---|
| FE-1, Tạo đơn hàng | Đơn có một hoặc nhiều sản phẩm; sửa hoặc hủy thao tác tạo đơn trước khi xác nhận | Sửa, hủy, tìm kiếm đơn hàng đã lưu (A35–A37); thanh toán | Chưa có kế hoạch |
| FE-2, Theo dõi tình trạng vận chuyển | Tạo vận đơn, phân công Shipper, cập nhật và xem trạng thái, lịch sử trạng thái, thông báo trong ứng dụng | Kho trung chuyển | Chưa có kế hoạch |
| FE-3, Hoàn hàng | Yêu cầu hoàn hàng cho cả đơn hàng; Admin chấp nhận, từ chối, ghi nhận hoàn tất | Hoàn hàng cho từng sản phẩm; hoàn tiền, bồi thường | Chưa có kế hoạch |
| FE-4, Xử lý ngoại lệ | Báo và xử lý sự cố "Hàng hỏng", "Giao không thành công", "Thất lạc" của đơn "Đang giao" | Báo sự cố khi đơn không ở trạng thái "Đang giao" | Chưa có kế hoạch |
| Phần chung | Đăng ký, đăng nhập, đăng xuất | Quản lý tài khoản (A33, A34); báo cáo thống kê (A41, A54–A57, A70) | Chưa có kế hoạch |

### 2.3 Giới hạn và phần không làm

Các phần sau nằm ngoài phạm vi phiên bản 1.0 (mã A trong ngoặc là dòng backlog):

**LI-1:** Nhiều cửa hàng (xem AS-1).

**LI-2:** Báo cáo thống kê (A41, A54–A57, A70).

**LI-3:** Quản lý tài khoản người dùng / Shipper (A33, A34).

**LI-4:** Sửa / hủy / tìm kiếm đơn hàng đã lưu (A35–A37).

**LI-5:** Thanh toán, phí, hoàn tiền, bồi thường. Hệ thống chỉ ghi nhận kết quả xử lý (xem BR-07).

**LI-6:** Danh mục sản phẩm, đánh giá sản phẩm, kho trung chuyển.

**LI-7:** Hoàn hàng hoặc báo sự cố cho từng sản phẩm trong đơn hàng. Yêu cầu hoàn hàng và sự cố áp dụng cho cả đơn hàng.

**LI-8:** Báo sự cố khi đơn hàng không ở trạng thái "Đang giao", ví dụ hàng hỏng hoặc thất lạc lúc đơn ở "Đang hoàn hàng" (xem Hình 3).

## 3 Bối cảnh nghiệp vụ

### 3.1 Các bên liên quan

| **Stakeholder** | **Major Value** | **Attitudes** | **Major Interests** | **Constraints** |
|---|---|---|---|---|
| Cửa hàng (Admin) | Phân công đơn, duyệt hoàn hàng và xử lý sự cố trên cùng một hệ thống | Chưa có số liệu | Danh sách đơn ở mọi trạng thái; lịch sử trạng thái; kết quả xử lý sự cố | Tài khoản Admin có sẵn; mọi Admin thuộc cùng một cửa hàng (AS-1, AS-2) |
| Customer | Tự tạo đơn, theo dõi đơn và yêu cầu hoàn hàng | Chưa có số liệu | Trạng thái đơn mới nhất; kết quả yêu cầu hoàn hàng | Phải đăng ký tài khoản; chỉ xem được đơn của mình (AS-2, SEC-2) |
| Shipper | Có danh sách đơn được phân công và báo được sự cố khi giao | Chưa có số liệu | Trạng thái kế tiếp được chọn; giao lại khi giao không thành công | Tài khoản Shipper có sẵn; chỉ cập nhật được đơn của mình (AS-2, SEC-4) |
| Giảng viên môn SE113 | Đánh giá đồ án theo đề bài | Chưa có số liệu | Đủ chức năng, yêu cầu real-time và ba ngoại lệ của Đề tài 20 | Không có |

### 3.2 Ưu tiên của dự án

| **Dimension** | **Constraint** | **Driver** | **Degree of Freedom** |
|---|---|---|---|
| Tính năng | Cả 4 tính năng FE-1 đến FE-4 phải có trong phiên bản 1.0, vì đề bài bắt buộc |  |  |
| Chất lượng | Đạt SM-1 đến SM-4 |  |  |
| Lịch |  |  | SRS và Test Plan có hạn 06/11/2026. Hạn cuối kỳ: chưa có |
| Chi phí |  |  | Chưa có số liệu |
| Nhân lực |  | Nhóm có 4 thành viên, chia theo SRS, Test Plan, frontend, backend; cả 4 tham gia kiểm thử |  |

### 3.3 Lưu ý triển khai

Hệ thống là ứng dụng web, chạy trên Google Chrome dành cho máy tính (xem OE-1, OE-2). Máy chạy hệ thống cần Node.js 20 trở lên. Server chạy bằng `npm run server` ở cổng 3000, client chạy bằng `npm run dev` ở cổng 5173.

Tài khoản Admin, tài khoản Shipper và danh sách sản phẩm được nạp từ dữ liệu seed khi server khởi động. Dữ liệu trong bộ nhớ mất khi tắt server. Hướng dẫn sử dụng: `docs/user-manual/`.
