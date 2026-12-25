# Hướng dẫn sử dụng Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử

Phiên bản 1.0

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

25/12/2026

## Lịch sử sửa đổi

| **Người sửa** | **Ngày** | **Nội dung** | **Phiên bản** |
|---|---|---|---|
| TV1 | 25/12/2026 | Bản đầu tiên, viết theo SRS và app trên nhánh `main` (`4b170d4`) | 1.0 |

## 1 Giới thiệu

| **Vai trò** | **Bạn là** | **Việc bạn làm trên app** | **Đọc mục** |
|---|---|---|---|
| Customer | Người mua hàng | Tạo đơn, theo dõi đơn, yêu cầu hoàn hàng | 2, 3, 6 |
| Admin | Nhân viên cửa hàng | Phân công Shipper, duyệt hoàn hàng, xử lý sự cố | 2, 4, 6 |
| Shipper | Nhân viên giao hàng | Lấy hàng, giao hàng, báo sự cố | 2, 5, 6 |

Chữ trong ngoặc kép là tên nút, tên mục hoặc trạng thái đúng như trên màn hình. Tên, số điện thoại và địa chỉ trong ảnh là dữ liệu mẫu.

## 2 Bắt đầu sử dụng

### 2.1 Mở app

Dùng Google Chrome trên máy tính, bản mới nhất. Mở địa chỉ mà người quản lý hệ thống đưa cho bạn.

Nếu tự chạy app từ mã nguồn, xem Phụ lục A.

### 2.2 Đăng ký tài khoản Customer

Chỉ Customer cần đăng ký. Tài khoản Admin và Shipper được cấp sẵn.

1. Ở màn hình "Đăng nhập", bấm "Đăng ký".
2. Điền đủ bốn ô:

| **Ô** | **Cách điền** |
|---|---|
| Họ và Tên | Tối đa 100 ký tự |
| Số điện thoại | Đúng 10 chữ số, bắt đầu bằng 0 |
| Địa chỉ Email | Email chưa dùng để đăng ký trên app |
| Mật khẩu | Từ 8 đến 64 ký tự, không được chỉ gồm khoảng trắng |

3. Bấm "Đăng ký". App đưa bạn về màn hình "Đăng nhập".

![Màn hình đăng ký](images/register.png)

Hình 1. Màn hình đăng ký

**Lưu ý:** khoảng trắng trong mật khẩu cũng được tính là ký tự. Nếu bạn đặt mật khẩu có khoảng trắng ở đầu hoặc cuối thì khi đăng nhập phải gõ lại đúng như vậy.

### 2.3 Đăng nhập và đăng xuất

1. Nhập email và mật khẩu. Bấm hình con mắt nếu muốn xem lại mật khẩu vừa gõ.
2. Bấm "Đăng nhập". App mở màn hình theo vai trò của bạn.

Mật khẩu phân biệt chữ hoa và chữ thường. Phiên bản này chưa có chức năng đặt lại mật khẩu khi quên. Dùng xong, bấm "Đăng xuất" ở góc trên bên phải.

![Màn hình đăng nhập](images/login.png)

Hình 2. Màn hình đăng nhập

## 3 Hướng dẫn cho Customer

### 3.1 Tạo đơn hàng

1. Ở "Trang chủ Customer", bấm "Tạo đơn hàng mới".
2. Bước 1: chọn sản phẩm và nhập số lượng. Muốn mua thêm sản phẩm khác, bấm "Thêm dòng sản phẩm". Mỗi sản phẩm chỉ chọn ở một dòng. Bấm "Tiếp tục".

![Chọn sản phẩm và số lượng](images/order-products.png)

Hình 3. Chọn sản phẩm và số lượng

3. Bước 2: nhập tên, số điện thoại người nhận và địa chỉ giao. Bấm "Tiếp tục".

![Nhập thông tin người nhận](images/order-recipient.png)

Hình 4. Nhập thông tin người nhận

4. Bước 3: xem lại đơn. Nếu sai, bấm "Chỉnh sửa" để sửa. Nếu đúng, bấm "Xác nhận đặt hàng".

![Xem lại đơn trước khi xác nhận](images/order-review.png)

Hình 5. Xem lại đơn trước khi xác nhận

5. App báo "Tạo đơn hàng thành công" và hiện mã đơn hàng. Đơn ở trạng thái "Chờ xác nhận".

![Tạo đơn thành công](images/order-success.png)

Hình 6. Tạo đơn thành công

**Lưu ý:**

- Trước khi xác nhận, bấm "Hủy tạo đơn" để bỏ đơn đang nhập. Sau khi xác nhận, app không có chức năng sửa hay hủy đơn.
- Nếu app báo "Chưa xác nhận được kết quả. Vui lòng kiểm tra danh sách đơn trước khi đặt lại.", hãy bấm "Kiểm tra danh sách đơn hàng". Đơn có thể đã được lưu; đặt lại ngay dễ bị trùng đơn.
- App không xử lý thanh toán.

