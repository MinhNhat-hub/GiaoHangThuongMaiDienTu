# Kế hoạch kiểm thử cho Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử, phiên bản 1.0

Phiên bản 1.5

Soạn bởi TV2

Nhóm 10 – SE113 Kiểm chứng phần mềm

27/12/2026

## Revision History

| **Name** | **Date** | **Reason For Changes** | **Version** |
|---|---|---|---|
| TV2 | 06/11/2026 | Bản đầu tiên | 1.0 |
| TV1 | 13/11/2026 | Đồng bộ với SRS 1.0 (93 ID, bỏ TBD); đổi mẫu sang Lab1, Lab2; phân công test theo module; thêm module ACC, BCT | 1.1 |
| TV1, TV2 | 22/12/2026 | Đồng bộ với SRS 1.1 và 1.2 (94 ID, mã FR-1 đến FR-59, Use Case và quy tắc nghiệp vụ ở file riêng); ghi server, mockup, công cụ và cách lưu dữ liệu; ước lượng công Test execution; đổi đề mục và tên trường trong bảng sang tiếng Anh như bộ mẫu COS; trình bày Test Strategy thành bảng; gộp sản phẩm bàn giao thành TP, TC, TR; bỏ một rủi ro về lịch | 1.2 |
| TV2 | 27/12/2026 | Cập nhật các ngày của Test Report: Test execution kết thúc 24/12/2026, Test evaluation từ 24/12/2026 đến 25/12/2026 | 1.3 |
| TV1 | 27/12/2026 | Gộp với bản 1.4: giữ bản viết gọn, đổi số phiên bản; không đổi phạm vi, kỹ thuật hay ước lượng | 1.5 |

## 1. Introduction

### 1.1 Purpose

Tài liệu này mô tả phạm vi, cách làm, công cụ, người phụ trách và lịch kiểm thử cho phiên bản 1.0 của Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử.

### 1.2 Background

Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử là web riêng của một cửa hàng, phục vụ ba vai trò. Customer tạo đơn hàng, theo dõi vận chuyển và yêu cầu hoàn hàng. Admin tạo vận đơn, phân công Shipper, duyệt yêu cầu hoàn hàng và xử lý sự cố. Shipper giao hàng, cập nhật trạng thái và báo sự cố.

Hệ thống có bốn tính năng chính: tạo đơn hàng, theo dõi tình trạng vận chuyển, hoàn hàng và xử lý ngoại lệ (hàng hỏng, trả lại, thất lạc). Khi trạng thái đơn hàng thay đổi, màn hình đang mở hiển thị trạng thái mới mà không cần tải lại trang.

### 1.3 References

| No. | Document | Purpose |
|---|---|---|
| 1 | `SRS.docx` | Nguồn của ID yêu cầu, tên trạng thái và phạm vi phiên bản 1.0 |
| 2 | `BackLogPlan.xlsx` | Nguồn của mã task dùng khi phân công và chia giai đoạn kiểm thử |
| 3 | `use-cases.docx` | Nguồn của các luồng và ngoại lệ Use Case cần kiểm thử |
| 4 | `business-rules.docx` | Nguồn của quy tắc BR-01 đến BR-07, kiểm ở mục 3.1.2 |
| 5 | `TestSpecification.docx` | Nguồn của mọi test case và của bảng giá trị biên |

### 1.4 Test Scope

**Giai đoạn kiểm thử.** Dự án kiểm thử qua bốn giai đoạn: unit test, integration test, system test và acceptance test. Người làm, task trong backlog và cách thực hiện từng giai đoạn ở mục 3.2.

**Loại kiểm thử.** Nhóm làm 6 trong 10 loại ở slide. Bốn loại còn lại không làm, vì SRS không có yêu cầu tương ứng.

| Test Type | In Scope? | Reason |
|---|---|---|
| Function Testing | Có | Kiểm các chức năng chạy đúng yêu cầu, với cả dữ liệu hợp lệ và không hợp lệ |
| Business Cycle Testing | Có | Kiểm trọn vòng đời đơn hàng, từ tạo, phân công, giao đến hoàn hàng hoặc xử lý sự cố, và việc áp dụng đúng quy tắc nghiệp vụ |
| User Interface Testing | Có | Kiểm giao diện khớp thiết kế và dễ thao tác với từng vai trò |
| Data and Database Integrity Testing | Có | Kiểm dữ liệu đơn hàng và lịch sử trạng thái được lưu đúng, không mất |
| Security and Access Control Testing | Có | Kiểm mỗi vai trò chỉ làm được thao tác và chỉ xem được dữ liệu của mình |
| Regression Testing | Có | Kiểm các thay đổi mới không làm hỏng phần đã chạy đúng |
| Performance Profiling | Không | Không có yêu cầu về thời gian phản hồi |
| Load Testing | Không | Không có yêu cầu về số người dùng đồng thời |
| Stress Testing | Không | Không có yêu cầu về mức tải tối đa |
| Volume Testing | Không | Không có yêu cầu về khối lượng dữ liệu |

**Giả định.**

- Nhóm không có khách hàng thật, nên buổi demo với giảng viên được coi là nghiệm thu (acceptance test).
- Tài khoản Admin, tài khoản Shipper và danh sách sản phẩm có sẵn nhờ dữ liệu seed của dự án, đúng với AS-2 và AS-3. Customer tự đăng ký.

**Quản lý lỗi (Plan defects).** Slide chỉ ghi hai chữ này, nên nhóm hiểu là kế hoạch quản lý lỗi: ghi ở đâu, mức nghiêm trọng nào, ai xử lý.

- Ghi lỗi trên công cụ theo dõi lỗi của nhóm, gắn nhãn `bug`. Mã lỗi ghi ở cột Note của test case (`Bug #n`) và ở dòng Defect ID của unit test case.
- Bốn mức nghiêm trọng:

| Severity | Criteria |
|---|---|
| Nghiêm trọng | Chặn một luồng chính của UC, hoặc sai phân quyền |
| Cao | Sai bước chuyển trạng thái, hoặc sai dữ liệu lưu |
| Trung bình | Sai thông báo hoặc sai hiển thị nhưng vẫn đi tiếp được |
| Thấp | Chính tả, bố cục |

- Người viết code phần đó sửa lỗi: TV3 với giao diện, TV4 với server. Người test module đó (mục 4.1) kiểm lại và đóng lỗi. Nếu nguyên nhân là yêu cầu sai thì TV1 sửa SRS.

### 1.5 Constraints

- **Môi trường.** Kiểm thử chạy trên Chrome cho máy tính. Server giữ dữ liệu trong bộ nhớ, nên mỗi lần khởi động lại, dữ liệu trở về dữ liệu mẫu ban đầu.
- **Nhân lực.** Cả 4 thành viên tham gia kiểm thử, chia theo module.
- **Lịch.** Test design chạy từ 13/11/2026 đến 23/11/2026, Test execution từ 24/11/2026 đến 24/12/2026, Test evaluation từ 24/12/2026 đến 25/12/2026.
- **Công cụ.** Unit test dùng Vitest, system test tự động dùng Playwright. Build và unit test chạy tự động (CI) mỗi khi mã thay đổi; bộ Playwright chưa chạy trên CI.

### 1.6 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Test tự động còn ca hỏng khi chạy trên hệ thống đã ghép | Lỗi ở chỗ nối giữa giao diện và server chỉ lộ khi chạy | Chạy lại bộ test sau mỗi lần sửa lỗi; ghi lại ca hỏng kèm nguyên nhân để người phụ trách theo dõi |
| Yêu cầu có thể thay đổi trong quá trình phát triển | Test case bị lệch so với yêu cầu | Đối chiếu lại test case với yêu cầu và cập nhật Test Plan mỗi khi yêu cầu thay đổi |
| Server chỉ giữ dữ liệu trong bộ nhớ | Dữ liệu mất khi server khởi động lại, khó kiểm dữ liệu đã lưu | Mỗi lượt test bắt đầu từ dữ liệu mẫu; tạo và kiểm dữ liệu trong cùng một lần chạy server |
| Bốn người cùng viết và chạy test case | Cách ghi test case và dữ liệu có thể lệch giữa các module | Dùng chung mẫu test case và bảng giá trị biên; trưởng test rà soát; ưu tiên test tự động |

## 2. Requirements for Test

Mục này liệt kê 94 yêu cầu cần kiểm thử, kèm loại kiểm thử, kỹ thuật thiết kế và độ phức tạp của từng yêu cầu. Regression Testing chạy lại toàn bộ test case nên không ghi ở từng dòng.

