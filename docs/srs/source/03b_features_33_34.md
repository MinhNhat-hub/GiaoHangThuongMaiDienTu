## 3.3 FE-3: Hoàn hàng

### 3.3.1 Description and Priority

Mục này mô tả chức năng "Hoàn hàng" theo Phụ lục B, khác với "Trả lại" ở mục 3.4.2 (xem Phụ lục B). Customer gửi yêu cầu hoàn hàng cho đơn của mình ở trạng thái "Đã giao" (xem BR-02), trong thời hạn yêu cầu hoàn hàng (xem BR-03), kèm một lý do (xem BR-04). Admin chấp nhận hoặc từ chối yêu cầu, rồi ghi nhận "Hoàn tất" cho yêu cầu đã chấp nhận (xem Hình A.2). Chấp nhận yêu cầu có lý do thuộc BR-05 là ngả thứ hai phát hiện hỏng hoặc thất lạc (xem 3.4). Hệ thống không xử lý tiền (xem BR-07).

Priority: Cao.

Related Use Cases: UC-05, UC-06 (xem [18]).

### 3.3.2 Functional Requirements

```fr
Return.Request: Customer gửi yêu cầu hoàn hàng (UC-05; quyền: xem SEC-3; FR-30 đến FR-33)
.Eligible (FR-30): Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng với đơn đang ở trạng thái "Đã giao" (xem BR-02) và chưa có yêu cầu hoàn hàng nào.
.Window (FR-31): Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng khi còn trong thời hạn yêu cầu hoàn hàng (xem BR-03).
.Reason (FR-32): Hệ thống phải bắt buộc Customer chọn một lý do hoàn hàng từ danh sách ở BR-04, và nhập mô tả lý do khi chọn lý do "Khác", trước khi gửi yêu cầu. Với lý do không phải "Khác", mô tả lý do không bắt buộc; nếu Customer có nhập, hệ thống phải lưu mô tả đó.
.Store (FR-33): Hệ thống phải lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình A.2). Nếu request gửi yêu cầu kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó.

Return.View: Customer xem yêu cầu hoàn hàng (UC-05, luồng 5.1; FR-34)
.Status (FR-34): Hệ thống phải hiển thị cho Customer trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer đó gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối".

Return.Review: Admin duyệt / từ chối yêu cầu hoàn hàng (UC-06; FR-35 đến FR-40)
.List (FR-35): Hệ thống phải hiển thị cho Admin danh sách yêu cầu hoàn hàng ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng của mỗi yêu cầu.
.Approve (FR-36): Hệ thống phải chuyển yêu cầu sang trạng thái "Đã chấp nhận" khi Admin chấp nhận yêu cầu đó (R2, xem Hình A.2).
.Reject (FR-37): Hệ thống phải chuyển yêu cầu sang trạng thái "Bị từ chối" khi Admin từ chối yêu cầu đó (R3, xem Hình A.2), chỉ khi Admin đã nhập lý do từ chối.
.OrderStatus (FR-38): Hệ thống phải chuyển đơn hàng sang trạng thái "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 khi Admin chấp nhận yêu cầu có lý do thuộc BR-05 (xem Hình A.2).
.Complete (FR-39): Hệ thống phải cho Admin ghi nhận "Hoàn tất" cho yêu cầu ở trạng thái "Đã chấp nhận" (R4, xem Hình A.2) mà không xử lý tiền (xem BR-07).
.Valid (FR-40): Hệ thống phải từ chối mọi thao tác chuyển trạng thái yêu cầu hoàn hàng không có trên Hình A.2 và báo lý do (xem BR-01).
```

## 3.4 FE-4: Xử lý ngoại lệ

Đề bài yêu cầu xử lý 3 ngoại lệ: hàng hỏng, trả lại và thất lạc. Mục 3.4.1 mô tả việc Shipper báo sự cố khi giao hàng; mục 3.4.2 mô tả việc Admin xử lý sự cố và trả lại hàng. Hỏng và thất lạc còn được phát hiện qua yêu cầu hoàn hàng của Customer (xem 3.3, BR-05); hai ngả dẫn về cùng trạng thái "Hư hỏng" hoặc "Thất lạc" (xem Hình A.2).

### 3.4.1 Report Delivery Issues

#### 3.4.1.1 Description and Priority

Shipper báo sự cố khi đơn đang ở trạng thái "Đang giao" (xem Hình A.2). Các bước báo sự cố nằm ở ngoại lệ của UC-03 (xem [18]): 3.0.E1 Hàng bị hỏng khi giao, 3.0.E2 Giao không thành công, 3.0.E3 Hàng thất lạc; mục này không viết lại. Báo sự cố khi đơn ở trạng thái khác nằm ngoài phạm vi phiên bản này (xem 1.3).

Priority: Cao.

Related Use Cases: UC-03 (ngoại lệ 3.0.E1, 3.0.E2, 3.0.E3) (xem [18]).

#### 3.4.1.2 Functional Requirements

```fr
Issue.Report: Shipper báo sự cố khi giao hàng (UC-03, xem 3.0.E1, 3.0.E2, 3.0.E3; FR-41 đến FR-43)
.Type (FR-41): Hệ thống phải cho Shipper chọn một trong các loại sự cố "Hàng hỏng", "Giao không thành công", "Thất lạc" cho đơn ở trạng thái "Đang giao".
.Store (FR-42): Hệ thống phải lưu mỗi sự cố gồm đơn hàng, loại sự cố, người báo và thời điểm báo.
.Status (FR-43): Hệ thống phải chuyển đơn sang trạng thái tương ứng với loại sự cố: "Hàng hỏng" sang "Hư hỏng" (T9), "Giao không thành công" sang "Giao không thành công" (T5), "Thất lạc" sang "Thất lạc" (T10) (xem Hình A.2).
```