### 3.2 Theo dõi đơn hàng

1. Bấm "Đơn hàng" trên thanh đầu trang. Danh sách hiện các đơn của bạn kèm trạng thái.

![Danh sách đơn hàng và thông báo đổi trạng thái](images/order-list.png)

Hình 7. Danh sách đơn hàng và thông báo đổi trạng thái

2. Bấm vào một đơn để xem chi tiết: trạng thái hiện tại, sản phẩm, người nhận và lịch sử trạng thái.
3. Bấm "Theo dõi vận chuyển" để xem mã vận đơn, Shipper phụ trách và lộ trình.

![Theo dõi vận chuyển của một đơn](images/order-tracking.png)

Hình 8. Theo dõi vận chuyển của một đơn

Khi đơn đổi trạng thái, thông báo hiện ở đầu trang mà bạn không cần tải lại. Ý nghĩa từng trạng thái ở mục 6.1.

### 3.3 Yêu cầu hoàn hàng

Bạn gửi được yêu cầu khi đơn ở trạng thái "Đã giao", chưa quá 15 ngày kể từ lúc giao và chưa có yêu cầu nào trước đó.

1. Mở đơn cần hoàn, bấm "Yêu cầu hoàn hàng".
2. Chọn "Lý do hoàn hàng": "Hàng lỗi / hư hỏng", "Chưa nhận được hàng" hoặc "Khác".
3. Nhập mô tả, tối đa 500 ký tự. Lý do "Khác" bắt buộc phải có mô tả.
4. Bấm "Gửi yêu cầu hoàn hàng".

![Gửi yêu cầu hoàn hàng](images/return-form.png)

Hình 9. Gửi yêu cầu hoàn hàng

**Lưu ý:** mỗi đơn chỉ gửi được một yêu cầu, kể cả khi yêu cầu bị từ chối. Hãy kiểm tra kỹ trước khi gửi.

Để xem kết quả, bấm "Hoàn hàng" trên thanh đầu trang. Nếu yêu cầu bị từ chối, bạn thấy lý do ngay ở dòng đó.

![Các yêu cầu hoàn hàng đã gửi](images/my-returns.png)

Hình 10. Các yêu cầu hoàn hàng đã gửi

Ý nghĩa từng trạng thái yêu cầu ở mục 6.2.

App không hoàn tiền. Việc hoàn tiền nằm ngoài app.

## 4 Hướng dẫn cho Admin

"Bảng điều khiển Admin" có bốn mục:

| **Mục** | **Dùng để** |
|---|---|
| Chờ phân công Shipper | Giao đơn mới cho Shipper |
| Theo dõi tất cả đơn hàng | Xem mọi đơn, xác nhận thất lạc, xác nhận đã nhận lại hàng |
| Sự cố giao hàng | Xử lý sự cố chưa có kết quả |
| Yêu cầu hoàn hàng | Duyệt hoặc từ chối yêu cầu của Customer |

### 4.1 Phân công đơn cho Shipper

1. Mở mục "Chờ phân công Shipper".
2. Ở đơn cần giao, bấm "Tạo vận đơn & Phân công".

![Đơn chờ phân công](images/admin-assign-list.png)

Hình 11. Đơn chờ phân công

3. Chọn Shipper, bấm "Lưu phân công".

![Chọn Shipper](images/admin-assign-dialog.png)

Hình 12. Chọn Shipper

App tạo mã vận đơn và đơn chuyển sang "Chờ lấy hàng".

**Lưu ý:** chọn đúng Shipper trước khi lưu, vì app không có chức năng đổi Shipper sau khi đã phân công.

### 4.2 Theo dõi mọi đơn hàng

Mở mục "Theo dõi tất cả đơn hàng". Bấm vào một đơn để xem chi tiết và lịch sử trạng thái, gồm cả người đã đổi trạng thái.

![Danh sách mọi đơn hàng](images/admin-tracking.png)

Hình 13. Danh sách mọi đơn hàng

### 4.3 Xử lý sự cố giao hàng

Mục "Sự cố giao hàng" hiện các sự cố chưa có kết quả. Nhập kết quả xử lý rồi bấm "Lưu kết quả". Lưu xong, app hiện "Kết quả xử lý" ngay ở sự cố đó. Lần sau mở lại mục này, sự cố không còn trong danh sách. Mỗi sự cố chỉ ghi kết quả được một lần.

![Ghi kết quả hoặc chuyển hoàn hàng](images/admin-issue.png)

Hình 14. Ghi kết quả hoặc chuyển hoàn hàng

