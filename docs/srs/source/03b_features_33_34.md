## 3.3 Hoàn hàng

### 3.3.1 Mô tả và độ ưu tiên

Mục này mô tả chức năng "Hoàn hàng" theo Phụ lục B, khác với "Trả lại" ở mục 3.4.2 (xem Phụ lục B). Customer gửi yêu cầu hoàn hàng cho đơn của mình ở trạng thái "Đã giao" (xem BR-02), trong thời hạn yêu cầu hoàn hàng (xem BR-03), kèm một lý do (xem BR-04). Admin chấp nhận hoặc từ chối yêu cầu, rồi ghi nhận "Hoàn tất" cho yêu cầu đã chấp nhận (xem Hình A.2). Chấp nhận yêu cầu có lý do thuộc BR-05 là ngả thứ hai phát hiện hỏng hoặc thất lạc (xem 3.4). Hệ thống không xử lý tiền (xem BR-07). Độ ưu tiên = Cao.

### 3.3.2 Use Case

```uc
Mã và tên: | UC-05 Yêu cầu hoàn hàng
Người tạo: | TV1 | Ngày tạo: | 31/10/2026
Tác nhân chính: | Customer | Tác nhân phụ: | Không có
Mô tả: | Customer chọn một đơn hàng đã giao của mình, chọn lý do hoàn hàng và gửi yêu cầu hoàn hàng. Hệ thống lưu yêu cầu với trạng thái "Chờ duyệt" để Admin duyệt (xem UC-06). Customer xem được trạng thái các yêu cầu hoàn hàng mình đã gửi.
Điều kiện kích hoạt: | Customer chọn gửi yêu cầu hoàn hàng cho một đơn hàng của mình, hoặc chọn xem các yêu cầu hoàn hàng đã gửi.
Tiền điều kiện: | PRE-1. Người dùng đã đăng nhập với vai trò Customer.
Hậu điều kiện: | POST-1. Yêu cầu hoàn hàng được lưu với trạng thái "Chờ duyệt" và thời điểm gửi (xem Hình A.2).<br>POST-2. Trạng thái đơn hàng không đổi (xem Hình A.2).
Luồng chính: | 5.0 Gửi yêu cầu hoàn hàng<br>1. Customer chọn một đơn hàng do chính mình tạo và chọn gửi yêu cầu hoàn hàng (xem SEC-3, 5.1).<br>2. Hệ thống kiểm tra đơn đang ở trạng thái "Đã giao" (xem 5.0.E1), còn trong thời hạn yêu cầu hoàn hàng (xem 5.0.E2) và chưa có yêu cầu hoàn hàng nào (xem 5.0.E4).<br>3. Hệ thống hiển thị danh sách lý do hoàn hàng (xem BR-04).<br>4. Customer chọn một lý do, nhập mô tả nếu chọn lý do "Khác", rồi gửi yêu cầu (xem 5.0.E3).<br>5. Hệ thống lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình A.2).
Luồng thay thế: | 5.1 Xem trạng thái yêu cầu hoàn hàng<br>1. Thay vì bước 1 của luồng chính, Customer chọn xem các yêu cầu hoàn hàng đã gửi.<br>2. Hệ thống hiển thị trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối" (xem SEC-2, Hình A.2).<br>3. Hệ thống kết thúc UC.
Ngoại lệ: | 5.0.E1 Đơn chưa ở trạng thái "Đã giao"<br>1. Hệ thống báo Customer chỉ được yêu cầu hoàn hàng cho đơn ở trạng thái "Đã giao" (xem BR-02). Với đơn ở trạng thái "Đã hoàn về người bán", "Hư hỏng" hoặc "Thất lạc", hệ thống không hiển thị lựa chọn gửi yêu cầu hoàn hàng, nên Customer không đến được bước này qua giao diện; nếu yêu cầu vẫn được gửi thẳng tới hệ thống thì hệ thống từ chối và không lưu yêu cầu.<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>5.0.E2 Quá thời hạn yêu cầu hoàn hàng<br>1. Hệ thống báo Customer đơn đã quá thời hạn yêu cầu hoàn hàng (xem BR-03).<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>5.0.E3 Chưa chọn lý do hoàn hàng, hoặc chọn "Khác" mà chưa nhập mô tả<br>1. Hệ thống báo Customer phải chọn một lý do hoàn hàng, và phải nhập mô tả nếu chọn lý do "Khác" (xem BR-04, Return.Request.Reason).<br>2a. Nếu Customer chọn lý do hoặc nhập mô tả, thì quay lại bước 4 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>5.0.E4 Đơn đã có yêu cầu hoàn hàng<br>1. Hệ thống báo Customer mỗi đơn hàng chỉ được gửi một yêu cầu hoàn hàng (xem Return.Request.Eligible).<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.
Độ ưu tiên: | Cao
Tần suất sử dụng: | Chưa có số liệu
Quy tắc nghiệp vụ: | BR-02, BR-03, BR-04
Thông tin khác: | Mỗi đơn hàng chỉ được gửi tối đa một yêu cầu hoàn hàng (xem 5.0.E4).<br>Hệ thống không xử lý tiền (xem BR-07).<br>Khi Admin chấp nhận yêu cầu có lý do thuộc BR-05, trạng thái đơn đổi theo UC-06 (xem Hình A.2).<br>Khi đơn không thỏa nhiều điều kiện ở bước 2 của luồng chính cùng lúc, hệ thống chỉ báo ngoại lệ đầu tiên theo thứ tự kiểm: trạng thái (xem 5.0.E1), rồi thời hạn (xem 5.0.E2), rồi đã có yêu cầu (xem 5.0.E4).
Giả định: | Không có
```