Mỗi ô ở cột "Design Technique" ghi nhóm kỹ thuật, tên kỹ thuật và điều cần kiểm. Viết tắt theo ISTQB:

| Abbreviation | Technique | Meaning |
|---|---|---|
| EP | Equivalence Partitioning | Phân vùng tương đương |
| BVA | Boundary Value Analysis | Phân tích giá trị biên |
| DTT | Decision Table Testing | Bảng quyết định |
| STT | State Transition Testing | Chuyển trạng thái |

Black-box là kiểm qua hành vi bên ngoài, không dựa vào mã nguồn. Grey-box là kiểm khi biết một phần cách hệ thống hoạt động bên trong. Experience-based là kiểm theo kinh nghiệm hoặc danh sách có sẵn. Ở SEC-1 đến SEC-9, DTT là ma trận vai trò × thao tác (Access Control Matrix), mỗi ô thử qua giao diện và qua request trực tiếp. Checklist-based Testing cũng là kỹ thuật theo ISTQB. Fault Injection, Concurrency Testing, Recovery Testing và API Testing là loại kiểm thử hoặc cách dựng test, không thuộc nhóm kỹ thuật thiết kế của ISTQB. Mã T, R xem Appendix A. Dữ liệu và giá trị biên cụ thể nằm ở Test Specification.

### 2.1 Functional Requirements

Yêu cầu chức năng được nhóm theo tính năng. Ngoại lệ của Use Case nằm cùng tính năng liên quan.

#### 2.1.1 FE-1: Tạo đơn hàng

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `FR-1` | Chọn một hoặc nhiều sản phẩm từ danh sách, không trùng dòng | Function Testing | Black-box: EP + BVA – số dòng sản phẩm, dòng trùng | Trung bình | Nhiều sản phẩm; trùng thì từ chối và chỉ ra dòng trùng |
| `FR-2` | Nhập số lượng mỗi sản phẩm | Function Testing | Black-box: EP + BVA – số lượng | Trung bình | Số nguyên ≥ 1, không giới hạn trên |
| `FR-3` | Nhập tên người nhận | Function Testing | Black-box: EP + BVA – độ dài tên người nhận | Trung bình | Trường chỉ có khoảng trắng coi là thiếu |
| `FR-4` | Nhập số điện thoại người nhận | Function Testing | Black-box: EP + BVA – định dạng số điện thoại | Trung bình | 10 chữ số, bắt đầu bằng 0, sau khi bỏ khoảng trắng hai đầu |
| `FR-5` | Nhập địa chỉ giao | Function Testing | Black-box: EP + BVA – độ dài địa chỉ | Trung bình | Trường chỉ có khoảng trắng coi là thiếu |
| `FR-6` | Kiểm trường bắt buộc | Function Testing | Black-box: EP + BVA – trường bắt buộc để trống | Trung bình | Trường chỉ có khoảng trắng coi là thiếu; chỉ ra tất cả trường còn thiếu |
| `FR-7` | Kiểm định dạng từng trường | Function Testing | Black-box: EP + BVA – định dạng số lượng, số điện thoại | Trung bình | Số lượng nguyên ≥ 1; số điện thoại 10 chữ số, bắt đầu bằng 0 |
| `FR-8` | Hiển thị lại đơn trước khi lưu | Function Testing, User Interface Testing | Black-box: EP + BVA – thông tin đơn hiển thị lại | Đơn giản |  |
| `FR-9` | Chọn xác nhận, sửa hoặc hủy tạo đơn | Function Testing | Black-box: DTT – xác nhận, sửa hoặc hủy | Trung bình |  |
| `FR-10` | Gán mã đơn và lưu trạng thái Chờ xác nhận | Function Testing, Data and Database Integrity Testing | Black-box: STT (T1) – tạo đơn | Trung bình | Bỏ qua trạng thái gửi kèm request tạo đơn |
| `FR-11` | Ghi bản ghi đầu tiên vào lịch sử | Function Testing, Data and Database Integrity Testing | Black-box: STT (T1) – bản ghi lịch sử đầu tiên | Trung bình |  |
| `FR-12` | Thông báo tạo đơn thành công kèm mã | Function Testing | Black-box: EP + BVA – thông báo thành công, mất phản hồi | Đơn giản | Đơn đã lưu mà không hiện được thông báo thì giữ đơn |
| `FR-13` | Hoàn tác giao dịch khi một bước lỗi | Function Testing, Data and Database Integrity Testing | Grey-box: Fault Injection – lỗi lưu, kiểm hoàn tác | Phức tạp | Giao dịch có rollback; lỗi xảy ra trước khi server trả kết quả |
| `FR-14` | Báo lý do tạo đơn không thành công | Function Testing | Grey-box: Fault Injection – lỗi lưu, kiểm thông báo lý do | Trung bình |  |
| `1.0.E1` | Thiếu trường bắt buộc hoặc sai định dạng | Function Testing | Black-box: EP + BVA – trường thiếu hoặc sai định dạng | Trung bình | Trường chỉ có khoảng trắng coi là thiếu |
| `1.0.E2` | Lưu đơn thất bại | Function Testing, Data and Database Integrity Testing | Grey-box: Fault Injection – lỗi lưu, kiểm hoàn tác | Phức tạp | Giao dịch có rollback |

#### 2.1.2 FE-2: Theo dõi tình trạng vận chuyển

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `FR-15` | Admin xem đơn Chờ xác nhận | Function Testing | Black-box: STT – chỉ đơn chờ xác nhận | Đơn giản |  |
| `FR-16` | Tạo vận đơn có mã duy nhất | Function Testing | Black-box: EP + BVA – mã vận đơn duy nhất | Trung bình |  |
| `FR-17` | Chọn Shipper để phân công | Function Testing | Black-box: EP + BVA – có chọn và chưa chọn Shipper | Đơn giản | Chưa chọn Shipper thì từ chối |
| `FR-18` | Chuyển đơn sang Chờ lấy hàng | Function Testing, Business Cycle Testing | Black-box: STT (T2) – phân công đơn | Trung bình |  |
| `FR-19` | Shipper xem đơn được phân công | Function Testing, Security and Access Control Testing | Black-box: EP + BVA – đơn của mình và của Shipper khác | Phức tạp | Phân quyền xem SEC-4 |
| `FR-20` | Chỉ hiện trạng thái kế tiếp T3, T4, T6 | Function Testing, Business Cycle Testing | Black-box: STT + BVA – trạng thái kế tiếp, giới hạn 3 lần giao | Phức tạp | Phụ thuộc đếm theo BR-06; giới hạn 3, biên 2 và 3 |
| `FR-21` | Yêu cầu Shipper xác nhận | Function Testing | Black-box: STT – đồng ý và không đồng ý | Đơn giản | Không đồng ý thì không lưu gì |
| `FR-22` | Chuyển sang trạng thái Shipper chọn | Function Testing, Business Cycle Testing | Black-box: STT (T3, T4, T6) – lấy hàng, giao hàng, giao lại | Trung bình |  |
| `FR-23` | Từ chối bước chuyển không có trên Hình A.2 | Function Testing, Business Cycle Testing, Security and Access Control Testing | Black-box: STT + API Testing – bước chuyển không hợp lệ | Trung bình | Ví dụ Đã giao quay về Đang giao |
| `FR-24` | Lưu người đổi, thời điểm, trạng thái cũ và mới | Function Testing, Data and Database Integrity Testing | Black-box: STT – bản ghi lịch sử sau mỗi bước | Phức tạp | Bất kể ai thay đổi |
| `FR-25` | Customer xem đơn của mình | Function Testing, Security and Access Control Testing | Black-box: EP + BVA – đơn của mình và của Customer khác | Phức tạp | Phân quyền xem SEC-2 |
| `FR-26` | Xem trạng thái hiện tại của đơn | Function Testing | Black-box: STT – trạng thái sau mỗi bước | Đơn giản |  |
| `FR-27` | Xem lịch sử trạng thái theo thời gian, từ cũ đến mới | Function Testing | Black-box: EP + BVA – thứ tự và nội dung lịch sử | Đơn giản | Từ cũ đến mới; không hiển thị người đổi |
| `FR-28` | Customer xem họ tên Shipper được phân công, không nhận được email | Function Testing, Security and Access Control Testing | Black-box: EP – có họ tên, không có email Shipper | Đơn giản | Chỉ khi đơn đã được phân công |
| `FR-29` | Admin xem đơn mọi trạng thái | Function Testing | Black-box: EP + BVA – đơn ở mọi trạng thái | Đơn giản |  |
| `2.0.E1` | Đơn không còn ở Chờ xác nhận | Function Testing | Black-box: Concurrency Testing + STT – hai Admin cùng phân công một đơn | Phức tạp | Người thứ hai bị từ chối kèm lý do |
| `4.0.E1` | Mất kết nối khi đang theo dõi | Function Testing | Black-box: Recovery Testing – mất rồi nối lại kết nối | Phức tạp | Cần phiên khác đổi trạng thái lúc mất kết nối |

