# Use Case cho Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử, phiên bản 1.0

Phiên bản 1.1

Soạn bởi TV1

Nhóm 10 – SE113 Kiểm chứng phần mềm

27/12/2026

## Lịch sử sửa đổi

| **Tên** | **Ngày** | **Lý do thay đổi** | **Phiên bản** |
|---|---|---|---|
| TV1 | 27/12/2026 | Bản nháp đầu tiên, lập từ SRS phiên bản 1.2 | 1.0 nháp 1 |
| TV1 | 27/12/2026 | Chốt phiên bản 1.0 sau khi nhóm duyệt PR #144 | 1.0 |
| TV1 | 27/12/2026 | Thành bản gốc của Use Case từ SRS 1.3; thêm sơ đồ Use Case (trước đây là Hình A.1 của SRS) và họ tên Shipper ở UC-04; đổi tham chiếu | 1.1 |

Các lớp người dùng (mục 2.2 của SRS) cho ra các tác nhân chính và Use Case sau của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử:

| **Tác nhân chính** | **Use Case** |
|---|---|
| Customer | 1. UC-01 Tạo đơn hàng<br>2. UC-04 Theo dõi đơn hàng<br>3. UC-05 Yêu cầu hoàn hàng |
| Admin | 4. UC-02 Phân công đơn cho Shipper (gồm tạo vận đơn)<br>5. UC-06 Duyệt / từ chối yêu cầu hoàn hàng<br>6. UC-07 Xử lý sự cố |
| Shipper | 7. UC-03 Cập nhật trạng thái giao hàng |

![Hình 1. Sơ đồ Use Case của hệ thống](diagrams/use-case.png)

*Hình 1. Sơ đồ Use Case của hệ thống.*

Số mục, Hình, mã nguồn S1–S13 và các mã không có ở đây xem trong `docs/requirements/srs.md`, phiên bản 1.3.

| **Mã và tên:** | UC-01 Tạo đơn hàng |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Customer | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Customer chọn sản phẩm của cửa hàng, nhập số lượng, thông tin người nhận và địa chỉ giao, xem lại thông tin rồi xác nhận để tạo đơn hàng. Đơn tạo thành công có mã đơn hàng và ở trạng thái "Chờ xác nhận" (xem Hình 3), chờ Admin phân công cho Shipper (xem UC-02). |  |  |
| **Điều kiện kích hoạt:** | Customer cho biết muốn tạo đơn hàng. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Customer. |  |  |
| **Hậu điều kiện:** | POST-1. Đơn hàng được lưu với mã đơn hàng duy nhất và trạng thái "Chờ xác nhận" (xem Hình 3).<br>POST-2. Lịch sử trạng thái của đơn có bản ghi đầu tiên (xem FR-24). |  |  |
| **Luồng chính:** | **1.0 Tạo đơn hàng**<br>1. Customer yêu cầu tạo đơn hàng.<br>2. Hệ thống hiển thị danh sách sản phẩm của cửa hàng.<br>3. Customer chọn sản phẩm và nhập số lượng cho mỗi sản phẩm đã chọn.<br>4. Customer nhập thông tin người nhận và địa chỉ giao.<br>5. Customer cho biết đã nhập xong.<br>6. Hệ thống kiểm tra các trường bắt buộc và định dạng từng trường (xem 1.0.E1).<br>7. Hệ thống hiển thị lại sản phẩm, số lượng, người nhận và địa chỉ giao.<br>8. Customer xác nhận đơn (tiếp tục luồng chính), yêu cầu sửa đơn (xem 1.1), hoặc hủy thao tác tạo đơn (hệ thống kết thúc UC, đơn không được lưu).<br>9. Hệ thống gán mã đơn hàng duy nhất, lưu đơn với trạng thái "Chờ xác nhận" (xem Hình 3) và ghi bản ghi đầu tiên vào lịch sử trạng thái (xem 1.0.E2).<br>10. Hệ thống hiển thị thông báo tạo đơn thành công kèm mã đơn hàng. |  |  |
| **Luồng thay thế:** | **1.1 Sửa đơn trước khi xác nhận**<br>1. Ở bước 8 của luồng chính, Customer yêu cầu sửa đơn.<br>2. Hệ thống hiển thị thông tin đơn đã nhập để Customer sửa.<br>3. Customer sửa sản phẩm, số lượng, thông tin người nhận hoặc địa chỉ giao.<br>4. Quay lại bước 5 của luồng chính. |  |  |
| **Ngoại lệ:** | **1.0.E1 Thiếu trường bắt buộc hoặc sai định dạng**<br>1. Hệ thống chỉ ra trường bắt buộc còn thiếu hoặc trường sai định dạng, kể cả số lượng sai ràng buộc (xem FR-2). Danh sách trường bắt buộc và quy tắc định dạng: xem FR-6, FR-7.<br>2a. Nếu Customer bổ sung hoặc sửa các trường đó, thì quay lại bước 6 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác tạo đơn, thì hệ thống kết thúc UC.<br>**1.0.E2 Lưu đơn thất bại**<br>1. Hệ thống hoàn tác (rollback) mọi bước đã làm khi lưu đơn (xem FR-13).<br>2. Hệ thống báo Customer tạo đơn không thành công kèm lý do (xem FR-14).<br>3. Hệ thống kết thúc UC; đơn không được lưu. |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Tần suất sử dụng:** | Chưa có số liệu |  |  |
| **Quy tắc nghiệp vụ:** | Không có |  |  |
| **Thông tin khác:** | Customer có thể hủy thao tác tạo đơn trước khi xác nhận đơn (xem FR-9).<br>Một đơn có một hoặc nhiều sản phẩm, mỗi sản phẩm một dòng (xem FR-1).<br>Yêu cầu hoàn hàng và sự cố áp dụng cho cả đơn, không cho từng sản phẩm (xem Tài liệu Tầm nhìn và Phạm vi, mục 2.3). |  |  |
| **Giả định:** | Danh sách sản phẩm có sẵn dưới dạng dữ liệu mẫu (xem AS-3). |  |  |