```uc
Mã và tên: | UC-06 Duyệt / từ chối yêu cầu hoàn hàng
Người tạo: | TV1 | Ngày tạo: | 31/10/2026
Tác nhân chính: | Admin | Tác nhân phụ: | Không có
Mô tả: | Admin xem các yêu cầu hoàn hàng đang chờ duyệt, chấp nhận hoặc từ chối từng yêu cầu. Với yêu cầu đã chấp nhận, Admin ghi nhận "Hoàn tất" khi việc hoàn hàng xong (xem Hình A.2). Hệ thống chỉ ghi nhận, không xử lý tiền (xem BR-07).
Điều kiện kích hoạt: | Admin chọn xử lý yêu cầu hoàn hàng.
Tiền điều kiện: | PRE-1. Người dùng đã đăng nhập với vai trò Admin.
Hậu điều kiện: | POST-1. Yêu cầu hoàn hàng ở trạng thái "Đã chấp nhận", "Bị từ chối" hoặc "Hoàn tất" (xem Hình A.2).<br>POST-2. Nếu yêu cầu được chấp nhận với lý do thuộc BR-05, đơn hàng ở trạng thái "Hư hỏng" hoặc "Thất lạc" (xem Hình A.2).
Luồng chính: | 6.0 Chấp nhận yêu cầu hoàn hàng<br>1. Hệ thống hiển thị danh sách yêu cầu ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng (xem Return.Review.List).<br>2. Admin chọn một yêu cầu ở trạng thái "Chờ duyệt" và chấp nhận yêu cầu đó (xem 6.1, 6.0.E1).<br>3. Hệ thống chuyển yêu cầu sang "Đã chấp nhận" (R2, xem Hình A.2).<br>4. Nếu lý do hoàn hàng thuộc BR-05, hệ thống chuyển đơn hàng từ "Đã giao" sang "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 (xem Hình A.2).
Luồng thay thế: | 6.1 Từ chối yêu cầu<br>1. Tại bước 2 của luồng chính, Admin chọn từ chối yêu cầu và nhập lý do từ chối.<br>2. Hệ thống chuyển yêu cầu sang "Bị từ chối" (R3, xem Hình A.2) và lưu lý do từ chối (xem Return.Review.Reject).<br>3. Trạng thái đơn hàng không đổi (xem Hình A.2).<br>6.2 Ghi nhận hoàn tất<br>1. Tại bước 2 của luồng chính, Admin chọn một yêu cầu ở trạng thái "Đã chấp nhận" và ghi nhận hoàn tất.<br>2. Hệ thống chuyển yêu cầu sang "Hoàn tất" (R4, xem Hình A.2), không xử lý tiền (xem BR-07).
Ngoại lệ: | 6.0.E1 Yêu cầu không còn ở trạng thái "Chờ duyệt" (xem BR-01, Return.Review.Valid)
Độ ưu tiên: | Cao
Quy tắc nghiệp vụ: | BR-01, BR-05, BR-07
Thông tin khác: | Chấp nhận yêu cầu có lý do thuộc BR-05 là ngả người mua phát hiện hỏng hoặc thất lạc (xem 3.4).<br>Mỗi lần đổi trạng thái đơn được ghi vào lịch sử trạng thái (xem Track.Update.History).
```

### 3.3.3 Yêu cầu chức năng

