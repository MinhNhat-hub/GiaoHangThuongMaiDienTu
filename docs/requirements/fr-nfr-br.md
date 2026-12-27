# Yêu cầu chức năng, Yêu cầu phi chức năng và Quy tắc nghiệp vụ cho Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử, phiên bản 1.0

Phiên bản 1.1

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

27/12/2026

## Lịch sử sửa đổi

| **Tên** | **Ngày** | **Lý do thay đổi** | **Phiên bản** |
|---|---|---|---|
| TV1 | 27/12/2026 | Bản nháp đầu tiên, lập từ SRS phiên bản 1.2 | 1.0 nháp 1 |
| TV1 | 27/12/2026 | Chốt phiên bản 1.0 sau khi nhóm duyệt PR #144 | 1.0 |
| TV1 | 27/12/2026 | Lập lại theo SRS 1.3: FR-13, UI-1, tên cột ở DI-2, tiêu đề cột bảng quy tắc nghiệp vụ và số hình | 1.1 |

## 1 Yêu cầu chức năng

Số mục, Hình, mã nguồn S1–S13 và các mã không có ở đây xem trong `docs/requirements/srs.md`, phiên bản 1.3.

### 1.1 Tạo đơn hàng

**Customer tạo đơn hàng (FR-1 đến FR-7)**
- **FR-1:** Hệ thống phải cho Customer chọn một hoặc nhiều sản phẩm từ danh sách sản phẩm của cửa hàng (xem AS-3), mỗi sản phẩm một dòng và không có hai dòng cùng một sản phẩm. Khi có hai dòng cùng một sản phẩm, hệ thống phải từ chối và chỉ ra dòng trùng.
- **FR-2:** Hệ thống phải cho Customer nhập số lượng cho mỗi sản phẩm đã chọn, là số nguyên lớn hơn hoặc bằng 1.
- **FR-3:** Hệ thống phải cho Customer nhập tên người nhận.
- **FR-4:** Hệ thống phải cho Customer nhập số điện thoại người nhận, gồm đúng 10 chữ số và bắt đầu bằng chữ số 0, sau khi bỏ khoảng trắng hai đầu.
- **FR-5:** Hệ thống phải cho Customer nhập địa chỉ giao dưới dạng một chuỗi văn bản tự do.
- **FR-6:** Hệ thống phải kiểm tra Customer đã nhập đủ các trường bắt buộc (ít nhất một dòng sản phẩm, số lượng của mỗi dòng, tên người nhận, số điện thoại người nhận, địa chỉ giao) và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu.
- **FR-7:** Hệ thống phải kiểm tra định dạng của số lượng và số điện thoại người nhận theo FR-2, FR-4 và chỉ ra trường sai định dạng.

**Xác nhận đơn (FR-8, FR-9)**
- **FR-8:** Hệ thống phải hiển thị lại sản phẩm, số lượng, người nhận và địa chỉ giao trước khi lưu đơn.
- **FR-9:** Hệ thống phải yêu cầu Customer chọn xác nhận đơn, sửa đơn (xem luồng 1.1 của UC-01) hoặc hủy thao tác tạo đơn.

**Khi Customer xác nhận đơn, hệ thống phải làm các bước sau như 1 giao dịch (FR-10 đến FR-12; FR-13, FR-14 khi có lỗi)**
- **FR-10:** Hệ thống phải gán mã đơn hàng duy nhất và lưu đơn với trạng thái "Chờ xác nhận" (T1, xem Hình 3). Nếu request tạo đơn gửi kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó.
- **FR-11:** Hệ thống phải ghi bản ghi đầu tiên vào lịch sử trạng thái của đơn (xem FR-24).
- **FR-12:** Hệ thống phải hiển thị thông báo tạo đơn thành công kèm mã đơn hàng. Nếu đơn đã lưu mà trình duyệt không hiển thị được thông báo, hệ thống phải giữ đơn.
- **FR-13:** Hệ thống phải hoàn tác (rollback) giao dịch nếu một bước bất kỳ của FR-10 đến FR-12 lỗi trước khi server trả kết quả.
- **FR-14:** Hệ thống phải báo Customer tạo đơn không thành công kèm lý do khi FR-13 xảy ra.

