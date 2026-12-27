# Lab 3: Hướng dẫn kiểm thử tự động với Vitest

Nhóm 10, Ứng dụng Quản lý Dịch vụ Giao hàng Thương mại điện tử.

Lab3 tự động hóa 119 unit test case (UTCID) của 20 hàm đã thiết kế ở Lab2 (`lab2-team10.xls`). Đề gốc dùng NUnit cho C#; ứng dụng của nhóm viết bằng TypeScript nên dùng Vitest.

| Thư mục, file | Nội dung |
|---|---|
| `tests/` | Code test: mỗi hàm một file, mỗi UTCID một test. `helpers.ts` là phần dùng chung |
| `results/` | Kết quả đã lưu |
| `TEST-REPORT.md` | Báo cáo kết quả từng test |

Mọi lệnh dưới đây chạy bằng PowerShell, tại thư mục gốc của dự án (thư mục có `package.json`).

## Phần 1. Thiết lập môi trường

**Bước 1.** Cài Node.js phiên bản 20 trở lên, rồi kiểm tra:

```powershell
node -v
npm -v
```

**Bước 2.** Cài thư viện của dự án (cần có mạng). Vitest 2.1.9 được cài cùng lúc:

```powershell
npm ci
```

Lệnh có thể in cảnh báo `vulnerabilities` hoặc `install-scripts`. Các cảnh báo này không ảnh hưởng tới việc chạy test.

**Bước 3.** Kiểm tra Vitest đã sẵn sàng. Kết quả đúng bắt đầu bằng `vitest/2.1.9`:

```powershell
npx vitest --version
```

## Phần 2. Các bước kiểm thử

**Bước 1. Chép test vào dự án.** Vitest chỉ tìm test trong `tests/unit`:

```powershell
New-Item -ItemType Directory -Force tests\unit\lab3
Copy-Item docs\Labs\Lab3\tests\*.ts tests\unit\lab3\
```

**Bước 2. Chạy cả 119 test:**

```powershell
npx vitest run tests/unit/lab3 --reporter=verbose
```

**Bước 3. Đọc kết quả.** Dấu `✓` là đạt, `×` là không đạt. Kết quả đúng ở cuối màn hình:

```text
 Test Files  20 passed (20)
      Tests  119 passed (119)
```

**Bước 4. Đối chiếu với Lab2.** Tên mỗi test gồm tên hàm và mã UTCID, trùng với tên sheet và cột trong `lab2-team10.xls`. Ví dụ `Function8 PasswordLength > UTCID03` là cột UTCID03 của sheet PasswordLength.

**Bước 5. Chạy riêng một hàm** khi cần xem kỹ:

```powershell
npx vitest run tests/unit/lab3/password-length.test.ts --reporter=verbose
```

**Bước 6. Dọn bản chép** khi đã xong, kể cả phần 4:

```powershell
Remove-Item -Recurse -Force tests\unit\lab3
```

## Phần 3. Từ UTCID đến code test

Ví dụ UTCID03 của hàm PasswordLength ở Lab2: mật khẩu 7 ký tự thì không hợp lệ và phải chỉ ra sai độ dài.

```ts
it('UTCID03: 7 characters is invalid and names the length rule', () => {
  expect(passwordError('a'.repeat(7))).toMatch(LENGTH_RULE_MESSAGE);
});
```

| Trong Lab2 | Trong code test |
|---|---|
| Condition: mật khẩu 7 ký tự | `'a'.repeat(7)` |
| Gọi hàm cần kiểm | `passwordError(...)`, gọi hàm kiểm dữ liệu của ứng dụng |
| Confirm: không hợp lệ, chỉ ra sai độ dài | `expect(...).toMatch(...)` |

## Phần 4. Demo test bắt được lỗi

1. Mở `src\constants\config.ts`, đổi `PASSWORD_MAX_LENGTH` từ 64 thành 63 rồi lưu.
2. Chạy lại lệnh ở bước 2 của phần 2. Ba test của PasswordLength không đạt, tổng là `3 failed | 116 passed (119)`.
3. Đổi lại 64 và chạy lại, kết quả trở về 119 test đạt.

## Phần 5. Xem kết quả đã lưu

| Trong `results/` | Nội dung |
|---|---|
| `vitest-result.txt` | Log của từng UTCID và dòng tổng |
| `vitest-html-report.png` | Ảnh chụp báo cáo |
| `html-report/` | Báo cáo HTML |

Bấm đúp `index.html` sẽ thấy trang trống vì báo cáo HTML phải mở qua web server. Chạy lệnh sau rồi mở địa chỉ hiện ra; nhấn `Ctrl+C` để dừng:

```powershell
npx vite preview --outDir docs\Labs\Lab3\results\html-report
```