```fr
Return.Request: Customer gửi yêu cầu hoàn hàng (UC-05; quyền: xem SEC-3)
.Eligible: Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng với đơn đang ở trạng thái "Đã giao" (xem BR-02) và chưa có yêu cầu hoàn hàng nào.
.Window: Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng khi còn trong thời hạn yêu cầu hoàn hàng (xem BR-03).
.Reason: Hệ thống phải bắt buộc Customer chọn một lý do hoàn hàng từ danh sách ở BR-04, và nhập mô tả lý do khi chọn lý do "Khác", trước khi gửi yêu cầu. Với lý do không phải "Khác", mô tả lý do không bắt buộc; nếu Customer có nhập, hệ thống phải lưu mô tả đó.
.Store: Hệ thống phải lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình A.2). Nếu request gửi yêu cầu kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó.

Return.View: Customer xem yêu cầu hoàn hàng (UC-05, luồng 5.1)
.Status: Hệ thống phải hiển thị cho Customer trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer đó gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối".

Return.Review: Admin duyệt / từ chối yêu cầu hoàn hàng (UC-06)
.List: Hệ thống phải hiển thị cho Admin danh sách yêu cầu hoàn hàng ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng của mỗi yêu cầu.
.Approve: Hệ thống phải chuyển yêu cầu sang trạng thái "Đã chấp nhận" khi Admin chấp nhận yêu cầu đó (R2, xem Hình A.2).
.Reject: Hệ thống phải chuyển yêu cầu sang trạng thái "Bị từ chối" khi Admin từ chối yêu cầu đó (R3, xem Hình A.2), chỉ khi Admin đã nhập lý do từ chối.
.OrderStatus: Hệ thống phải chuyển đơn hàng sang trạng thái "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 khi Admin chấp nhận yêu cầu có lý do thuộc BR-05 (xem Hình A.2).
.Complete: Hệ thống phải cho Admin ghi nhận "Hoàn tất" cho yêu cầu ở trạng thái "Đã chấp nhận" (R4, xem Hình A.2) mà không xử lý tiền (xem BR-07).
.Valid: Hệ thống phải từ chối mọi thao tác chuyển trạng thái yêu cầu hoàn hàng không có trên Hình A.2 và báo lý do (xem BR-01).
```

## 3.4 Xử lý ngoại lệ

Đề bài yêu cầu xử lý 3 ngoại lệ: hàng hỏng, trả lại và thất lạc. Mục 3.4.1 mô tả việc Shipper báo sự cố khi giao hàng; mục 3.4.2 mô tả việc Admin xử lý sự cố và trả lại hàng. Hỏng và thất lạc còn được phát hiện qua yêu cầu hoàn hàng của Customer (xem 3.3, BR-05); hai ngả dẫn về cùng trạng thái "Hư hỏng" hoặc "Thất lạc" (xem Hình A.2).

### 3.4.1 Báo sự cố khi giao hàng

#### 3.4.1.1 Mô tả và độ ưu tiên

Shipper báo sự cố khi đơn đang ở trạng thái "Đang giao" (xem Hình A.2). Các bước báo sự cố nằm ở ngoại lệ của UC-03 (mục 3.2.2): 3.0.E1 Hàng bị hỏng khi giao, 3.0.E2 Giao không thành công, 3.0.E3 Hàng thất lạc; mục này không viết lại. Báo sự cố khi đơn ở trạng thái khác nằm ngoài phạm vi phiên bản này (xem 1.3). Độ ưu tiên = Cao.

#### 3.4.1.2 Yêu cầu chức năng

```fr
Issue.Report: Shipper báo sự cố khi giao hàng (UC-03, xem 3.0.E1, 3.0.E2, 3.0.E3)
.Type: Hệ thống phải cho Shipper chọn một trong các loại sự cố "Hàng hỏng", "Giao không thành công", "Thất lạc" cho đơn ở trạng thái "Đang giao".
.Store: Hệ thống phải lưu mỗi sự cố gồm đơn hàng, loại sự cố, người báo và thời điểm báo.
.Status: Hệ thống phải chuyển đơn sang trạng thái tương ứng với loại sự cố: "Hàng hỏng" sang "Hư hỏng" (T9), "Giao không thành công" sang "Giao không thành công" (T5), "Thất lạc" sang "Thất lạc" (T10) (xem Hình A.2).
```

### 3.4.2 Xử lý sự cố và trả lại hàng

#### 3.4.2.1 Mô tả và độ ưu tiên