### 1.2 Theo dõi tình trạng vận chuyển

**Admin tạo vận đơn và phân công đơn cho Shipper (UC-02; FR-15 đến FR-18)**
- **FR-15:** Hệ thống phải hiển thị cho Admin danh sách đơn ở trạng thái "Chờ xác nhận".
- **FR-16:** Hệ thống phải tạo vận đơn có mã vận đơn duy nhất cho đơn Admin chọn.
- **FR-17:** Hệ thống phải cho Admin chọn một Shipper để phân công cho đơn. Khi Admin lưu phân công mà chưa chọn Shipper, hệ thống phải từ chối và chỉ ra phải chọn Shipper.
- **FR-18:** Hệ thống phải chuyển đơn sang trạng thái "Chờ lấy hàng" (xem Hình 3) khi Admin lưu phân công.

**Shipper cập nhật trạng thái giao hàng (UC-03; FR-19 đến FR-24)**
- **FR-19:** Hệ thống phải hiển thị cho Shipper danh sách đơn được phân công cho chính Shipper đó.
- **FR-20:** Hệ thống phải chỉ cho Shipper chọn trạng thái kế tiếp của đơn theo các bước chuyển T3, T4, T6 trên Hình 3 (xem BR-01, BR-06).
- **FR-21:** Hệ thống phải yêu cầu Shipper xác nhận trước khi lưu trạng thái mới. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì.
- **FR-22:** Hệ thống phải chuyển đơn sang trạng thái Shipper đã chọn (T3, T4, T6, xem Hình 3) khi Shipper xác nhận.
- **FR-23:** Hệ thống phải từ chối mọi thao tác chuyển trạng thái đơn hàng không có trên Hình 3 và báo lý do (xem BR-01).
- **FR-24:** Hệ thống phải lưu người đổi, thời điểm, trạng thái cũ và trạng thái mới mỗi khi trạng thái đơn thay đổi, bất kể ai thay đổi.

**Customer theo dõi đơn hàng (UC-04; FR-25 đến FR-28)**
- **FR-25:** Hệ thống phải hiển thị cho Customer danh sách đơn của chính Customer đó.
- **FR-26:** Hệ thống phải hiển thị trạng thái hiện tại của đơn được chọn.
- **FR-27:** Hệ thống phải hiển thị lịch sử trạng thái của đơn được chọn theo thứ tự thời gian, từ cũ đến mới. Mỗi bản ghi hiển thị thời điểm, trạng thái cũ và trạng thái mới; không hiển thị người đổi.
- **FR-28:** Khi đơn đã được phân công, hệ thống phải hiển thị họ tên Shipper được phân công. Hệ thống không được cung cấp email của Shipper cho Customer.

**Admin theo dõi đơn hàng (dùng ở UC-07 luồng 7.1, 7.2; xem RT-2; FR-29)**
- **FR-29:** Hệ thống phải hiển thị cho Admin danh sách đơn hàng ở mọi trạng thái, kèm trạng thái hiện tại của mỗi đơn.

### 1.3 Hoàn hàng

**Customer gửi yêu cầu hoàn hàng (UC-05; quyền: xem SEC-3; FR-30 đến FR-33)**
- **FR-30:** Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng với đơn đang ở trạng thái "Đã giao" (xem BR-02) và chưa có yêu cầu hoàn hàng nào.
- **FR-31:** Hệ thống phải chỉ cho Customer gửi yêu cầu hoàn hàng khi còn trong thời hạn yêu cầu hoàn hàng (xem BR-03).
- **FR-32:** Hệ thống phải bắt buộc Customer chọn một lý do hoàn hàng từ danh sách ở BR-04, và nhập mô tả lý do khi chọn lý do "Khác", trước khi gửi yêu cầu. Với lý do không phải "Khác", mô tả lý do không bắt buộc; nếu Customer có nhập, hệ thống phải lưu mô tả đó.
- **FR-33:** Hệ thống phải lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình 3). Nếu request gửi yêu cầu kèm trạng thái đích, hệ thống phải bỏ qua trạng thái đó.