| **Mã và tên:** | UC-02 Phân công đơn cho Shipper (gồm tạo vận đơn) |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Admin | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Admin tạo vận đơn cho một đơn ở trạng thái "Chờ xác nhận" và phân công đơn cho một Shipper. Đơn chuyển sang trạng thái "Chờ lấy hàng" (xem Hình 3). |  |  |
| **Điều kiện kích hoạt:** | Admin cho biết muốn phân công một đơn cho Shipper. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Admin. |  |  |
| **Hậu điều kiện:** | POST-1. Đơn có vận đơn với mã vận đơn duy nhất và Shipper được phân công.<br>POST-2. Đơn ở trạng thái "Chờ lấy hàng" (xem Hình 3). |  |  |
| **Luồng chính:** | **2.0 Phân công đơn cho Shipper**<br>1. Admin mở danh sách đơn hàng.<br>2. Hệ thống hiển thị danh sách đơn ở trạng thái "Chờ xác nhận".<br>3. Admin chọn một đơn.<br>4. Admin chọn một Shipper để phân công cho đơn.<br>5. Admin lưu phân công (xem 2.0.E1).<br>6. Hệ thống tạo vận đơn có mã vận đơn duy nhất cho đơn, gồm Shipper đã chọn.<br>7. Hệ thống chuyển đơn sang trạng thái "Chờ lấy hàng" (xem Hình 3) và ghi lịch sử trạng thái. |  |  |
| **Luồng thay thế:** | Không có |  |  |
| **Ngoại lệ:** | **2.0.E1 Đơn không còn ở trạng thái "Chờ xác nhận" (xem BR-01, FR-23)** |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Quy tắc nghiệp vụ:** | BR-01 |  |  |
| **Thông tin khác:** | Chỉ Admin được tạo vận đơn và phân công đơn cho Shipper (xem SEC-5).<br>Sau khi lưu phân công, đơn có trong danh sách đơn được phân công của Shipper đó (xem UC-03). |  |  |

