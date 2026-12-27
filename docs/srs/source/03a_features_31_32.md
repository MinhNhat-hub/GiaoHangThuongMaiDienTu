# 3. System Features

## 3.1 FE-1: Tạo đơn hàng

### 3.1.1 Description and Priority

Customer đã đăng nhập chọn sản phẩm từ danh sách sản phẩm của cửa hàng, nhập số lượng, thông tin người nhận và địa chỉ giao để tạo đơn hàng. Đơn tạo thành công được gán mã đơn hàng và ở trạng thái "Chờ xác nhận" (xem Hình A.2). Customer có thể sửa hoặc hủy thao tác tạo đơn trước khi xác nhận. Sửa, hủy đơn đã tạo và thanh toán nằm ngoài phạm vi phiên bản này (xem 1.3).

Priority: Cao.

Related Use Cases: UC-01 (xem [18]).

### 3.1.2 Functional Requirements

```fr
Order.Create: Customer tạo đơn hàng (UC-01; FR-1 đến FR-7)
.Product (FR-1): Hệ thống phải cho Customer chọn một hoặc nhiều sản phẩm từ danh sách sản phẩm của cửa hàng (xem AS-3), mỗi sản phẩm một dòng và không có hai dòng cùng một sản phẩm. Khi có hai dòng cùng một sản phẩm, hệ thống phải từ chối và chỉ ra dòng trùng.
.Quantity (FR-2): Hệ thống phải cho Customer nhập số lượng cho mỗi sản phẩm đã chọn, là số nguyên lớn hơn hoặc bằng 1.
.Receiver (FR-3): Hệ thống phải cho Customer nhập tên người nhận.
.Phone (FR-4): Hệ thống phải cho Customer nhập số điện thoại người nhận, gồm đúng 10 chữ số và bắt đầu bằng chữ số 0, sau khi bỏ khoảng trắng hai đầu.
.Address (FR-5): Hệ thống phải cho Customer nhập địa chỉ giao dưới dạng một chuỗi văn bản tự do.
.Required (FR-6): Hệ thống phải kiểm tra Customer đã nhập đủ các trường bắt buộc (ít nhất một dòng sản phẩm, số lượng của mỗi dòng, tên người nhận, số điện thoại người nhận, địa chỉ giao) và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu.
.Format (FR-7): Hệ thống phải kiểm tra định dạng của số lượng và số điện thoại người nhận theo FR-2, FR-4 và chỉ ra trường sai định dạng.

Order.Confirm: Xác nhận đơn (UC-01; FR-8, FR-9)
.Display (FR-8): Hệ thống phải hiển thị lại sản phẩm, số lượng, người nhận và địa chỉ giao trước khi lưu đơn.
.Prompt (FR-9): Hệ thống phải yêu cầu Customer chọn xác nhận đơn, sửa đơn (xem luồng 1.1 của UC-01) hoặc hủy thao tác tạo đơn.

Order.Done: Khi Customer xác nhận đơn, hệ thống phải làm các bước sau như 1 giao dịch (UC-01; FR-10 đến FR-14).
.Store (FR-10): Hệ thống phải gán mã đơn hàng duy nhất và lưu đơn với trạng thái "Chờ xác nhận" (T1, xem Hình A.2). Nếu request tạo đơn gửi kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó.
.History (FR-11): Hệ thống phải ghi bản ghi đầu tiên vào lịch sử trạng thái của đơn (xem FR-24).
.Success (FR-12): Hệ thống phải hiển thị thông báo tạo đơn thành công kèm mã đơn hàng. Nếu đơn đã lưu mà trình duyệt không hiển thị được thông báo, hệ thống phải giữ đơn.
.Failure (FR-13): Hệ thống phải hoàn tác (rollback) giao dịch nếu một bước bất kỳ của FR-10 đến FR-14 lỗi trước khi server trả kết quả.
.Reason (FR-14): Hệ thống phải báo Customer tạo đơn không thành công kèm lý do khi FR-13 xảy ra.
```