#### 2.1.3 FE-3: Hoàn hàng

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `FR-30` | Chỉ gửi yêu cầu khi đơn Đã giao và chưa có yêu cầu hoàn hàng nào | Function Testing, Business Cycle Testing | Black-box: DTT – trạng thái đơn, yêu cầu đã có | Trung bình |  |
| `FR-31` | Chỉ gửi yêu cầu khi còn thời hạn | Function Testing, Business Cycle Testing | Black-box: BVA – trước, đúng và sau hạn 15 ngày | Trung bình | 15 × 24 giờ, tính cả đúng mốc |
| `FR-32` | Bắt buộc chọn lý do hoàn hàng; chọn "Khác" thì nhập mô tả | Function Testing | Black-box: EP + BVA – lý do, độ dài mô tả | Trung bình | 3 lý do; "Khác" phải có mô tả; lý do khác có mô tả thì vẫn lưu |
| `FR-33` | Lưu yêu cầu Chờ duyệt kèm thời điểm gửi | Function Testing, Data and Database Integrity Testing | Black-box: STT (R1) – gửi yêu cầu | Trung bình | Một yêu cầu cho mỗi đơn; bỏ qua trạng thái gửi kèm request |
| `FR-34` | Customer xem trạng thái yêu cầu của mình, kèm lý do từ chối | Function Testing, Security and Access Control Testing | Black-box: EP + BVA – trạng thái yêu cầu, lý do từ chối | Phức tạp |  |
| `FR-35` | Admin xem yêu cầu Chờ duyệt và Đã chấp nhận | Function Testing | Black-box: EP + BVA – yêu cầu chờ duyệt và đã chấp nhận | Đơn giản |  |
| `FR-36` | Chấp nhận yêu cầu | Function Testing | Black-box: STT (R2) – chấp nhận yêu cầu | Trung bình |  |
| `FR-37` | Từ chối yêu cầu, chỉ khi đã nhập lý do từ chối | Function Testing | Black-box: STT (R3) + BVA – độ dài lý do từ chối | Trung bình | Lý do từ chối bắt buộc |
| `FR-38` | Chuyển đơn sang Hư hỏng hoặc Thất lạc theo lý do | Function Testing, Business Cycle Testing | Black-box: DTT – lý do × trạng thái đơn | Trung bình | Một yêu cầu cho mỗi đơn |
| `FR-39` | Ghi nhận Hoàn tất cho yêu cầu Đã chấp nhận | Function Testing | Black-box: STT (R4) – ghi nhận hoàn tất | Trung bình |  |
| `FR-40` | Từ chối bước chuyển yêu cầu không có trên Hình A.2 | Function Testing, Business Cycle Testing, Security and Access Control Testing | Black-box: STT + API Testing – bước chuyển không hợp lệ | Trung bình |  |
| `5.0.E1` | Đơn chưa ở trạng thái Đã giao | Function Testing | Black-box: DTT – đơn ở các trạng thái khác "Đã giao" | Trung bình | Sai nhiều điều kiện thì báo lỗi đầu tiên: trạng thái, thời hạn, đã có yêu cầu |
| `5.0.E2` | Quá thời hạn yêu cầu hoàn hàng | Function Testing | Black-box: BVA – đúng hạn và quá hạn 1 phút | Trung bình | 15 × 24 giờ, tính cả đúng mốc |
| `5.0.E3` | Chưa chọn lý do hoàn hàng, hoặc chọn "Khác" mà chưa nhập mô tả | Function Testing | Black-box: EP + BVA – thiếu lý do, thiếu mô tả | Đơn giản |  |
| `5.0.E4` | Đơn đã có yêu cầu hoàn hàng | Function Testing, Business Cycle Testing | Black-box: DTT – yêu cầu thứ nhất và thứ hai | Trung bình | Một yêu cầu cho mỗi đơn |
| `6.0.E1` | Yêu cầu không còn ở Chờ duyệt | Function Testing | Black-box: Concurrency Testing + STT – hai Admin cùng duyệt một yêu cầu | Phức tạp | Người thứ hai bị từ chối kèm lý do |

#### 2.1.4 FE-4: Xử lý ngoại lệ

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `FR-41` | Chọn loại sự cố khi đơn Đang giao | Function Testing | Black-box: DTT – loại sự cố × trạng thái đơn | Trung bình | Chỉ khi "Đang giao" |
| `FR-42` | Lưu sự cố: đơn, loại, người báo, thời điểm | Function Testing, Data and Database Integrity Testing | Black-box: EP + BVA – nội dung sự cố được lưu | Trung bình |  |
| `FR-43` | Chuyển đơn theo loại sự cố (T9, T5, T10) | Function Testing, Business Cycle Testing | Black-box: STT – trạng thái theo loại sự cố | Trung bình |  |
| `3.0.E1` | Hàng bị hỏng khi giao | Function Testing, Business Cycle Testing | Black-box: STT (T9) – báo hàng hỏng | Trung bình |  |
| `3.0.E2` | Giao không thành công | Function Testing, Business Cycle Testing | Black-box: STT (T5) + BVA – sự cố thứ 2 và thứ 3 | Phức tạp | Phụ thuộc đếm theo BR-06; giới hạn 3, biên 2 và 3 |
| `3.0.E3` | Hàng thất lạc | Function Testing, Business Cycle Testing | Black-box: STT (T10) – báo thất lạc | Trung bình |  |
| `FR-44` | Admin xem sự cố chưa có kết quả | Function Testing | Black-box: EP + BVA – sự cố có và chưa có kết quả | Đơn giản |  |
| `FR-45` | Chuyển đơn sang Đang hoàn hàng khi đạt giới hạn | Function Testing, Business Cycle Testing | Black-box: BVA – đủ và chưa đủ 3 lần | Phức tạp | Phụ thuộc đếm theo BR-06; giới hạn 3, biên 2 và 3 |
| `FR-46` | Xác nhận đã nhận lại hàng | Function Testing, Business Cycle Testing | Black-box: STT (T8) – nhận lại hàng | Trung bình |  |
| `FR-47` | Admin xác nhận thất lạc đơn Đang giao | Function Testing | Black-box: STT – đơn "Đang giao" và trạng thái khác | Trung bình | Chỉ khi "Đang giao" |
| `FR-48` | Ghi sự cố Thất lạc, người báo là Admin | Function Testing, Data and Database Integrity Testing | Black-box: EP + BVA – loại sự cố, người báo | Trung bình |  |
| `FR-49` | Chuyển đơn sang Thất lạc | Function Testing, Business Cycle Testing | Black-box: STT (T10) – xác nhận thất lạc | Trung bình |  |
| `FR-50` | Ghi kết quả xử lý sự cố (bắt buộc, không rỗng) | Function Testing | Black-box: DTT + BVA – loại sự cố × số lần giao, độ dài kết quả | Phức tạp | Phụ thuộc đếm theo BR-06; kết quả bắt buộc, mỗi sự cố ghi một lần |
| `7.0.E1` | Chuyển trả lại khi chưa đạt giới hạn | Function Testing | Black-box: BVA – chưa đủ và đủ 3 lần | Phức tạp | Phụ thuộc đếm theo BR-06; giới hạn 3, biên 2 và 3 |

#### 2.1.5 Account