| **Mã và tên:** | UC-03 Cập nhật trạng thái giao hàng |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Shipper | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Shipper cập nhật trạng thái của đơn được phân công cho mình khi lấy hàng và khi giao hàng. Khi hàng bị hỏng, giao không thành công hoặc hàng thất lạc, Shipper báo sự cố; hệ thống ghi sự cố, đổi trạng thái đơn và hiển thị cho Admin. Các ngoại lệ của UC này là phần báo sự cố ở 3.4.1. |  |  |
| **Điều kiện kích hoạt:** | Shipper cho biết muốn cập nhật trạng thái của một đơn được phân công cho mình. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Shipper. |  |  |
| **Hậu điều kiện:** | POST-1. Đơn ở trạng thái mới theo một bước chuyển trên Hình 3 (xem BR-01).<br>POST-2. Lịch sử trạng thái của đơn có thêm bản ghi cho mỗi lần đổi trạng thái (xem FR-24).<br>POST-3. Nếu Shipper báo sự cố, sự cố được lưu (xem FR-42). |  |  |
| **Luồng chính:** | **3.0 Cập nhật trạng thái giao hàng**<br>1. Shipper mở danh sách đơn được phân công.<br>2. Hệ thống hiển thị danh sách đơn được phân công cho chính Shipper đó.<br>3. Shipper chọn một đơn ở trạng thái "Chờ lấy hàng" (xem 3.2).<br>4. Hệ thống hiển thị các trạng thái kế tiếp Shipper được chọn (xem FR-20).<br>5. Shipper lấy hàng và chọn trạng thái "Đang giao".<br>6. Hệ thống yêu cầu xác nhận và Shipper xác nhận.<br>7. Hệ thống chuyển đơn sang trạng thái "Đang giao" (xem Hình 3, FR-22) và ghi lịch sử trạng thái.<br>8. Shipper giao hàng cho người nhận (xem 3.0.E1, 3.0.E2, 3.0.E3).<br>9. Shipper chọn trạng thái "Đã giao".<br>10. Hệ thống yêu cầu xác nhận và Shipper xác nhận.<br>11. Hệ thống chuyển đơn sang trạng thái "Đã giao" (xem Hình 3, FR-22) và ghi lịch sử trạng thái. |  |  |
| **Luồng thay thế:** | **3.1 Giao lại sau khi giao không thành công**<br>1. Shipper chọn một đơn ở trạng thái "Giao không thành công" trong danh sách đơn được phân công.<br>2. Hệ thống chỉ cho chọn trạng thái "Đang giao" khi số lần giao không thành công của đơn chưa đạt giới hạn ở BR-06.<br>3. Shipper chọn trạng thái "Đang giao".<br>4. Hệ thống yêu cầu xác nhận và Shipper xác nhận.<br>5. Hệ thống chuyển đơn từ "Giao không thành công" sang "Đang giao" (xem Hình 3, FR-22) và ghi lịch sử trạng thái.<br>6. Quay lại bước 8 của luồng chính.<br>**3.2 Tiếp tục giao đơn đang giao**<br>1. Thay vì bước 3 của luồng chính, Shipper chọn một đơn ở trạng thái "Đang giao" trong danh sách đơn được phân công.<br>2. Quay lại bước 8 của luồng chính. |  |  |
| **Ngoại lệ:** | **3.0.E1 Hàng bị hỏng khi giao**<br>1. Shipper phát hiện hàng bị hư hỏng khi đơn đang ở trạng thái "Đang giao".<br>2. Shipper chọn báo sự cố, loại "Hàng hỏng" (xem FR-41).<br>3. Hệ thống yêu cầu xác nhận và Shipper xác nhận. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống không lưu gì và trạng thái đơn giữ nguyên.<br>4. Hệ thống lưu sự cố (xem FR-42).<br>5. Hệ thống chuyển đơn sang trạng thái "Hư hỏng" (xem Hình 3), ghi lịch sử trạng thái và hiển thị trạng thái mới cho Admin (xem RT-2).<br>6. Hệ thống kết thúc UC. Admin xử lý sự cố ở UC-07.<br>**3.0.E2 Giao không thành công**<br>1. Shipper không giao được hàng cho người nhận khi đơn đang ở trạng thái "Đang giao".<br>2. Shipper chọn báo sự cố, loại "Giao không thành công" (xem FR-41).<br>3. Hệ thống yêu cầu xác nhận và Shipper xác nhận. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống không lưu gì và trạng thái đơn giữ nguyên.<br>4. Hệ thống lưu sự cố (xem FR-42).<br>5. Hệ thống chuyển đơn sang trạng thái "Giao không thành công" (xem Hình 3), ghi lịch sử trạng thái và hiển thị trạng thái mới cho Admin (xem RT-2).<br>6. Hệ thống tính số lần giao không thành công của đơn (xem BR-06).<br>7a. Nếu số lần này chưa đạt giới hạn ở BR-06, thì Shipper giao lại theo luồng 3.1.<br>7b. Ngược lại, nếu số lần này đạt giới hạn ở BR-06, thì Shipper không được giao lại; Admin chuyển đơn sang trạng thái "Đang hoàn hàng" rồi "Đã hoàn về người bán" ở UC-07 (xem Hình 3), và hệ thống kết thúc UC.<br>**3.0.E3 Hàng thất lạc**<br>1. Shipper không tìm thấy hàng khi đơn đang ở trạng thái "Đang giao".<br>2. Shipper chọn báo sự cố, loại "Thất lạc" (xem FR-41).<br>3. Hệ thống yêu cầu xác nhận và Shipper xác nhận. Nếu Shipper không đồng ý ở bước xác nhận, hệ thống không lưu gì và trạng thái đơn giữ nguyên.<br>4. Hệ thống lưu sự cố (xem FR-42).<br>5. Hệ thống chuyển đơn sang trạng thái "Thất lạc" (xem Hình 3), ghi lịch sử trạng thái và hiển thị trạng thái mới cho Admin (xem RT-2).<br>6. Hệ thống kết thúc UC. Admin cũng có thể xác nhận thất lạc ở UC-07 (luồng 7.1). |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Tần suất sử dụng:** | Chưa có số liệu |  |  |
| **Quy tắc nghiệp vụ:** | BR-01, BR-06 |  |  |
| **Thông tin khác:** | Shipper chỉ xem và cập nhật được đơn được phân công cho chính mình (xem SEC-4, SEC-8).<br>Hệ thống từ chối mọi bước chuyển không có trên Hình 3 và báo lý do (xem FR-23).<br>Các bước chuyển T5, T9, T10 chỉ thực hiện qua báo sự cố (xem FR-41 đến FR-43), không chọn qua FR-20.<br>Mỗi lần trạng thái đơn thay đổi, màn hình đang mở của Customer và Admin hiển thị trạng thái mới mà không cần tải lại trang (xem RT-1, RT-2); Customer được thông báo trong ứng dụng (xem CI-1).<br>Sự cố chỉ báo được khi đơn ở trạng thái "Đang giao"; báo sự cố ở trạng thái khác nằm ngoài phạm vi phiên bản này (xem Tài liệu Tầm nhìn và Phạm vi, mục 2.3).<br>Hàng hỏng hoặc thất lạc do Customer báo sau khi đơn "Đã giao" được xử lý qua yêu cầu hoàn hàng (xem UC-05, UC-06). |  |  |
| **Giả định:** | Tài khoản Shipper đã có sẵn (xem AS-2). |  |  |