**Customer xem yêu cầu hoàn hàng (UC-05, luồng 5.1; FR-34)**
- **FR-34:** Hệ thống phải hiển thị cho Customer trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer đó gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối".

**Admin duyệt / từ chối yêu cầu hoàn hàng (UC-06; FR-35 đến FR-40)**
- **FR-35:** Hệ thống phải hiển thị cho Admin danh sách yêu cầu hoàn hàng ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng của mỗi yêu cầu.
- **FR-36:** Hệ thống phải chuyển yêu cầu sang trạng thái "Đã chấp nhận" khi Admin chấp nhận yêu cầu đó (R2, xem Hình 3).
- **FR-37:** Hệ thống phải chuyển yêu cầu sang trạng thái "Bị từ chối" khi Admin từ chối yêu cầu đó (R3, xem Hình 3), chỉ khi Admin đã nhập lý do từ chối.
- **FR-38:** Hệ thống phải chuyển đơn hàng sang trạng thái "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 khi Admin chấp nhận yêu cầu có lý do thuộc BR-05 (xem Hình 3).
- **FR-39:** Hệ thống phải cho Admin ghi nhận "Hoàn tất" cho yêu cầu ở trạng thái "Đã chấp nhận" (R4, xem Hình 3) mà không xử lý tiền (xem BR-07).
- **FR-40:** Hệ thống phải từ chối mọi thao tác chuyển trạng thái yêu cầu hoàn hàng không có trên Hình 3 và báo lý do (xem BR-01).

### 1.4 Báo sự cố khi giao hàng

**Shipper báo sự cố khi giao hàng (UC-03, xem 3.0.E1, 3.0.E2, 3.0.E3; FR-41 đến FR-43)**
- **FR-41:** Hệ thống phải cho Shipper chọn một trong các loại sự cố "Hàng hỏng", "Giao không thành công", "Thất lạc" cho đơn ở trạng thái "Đang giao".
- **FR-42:** Hệ thống phải lưu mỗi sự cố gồm đơn hàng, loại sự cố, người báo và thời điểm báo.
- **FR-43:** Hệ thống phải chuyển đơn sang trạng thái tương ứng với loại sự cố: "Hàng hỏng" sang "Hư hỏng" (T9), "Giao không thành công" sang "Giao không thành công" (T5), "Thất lạc" sang "Thất lạc" (T10) (xem Hình 3).

### 1.5 Xử lý sự cố và trả lại hàng

**Admin xử lý sự cố (UC-07; FR-44 đến FR-50)**
- **FR-44:** Hệ thống phải hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý.
- **FR-45:** Hệ thống phải cho Admin chuyển đơn từ trạng thái "Giao không thành công" sang "Đang hoàn hàng" (T7, xem Hình 3) chỉ khi số lần giao không thành công của đơn đạt giới hạn ở BR-06.
- **FR-46:** Hệ thống phải cho Admin xác nhận đã nhận lại hàng và chuyển đơn từ trạng thái "Đang hoàn hàng" sang "Đã hoàn về người bán" (T8, xem Hình 3). Nếu Admin không đồng ý ở bước xác nhận, hệ thống phải giữ nguyên trạng thái đơn và không lưu gì.
- **FR-47:** Hệ thống phải cho Admin xác nhận thất lạc một đơn ở trạng thái "Đang giao".
- **FR-48:** Hệ thống phải ghi sự cố loại "Thất lạc" với người báo là Admin khi Admin xác nhận thất lạc.
- **FR-49:** Hệ thống phải chuyển đơn sang "Thất lạc" (T10, xem Hình 3) khi Admin xác nhận thất lạc.
- **FR-50:** Hệ thống phải cho Admin ghi kết quả xử lý của một sự cố, trừ mọi sự cố "Giao không thành công" của đơn đã đạt giới hạn ở BR-06 mà đơn chưa sang "Đang hoàn hàng"; kết quả bắt buộc nhập và không được rỗng; kết quả chỉ được ghi nhận, không xử lý tiền (xem BR-07). Mỗi sự cố chỉ được ghi kết quả một lần.