### 3.4.2 Resolve Issues and Return Goods

#### 3.4.2.1 Description and Priority

Admin xử lý các sự cố Shipper đã báo ở mục 3.4.1, gồm cả ngoại lệ "Trả lại" (xem Phụ lục B). Đơn giao không thành công chưa đạt giới hạn ở BR-06 thì Shipper giao lại (xem luồng 3.1 của UC-03). Đạt giới hạn thì Admin chuyển đơn sang "Đang hoàn hàng", và khi đã nhận lại hàng thì xác nhận để đơn sang "Đã hoàn về người bán" (xem Hình A.2). Admin cũng xác nhận được thất lạc với đơn "Đang giao", và ghi kết quả xử lý cho từng sự cố mà không xử lý tiền (xem BR-07).

Priority: Cao.

Related Use Cases: UC-07 (xem [18]).

#### 3.4.2.2 Functional Requirements

```fr
Issue.Resolve: Admin xử lý sự cố (UC-07; FR-44 đến FR-50)
.List (FR-44): Hệ thống phải hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý.
.Return (FR-45): Hệ thống phải cho Admin chuyển đơn từ trạng thái "Giao không thành công" sang "Đang hoàn hàng" (T7, xem Hình A.2) chỉ khi số lần giao không thành công của đơn đạt giới hạn ở BR-06.
.Returned (FR-46): Hệ thống phải cho Admin xác nhận đã nhận lại hàng và chuyển đơn từ trạng thái "Đang hoàn hàng" sang "Đã hoàn về người bán" (T8, xem Hình A.2). Nếu Admin không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì.
.Lost (FR-47): Hệ thống phải cho Admin xác nhận thất lạc một đơn ở trạng thái "Đang giao".
.LostStore (FR-48): Hệ thống phải ghi sự cố loại "Thất lạc" với người báo là Admin khi Admin xác nhận thất lạc.
.LostStatus (FR-49): Hệ thống phải chuyển đơn sang "Thất lạc" (T10, xem Hình A.2) khi Admin xác nhận thất lạc.
.Result (FR-50): Hệ thống phải cho Admin ghi kết quả xử lý của một sự cố, trừ mọi sự cố "Giao không thành công" của đơn đã đạt giới hạn ở BR-06 mà đơn chưa sang "Đang hoàn hàng"; kết quả bắt buộc nhập và không được rỗng; kết quả chỉ được ghi nhận, không xử lý tiền (xem BR-07). Mỗi sự cố chỉ được ghi kết quả một lần.
```

## 3.5 Account

### 3.5.1 Description and Priority

Customer tự đăng ký tài khoản (xem AS-2); mọi người dùng đăng nhập trước khi thực hiện các Use Case (xem PRE-1, SEC-1). Mục này không phải một tính năng của đề bài (xem 1.3) mà là phần mọi tính năng đều cần; mục tương ứng các dòng A19, A20, A21 của backlog [2]. Đăng xuất là SEC-9.

Priority: Cao.

### 3.5.2 Functional Requirements

```fr
Account.Register: Customer đăng ký tài khoản (FR-51 đến FR-57)
.Fields (FR-51): Hệ thống phải cho người chưa có tài khoản đăng ký tài khoản Customer bằng họ tên, email, mật khẩu và số điện thoại.
.Required (FR-52): Hệ thống phải kiểm tra đủ bốn trường và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu.
.Email (FR-53): Hệ thống phải kiểm tra email, sau khi bỏ khoảng trắng hai đầu như ở FR-54, theo định nghĩa "valid e-mail address" của chuẩn HTML (xem S9 ở mục 1.4).
.Unique (FR-54): Hệ thống phải từ chối đăng ký khi email đã thuộc một tài khoản khác và báo lý do; email được so khớp sau khi bỏ khoảng trắng hai đầu và không phân biệt chữ hoa, chữ thường.
.Password (FR-55): Hệ thống phải kiểm tra mật khẩu dài từ 8 đến 64 ký tự (cách đếm: xem 4.2) và chỉ ra khi mật khẩu sai độ dài.
.Phone (FR-56): Hệ thống phải kiểm tra số điện thoại theo quy tắc ở FR-4.
.Role (FR-57): Hệ thống phải gán vai trò Customer cho mọi tài khoản được tạo qua đăng ký (xem AS-2). Nếu request đăng ký gửi kèm trường vai trò, hệ thống phải bỏ qua trường đó và vẫn gán vai trò Customer.

Account.Login: Người dùng đăng nhập (FR-58, FR-59)
.Credentials (FR-58): Hệ thống phải cho người dùng đăng nhập bằng email và mật khẩu; email được so khớp như ở FR-54; mật khẩu được chuẩn hóa như ở SEC-10 và so khớp có phân biệt chữ hoa, chữ thường.
.Fail (FR-59): Hệ thống phải báo đăng nhập không thành công theo SEC-11 khi email hoặc mật khẩu không đúng. Khi email hoặc mật khẩu để trống, hệ thống phải chỉ ra trường còn thiếu.
```
