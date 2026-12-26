# Step B1 Participant Task Packet — Human-First Test Design

> **Clean-Room Rule (Critical for Study Validity):**
> Participants P1, P2, and P3 MUST write Step B1 test cases strictly from this packet (SRS 1.0.1 excerpts + TypeScript function/component signatures below). **Do NOT inspect** `tests/unit/`, existing `unit-test-cases.xlsx`, or any prior AI-generated `UTCID` tables before submitting your B1 CSV file.

## 1. Unit Group Assignment (Rotation Design)

| Group | Units Included | Step B1 Author | Step B3 Gate Reviewer | Blind Rater (RQ1 & RQ4) |
|---|---|---|---|---|
| **G1** | `01 PhoneFormat`, `03 RequiredText`, `18 HistoryOrder`, `09 ReturnReason` (React) | **P1** | **P2** | **P3** |
| **G2** | `02 Quantity`, `04 OrderLines`, `19 DateTimeFormat`, `10 ReturnEligibility` (React) | **P2** | **P3** | **P1** |
| **G3** | `05 MaxLength`, `06 EmailFormat`, `08 PasswordLength`, `16 RequiredReason` | **P3** | **P1** | **P2** |

## 2. Deliverable Format

Fill `docs/research/workflow-c/templates/b1-human-test-cases-template.csv` for each of your 4 assigned units:
- `TC_ID`: `H-U<unit_number>-<seq>` (e.g., `H-U01-01`, `H-U01-02`).
- `Unit`: Exact unit ID and name from Section 1.
- `Objective`: Short statement of what condition is tested.
- `Precondition`: Required initial state, order status, or mocked API state (write `None` if pure function).
- `Input`: Concrete input arguments or UI interactions.
- `Expected_Result`: Exact return value, error field/message, or UI state expected per SRS 1.0.1.
- `Type_NAB`: `N` (Normal), `A` (Abnormal), or `B` (Boundary).

Record total time spent writing test cases per unit (in minutes).

---

## 3. Global SRS 1.0.1 Rules & Data Dictionary (§4.2, §4.4, §7, Appendix A.2)

- **DI-2 (§4.4):** The system must reject saving strings entered by users that exceed the length in the §4.2 Data Dictionary and indicate every field exceeding the limit (C-32).
- **DI-1 (§4.4):** Status history entries are append-only; never edited or deleted.
- **§4.2 Data Dictionary Limits & Formats:**
  - `họ tên` (fullName): string, max length **100**.
  - `tên người nhận` (recipientName): string, max length **100**, required, non-empty after trimming whitespace.
  - `email`: string, max length **254**, required for customer registration; format per HTML Living Standard valid e-mail address (S9); trimmed and case-insensitive matching.
  - `mật khẩu` (password): string, **8 to 64** characters; any non-whitespace-only characters allowed (uppercase, digit, special character not required; C-22: whitespace-only is considered missing).
  - `số điện thoại` / `số điện thoại người nhận`: string, length **10**, required, exactly **10 digits starting with `0`**.
  - `địa chỉ giao` (deliveryAddress): string, max length **255**, required, non-empty after trimming whitespace.
  - `mô tả lý do` (return notes / free text): string, max length **500**, required and non-empty after trimming whitespace when return reason is `"Khác"` (`OTHER`).
  - `số lượng` (quantity): integer `>= 1`, no upper bound.
  - `thời điểm` (timestamps): displayed as `dd/MM/yyyy HH:mm` in Vietnam time (`UTC+7`).
- **Open Issue C-36 (Pilot convention):** Unicode length is evaluated using `.normalize('NFC').length` after trimming outer whitespace (except password, where outer whitespace is not stripped unless the entire string is whitespace).

---

## 4. Per-Unit Specifications and Signatures

### Group G1 (Author: P1)