| **Mã và tên:** | UC-04 Theo dõi đơn hàng |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Customer | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Customer xem danh sách đơn hàng của mình, rồi xem trạng thái hiện tại và lịch sử trạng thái của một đơn. |  |  |
| **Điều kiện kích hoạt:** | Customer cho biết muốn xem tình trạng vận chuyển của đơn hàng. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Customer. |  |  |
| **Hậu điều kiện:** | POST-1. Trạng thái hiện tại và lịch sử trạng thái của đơn được chọn hiển thị cho Customer. |  |  |
| **Luồng chính:** | **4.0 Theo dõi đơn hàng**<br>1. Customer mở danh sách đơn hàng.<br>2. Hệ thống hiển thị danh sách đơn của chính Customer đó.<br>3. Customer chọn một đơn.<br>4. Hệ thống hiển thị trạng thái hiện tại của đơn, lịch sử trạng thái theo thứ tự thời gian, từ cũ đến mới, và họ tên Shipper được phân công nếu đơn đã được phân công (xem FR-28, 4.0.E1). |  |  |
| **Luồng thay thế:** | Không có |  |  |
| **Ngoại lệ:** | **4.0.E1 Mất kết nối khi đang theo dõi (xem ROB-1)** |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Quy tắc nghiệp vụ:** | Không có |  |  |
| **Thông tin khác:** | Khi trạng thái đơn thay đổi, màn hình theo dõi đơn đang mở hiển thị trạng thái mới mà không cần tải lại trang (xem RT-1).<br>Customer chỉ xem được đơn do chính mình tạo (xem SEC-2). |  |  |