**Khi đơn giao không thành công đủ 3 lần**, bạn phải chuyển đơn sang trả lại trước, rồi mới ghi được kết quả:

1. Ở sự cố của đơn đó, bấm "Chuyển hoàn hàng" và xác nhận. Đơn chuyển sang "Đang hoàn hàng".
2. Nhập kết quả xử lý, bấm "Lưu kết quả".

Nếu đơn chưa đủ 3 lần, app từ chối chuyển hoàn; Shipper sẽ giao lại.

### 4.4 Xác nhận đã nhận lại hàng

1. Trong "Theo dõi tất cả đơn hàng", mở đơn đang ở "Đang hoàn hàng".
2. Khi hàng đã về tới cửa hàng, bấm "Xác nhận đã nhận lại hàng hoàn" và xác nhận.

![Xác nhận đã nhận lại hàng](images/admin-confirm-returned.png)

Hình 15. Xác nhận đã nhận lại hàng

Đơn chuyển sang "Đã hoàn về người bán" và không đổi lại được.

### 4.5 Xác nhận hàng thất lạc

1. Trong "Theo dõi tất cả đơn hàng", mở đơn đang ở "Đang giao".
2. Bấm "Xác nhận thất lạc" và xác nhận.

![Xác nhận thất lạc](images/admin-confirm-lost.png)

Hình 16. Xác nhận thất lạc

Đơn chuyển sang "Thất lạc" và không đổi lại được. App tạo một sự cố "Thất lạc" để bạn ghi kết quả như mục 4.3.

### 4.6 Duyệt hoặc từ chối yêu cầu hoàn hàng

1. Mở mục "Yêu cầu hoàn hàng" và đọc lý do, mô tả của Customer.

![Yêu cầu hoàn hàng cần xử lý](images/admin-returns.png)

Hình 17. Yêu cầu hoàn hàng cần xử lý

2. Chọn một trong hai cách:

- **Chấp nhận:** bấm "Chấp nhận hoàn hàng". App chấp nhận ngay, không hỏi lại.
- **Từ chối:** bấm "Từ chối", nhập lý do (bắt buộc, tối đa 500 ký tự), bấm "Xác nhận từ chối". Customer sẽ đọc được lý do này.

![Từ chối kèm lý do](images/admin-reject.png)

Hình 18. Từ chối kèm lý do

3. Với yêu cầu đã chấp nhận, khi xử lý xong thì bấm "Xác nhận hoàn tất hoàn hàng".

![Hoàn tất yêu cầu đã chấp nhận](images/admin-return-complete.png)

Hình 19. Hoàn tất yêu cầu đã chấp nhận

Khi bạn chấp nhận, trạng thái đơn đổi theo lý do:

| **Lý do của Customer** | **Trạng thái đơn sau khi chấp nhận** |
|---|---|
| Hàng lỗi / hư hỏng | Hư hỏng |
| Chưa nhận được hàng | Thất lạc |
| Khác | Vẫn là "Đã giao" |

## 5 Hướng dẫn cho Shipper

Sau khi đăng nhập, bạn thấy các đơn được phân công cho mình. Mỗi đơn có người nhận, số điện thoại, địa chỉ và sản phẩm.

### 5.1 Nhận hàng và giao hàng

1. Khi đã lấy hàng, bấm "Nhận hàng & Giao", rồi bấm "Xác nhận Đang giao".

![Đơn chờ lấy hàng](images/shipper-pickup.png)

Hình 20. Đơn chờ lấy hàng

2. Khi đã giao xong, bấm "Giao thành công", rồi bấm "Xác nhận Đã giao".

![Đơn đang giao](images/shipper-delivering.png)

Hình 21. Đơn đang giao

**Lưu ý:** app luôn hỏi lại trước khi đổi trạng thái. Kiểm tra đúng mã đơn rồi hãy xác nhận, vì bạn không tự đổi ngược lại được.

### 5.2 Báo sự cố

Chỉ báo được khi đơn đang ở "Đang giao".

1. Bấm "Báo cáo sự cố".
2. Chọn loại sự cố, ghi chú thêm nếu cần (tối đa 500 ký tự).
3. Bấm "Gửi báo cáo sự cố", rồi bấm "Xác nhận báo cáo".

![Báo sự cố](images/shipper-incident.png)

Hình 22. Báo sự cố

| **Loại sự cố** | **Chọn khi** | **Sau khi báo** |
|---|---|---|
| Hàng hỏng | Hàng bị hư khi đang giao | Đơn sang "Hư hỏng", bạn không giao nữa |
| Giao không thành công | Không giao được cho người nhận | Đơn sang "Giao không thành công", bạn có thể giao lại |
| Thất lạc | Không còn tìm thấy hàng | Đơn sang "Thất lạc", bạn không giao nữa |