Đăng ký và đăng nhập là phần dùng chung cho mọi tính năng.

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `FR-51` | Đăng ký bằng họ tên, email, mật khẩu, số điện thoại | Function Testing | Black-box: EP – đủ bốn trường hợp lệ | Trung bình |  |
| `FR-52` | Kiểm đủ bốn trường | Function Testing | Black-box: EP + BVA – trường để trống, độ dài họ tên | Trung bình | Trường chỉ có khoảng trắng coi là thiếu; chỉ ra tất cả trường còn thiếu |
| `FR-53` | Kiểm định dạng email | Function Testing | Black-box: EP + BVA – định dạng và độ dài email | Trung bình | Theo định nghĩa "valid e-mail address" của chuẩn HTML, sau khi bỏ khoảng trắng hai đầu |
| `FR-54` | Từ chối email đã có tài khoản | Function Testing, Security and Access Control Testing | Black-box: EP – email mới, email đã có | Trung bình | So khớp sau khi bỏ khoảng trắng hai đầu, không phân biệt chữ hoa, chữ thường |
| `FR-55` | Kiểm độ dài mật khẩu | Function Testing | Black-box: BVA – độ dài mật khẩu | Trung bình | Từ 8 đến 64 ký tự, tính cả khoảng trắng |
| `FR-56` | Kiểm số điện thoại | Function Testing | Black-box: EP + BVA – định dạng số điện thoại | Trung bình | 10 chữ số, bắt đầu bằng 0, sau khi bỏ khoảng trắng hai đầu |
| `FR-57` | Gán vai trò Customer cho tài khoản đăng ký | Function Testing | Black-box: EP + API Testing – gửi kèm trường vai trò | Đơn giản | Bỏ qua trường vai trò gửi kèm |
| `FR-58` | Đăng nhập bằng email và mật khẩu | Function Testing | Black-box: EP + BVA – email và mật khẩu đúng, khác chữ hoa thường | Trung bình | Email so khớp như FR-54; mật khẩu phân biệt chữ hoa, chữ thường |
| `FR-59` | Báo đăng nhập không thành công | Function Testing, Security and Access Control Testing | Black-box: EP – sai hoặc để trống email, mật khẩu | Trung bình | Cùng một thông báo (SEC-11); để trống thì chỉ ra trường còn thiếu |

**Quy tắc độ phức tạp:**

- Đơn giản: hiển thị hoặc nhập một trường, một vai trò, không đổi trạng thái.
- Trung bình: kiểm hợp lệ có nhiều phân vùng, hoặc một bước chuyển trạng thái của một vai trò.
- Phức tạp: nhiều vai trò hoặc nhiều phiên, giao dịch có rollback, hoặc phụ thuộc số lần giao không thành công.

### 2.2 Non-functional Requirements

| Requirement ID (SRS) | Short Name | Test Type | Design Technique | Complexity | Notes |
|---|---|---|---|---|---|
| `RT-1` | Customer thấy trạng thái mới không tải lại | Function Testing, Security and Access Control Testing | Black-box: Nhiều phiên song song – Customer xem cập nhật real-time | Phức tạp | Kèm SEC-2; SRS: do Shipper hoặc Admin xác nhận |
| `RT-2` | Admin thấy trạng thái mới không tải lại | Function Testing | Black-box: Nhiều phiên song song – Admin xem cập nhật real-time | Phức tạp | SRS: do Shipper hoặc Admin xác nhận |
| `SEC-1` | Đăng nhập cho mọi thao tác, trừ đăng ký và đăng nhập | Security and Access Control Testing | Black-box: DTT – thao tác khi chưa đăng nhập | Phức tạp |  |
| `SEC-2` | Customer chỉ tạo đơn đứng tên mình, chỉ xem đơn và yêu cầu hoàn hàng của mình | Security and Access Control Testing | Black-box: DTT – đơn của Customer khác | Phức tạp | Có phiên Customer thứ hai |
| `SEC-3` | Customer chỉ hoàn hàng cho đơn của mình | Security and Access Control Testing | Black-box: DTT – hoàn hàng cho đơn của người khác | Phức tạp |  |
| `SEC-4` | Shipper chỉ xem, cập nhật đơn được phân công | Security and Access Control Testing | Black-box: DTT – đơn của Shipper khác | Phức tạp |  |
| `SEC-5` | Chỉ Admin tạo vận đơn, phân công | Security and Access Control Testing | Black-box: DTT – vai trò × phân công đơn | Phức tạp |  |
| `SEC-6` | Chỉ Admin duyệt, từ chối, hoàn tất yêu cầu hoàn hàng | Security and Access Control Testing | Black-box: DTT – vai trò × duyệt hoàn hàng | Phức tạp |  |
| `SEC-7` | Chỉ Admin xử lý sự cố | Security and Access Control Testing | Black-box: DTT – vai trò × xử lý sự cố | Phức tạp |  |
| `SEC-8` | Chỉ Shipper được phân công cập nhật và báo sự cố | Security and Access Control Testing | Black-box: DTT – vai trò × cập nhật, báo sự cố | Phức tạp |  |
| `SEC-9` | Đăng xuất và đăng nhập lại | Security and Access Control Testing | Black-box: DTT – thao tác sau khi đăng xuất | Phức tạp |  |
| `SEC-10` | Mật khẩu lưu dạng băm | Data and Database Integrity Testing, Security and Access Control Testing | Grey-box: EP + BVA – mật khẩu lưu dạng băm, mật khẩu 64 ký tự | Trung bình | Không cắt bớt mật khẩu dài tới 64 ký tự; chuẩn hóa NFC trước khi băm |
| `SEC-11` | Thông báo chung khi đăng nhập không thành công | Security and Access Control Testing | Black-box: EP – cùng một thông báo cho mọi lỗi | Trung bình | Cùng mã trạng thái và cùng một thông báo cho cả ba trường hợp |
| `ROB-1` | Hiển thị trạng thái mới nhất sau mất kết nối | Function Testing | Black-box: Recovery Testing – mất rồi nối lại kết nối | Phức tạp |  |
| `UI-1` | Các màn hình của hệ thống | User Interface Testing | Experience-based: Checklist-based Testing – đủ màn hình, khớp mockup | Đơn giản | Bố cục chi tiết theo mockup ở giai đoạn 2 |
| `CI-1` | Thông báo cho Customer khi trạng thái đổi | Function Testing | Black-box: Nhiều phiên song song – thông báo khi trạng thái đổi | Trung bình | Thông báo trong ứng dụng |
| `DI-1` | Lịch sử trạng thái chỉ thêm, không sửa, không xóa | Data and Database Integrity Testing | Black-box: API Testing – sửa, xóa bản ghi lịch sử | Trung bình |  |
| `DI-2` | Từ chối lưu chuỗi dài hơn độ dài ở mục 4.2 của SRS | Function Testing, Data and Database Integrity Testing | Black-box: EP + BVA – độ dài các trường văn bản | Trung bình | Chỉ ra tất cả trường vượt độ dài; đếm ký tự theo mục 4.2 của SRS; cơ sở dữ liệu không lưu chuỗi đó |
| `OE-1` | Ứng dụng web truy cập qua trình duyệt | Function Testing | Black-box: Mở trực tiếp trên trình duyệt – các màn hình chính | Đơn giản |  |
| `OE-2` | Chạy đúng trên Chrome cho máy tính | Function Testing | Black-box: Chạy bộ test trên Chrome – bản ổn định mới nhất | Trung bình | Chrome cho máy tính |
| `CO-1` | Cập nhật theo sự kiện, không tự tải lại theo chu kỳ | Function Testing | Black-box: Theo dõi request mạng – không tự tải lại theo chu kỳ | Trung bình |  |
| `CO-2` | Giao diện bằng tiếng Việt, đúng tên trong SRS | User Interface Testing | Experience-based: Checklist-based Testing – nhãn và tên trạng thái tiếng Việt | Đơn giản | Cùng mức với UI-1 |

Quy tắc độ phức tạp ở trên áp dụng cho cả bảng này.

### 2.3 Features Not to Be Tested

| Feature | Reason |
|---|---|
| Báo cáo thống kê | Đề bài không yêu cầu |
| Quản lý tài khoản Admin, Shipper; xóa dữ liệu cá nhân | Ngoài phạm vi; tài khoản Admin và Shipper có sẵn trong dữ liệu mẫu |
| Sửa, hủy, tìm kiếm đơn hàng đã lưu | Ngoài phạm vi phiên bản này |
| Thanh toán, phí, hoàn tiền, bồi thường | Hệ thống không xử lý tiền, chỉ ghi nhận kết quả xử lý |
| Danh mục sản phẩm, đánh giá sản phẩm, kho trung chuyển | Ngoài phạm vi phiên bản này |
| Nhiều cửa hàng | Hệ thống chỉ phục vụ một cửa hàng |
| Giao diện phần mềm và giao diện phần cứng | Hệ thống không kết nối với phần mềm hay thiết bị bên ngoài |

## 3. Test Strategy

Mục này nêu cách kiểm thử: các loại kiểm thử và kỹ thuật cho từng loại (mục 3.1), bốn giai đoạn kiểm thử (mục 3.2), công cụ (mục 3.3) và định dạng test case (mục 3.4). Mỗi loại kiểm thử "Có" ở mục 1.4 có một bảng đủ bốn ý theo slide Test Plan: mục tiêu, kỹ thuật, tiêu chí hoàn thành, lưu ý đặc biệt.

### 3.1 Testing Types

#### 3.1.1 Function Testing