### 1.6 Tài khoản

**Customer đăng ký tài khoản (FR-51 đến FR-57)**
- **FR-51:** Hệ thống phải cho người chưa có tài khoản đăng ký tài khoản Customer bằng họ tên, email, mật khẩu và số điện thoại.
- **FR-52:** Hệ thống phải kiểm tra đủ bốn trường và chỉ ra tất cả các trường còn thiếu; trường chỉ gồm khoảng trắng được coi là còn thiếu.
- **FR-53:** Hệ thống phải kiểm tra email, sau khi bỏ khoảng trắng hai đầu như ở FR-54, theo định nghĩa "valid e-mail address" của chuẩn HTML (xem S9 ở mục 1.4).
- **FR-54:** Hệ thống phải từ chối đăng ký khi email đã thuộc một tài khoản khác và báo lý do; email được so khớp sau khi bỏ khoảng trắng hai đầu và không phân biệt chữ hoa, chữ thường.
- **FR-55:** Hệ thống phải kiểm tra mật khẩu dài từ 8 đến 64 ký tự (cách đếm: xem 4.2) và chỉ ra khi mật khẩu sai độ dài.
- **FR-56:** Hệ thống phải kiểm tra số điện thoại theo quy tắc ở FR-4.
- **FR-57:** Hệ thống phải gán vai trò Customer cho mọi tài khoản được tạo qua đăng ký (xem AS-2). Nếu request đăng ký gửi kèm trường vai trò, hệ thống phải bỏ qua trường đó và vẫn gán vai trò Customer.

**Người dùng đăng nhập (FR-58, FR-59)**
- **FR-58:** Hệ thống phải cho người dùng đăng nhập bằng email và mật khẩu; email được so khớp như ở FR-54; mật khẩu được chuẩn hóa như ở SEC-10 và so khớp có phân biệt chữ hoa, chữ thường.
- **FR-59:** Hệ thống phải báo đăng nhập không thành công theo SEC-11 khi email hoặc mật khẩu không đúng. Khi email hoặc mật khẩu để trống, hệ thống phải chỉ ra trường còn thiếu.

## 2 Yêu cầu phi chức năng

### 2.1 Môi trường hoạt động

**OE-1:** Hệ thống phải là một ứng dụng web mà người dùng truy cập qua trình duyệt.

**OE-2:** Hệ thống phải hoạt động đúng trên Google Chrome dành cho máy tính, bản ổn định mới nhất tại thời điểm kiểm thử.

### 2.2 Ràng buộc thiết kế và cài đặt

**CO-1:** Hệ thống phải cập nhật trạng thái theo sự kiện, không dùng cơ chế tự tải lại theo chu kỳ (xem RT-1, RT-2).

**CO-2:** Hệ thống phải hiển thị giao diện bằng tiếng Việt, dùng đúng tên trạng thái, lý do hoàn hàng, loại sự cố và tên màn hình trong tài liệu này (xem Hình 3, BR-04, FR-41, UI-1).

### 2.3 Toàn vẹn dữ liệu

**DI-1:** Hệ thống phải chỉ cho phép thêm bản ghi lịch sử trạng thái, không cho phép sửa hay xóa bản ghi đã có. Yêu cầu này áp cho mọi kênh: giao diện không có chức năng sửa, xóa bản ghi lịch sử trạng thái, và server từ chối mọi request sửa, xóa.