| **Mã và tên:** | UC-05 Yêu cầu hoàn hàng |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Customer | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Customer chọn một đơn hàng đã giao của mình, chọn lý do hoàn hàng và gửi yêu cầu hoàn hàng. Hệ thống lưu yêu cầu với trạng thái "Chờ duyệt" để Admin duyệt (xem UC-06). Customer xem được trạng thái các yêu cầu hoàn hàng mình đã gửi. |  |  |
| **Điều kiện kích hoạt:** | Customer chọn gửi yêu cầu hoàn hàng cho một đơn hàng của mình, hoặc chọn xem các yêu cầu hoàn hàng đã gửi. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Customer. |  |  |
| **Hậu điều kiện:** | POST-1. Yêu cầu hoàn hàng được lưu với trạng thái "Chờ duyệt" và thời điểm gửi (xem Hình 3).<br>POST-2. Trạng thái đơn hàng không đổi (xem Hình 3). |  |  |
| **Luồng chính:** | **5.0 Gửi yêu cầu hoàn hàng**<br>1. Customer chọn một đơn hàng do chính mình tạo và chọn gửi yêu cầu hoàn hàng (xem SEC-3, 5.1).<br>2. Hệ thống kiểm tra đơn đang ở trạng thái "Đã giao" (xem 5.0.E1), còn trong thời hạn yêu cầu hoàn hàng (xem 5.0.E2) và chưa có yêu cầu hoàn hàng nào (xem 5.0.E4).<br>3. Hệ thống hiển thị danh sách lý do hoàn hàng (xem BR-04).<br>4. Customer chọn một lý do, nhập mô tả nếu chọn lý do "Khác", rồi gửi yêu cầu (xem 5.0.E3).<br>5. Hệ thống lưu yêu cầu hoàn hàng với trạng thái "Chờ duyệt" và thời điểm gửi (R1, xem Hình 3). |  |  |
| **Luồng thay thế:** | **5.1 Xem trạng thái yêu cầu hoàn hàng**<br>1. Thay vì bước 1 của luồng chính, Customer chọn xem các yêu cầu hoàn hàng đã gửi.<br>2. Hệ thống hiển thị trạng thái hiện tại của các yêu cầu hoàn hàng do chính Customer gửi, kèm lý do từ chối với yêu cầu ở trạng thái "Bị từ chối" (xem SEC-2, Hình 3).<br>3. Hệ thống kết thúc UC. |  |  |
| **Ngoại lệ:** | **5.0.E1 Đơn chưa ở trạng thái "Đã giao"**<br>1. Hệ thống báo Customer chỉ được yêu cầu hoàn hàng cho đơn ở trạng thái "Đã giao" (xem BR-02). Với đơn ở trạng thái "Đã hoàn về người bán", "Hư hỏng" hoặc "Thất lạc", hệ thống không hiển thị lựa chọn gửi yêu cầu hoàn hàng, nên Customer không đến được bước này qua giao diện; nếu yêu cầu vẫn được gửi thẳng tới hệ thống thì hệ thống từ chối và không lưu yêu cầu.<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>**5.0.E2 Quá thời hạn yêu cầu hoàn hàng**<br>1. Hệ thống báo Customer đơn đã quá thời hạn yêu cầu hoàn hàng (xem BR-03).<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>**5.0.E3 Chưa chọn lý do hoàn hàng, hoặc chọn "Khác" mà chưa nhập mô tả**<br>1. Hệ thống báo Customer phải chọn một lý do hoàn hàng, và phải nhập mô tả nếu chọn lý do "Khác" (xem BR-04, FR-32).<br>2a. Nếu Customer chọn lý do hoặc nhập mô tả, thì quay lại bước 4 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC.<br>**5.0.E4 Đơn đã có yêu cầu hoàn hàng**<br>1. Hệ thống báo Customer mỗi đơn hàng chỉ được gửi một yêu cầu hoàn hàng (xem FR-30).<br>2a. Nếu Customer chọn đơn hàng khác, thì quay lại bước 2 của luồng chính.<br>2b. Ngược lại, nếu Customer hủy thao tác, thì hệ thống kết thúc UC. |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Tần suất sử dụng:** | Chưa có số liệu |  |  |
| **Quy tắc nghiệp vụ:** | BR-02, BR-03, BR-04 |  |  |
| **Thông tin khác:** | Mỗi đơn hàng chỉ được gửi tối đa một yêu cầu hoàn hàng (xem 5.0.E4).<br>Hệ thống không xử lý tiền (xem BR-07).<br>Khi Admin chấp nhận yêu cầu có lý do thuộc BR-05, trạng thái đơn đổi theo UC-06 (xem Hình 3).<br>Khi đơn không thỏa nhiều điều kiện ở bước 2 của luồng chính cùng lúc, hệ thống chỉ báo ngoại lệ đầu tiên theo thứ tự kiểm: trạng thái (xem 5.0.E1), rồi thời hạn (xem 5.0.E2), rồi đã có yêu cầu (xem 5.0.E4). |  |  |
| **Giả định:** | Không có |  |  |