#### Unit 01 — `PhoneFormat` (`src/utils/validation.ts`)
- **SRS Requirements:** `Order.Create.Phone` (exactly 10 digits starting with `0`), `Account.Register.Phone` (same rule), `Order.Create.Required` / `Account.Register.Required` (empty or whitespace-only is missing), `§4.2` length `10`.
- **Target Signatures:**
  ```ts
  export interface RegisterFormInput {
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
  }
  export interface RegisterFormErrors {
    fullName?: string;
    email?: string;
    password?: string;
    phoneNumber?: string;
  }
  export function validateRegisterInput(input: RegisterFormInput): RegisterFormErrors;

  export interface OrderRecipientInput {
    recipientName: string;
    recipientPhone: string;
    deliveryAddress: string;
  }
  export interface OrderRecipientErrors {
    recipientName?: string;
    recipientPhone?: string;
    deliveryAddress?: string;
  }
  export function validateOrderRecipient(input: OrderRecipientInput): OrderRecipientErrors;
  ```

#### Unit 03 — `RequiredText` (`src/utils/validation.ts`)
- **SRS Requirements:** `Order.Create.Required`, `Account.Register.Required`, `C-17` — required text fields (`fullName`, `recipientName`, `deliveryAddress`, etc.) are valid only with at least one non-whitespace character; empty `""` or whitespace-only `"   "` is missing, and all missing fields must be reported together.
- **Target Signature:** `validateOrderRecipient(input: OrderRecipientInput): OrderRecipientErrors` (and `validateRegisterInput` for registration fields).

#### Unit 18 — `HistoryOrder` (`src/utils/order.ts`)
- **SRS Requirements:** `Track.View.History` (UC-04 step 4) — display status history entries chronologically from oldest to newest (`ASC`), preserving stable relative order on ties or unparseable timestamps.
- **Target Signature:**
  ```ts
  export interface StatusHistoryEntry {
    id?: string;
    oldStatus: OrderStatusCode | null;
    newStatus: OrderStatusCode;
    changedBy: string;
    changedByName?: string;
    changedByEmail?: string;
    changedAt: string;
    notes?: string;
  }
  export function sortStatusHistoryAsc(entries: StatusHistoryEntry[]): StatusHistoryEntry[];
  ```

#### Unit 09 — `ReturnReason` (`src/features/returns/ReturnRequestPage.tsx`)
- **SRS Requirements:** `Return.Request.Reason`, `BR-04`, `5.0.E3`, `C-26` — Customer must select one reason from `"Hàng lỗi / hư hỏng"` (`DAMAGED_OR_DEFECTIVE`), `"Chưa nhận được hàng"` (`ITEM_NOT_RECEIVED`), or `"Khác"` (`OTHER`). Selecting `"Khác"` requires non-whitespace description (`<= 500` chars per `§4.2`/`DI-2`). Providing optional description with non-`OTHER` reasons is permitted and saved (`C-26`).
- **Target Component & Selectors (`TEST_IDS.RETURN`):**
  - Component: `<ReturnRequestPage />` rendered at route `/orders/:id/return`.
  - Relevant test IDs: `return-request-form`, `return-reason-select`, `return-reason-error`, `return-notes-input`, `return-notes-error`, `return-submit-btn`, `return-success-message`.
  - API calls: `apiClient.getOrderDetail(id)`, `apiClient.listReturns()`, `apiClient.submitReturn({ orderId, reason, notes })`.

---

### Group G2 (Author: P2)

#### Unit 02 — `Quantity` (`src/utils/validation.ts`)
- **SRS Requirements:** `Order.Create.Quantity`, `Order.Create.Required` — quantity for each selected product line must be an integer `>= 1` with no upper bound; empty, whitespace, `0`, negative, decimal, or non-numeric strings must be rejected.
- **Target Signature:**
  ```ts
  export interface OrderLineInput {
    productId: string;
    quantity: string;
  }
  export interface OrderLineErrors {
    productError?: string;
    quantityError?: string;
  }
  export function validateOrderLines(lines: OrderLineInput[]): OrderLineErrors;
  ```

#### Unit 04 — `OrderLines` (`src/utils/validation.ts`)
- **SRS Requirements:** `Order.Create.Product`, `Order.Create.Required`, `C-16` — an order must have at least one product line, every line must select a product, and no two lines may select the same `productId` (reject duplicates and indicate the error).
- **Target Signature:** `export function validateOrderLines(lines: OrderLineInput[]): OrderLineErrors;`