| Item | Details |
|---|---|
| **Test Objective** | - Bảo đảm mỗi yêu cầu chức năng ở SRS mục 3.1 đến mục 3.5 chạy đúng với dữ liệu hợp lệ, và bị từ chối kèm lý do với dữ liệu không hợp lệ hay thao tác không được phép.<br>- Loại này gồm cả kiểm cập nhật real-time (RT-1, RT-2, ROB-1) vì đó là kiểm hành vi có hay không. |
| **Technique** | - Với mỗi dòng ở mục 2.1 và mục 2.2 thuộc loại này, mỗi thành viên viết test case của module mình (mục 4.1) cho đường chính, đường thay thế và từng ngoại lệ, dùng phân vùng tương đương và giá trị biên cho trường nhập.<br>- Mỗi ngoại lệ và mỗi bước chuyển trạng thái "chặn" có ít nhất một ca âm.<br>- Test case chạy bằng Playwright; kết quả mong đợi là trạng thái đơn, thông báo lỗi hoặc dữ liệu hiển thị đúng theo SRS.<br>- Real-time kiểm theo kiểu có/không bằng các phiên trình duyệt chạy song song (các browser context của Playwright).<br>- SRS nói thay đổi do Shipper hoặc Admin xác nhận, nên làm cả hai: phiên Shipper xác nhận đổi trạng thái (T3, T4), và phiên Admin xác nhận đổi trạng thái (ví dụ T2, T8, T10, T11 hoặc T12); phiên Customer chủ đơn phải thấy trạng thái mới mà không tải lại trang (RT-1).<br>- Phiên Admin đang mở Bảng điều khiển (FR-29) phải cập nhật khi Shipper hoặc Admin khác đổi trạng thái (RT-2).<br>- Thêm một Customer khác đang mở màn hình đơn của mình, phiên này không được nhận cập nhật của đơn kia (RT-1 cộng SEC-2).<br>- Hai phiên Admin thao tác cùng một đơn hoặc cùng một yêu cầu dùng để kiểm 2.0.E1 và 6.0.E1. |
| **Completion Criteria** | Mọi test case của các dòng mục 2 loại Function Testing có Result `Pass`, hoặc `Fail` kèm lỗi mức Thấp còn mở (mức độ ở mục 1.4). |
| **Special Considerations** | - Unit test (Vitest, mục 3.3) là của TV3, TV4; phần Function Testing ở system test không thay unit test của họ.<br>- Trình duyệt chạy test là Chrome cho máy tính (OE-2). |

#### 3.1.2 Business Cycle Testing

| Item | Details |
|---|---|
| **Test Objective** | - Bảo đảm mỗi quy tắc nghiệp vụ BR-01 đến BR-07 được áp dụng đúng trên toàn vòng đời đơn hàng và yêu cầu hoàn hàng: chỉ chuyển trạng thái theo các bước T1 đến T12 và R1 đến R4 của Hình A.2, không có bước nào khác.<br>- Phần "chức năng chạy theo lịch định kỳ" của slide không áp dụng, vì hệ thống chạy theo sự kiện (CO-1). |
| **Technique** | Dùng năm công cụ dưới đây:<br>- (a) Ma trận chuyển trạng thái đơn 9 × 9<br>- (b) Ma trận yêu cầu hoàn hàng 4 × 4<br>- (c) Hai bảng quyết định<br>- (d) Năm vòng đời đầu-cuối<br>- (e) Quy tắc nghiệp vụ và nơi kiểm |
| **Completion Criteria** | - Mọi ô của hai ma trận có kết quả đúng ma trận (ô hợp lệ chạy được, ô "chặn" bị từ chối cả qua giao diện lẫn request trực tiếp, riêng request ở dòng "(bắt đầu)" được bỏ qua trạng thái gửi kèm);<br>- cả hai bảng quyết định có ít nhất một ca cho mỗi dòng;<br>- năm vòng đời chạy `Pass`;<br>- mỗi quy tắc BR-01 đến BR-07 có ít nhất một test case `Pass`. |
| **Special Considerations** | - Vòng đời 3 cần đưa đơn qua nhiều lần giao không thành công nên dùng dữ liệu seed hoặc script dựng sẵn trạng thái.<br>- Vòng đời dùng tài khoản của cả ba vai trò, nên chỉ chạy đủ được sau khi TV3, TV4 xong A59, A60, A62. |

Mã Tn, Rn lấy từ bảng ở Phụ lục A.2 của SRS. Trong hai ma trận, hàng là trạng thái hiện tại, cột là trạng thái đích.

**(a) Ma trận chuyển trạng thái đơn 9 × 9**

- Số ở tiêu đề cột là thứ tự trạng thái, cùng thứ tự với cột "From" từ trên xuống.
- Ô hợp lệ ghi mã bước chuyển kèm vai trò kích hoạt; mọi ô còn lại, kể cả đường chéo (đơn "chuyển" sang chính trạng thái đang có), là "chặn".
- Mỗi ô "chặn" thử hai lần: qua giao diện (không có nút) và qua request gửi thẳng tới server (phải bị từ chối kèm lý do, FR-23).
- T1 không có trạng thái nguồn nên ghi ở dòng "(bắt đầu)". Riêng dòng này, server không từ chối request gửi thẳng mà bỏ qua trạng thái gửi kèm: đơn vẫn bắt đầu ở "Chờ xác nhận" (FR-10).
- Sự cố chỉ báo được khi đơn ở "Đang giao" (SRS Phụ lục A.2).
- Ba hàng trạng thái kết thúc ("Đã hoàn về người bán", "Hư hỏng", "Thất lạc") ghi "chặn" vì SRS gọi là trạng thái kết thúc.

| From \\ To | 1. Chờ xác nhận | 2. Chờ lấy hàng | 3. Đang giao | 4. Đã giao | 5. Giao không thành công | 6. Đang hoàn hàng | 7. Đã hoàn về người bán | 8. Hư hỏng | 9. Thất lạc |
|---|---|---|---|---|---|---|---|---|---|
| (bắt đầu) | T1 (Customer) | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn |
| Chờ xác nhận | chặn | T2 (Admin) | chặn | chặn | chặn | chặn | chặn | chặn | chặn |
| Chờ lấy hàng | chặn | chặn | T3 (Shipper) | chặn | chặn | chặn | chặn | chặn | chặn |
| Đang giao | chặn | chặn | chặn | T4 (Shipper) | T5 (Shipper) | chặn | chặn | T9 (Shipper) | T10 (Shipper hoặc Admin) |
| Đã giao | chặn | chặn | chặn | chặn | chặn | chặn | chặn | T11 (Admin) | T12 (Admin) |
| Giao không thành công | chặn | chặn | T6 (Shipper, chưa đạt giới hạn BR-06) | chặn | chặn | T7 (Admin, đạt giới hạn BR-06) | chặn | chặn | chặn |
| Đang hoàn hàng | chặn | chặn | chặn | chặn | chặn | chặn | T8 (Admin) | chặn | chặn |
| Đã hoàn về người bán | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn |
| Hư hỏng | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn |
| Thất lạc | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn | chặn |

**(b) Ma trận yêu cầu hoàn hàng 4 × 4**

- Cùng quy ước với ma trận (a). Trạng thái yêu cầu: 1. "Chờ duyệt", 2. "Đã chấp nhận", 3. "Bị từ chối", 4. "Hoàn tất".
- Mỗi ô "chặn" cũng thử qua giao diện và qua request trực tiếp (FR-40).
- Ở dòng "(bắt đầu)", server bỏ qua trạng thái gửi kèm và yêu cầu vẫn bắt đầu ở "Chờ duyệt" (FR-33).
- Hai Admin cùng duyệt một yêu cầu: người thứ hai bị từ chối (6.0.E1).
- Số yêu cầu mà một đơn được gửi: tối đa một (5.0.E4).

| From \\ To | 1. Chờ duyệt | 2. Đã chấp nhận | 3. Bị từ chối | 4. Hoàn tất |
|---|---|---|---|---|
| (bắt đầu) | R1 (Customer) | chặn | chặn | chặn |
| Chờ duyệt | chặn | R2 (Admin) | R3 (Admin) | chặn |
| Đã chấp nhận | chặn | chặn | chặn | R4 (Admin) |
| Bị từ chối | chặn | chặn | chặn | chặn |
| Hoàn tất | chặn | chặn | chặn | chặn |

**(c) Hai bảng quyết định**

Bảng thứ nhất là UC-06, chỉ dùng điều kiện và kết quả SRS đã nêu (BR-05, UC-06).