Admin xử lý các sự cố Shipper đã báo ở mục 3.4.1, gồm cả ngoại lệ "Trả lại" (xem Phụ lục B). Đơn giao không thành công chưa đạt giới hạn ở BR-06 thì Shipper giao lại (xem luồng 3.1 của UC-03). Đạt giới hạn thì Admin chuyển đơn sang "Đang hoàn hàng", và khi đã nhận lại hàng thì xác nhận để đơn sang "Đã hoàn về người bán" (xem Hình A.2). Admin cũng xác nhận được thất lạc với đơn "Đang giao", và ghi kết quả xử lý cho từng sự cố mà không xử lý tiền (xem BR-07). Độ ưu tiên = Cao.

#### 3.4.2.2 Use Case

```uc
Mã và tên: | UC-07 Xử lý sự cố
Người tạo: | TV1 | Ngày tạo: | 31/10/2026
Tác nhân chính: | Admin | Tác nhân phụ: | Không có
Mô tả: | Admin xử lý các sự cố đã được ghi khi giao hàng (xem 3.0.E1, 3.0.E2, 3.0.E3 của UC-03 và luồng 7.1). Admin chuyển đơn giao không thành công sang "Đang hoàn hàng", xác nhận hàng đã hoàn về người bán, xác nhận thất lạc và ghi kết quả xử lý (xem Hình A.2).
Điều kiện kích hoạt: | Có sự cố chưa có kết quả xử lý; hoặc Admin phát hiện một đơn ở trạng thái "Đang giao" bị thất lạc; hoặc Admin đã nhận lại hàng của một đơn ở trạng thái "Đang hoàn hàng".
Tiền điều kiện: | PRE-1. Người dùng đã đăng nhập với vai trò Admin.
Hậu điều kiện: | POST-1. Sự cố có kết quả xử lý (xem BR-07).<br>POST-2. Đơn trả lại ở trạng thái "Đang hoàn hàng" hoặc "Đã hoàn về người bán"; đơn được Admin xác nhận thất lạc ở trạng thái "Thất lạc" (xem Hình A.2).
Luồng chính: | 7.0 Xử lý sự cố<br>1. Hệ thống hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý (xem Issue.Resolve.List).<br>2. Admin chọn một sự cố.<br>3. Hệ thống kiểm tra loại sự cố, trạng thái đơn và số lần giao không thành công của đơn (xem BR-06).<br>3a. Nếu sự cố thuộc loại "Giao không thành công" (xem 3.0.E2), đơn đang ở trạng thái "Giao không thành công" và số lần giao không thành công đã đạt giới hạn ở BR-06, thì sang bước 4.<br>3b. Ngược lại (chưa đạt giới hạn, sự cố khác loại, hoặc đơn không còn ở "Giao không thành công"), thì sang bước 5. Admin yêu cầu chuyển trả lại khi chưa đạt giới hạn: xem 7.0.E1.<br>4. Khi đã đạt giới hạn, Admin phải chuyển đơn sang trả lại trước khi ghi kết quả (xem BR-06, Issue.Resolve.Result); hệ thống chuyển đơn sang "Đang hoàn hàng" (T7, xem Hình A.2).<br>5. Admin ghi kết quả xử lý của sự cố (bắt buộc, xem Issue.Resolve.Result); hệ thống lưu kết quả, chỉ ghi nhận, không xử lý tiền (xem BR-07). Sự cố không còn trong danh sách ở bước 1.
Luồng thay thế: | 7.1 Admin xác nhận thất lạc<br>1. Thay vì bước 2 của luồng chính, Admin chọn một đơn ở trạng thái "Đang giao" trong danh sách đơn hàng (xem Track.Admin.List) và xác nhận thất lạc.<br>2. Hệ thống ghi sự cố loại "Thất lạc" với người báo là Admin.<br>3. Hệ thống chuyển đơn sang "Thất lạc" (T10, xem Hình A.2).<br>4. Quay lại bước 1 của luồng chính.<br>7.2 Admin xác nhận đã nhận lại hàng<br>1. Thay vì bước 1 của luồng chính, Admin chọn một đơn ở trạng thái "Đang hoàn hàng" trong danh sách đơn hàng (xem Track.Admin.List).<br>2. Khi đã nhận lại hàng, Admin xác nhận.<br>3. Hệ thống chuyển đơn sang "Đã hoàn về người bán" (T8, xem Hình A.2).<br>4. Hệ thống kết thúc UC.
Ngoại lệ: | 7.0.E1 Admin yêu cầu chuyển trả lại khi chưa đạt số lần giao không thành công ở BR-06 (xem Issue.Resolve.Return, Track.Update.Valid)
Độ ưu tiên: | Cao
Quy tắc nghiệp vụ: | BR-01, BR-06, BR-07
Thông tin khác: | Trạng thái đơn đã đổi ngay khi sự cố được ghi (xem Issue.Report.Status, Issue.Resolve.LostStatus); luồng 7.0 chỉ đổi trạng thái đơn ở bước 4 (T7).<br>Bốn ý của ngoại lệ "Trả lại" nằm ở 3.0.E2 của UC-03; UC này là phần Admin xử lý (T7 ở luồng 7.0, T8 ở luồng 7.2).<br>Mỗi lần đổi trạng thái đơn được ghi vào lịch sử trạng thái (xem Track.Update.History).
```