#### Unit 19 — `DateTimeFormat` (`src/utils/date.ts`)
- **SRS Requirements:** `§4.2` (`thời điểm`, `thời điểm tạo`, `thời điểm báo`, `thời điểm gửi`) — format ISO timestamps or `Date` objects as `dd/MM/yyyy HH:mm` in Vietnam timezone (`UTC+7`, 24-hour clock). Handle `null`/`undefined` safely (`'—'`) and invalid date strings gracefully.
- **Target Signature:**
  ```ts
  export function formatDateTimeVi(value?: string | Date | null): string;
  ```

#### Unit 10 — `ReturnEligibility` (`src/features/returns/ReturnRequestPage.tsx`, `src/utils/date.ts`)
- **SRS Requirements:** `Return.Request.Eligible`, `Return.Request.Window`, `BR-02`, `BR-03`, `5.0.E1`, `5.0.E2`, `5.0.E4`, `C-25`, `C-27` — return requests are allowed ONLY when: (1) order status is `"Đã giao"` (`DELIVERED`), (2) elapsed time since `DELIVERED` timestamp is within `15 days` (`15 * 24 * 60` minutes, inclusive at the exact minute per `C-27`), and (3) no existing return request exists for the order (`5.0.E4`). Ineligible checks follow UC-05 order: status -> window -> duplicate (`C-25`).
- **Target Signatures:**
  ```ts
  export function isWithinReturnWindow(deliveredAt?: string | Date | null, now?: Date): boolean;
  export const ReturnRequestPage: React.FC;
  ```
  - When ineligible, `<ReturnRequestPage />` renders `common-error-banner` + `return-cancel-btn` and hides `return-request-form`.

---

### Group G3 (Author: P3)

#### Unit 05 — `MaxLength` (`src/utils/validation.ts`)
- **SRS Requirements:** `DI-2`, `§4.2`, `C-32`, `C-36` — reject strings exceeding `§4.2` max length (`fullName`: 100, `recipientName`: 100, `email`: 254, `deliveryAddress`: 255, `notes`/free text: 500, `password`: 64) using NFC Unicode character length; accept exact max length; report all overflowing fields simultaneously (`C-32`).
- **Target Signatures:**
  ```ts
  export function getNormalizedLength(value: string): number;
  export function validateRegisterInput(input: RegisterFormInput): RegisterFormErrors;
  export function validateOrderRecipient(input: OrderRecipientInput): OrderRecipientErrors;
  export function validateFreeText(
    value: string,
    options: { required: boolean; requiredMessage: string; fieldLabel: string }
  ): string | undefined;
  ```

#### Unit 06 — `EmailFormat` (`src/utils/validation.ts`)
- **SRS Requirements:** `Account.Register.Email`, `C-23`, `§4.2` — validate email against HTML Living Standard valid e-mail address definition (S9) after trimming leading/trailing whitespace (`C-23`), max 254 chars.
- **Target Signature:** `validateRegisterInput(input: RegisterFormInput): RegisterFormErrors`

#### Unit 08 — `PasswordLength` (`src/utils/validation.ts`)
- **SRS Requirements:** `Account.Register.Password`, `SEC-10`, `C-22`, `§4.2` — password must be 8 to 64 characters inclusive; any non-whitespace characters are allowed (no mandatory uppercase/digit/symbol); empty or whitespace-only passwords are treated as missing (`C-22`).
- **Target Signature:** `validateRegisterInput(input: RegisterFormInput): RegisterFormErrors`

#### Unit 16 — `RequiredReason` (`src/utils/validation.ts`)
- **SRS Requirements:** `Return.Review.Reject`, `Issue.Resolve.Result`, `Return.Request.Reason`, `§4.2`, `DI-2` — required free-text fields (rejection reason, issue resolution result, "Other" description) reject empty or whitespace-only inputs and reject strings exceeding 500 NFC characters; optional free-text fields (`required: false`) allow empty/whitespace strings while still enforcing the 500-char limit.
- **Target Signature:**
  ```ts
  export function validateFreeText(
    value: string,
    options: { required: boolean; requiredMessage: string; fieldLabel: string }
  ): string | undefined;
  ```