| Return Reason | Admin Action | Resulting Request Status | Resulting Order Status |
|---|---|---|---|
| "Hàng lỗi / hư hỏng" | Chấp nhận (yêu cầu "Chờ duyệt") | "Đã chấp nhận" (R2) | "Đã giao" sang "Hư hỏng" (T11) |
| "Chưa nhận được hàng" | Chấp nhận (yêu cầu "Chờ duyệt") | "Đã chấp nhận" (R2) | "Đã giao" sang "Thất lạc" (T12) |
| "Khác" (kèm mô tả) | Chấp nhận (yêu cầu "Chờ duyệt") | "Đã chấp nhận" (R2) | Không đổi ("Đã giao"): UC-06 bước 4 chỉ đổi trạng thái đơn khi lý do thuộc BR-05 (BR-01) |
| Bất kỳ lý do | Từ chối (yêu cầu "Chờ duyệt") | "Bị từ chối" (R3) | Không đổi ("Đã giao") |
| Bất kỳ lý do | Ghi nhận hoàn tất (yêu cầu "Đã chấp nhận") | "Hoàn tất" (R4) | Không đổi |
| Bất kỳ lý do | Chấp nhận, từ chối hoặc hoàn tất khi yêu cầu không ở trạng thái tương ứng | Không đổi, báo lý do (6.0.E1 cho yêu cầu không còn ở "Chờ duyệt"; FR-40 cho bước không có trên Hình A.2, ví dụ hoàn tất yêu cầu chưa ở "Đã chấp nhận") | Không đổi |

Bảng thứ hai là bước 3 của UC-07: loại sự cố, trạng thái đơn và việc số lần giao không thành công đã đạt giới hạn (BR-06; giới hạn 3 lần) quyết định đi bước 4, bước 5 hay ngoại lệ 7.0.E1.

| Issue Type | Order Status | Failed Delivery Count | Result |
|---|---|---|---|
| "Giao không thành công" | "Giao không thành công" | Đạt giới hạn, 3 lần (BR-06) | Bước 4: Admin chuyển đơn sang "Đang hoàn hàng" (T7) rồi ghi kết quả |
| "Giao không thành công" | "Giao không thành công", chưa sang "Đang hoàn hàng" | Đạt giới hạn, 3 lần (BR-06) | Ghi kết quả (FR-50) bị từ chối với cả ba sự cố của đơn: Admin phải chuyển đơn sang "Đang hoàn hàng" (T7) trước |
| "Giao không thành công" | "Giao không thành công" | Chưa đạt giới hạn, dưới 3 lần (BR-06) | Bước 5: ghi kết quả; Admin yêu cầu chuyển trả lại thì 7.0.E1 từ chối |
| "Giao không thành công" | Không còn là "Giao không thành công" (ví dụ đã giao lại, T6) | Bất kỳ | Bước 5: ghi kết quả |
| "Hàng hỏng" hoặc "Thất lạc" | Bất kỳ | Bất kỳ | Bước 5: ghi kết quả |

Giá trị biên của BR-06 (giới hạn 3 lần). Số lần đếm bằng số sự cố loại "Giao không thành công" đã ghi cho đơn.

| Boundary Case | T6 | T7 |
|---|---|---|
| Giao không thành công ở lần thứ 2 | Hợp lệ | Bị 7.0.E1 từ chối |
| Giao không thành công ở lần thứ 3 | Bị chặn | Hợp lệ |
| Gửi thẳng T6 khi đã đủ 3 lần | Phải bị từ chối; dựng bằng dữ liệu seed | Không áp dụng |

Biên thời hạn hoàn hàng ở BR-03 (15 × 24 giờ, đúng mốc vẫn hợp lệ) kiểm trong vòng đời hoàn hàng bên dưới.

**(d) Năm vòng đời đầu-cuối**

Mỗi vòng chạy từ đầu tới trạng thái kết thúc và kiểm lịch sử trạng thái của đơn ở mỗi bước đổi trạng thái đơn (T1 đến T12).

| No. | Life Cycle | Steps |
|---|---|---|
| 1 | Giao thành công | T1, T2, T3, T4 |
| 2 | Giao lại rồi thành công | T1, T2, T3, T5, T6, T4, giao lại tối đa 2 lần |
| 3 | Trả lại | T1, T2, T3, T5 lặp tới khi đạt giới hạn (có T6 giữa các lần), rồi T7 và T8 |
| 4 | Hỏng hoặc thất lạc khi giao | - T1, T2, T3 rồi T9 do Shipper<br>- T1, T2, T3 rồi T10 do Shipper<br>- T1, T2, T3 rồi T10 do Admin xác nhận thất lạc |
| 5 | Hoàn hàng | - Đơn tới "Đã giao" (T4), Customer gửi yêu cầu (R1), Admin chấp nhận (R2) với từng lý do của BR-05 (lý do "Hàng lỗi / hư hỏng" đi T11, lý do "Chưa nhận được hàng" đi T12), rồi ghi nhận hoàn tất (R4)<br>- Nhánh khác: Admin từ chối (R3)<br>- Thử gửi yêu cầu ngay trước và ngay sau mốc hết hạn (BR-03) |

**(e) Quy tắc nghiệp vụ và nơi kiểm**

| Rule | Covered By |
|---|---|
| BR-01 | Hai ma trận (a), (b): mọi ô "chặn"; mọi vòng đời |
| BR-02 | Vòng đời 5; thử gửi yêu cầu hoàn hàng với đơn ở 8 trạng thái còn lại (ma trận a, hàng khác "Đã giao") |
| BR-03 | Vòng đời 5, biên hạn hoàn hàng: 15 × 24 giờ, đúng mốc vẫn hợp lệ |
| BR-04 | Vòng đời 5, đủ 3 lý do ("Hàng lỗi / hư hỏng", "Chưa nhận được hàng", "Khác" kèm mô tả); gửi không chọn lý do; chọn "Khác" mà không có mô tả |
| BR-05 | Bảng quyết định UC-06; vòng đời 5 |
| BR-06 | Bảng quyết định UC-07 và giá trị biên; vòng đời 2 và 3 |
| BR-07 | Mọi vòng đời: không có thao tác hay trường nào xử lý tiền, chỉ ghi nhận kết quả xử lý (vòng đời 3, 4, 5) |

#### 3.1.3 User Interface Testing

| Item | Details |
|---|---|
| **Test Objective** | Bảo đảm giao diện đúng với mockup đã duyệt và dùng được cho từng vai trò: điều hướng giữa các màn hình, nhập liệu, hiển thị trạng thái, thông báo lỗi. |
| **Technique** | - Đối chiếu từng màn hình ở UI-1 với mockup của TV3, theo bảng dưới đây.<br>- Với mỗi màn hình, người test module đó (mục 4.1) mở màn hình bằng đúng vai trò, so bố cục, nhãn, trường nhập và nút với mockup, rồi thử điều hướng sang màn hình kế.<br>- Việc so mockup làm bằng tay (mục 3.3); test Playwright chỉ kiểm sự có mặt và hoạt động của các phần tử chính. |
| **Completion Criteria** | - Mọi màn hình ở UI-1 khớp mockup tương ứng.<br>- Chỗ lệch được ghi thành lỗi mức Thấp hoặc Trung bình (mục 1.4) và chỉ chấp nhận được khi lỗi còn mở có mức Thấp. |
| **Special Considerations** | - Mockup làm ở giai đoạn 2 (A8 đến A16).<br>- Có 9 mockup, kèm bảng ánh xạ màn hình với TC.<br>- Ngôn ngữ giao diện là tiếng Việt (CO-2) và trình duyệt là Chrome cho máy tính (OE-2). |

Màn hình và mockup tương ứng:

| Screen | Mockup |
|---|---|
| Đăng nhập | A8 |
| Đăng ký | A9 |
| Bảng điều khiển Admin | A10 |
| Trang chủ Customer | A11 |
| Tạo đơn hàng | A12 |
| Chi tiết đơn hàng | A13 |
| Yêu cầu hoàn hàng | A14 |
| Theo dõi vận chuyển | A15 |
| Màn hình giao hàng của Shipper | A16 |

#### 3.1.4 Data and Database Integrity Testing