| **Mã và tên:** | UC-06 Duyệt / từ chối yêu cầu hoàn hàng |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Admin | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Admin xem các yêu cầu hoàn hàng đang chờ duyệt, chấp nhận hoặc từ chối từng yêu cầu. Với yêu cầu đã chấp nhận, Admin ghi nhận "Hoàn tất" khi việc hoàn hàng xong (xem Hình 3). Hệ thống chỉ ghi nhận, không xử lý tiền (xem BR-07). |  |  |
| **Điều kiện kích hoạt:** | Admin chọn xử lý yêu cầu hoàn hàng. |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Admin. |  |  |
| **Hậu điều kiện:** | POST-1. Yêu cầu hoàn hàng ở trạng thái "Đã chấp nhận", "Bị từ chối" hoặc "Hoàn tất" (xem Hình 3).<br>POST-2. Nếu yêu cầu được chấp nhận với lý do thuộc BR-05, đơn hàng ở trạng thái "Hư hỏng" hoặc "Thất lạc" (xem Hình 3). |  |  |
| **Luồng chính:** | **6.0 Chấp nhận yêu cầu hoàn hàng**<br>1. Hệ thống hiển thị danh sách yêu cầu ở trạng thái "Chờ duyệt" và "Đã chấp nhận", kèm đơn hàng và lý do hoàn hàng (xem FR-35).<br>2. Admin chọn một yêu cầu ở trạng thái "Chờ duyệt" và chấp nhận yêu cầu đó (xem 6.1, 6.0.E1).<br>3. Hệ thống chuyển yêu cầu sang "Đã chấp nhận" (R2, xem Hình 3).<br>4. Nếu lý do hoàn hàng thuộc BR-05, hệ thống chuyển đơn hàng từ "Đã giao" sang "Hư hỏng" (T11) hoặc "Thất lạc" (T12) theo BR-05 (xem Hình 3). |  |  |
| **Luồng thay thế:** | **6.1 Từ chối yêu cầu**<br>1. Tại bước 2 của luồng chính, Admin chọn từ chối yêu cầu và nhập lý do từ chối.<br>2. Hệ thống chuyển yêu cầu sang "Bị từ chối" (R3, xem Hình 3) và lưu lý do từ chối (xem FR-37).<br>3. Trạng thái đơn hàng không đổi (xem Hình 3).<br>**6.2 Ghi nhận hoàn tất**<br>1. Tại bước 2 của luồng chính, Admin chọn một yêu cầu ở trạng thái "Đã chấp nhận" và ghi nhận hoàn tất.<br>2. Hệ thống chuyển yêu cầu sang "Hoàn tất" (R4, xem Hình 3), không xử lý tiền (xem BR-07). |  |  |
| **Ngoại lệ:** | **6.0.E1 Yêu cầu không còn ở trạng thái "Chờ duyệt" (xem BR-01, FR-40)** |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Quy tắc nghiệp vụ:** | BR-01, BR-05, BR-07 |  |  |
| **Thông tin khác:** | Chấp nhận yêu cầu có lý do thuộc BR-05 là ngả người mua phát hiện hỏng hoặc thất lạc (xem 3.4).<br>Mỗi lần đổi trạng thái đơn được ghi vào lịch sử trạng thái (xem FR-24). |  |  |

