# 5. External Interface Requirements

## 5.1 User Interfaces

- **UI-1:** Hệ thống phải cung cấp các màn hình: Đăng nhập, Đăng ký, Trang chủ Customer, Tạo đơn hàng, Chi tiết đơn hàng, Yêu cầu hoàn hàng, Theo dõi vận chuyển, Bảng điều khiển Admin, Màn hình giao hàng của Shipper.

> [Ghi chú: Bố cục chi tiết của từng màn hình theo mockup ở giai đoạn 2.]

## 5.2 Software Interfaces

Không có.

> [Ghi chú: Hệ thống không kết nối với hệ thống phần mềm bên ngoài. Thông báo cho Customer nằm trong ứng dụng (xem CI-1).]

## 5.3 Hardware Interfaces

Không có.

## 5.4 Communications Interfaces

- **CI-1:** Hệ thống phải hiển thị thông báo trong ứng dụng cho Customer đang đăng nhập, ở bất kỳ màn hình nào, mỗi khi trạng thái một đơn hàng của Customer đó thay đổi.

> [Ghi chú: Thông báo không được lưu thành danh sách. Customer không đăng nhập lúc trạng thái thay đổi thì xem trạng thái mới ở FR-25 đến FR-28.]