### 5.3 Giao lại

Đơn "Giao không thành công" chưa đủ 3 lần sẽ có nút "Giao lại hàng". Bấm nút này và xác nhận để đơn trở lại "Đang giao".

![Đơn có thể giao lại](images/shipper-redeliver.png)

Hình 23. Đơn có thể giao lại

Đủ 3 lần thì nút này không còn. Admin sẽ chuyển đơn sang trả lại.

### 5.4 Xem lịch sử của đơn

Bấm "Lịch sử trạng thái" ở góc phải của đơn. Bấm dấu × để đóng.

![Lịch sử trạng thái của đơn](images/shipper-history.png)

Hình 24. Lịch sử trạng thái của đơn

## 6 Tra cứu

### 6.1 Các trạng thái đơn hàng

| **Trạng thái** | **Ý nghĩa** | **Bước tiếp theo** |
|---|---|---|
| Chờ xác nhận | Đơn vừa tạo | Admin phân công Shipper |
| Chờ lấy hàng | Đã có Shipper | Shipper lấy hàng |
| Đang giao | Shipper đang giao | Shipper giao xong hoặc báo sự cố |
| Đã giao | Người nhận đã nhận hàng | Customer có thể yêu cầu hoàn hàng trong 15 ngày |
| Giao không thành công | Chưa giao được | Giao lại, hoặc trả lại nếu đủ 3 lần |
| Đang hoàn hàng | Hàng đang về cửa hàng | Admin xác nhận đã nhận lại |
| Đã hoàn về người bán | Cửa hàng đã nhận lại hàng | Kết thúc |
| Hư hỏng | Hàng bị hỏng | Kết thúc |
| Thất lạc | Hàng bị mất | Kết thúc |

### 6.2 Các trạng thái yêu cầu hoàn hàng

| **Trạng thái yêu cầu** | **Ý nghĩa** |
|---|---|
| Chờ duyệt | Cửa hàng chưa xem xét |
| Đã chấp nhận | Cửa hàng đồng ý, đang xử lý |
| Bị từ chối | Cửa hàng không đồng ý, có ghi lý do |
| Hoàn tất | Cửa hàng đã xử lý xong |

### 6.3 Thông báo thường gặp

| **Thông báo** | **Cách xử lý** |
|---|---|
| Email hoặc mật khẩu không đúng. | Kiểm tra email, chữ hoa, chữ thường và khoảng trắng trong mật khẩu |
| Email này đã được sử dụng. | Đăng nhập bằng email đó, hoặc đăng ký bằng email khác |
| Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng chữ số 0. | Nhập lại, bỏ dấu cách và mã +84 |
| Không được chọn trùng cùng một sản phẩm trên nhiều dòng. | Xóa dòng trùng, tăng số lượng ở dòng còn lại |
| Số lượng phải là số nguyên lớn hơn hoặc bằng 1. | Nhập số nguyên từ 1 trở lên |
| Chỉ có thể gửi yêu cầu hoàn hàng khi đơn hàng ở trạng thái Đã giao. | Chờ đơn được giao xong |
| Đơn hàng đã quá thời hạn 15 ngày kể từ lúc giao thành công nên không thể hoàn hàng. | Không gửi được yêu cầu trên app nữa |
| Đơn hàng này đã có yêu cầu hoàn hàng trước đó. | Xem yêu cầu cũ ở mục "Hoàn hàng" |
| Đơn hàng đã đạt 3 lần giao không thành công. Hãy chuyển đơn sang Đang hoàn hàng trước khi lưu kết quả xử lý. | Làm theo mục 4.3 |
| Mất kết nối máy chủ thời gian thực. Trạng thái đơn hàng có thể chưa cập nhật. | Kiểm tra mạng, bấm "Kết nối lại" |

### 6.4 Ngoài phạm vi phiên bản 1.0

Các việc sau nằm ngoài phạm vi phiên bản 1.0:

- Sửa, hủy hoặc tìm kiếm đơn hàng đã xác nhận.
- Thanh toán, tính phí, hoàn tiền và bồi thường.
- Quản lý tài khoản người dùng.
- Báo cáo thống kê.
- Hoàn hàng hoặc báo sự cố cho từng sản phẩm. Yêu cầu hoàn hàng và sự cố áp dụng cho cả đơn.

## Phụ lục A: Chạy app từ mã nguồn

Bạn cần Node.js 20 trở lên:

1. Mở terminal ở thư mục dự án, chạy `npm install`.
2. Chạy `npm run server` và để cửa sổ đó mở.
3. Mở terminal thứ hai, chạy `npm run dev`.
4. Mở `http://localhost:5173` bằng Chrome.

**Lưu ý:** khi chạy theo cách này, tắt server là mất toàn bộ đơn hàng và tài khoản đã tạo.