## 3.2 FE-2: Theo dõi tình trạng vận chuyển

### 3.2.1 Description and Priority

Admin tạo vận đơn và phân công đơn ở trạng thái "Chờ xác nhận" cho một Shipper. Shipper cập nhật trạng thái đơn khi lấy hàng và giao hàng, và báo sự cố khi hàng bị hỏng, giao không thành công hoặc hàng thất lạc (xem 3.4.1). Mọi lần đổi trạng thái đều theo Hình A.2 (xem BR-01) và được ghi vào lịch sử trạng thái. Customer theo dõi trạng thái hiện tại và lịch sử trạng thái của đơn của mình; trạng thái mới hiển thị mà không cần tải lại trang (xem RT-1).

Priority: Cao.

Related Use Cases: UC-02, UC-03, UC-04 (xem [18]).

### 3.2.2 Functional Requirements

```fr
Track.Assign: Admin tạo vận đơn và phân công đơn cho Shipper (UC-02; FR-15 đến FR-18)
.List (FR-15): Hệ thống phải hiển thị cho Admin danh sách đơn ở trạng thái "Chờ xác nhận".
.Shipment (FR-16): Hệ thống phải tạo vận đơn có mã vận đơn duy nhất cho đơn Admin chọn.
.Shipper (FR-17): Hệ thống phải cho Admin chọn một Shipper để phân công cho đơn. Khi Admin lưu phân công mà chưa chọn Shipper, hệ thống phải từ chối và chỉ ra phải chọn Shipper.
.Status (FR-18): Hệ thống phải chuyển đơn sang trạng thái "Chờ lấy hàng" (xem Hình A.2) khi Admin lưu phân công.

Track.Update: Shipper cập nhật trạng thái giao hàng (UC-03; FR-19 đến FR-24)
.List (FR-19): Hệ thống phải hiển thị cho Shipper danh sách đơn được phân công cho chính Shipper đó.
.Next (FR-20): Hệ thống phải chỉ cho Shipper chọn trạng thái kế tiếp của đơn theo các bước chuyển T3, T4, T6 trên Hình A.2 (xem BR-01, BR-06).
.Confirm (FR-21): Hệ thống phải yêu cầu Shipper xác nhận trước khi lưu trạng thái mới. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì.
.Status (FR-22): Hệ thống phải chuyển đơn sang trạng thái Shipper đã chọn (T3, T4, T6, xem Hình A.2) khi Shipper xác nhận.
.Valid (FR-23): Hệ thống phải từ chối mọi thao tác chuyển trạng thái đơn hàng không có trên Hình A.2 và báo lý do (xem BR-01).
.History (FR-24): Hệ thống phải lưu người đổi, thời điểm, trạng thái cũ và trạng thái mới mỗi khi trạng thái đơn thay đổi, bất kể ai thay đổi.

Track.View: Customer theo dõi đơn hàng (UC-04; FR-25 đến FR-28)
.List (FR-25): Hệ thống phải hiển thị cho Customer danh sách đơn của chính Customer đó.
.Current (FR-26): Hệ thống phải hiển thị trạng thái hiện tại của đơn được chọn.
.History (FR-27): Hệ thống phải hiển thị lịch sử trạng thái của đơn được chọn theo thứ tự thời gian, từ cũ đến mới. Mỗi bản ghi hiển thị thời điểm, trạng thái cũ và trạng thái mới; không hiển thị người đổi.
.Shipper (FR-28): Khi đơn đã được phân công, hệ thống phải hiển thị họ tên Shipper được phân công. Hệ thống không được cung cấp email của Shipper cho Customer.

Track.Admin: Admin theo dõi đơn hàng (dùng ở UC-07 luồng 7.1, 7.2; xem RT-2; FR-29)
.List (FR-29): Hệ thống phải hiển thị cho Admin danh sách đơn hàng ở mọi trạng thái, kèm trạng thái hiện tại của mỗi đơn.
```