| Item | Details |
|---|---|
| **Test Objective** | Bảo đảm dữ liệu đơn hàng, yêu cầu hoàn hàng, sự cố và lịch sử trạng thái được lưu đúng, không mất, không bị sửa, và giao dịch tạo đơn hoàn tác đủ khi lỗi. |
| **Technique** | - Sau mỗi thao tác đổi trạng thái đơn (T1 đến T12), đọc lại cơ sở dữ liệu và kiểm bản ghi lịch sử: người đổi, thời điểm, trạng thái cũ, trạng thái mới (FR-24); bản ghi đầu của đơn có trạng thái cũ để trống (T1).<br>- Kiểm mã đơn hàng, mã vận đơn, mã yêu cầu hoàn hàng và mã sự cố là duy nhất khi tạo nhiều bản ghi liên tiếp.<br>- Ép lỗi giữa chừng khi lưu đơn và kiểm rollback: không còn đơn, không còn bản ghi lịch sử, Customer nhận lý do (FR-13, FR-14).<br>- Gửi request sửa hoặc xóa bản ghi lịch sử, phải bị từ chối và cơ sở dữ liệu không đổi (DI-1).<br>- Kiểm SEC-10: không có mật khẩu đọc lại được trong cơ sở dữ liệu; mật khẩu 64 ký tự vẫn đăng nhập được. |
| **Completion Criteria** | - Mọi thao tác đổi trạng thái đơn (T1 đến T12) ở vòng đời 1 đến 5 (mục 3.1.2) để lại đúng một bản ghi lịch sử với bốn trường đúng;<br>- không có mã trùng;<br>- rollback không để lại dữ liệu;<br>- DI-1 bị từ chối ở mọi lần thử;<br>- SEC-10 đạt (không có mật khẩu đọc lại được, mật khẩu 64 ký tự đăng nhập được). |
| **Special Considerations** | - Server giữ dữ liệu trong bộ nhớ, không có database server (mục 1.5, mục 4.2), nên "đọc lại cơ sở dữ liệu" nghĩa là đọc qua API hoặc qua đối tượng lưu trữ của server trong test.<br>- Ép lỗi giữa chừng dùng header `X-Simulate-Failure` của server, với bốn điểm lỗi `ORDER_STORE`, `ORDER_HISTORY`, `ORDER_SUCCESS`, `DELIVERY_STORE` (TV4 làm).<br>- Lịch sử hiển thị theo thứ tự từ cũ đến mới (FR-27); kiểm lưu trữ không phụ thuộc điều đó. |

#### 3.1.5 Security and Access Control Testing

| Item | Details |
|---|---|
| **Test Objective** | Bảo đảm mỗi vai trò chỉ làm được thao tác được phép và chỉ thấy dữ liệu của mình (SEC-1 đến SEC-11; SEC-10 kiểm cùng cơ sở dữ liệu ở mục 3.1.4), kể cả khi gửi request thẳng tới server mà không qua giao diện. |
| **Technique** | - Lập ma trận vai trò × thao tác.<br>- Vai trò: Chưa đăng nhập, Customer chủ đơn, Customer khác, Shipper được phân công, Shipper khác, Admin.<br>- Thao tác: các thao tác của SEC-1 đến SEC-9 và SEC-11 (đăng nhập và đăng ký, tạo và xem đơn, tạo đơn đứng tên Customer khác (SEC-2), gửi yêu cầu hoàn hàng, xem yêu cầu hoàn hàng, xem và cập nhật đơn giao, tạo vận đơn và phân công, duyệt, từ chối và hoàn tất yêu cầu hoàn hàng, báo và xử lý sự cố, đăng xuất).<br>- Mỗi ô thử hai cách: qua giao diện (nút có hiện hay không) và qua request trực tiếp (server phải từ chối hoặc cho phép đúng).<br>- Với ô cho phép, kiểm kết quả đúng; với ô cấm, kiểm dữ liệu không đổi.<br>- Thêm kiểm sau đăng xuất: quay lại trang cũ phải bị chuyển về đăng nhập (SEC-9).<br>- Kiểm cập nhật real-time không lọt sang Customer khác ở mục 3.1.1.<br>- Kiểm SEC-11: cùng mã trạng thái và cùng một thông báo cho các trường hợp sai email, sai mật khẩu, tài khoản không tồn tại. |
| **Completion Criteria** | - Mọi ô của ma trận có kết quả đúng ở cả hai cách thử.<br>- SEC-11 cho cùng mã trạng thái và cùng một thông báo ở cả ba trường hợp.<br>- Không còn lỗi mức Nghiêm trọng về phân quyền. |
| **Special Considerations** | - Mọi sai phân quyền là mức Nghiêm trọng (mục 1.4), nên gặp một ô sai thì người test báo ngay cho TV4, không chờ hết bộ test.<br>- Đăng nhập bằng email và mật khẩu (FR-58). |

#### 3.1.6 Regression Testing

| Item | Details |
|---|---|
| **Test Objective** | Bảo đảm thay đổi mới (sửa lỗi, tích hợp thêm) không làm hỏng chỗ đã chạy đúng. |
| **Technique** | - Toàn bộ bộ test Playwright sẽ chạy lại trên CI mỗi khi mã thay đổi và một lần trước buổi demo (task A84; CI hiện mới chạy build và unit test).<br>- TV2 (trưởng test) so kết quả với lần chạy trước và với cột Result của test case; ca nào trước đó `Pass` nay `Fail` thì ghi lỗi mới, gắn nhãn `bug`, ghi mã lỗi vào cột Note (`Bug #n`). |
| **Completion Criteria** | Không có ca nào trước đó `Pass` chuyển sang `Fail` ở lần chạy cuối trước demo. |
| **Special Considerations** | Chỉ chạy lại được phần đã viết thành test tự động; phần so mockup làm bằng tay (mục 3.1.3) nên người test từng module (mục 4.1) chạy lại bằng tay trước demo. |

### 3.2 Test Stages

Bốn giai đoạn theo slide, chọn theo task trong backlog.

| Stage | Backlog Task | Performed By | Approach |
|---|---|---|---|
| Unit test | A73, A74, A76, A77, A79 | TV3 (frontend), TV4 (server) | Unit test case viết theo quy tắc SRS. Test từng hàm và module bằng Vitest (mục 3.3). TV2 không làm giai đoạn này |
| Integration test | A59, A60, A62 (các task "Integrate …") | Cả 4 thành viên theo module (mục 4.1) | Người test module liên quan (mục 4.1) kiểm chỗ nối sau khi TV3, TV4 xong A59, A60, A62: Admin với đơn hàng, Admin với sự cố giao hàng, quản lý đơn với quản lý hoàn hàng |
| System test | A80, A81, A83 | Cả 4 thành viên theo module (mục 4.1) | Chạy trọn các loại ở mục 3.1 trên hệ thống đã ghép: real-time (A80, TV1), Shipper và ngoại lệ (A81, TV2 và TV4), toàn hệ thống (A83, TV2), bằng Playwright |
| Acceptance test | Không có trong backlog | Cả nhóm | Nhóm không có khách hàng thật, nên buổi demo với giảng viên được coi là nghiệm thu (giả định ở mục 1.4) |

Test case cho giai đoạn system do cả 4 thành viên viết theo module (mục 4.1); TV2 điều phối ở task A69. Regression Testing (A84) chạy lại bộ test của giai đoạn system.

### 3.3 Test Tools

Xếp theo các nhóm công cụ của slide.

| Tool Category | Tool |
|---|---|
| Ghi lỗi | Công cụ theo dõi lỗi của nhóm, nhãn `bug` |
| Unit test | Vitest 2.1.9, môi trường jsdom, Testing Library cho component |
| Function test | Playwright |
| Real-time | Playwright, nhiều browser context (phiên Customer, phiên Shipper hoặc Admin đổi trạng thái, phiên Bảng điều khiển Admin, thêm phiên Customer khác); server đẩy cập nhật qua SSE ở `/api/v1/events` |
| Chạy lại bộ test | CI (hiện chạy build và unit test; Playwright thêm ở task A84) |
| Load / Performance test | Không dùng (lý do ở mục 1.4) |
| Sinh dữ liệu test | Dữ liệu seed của server |
| Giả lỗi | Header `X-Simulate-Failure` của server |
| Kiểm giao diện | So với mockup bằng tay |

### 3.4 Test Case Format

ID test case là chuỗi cố định dạng `TC-<MODULE>-<NNN>`, không đánh số bằng công thức, vì công thức tự đổi số khi chèn dòng và làm gãy liên kết tới script và mã lỗi. Module Code, tiền tố ID và số TC trong workbook ngày 25/11/2026:

| Module Code | Scope | ID | Number of TCs |
|---|---|---|---|
| ORD | FE-1 Tạo đơn hàng | `TC-ORD-001` … | 55 |
| TRK | FE-2 Theo dõi vận chuyển | `TC-TRK-001` … | 48 |
| RET | FE-3 Hoàn hàng | `TC-RET-001` … | 100 |
| ISS | FE-4 Xử lý ngoại lệ | `TC-ISS-001` … | 70 |
| ACC | Tài khoản (FR-51 đến FR-59) | `TC-ACC-001` … | 50 |
| NFR | RT, SEC, ROB, UI, CI, DI, OE, CO | `TC-NFR-001` … | 66 |
| BCT | Business Cycle Testing (mục 3.1.2) | `TC-BCT-001` … | 34 |
| Cộng |  |  | 423 |