**DI-2:** Hệ thống phải từ chối lưu chuỗi do người dùng nhập dài hơn giá trị ở cột Length của mục 4.2 và chỉ ra tất cả các trường vượt độ dài. Số điện thoại sai độ dài được báo là sai định dạng (xem FR-4, FR-56), không áp yêu cầu này.

### 2.4 Giao diện người dùng

**UI-1:** Hệ thống phải cung cấp các màn hình: Đăng nhập, Đăng ký, Trang chủ Customer, Tạo đơn hàng, Chi tiết đơn hàng, Yêu cầu hoàn hàng, Theo dõi vận chuyển, Bảng điều khiển Admin, Màn hình giao hàng của Shipper. Bố cục từng màn hình theo mockup (tài liệu [4] ở mục 1.4 của SRS).

### 2.5 Giao diện phần mềm

Không có.

> [Ghi chú: Hệ thống không kết nối với hệ thống phần mềm bên ngoài. Thông báo cho Customer nằm trong ứng dụng (xem CI-1).]

### 2.6 Giao diện truyền thông

**CI-1:** Hệ thống phải hiển thị thông báo trong ứng dụng cho Customer đang đăng nhập, ở bất kỳ màn hình nào, mỗi khi trạng thái một đơn hàng của Customer đó thay đổi.

> [Ghi chú: Thông báo không được lưu thành danh sách. Customer không đăng nhập lúc trạng thái thay đổi thì xem trạng thái mới ở FR-25 đến FR-28.]

### 2.7 Cập nhật trạng thái thời gian thực

Trạng thái được cập nhật theo sự kiện (xem CO-1), nên các yêu cầu dưới đây được kiểm theo kiểu có/không (trạng thái mới có hiện mà không cần tải lại trang hay không), không đo thời gian.

**RT-1:** Khi trạng thái một đơn hàng thay đổi do Shipper hoặc Admin xác nhận, hệ thống phải hiển thị trạng thái mới trên màn hình Theo dõi vận chuyển hoặc Chi tiết đơn hàng (xem UI-1) của đơn hàng đó đang mở trên máy Customer, mà không cần người dùng tải lại trang.

**RT-2:** Khi trạng thái một đơn hàng thay đổi do Shipper hoặc Admin xác nhận, hệ thống phải hiển thị trạng thái mới trong danh sách đơn hàng (xem FR-29) trên màn hình Bảng điều khiển Admin (xem UI-1) đang mở, mà không cần người dùng tải lại trang.

### 2.8 Bảo mật

**SEC-1:** Hệ thống phải yêu cầu người dùng đăng nhập cho mọi thao tác, trừ đăng ký tài khoản Customer và đăng nhập.

**SEC-2:** Hệ thống phải chỉ cho phép Customer tạo đơn hàng đứng tên chính mình, và chỉ xem đơn hàng, yêu cầu hoàn hàng do chính mình tạo.

**SEC-3:** Hệ thống phải chỉ cho phép Customer gửi yêu cầu hoàn hàng cho đơn hàng do chính Customer đó tạo.

**SEC-4:** Hệ thống phải chỉ cho phép Shipper xem và cập nhật đơn hàng được phân công cho chính Shipper đó.

**SEC-5:** Hệ thống phải chỉ cho phép Admin tạo vận đơn và phân công đơn hàng cho Shipper.

**SEC-6:** Hệ thống phải chỉ cho phép Admin duyệt, từ chối và ghi nhận hoàn tất yêu cầu hoàn hàng.

**SEC-7:** Hệ thống phải chỉ cho phép Admin xử lý sự cố (xem UC-07).

**SEC-8:** Hệ thống phải chỉ cho phép Shipper được phân công cho một đơn hàng cập nhật trạng thái giao hàng của đơn đó (T3, T4, T6, xem Hình 3) và báo sự cố cho đơn đó (xem FR-41 đến FR-43).

**SEC-9:** Hệ thống phải cho người dùng đã đăng nhập đăng xuất; sau khi đăng xuất, người dùng phải đăng nhập lại để thực hiện các thao tác ở SEC-1.