#### 3.4.2.3 Yêu cầu chức năng

```fr
Issue.Resolve: Admin xử lý sự cố (UC-07)
.List: Hệ thống phải hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý.
.Return: Hệ thống phải cho Admin chuyển đơn từ trạng thái "Giao không thành công" sang "Đang hoàn hàng" (T7, xem Hình A.2) chỉ khi số lần giao không thành công của đơn đạt giới hạn ở BR-06.
.Returned: Hệ thống phải cho Admin xác nhận đã nhận lại hàng và chuyển đơn từ trạng thái "Đang hoàn hàng" sang "Đã hoàn về người bán" (T8, xem Hình A.2). Nếu Admin không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì.
.Lost: Hệ thống phải cho Admin xác nhận thất lạc một đơn ở trạng thái "Đang giao".
.LostStore: Hệ thống phải ghi sự cố loại "Thất lạc" với người báo là Admin khi Admin xác nhận thất lạc.
.LostStatus: Hệ thống phải chuyển đơn sang "Thất lạc" (T10, xem Hình A.2) khi Admin xác nhận thất lạc.
.Result: Hệ thống phải cho Admin ghi kết quả xử lý của một sự cố, trừ mọi sự cố "Giao không thành công" của đơn đã đạt giới hạn ở BR-06 mà đơn chưa sang "Đang hoàn hàng"; kết quả bắt buộc nhập và không được rỗng; kết quả chỉ được ghi nhận, không xử lý tiền (xem BR-07). Mỗi sự cố chỉ được ghi kết quả một lần.
```

## 3.5 Tài khoản

### 3.5.1 Mô tả và độ ưu tiên

Customer tự đăng ký tài khoản (xem AS-2); mọi người dùng đăng nhập trước khi thực hiện các Use Case (xem PRE-1, SEC-1). Mục này không phải một tính năng của đề bài (xem 1.3) mà là phần mọi tính năng đều cần; mục tương ứng các dòng A19, A20, A21 của backlog [2]. Đăng xuất là SEC-9. Độ ưu tiên = Cao.

### 3.5.2 Yêu cầu chức năng

```fr
Account.Register: Customer đăng ký tài khoản
.Fields: Hệ thống phải cho người chưa có tài khoản đăng ký tài khoản Customer bằng họ tên, email, mật khẩu và số điện thoại.
.Required: Hệ thống phải kiểm tra đủ bốn trường và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu.
.Email: Hệ thống phải kiểm tra email, sau khi bỏ khoảng trắng hai đầu như ở Account.Register.Unique, theo định nghĩa "valid e-mail address" của chuẩn HTML (xem S9 ở mục 1.4).
.Unique: Hệ thống phải từ chối đăng ký khi email đã thuộc một tài khoản khác và báo lý do; email được so khớp sau khi bỏ khoảng trắng hai đầu và không phân biệt chữ hoa, chữ thường.
.Password: Hệ thống phải kiểm tra mật khẩu dài từ 8 đến 64 ký tự (cách đếm: xem 4.2) và chỉ ra khi mật khẩu sai độ dài.
.Phone: Hệ thống phải kiểm tra số điện thoại theo quy tắc ở Order.Create.Phone.
.Role: Hệ thống phải gán vai trò Customer cho mọi tài khoản được tạo qua đăng ký (xem AS-2). Nếu request đăng ký gửi kèm trường vai trò, hệ thống phải bỏ qua trường đó và vẫn gán vai trò Customer.

Account.Login: Người dùng đăng nhập
.Credentials: Hệ thống phải cho người dùng đăng nhập bằng email và mật khẩu; email được so khớp như ở Account.Register.Unique; mật khẩu được chuẩn hóa như ở SEC-10 và so khớp có phân biệt chữ hoa, chữ thường.
.Fail: Hệ thống phải báo đăng nhập không thành công theo SEC-11 khi email hoặc mật khẩu không đúng. Khi email hoặc mật khẩu để trống, hệ thống phải chỉ ra trường còn thiếu.
```