Các cột của test case và nội dung ghi vào:

| Column | Content |
|---|---|
| Description | hành vi và ID SRS |
| Procedure | các bước, có đánh số |
| Expected | kết quả, dùng tên trạng thái của Hình A.2 |
| Inter-test case Dependence | vai trò, trạng thái ban đầu, ca phải chạy trước |
| Result | `Pass`, `Fail` hoặc `N/A`; để trống nghĩa là chưa test |
| Note | `Bug #n` và đường dẫn script tự động |

Mỗi dòng ở mục 2 có ít nhất một test case. Ngoại lệ và bước chuyển "chặn" có ít nhất một ca âm. DI-2 xếp vào module NFR. Tên test Playwright mô tả hành vi và không chứa ID SRS; ID SRS chỉ nằm ở cột Description của file Excel.

## 4. Resources

### 4.1 Human Resources

Cả 4 thành viên tham gia kiểm thử, chia theo module (mục 3.4).

| Role | Person | Responsibilities |
|---|---|---|
| Tester (ACC, NFR); cập nhật SRS | TV1 | Test case hệ thống và chạy test của module ACC, NFR; chạy Real-time test (A80); sửa SRS khi lỗi do yêu cầu sai hoặc SRS lệch code (A43, A71) và review cuối SRS (A87) |
| Test Leader, Tester (TRK, BCT) | TV2 | Viết Test Plan; test case hệ thống và chạy test của module TRK, BCT; điều phối test case hệ thống (A69); chạy System test (A83) và Regression test (A84); thiết lập CI chạy lại bộ test (A84); viết Test Report; cùng TV4 chạy Shipper và ngoại lệ (A81) với phần luồng Shipper của TRK |
| Tester (ORD); unit test frontend | TV3 | Test case hệ thống và chạy test của module ORD; unit test phía frontend (A73, A74, A76, A77, A79); sửa lỗi giao diện (A75, A78, A82); dựng nền Playwright |
| Tester (RET, ISS); unit test server | TV4 | Test case hệ thống và chạy test của module RET, ISS; chạy Shipper và ngoại lệ (A81) với phần ISS; unit test phía server (A73, A74, A76, A77, A79); dữ liệu seed và cách giả lỗi lưu đơn cho test; sửa lỗi server (A75, A78, A82) |

Danh sách việc test của từng người (test gì, ai test, đã xong chưa, ghi chú) ở Bảng phân công.

### 4.2 System

| Component | Configuration |
|---|---|
| Server | Node.js, module `http`, TypeScript, cổng 3000. API REST ở `/api/v1`, cập nhật real-time qua SSE ở `/api/v1/events`. Mật khẩu băm bằng scrypt (SEC-10) |
| Client | React 18, Vite 5, TypeScript 5, Tailwind CSS 3. Trình duyệt: Chrome cho máy tính, bản ổn định mới nhất (OE-2) |
| Database server | Không có. Server giữ dữ liệu trong bộ nhớ và nạp lại từ dữ liệu seed khi khởi động; nhóm chốt cách lưu này cho phiên bản 1.0 (mục 1.5, mục 1.6) |
| Môi trường CI | CI chạy build và unit test; chạy lại bộ Playwright (mục 3.3) thêm ở task A84 |

## 5. Test Milestones and Estimation

### 5.1 Test Design Effort

| Complexity | Number of Rows | Effort per Row (person-day) | Total (person-day) |
|---|---|---|---|
| Đơn giản | 16 | 0,25 (2 giờ) | 4 |
| Trung bình | 52 | 0,5 (4 giờ) | 26 |
| Phức tạp | 26 | 1,5 (12 giờ) | 39 |
| Cộng | 94 | Không áp dụng | 69 |

### 5.2 Test Execution Effort

| Test Run | Number of TCs | Effort per TC (person-day) | Total (person-day) |
|---|---|---|---|
| Lượt đầu, tự động | 332 | 0,05 (24 phút) | 16,6 |
| Lượt đầu, thủ công | 91 | 0,125 (1 giờ) | 11,375 |
| Regression trước demo, tự động | 332 | Không áp dụng | 1 |
| Regression trước demo, thủ công | 91 | 0,125 (1 giờ) | 11,375 |
| Cộng | 423 | Không áp dụng | 40,35 |

### 5.3 Test Milestones

| Milestone | Effort (person-day) | Start | End |
|---|---|---|---|
| Test planning | 1 | 28/10/2026 | 06/11/2026 |
| Test design (viết test case) | 69 (bằng dòng Cộng ở bảng độ phức tạp) | 13/11/2026 | 23/11/2026 |
| Test execution | 40,35 (bằng dòng Cộng ở bảng lượt chạy) | 24/11/2026 | 24/12/2026 |
| Test evaluation (Test Report) | 1 | 24/12/2026 | 25/12/2026 |

## 6. Deliverables

Sản phẩm bàn giao của việc kiểm thử gồm Test Plan (TP), Test Cases (TC) và Test Report (TR).

| Deliverable | Delivered By | Delivered To |
|---|---|---|
| Test Plan | TV1 | Giảng viên |
| Test Cases | TV1 | Giảng viên |
| Test Report | TV1 | Giảng viên |

Thành phần của từng sản phẩm:

| Deliverable | Component | Prepared By |
|---|---|---|
| TP | Test Plan | TV2 |
| TC | Test Specification | TV1, TV2, TV3, TV4 |
| TC | System Test Cases | TV1, TV2, TV3, TV4 |
| TC | Unit Test Cases | TV3, TV4 |
| TC | Kịch bản test tự động | TV1, TV2, TV3, TV4 |
| TR | System Test Report | TV2 |
| TR | Unit Test Report | TV3, TV4 |

## Appendix A: State Transitions

Phụ lục này giải thích các mã bước chuyển trạng thái dùng trong tài liệu. T1 đến T12 là bước chuyển của đơn hàng, R1 đến R4 là bước chuyển của yêu cầu hoàn hàng. Bước chuyển không có trong bảng đều phải bị hệ thống từ chối.

![Hình 1. Sơ đồ trạng thái đơn hàng và yêu cầu hoàn hàng (nguồn: Hình A.2 của SRS)](../srs/diagrams/state.png)

*Hình 1. Sơ đồ trạng thái đơn hàng và yêu cầu hoàn hàng (nguồn: Hình A.2 của SRS)*

| Code | From State | To State | Actor or Trigger |
|---|---|---|---|
| T1 | (bắt đầu) | Chờ xác nhận | Customer tạo đơn thành công |
| T2 | Chờ xác nhận | Chờ lấy hàng | Admin tạo vận đơn và phân công Shipper |
| T3 | Chờ lấy hàng | Đang giao | Shipper xác nhận đã lấy hàng, bắt đầu giao |
| T4 | Đang giao | Đã giao | Shipper xác nhận giao thành công |
| T5 | Đang giao | Giao không thành công | Shipper báo sự cố loại Giao không thành công |
| T6 | Giao không thành công | Đang giao | Shipper giao lại, khi số lần giao không thành công chưa đạt giới hạn 3 lần |
| T7 | Giao không thành công | Đang hoàn hàng | Admin chuyển đơn sang trả lại, khi số lần giao không thành công đạt giới hạn 3 lần |
| T8 | Đang hoàn hàng | Đã hoàn về người bán | Admin (người bán) xác nhận đã nhận lại hàng |
| T9 | Đang giao | Hư hỏng | Shipper báo sự cố loại Hàng hỏng |
| T10 | Đang giao | Thất lạc | Shipper báo sự cố loại Thất lạc, hoặc Admin xác nhận thất lạc |
| T11 | Đã giao | Hư hỏng | Admin chấp nhận yêu cầu hoàn hàng có lý do Hàng lỗi / hư hỏng |
| T12 | Đã giao | Thất lạc | Admin chấp nhận yêu cầu hoàn hàng có lý do Chưa nhận được hàng |
| R1 | (bắt đầu) | Chờ duyệt | Customer gửi yêu cầu hoàn hàng |
| R2 | Chờ duyệt | Đã chấp nhận | Admin chấp nhận |
| R3 | Chờ duyệt | Bị từ chối | Admin từ chối |
| R4 | Đã chấp nhận | Hoàn tất | Admin ghi nhận đã hoàn tất hoàn hàng |