**SEC-10:** Hệ thống phải lưu mật khẩu dưới dạng băm bằng thuật toán băm mật khẩu thích ứng, không lưu ở dạng đọc lại được, và không cắt bớt mật khẩu dài tới 64 ký tự (xem S10, S11 ở mục 1.4). Mật khẩu phải được chuẩn hóa NFC trước khi băm, ở cả đăng ký và đăng nhập.

**SEC-11:** Khi đăng nhập không thành công, hệ thống phải báo cùng một thông báo chung, không cho biết sai email hay sai mật khẩu, hay tài khoản có tồn tại hay không (xem S10 ở mục 1.4). Phản hồi của server cho mọi lần đăng nhập không thành công phải có cùng mã trạng thái và cùng thông báo; yêu cầu này không đo thời gian phản hồi.

### 2.9 Độ bền vững

**ROB-1:** Khi người dùng đang mở một màn hình hiển thị trạng thái đơn hàng (xem RT-1, RT-2) thì mất kết nối rồi kết nối lại, hệ thống phải tự hiển thị trạng thái mới nhất và lịch sử trạng thái của các đơn hàng trên màn hình đó, kể cả thay đổi xảy ra trong lúc mất kết nối, mà không cần người dùng tải lại trang.

Các thuộc tính chất lượng khác (hiệu năng, khả dụng, an toàn, dễ dùng) chưa có yêu cầu đo được ở phiên bản này. Vì vậy tài liệu không có yêu cầu hiệu năng (PER-x).

## 3 Quy tắc nghiệp vụ

| **ID** | **Rule Definition** | **Type of Rule** | **Static or Dynamic** | **Source** |
|---|---|---|---|---|
| BR-01 | Trạng thái đơn hàng và trạng thái yêu cầu hoàn hàng chỉ được chuyển theo các bước chuyển trên Hình 3. | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1, S2, S5 |
| BR-02 | Chỉ được yêu cầu hoàn hàng cho đơn hàng ở trạng thái "Đã giao". | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1 |
| BR-03 | Thời hạn yêu cầu hoàn hàng là 15 ngày (15 × 24 giờ), tính từ thời điểm đơn hàng chuyển sang trạng thái "Đã giao"; yêu cầu gửi đúng tại thời điểm hết hạn vẫn hợp lệ. Thời điểm được so tới phút, khớp định dạng hiển thị dd/MM/yyyy HH:mm (xem 4.2). | Ràng buộc | Động | Quyết định nhóm ngày 31/10/2026 (mốc tính), 10/11/2026 (con số) và 13/11/2026 (tính tới phút), tham khảo S1 |
| BR-04 | Lý do hoàn hàng gồm: "Hàng lỗi / hư hỏng", "Chưa nhận được hàng" và "Khác"; lý do "Khác" phải kèm mô tả. | Dữ kiện | Động | Quyết định nhóm ngày 31/10/2026 và 10/11/2026, tham khảo S1 |
| BR-05 | Khi yêu cầu hoàn hàng được chấp nhận: lý do "Hàng lỗi / hư hỏng" thì đơn hàng chuyển sang "Hư hỏng"; lý do "Chưa nhận được hàng" thì đơn hàng chuyển sang "Thất lạc". | Ràng buộc | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1 |
| BR-06 | Đơn hàng giao không thành công đủ 3 lần thì chuyển sang trả lại ("Đang hoàn hàng"); chưa đủ thì được giao lại. Số lần giao không thành công bằng số sự cố loại "Giao không thành công" đã ghi cho đơn hàng. | Ràng buộc | Động | Quyết định nhóm ngày 31/10/2026 (quy tắc) và 10/11/2026 (con số), tham khảo S3, S6, S7 |
| BR-07 | Hệ thống không xử lý tiền (thanh toán, phí giao, phí hoàn, hoàn tiền, bồi thường); hệ thống chỉ ghi nhận kết quả xử lý. | Dữ kiện | Tĩnh | Quyết định nhóm ngày 31/10/2026, tham khảo S1, S3 |