| **Mã và tên:** | UC-07 Xử lý sự cố |  |  |
|---|---|---|---|
| **Người tạo:** | TV1 | **Ngày tạo:** | 31/10/2026 |
| **Tác nhân chính:** | Admin | **Tác nhân phụ:** | Không có |
| **Mô tả:** | Admin xử lý các sự cố đã được ghi khi giao hàng (xem 3.0.E1, 3.0.E2, 3.0.E3 của UC-03 và luồng 7.1). Admin chuyển đơn giao không thành công sang "Đang hoàn hàng", xác nhận hàng đã hoàn về người bán, xác nhận thất lạc và ghi kết quả xử lý (xem Hình 3). |  |  |
| **Điều kiện kích hoạt:** | Có sự cố chưa có kết quả xử lý; hoặc Admin phát hiện một đơn ở trạng thái "Đang giao" bị thất lạc; hoặc Admin đã nhận lại hàng của một đơn ở trạng thái "Đang hoàn hàng". |  |  |
| **Tiền điều kiện:** | PRE-1. Người dùng đã đăng nhập với vai trò Admin. |  |  |
| **Hậu điều kiện:** | POST-1. Sự cố có kết quả xử lý (xem BR-07).<br>POST-2. Đơn trả lại ở trạng thái "Đang hoàn hàng" hoặc "Đã hoàn về người bán"; đơn được Admin xác nhận thất lạc ở trạng thái "Thất lạc" (xem Hình 3). |  |  |
| **Luồng chính:** | **7.0 Xử lý sự cố**<br>1. Hệ thống hiển thị cho Admin danh sách sự cố chưa có kết quả xử lý (xem FR-44).<br>2. Admin chọn một sự cố.<br>3. Hệ thống kiểm tra loại sự cố, trạng thái đơn và số lần giao không thành công của đơn (xem BR-06).<br>3a. Nếu sự cố thuộc loại "Giao không thành công" (xem 3.0.E2), đơn đang ở trạng thái "Giao không thành công" và số lần giao không thành công đã đạt giới hạn ở BR-06, thì sang bước 4.<br>3b. Ngược lại (chưa đạt giới hạn, sự cố khác loại, hoặc đơn không còn ở "Giao không thành công"), thì sang bước 5. Admin yêu cầu chuyển trả lại khi chưa đạt giới hạn: xem 7.0.E1.<br>4. Khi đã đạt giới hạn, Admin phải chuyển đơn sang trả lại trước khi ghi kết quả (xem BR-06, FR-50); hệ thống chuyển đơn sang "Đang hoàn hàng" (T7, xem Hình 3).<br>5. Admin ghi kết quả xử lý của sự cố (bắt buộc, xem FR-50); hệ thống lưu kết quả, chỉ ghi nhận, không xử lý tiền (xem BR-07). Sự cố không còn trong danh sách ở bước 1. |  |  |
| **Luồng thay thế:** | **7.1 Admin xác nhận thất lạc**<br>1. Thay vì bước 2 của luồng chính, Admin chọn một đơn ở trạng thái "Đang giao" trong danh sách đơn hàng (xem FR-29) và xác nhận thất lạc.<br>2. Hệ thống ghi sự cố loại "Thất lạc" với người báo là Admin.<br>3. Hệ thống chuyển đơn sang "Thất lạc" (T10, xem Hình 3).<br>4. Quay lại bước 1 của luồng chính.<br>**7.2 Admin xác nhận đã nhận lại hàng**<br>1. Thay vì bước 1 của luồng chính, Admin chọn một đơn ở trạng thái "Đang hoàn hàng" trong danh sách đơn hàng (xem FR-29).<br>2. Khi đã nhận lại hàng, Admin xác nhận.<br>3. Hệ thống chuyển đơn sang "Đã hoàn về người bán" (T8, xem Hình 3).<br>4. Hệ thống kết thúc UC. |  |  |
| **Ngoại lệ:** | **7.0.E1 Admin yêu cầu chuyển trả lại khi chưa đạt số lần giao không thành công ở BR-06 (xem FR-45, FR-23)** |  |  |
| **Độ ưu tiên:** | Cao |  |  |
| **Quy tắc nghiệp vụ:** | BR-01, BR-06, BR-07 |  |  |
| **Thông tin khác:** | Trạng thái đơn đã đổi ngay khi sự cố được ghi (xem FR-43, FR-49); luồng 7.0 chỉ đổi trạng thái đơn ở bước 4 (T7).<br>Bốn ý của ngoại lệ "Trả lại" nằm ở 3.0.E2 của UC-03; UC này là phần Admin xử lý (T7 ở luồng 7.0, T8 ở luồng 7.2).<br>Mỗi lần đổi trạng thái đơn được ghi vào lịch sử trạng thái (xem FR-24). |  |  |
