# Technical Pilot Walkthrough — Unit 01: PhoneFormat (`src/utils/validation.ts`)

> **Pilot Disclaimer (Excluded from Final Study Metrics):**
> This document records a technical dry-run of Workflow C (Steps B1–B5) on Unit `01 PhoneFormat` (`validateRegisterInput` and `validateOrderRecipient` phone checks in `src/utils/validation.ts`) to validate the prompt contracts, CSV logging schemas, Vitest V8 coverage, and StrykerJS mutant instrumentation prior to the formal 12-unit empirical run. Quantitative findings below reflect this pilot setup and existing repository baseline (`origin/main`, commit `ae6fe95`) and **must not** be aggregated into formal study results (per Section IV-F Procedure).

---

## Step B1 — Human-Written Test Cases (Pilot Input)

A pilot author constructs an initial test suite for `01 PhoneFormat` from the SRS 1.0.1 packet (`Order.Create.Phone`, `Account.Register.Phone`, `Order.Create.Required`, `§4.2` length = `10`), deliberately simulating typical developer omissions (e.g., forgetting outer-whitespace trimming and empty-string vs. format error distinction):

| TC_ID | Unit | Objective | Precondition | Input | Expected_Result | Type_NAB |
|---|---|---|---|---|---|---|
| `P-U01-01` | `01 PhoneFormat` | Accept valid 10-digit mobile starting with `0` | None | `phoneNumber = "0912345678"` (other fields valid) | `{}` (no `phoneNumber` error) | `N` |
| `P-U01-02` | `01 PhoneFormat` | Reject 10-digit number not starting with `0` | None | `phoneNumber = "1912345678"` | Error on `phoneNumber` | `A` |
| `P-U01-03` | `01 PhoneFormat` | Reject 9-digit number (below boundary) | None | `recipientPhone = "091234567"` | Error on `recipientPhone` | `B` |
| `P-U01-04` | `01 PhoneFormat` | Reject 11-digit number (above boundary) | None | `recipientPhone = "09123456789"` | Error on `recipientPhone` | `B` |

---

## Step B2 — Agent 1 (Test Case Reviewer) Output

Applying `docs/research/workflow-c/agents/test-case-reviewer.md` and Rubric R-TC (`TC1`–`TC7`) without modifying `P-U01-01`–`P-U01-04`:

### Part 1: Review Comments
| Item_ID | Related_TC_ID | Rubric_Criterion | Severity | Problem_Description | SRS_Reference | Suggested_Fix |
|---|---|---|---|---|---|---|
| `B2-C01` | `P-U01-02` | `TC1` | `medium` | Expected result says only "Error on `phoneNumber`" without checking the specific error text or distinguishing missing vs. format errors. | `Account.Register.Phone`, `Order.Create.Phone` | Specify exact format error message vs. required error message. |
| `B2-C02` | `P-U01-03` | `TC3` | `low` | Both functions (`validateRegisterInput` and `validateOrderRecipient`) enforce phone rules, yet lower/upper boundary cases cover only `recipientPhone`. | `Account.Register.Phone`, `Order.Create.Phone` | Verify both entry points or mirror key boundary cases across both. |

### Part 2: Suggested Additional Test Cases
| Item_ID | Suggested_TC_ID | Unit | Rubric_Criterion | Type_NAB | Objective | Precondition | Input | Expected_Result | Rationale_and_SRS_Ref |
|---|---|---|---|---|---|---|---|---|---|
| `B2-S01` | `AI-U01-01` | `01 PhoneFormat` | `TC5` | `A` | Reject empty and whitespace-only phone as required error | None | `recipientPhone = ""` and `phoneNumber = "   "` | Required-field error (`Vui lòng nhập số điện thoại...`), distinct from format error | `Order.Create.Required`, `Account.Register.Required` |
| `B2-S02` | `AI-U01-02` | `01 PhoneFormat` | `TC3` | `A` | Reject non-digit character inside 10-char string starting with `0` | None | `phoneNumber = "09123a5678"` | Format error on `phoneNumber` | `Order.Create.Phone` (must be 10 digits) |
| `B2-S03` | `AI-U01-03` | `01 PhoneFormat` | `TC4` | `N` | Accept valid 10-digit phone with leading/trailing whitespace | None | `phoneNumber = "  0912345678  "` | `{}` (trimmed to `"0912345678"`, no error) | `§4.2` / trim behavior consistency (`C-23` pattern) |

---

## Step B3 — Human Approval Gate Log

Logged via `b3-human-approval-gate-template.csv` schema:

| Item_ID | Source_Type | Related_TC_ID | Rubric_Criterion | Agent_Proposal | Decision | Reason_Code | Reason_Notes | Review_Time_Seconds |
|---|---|---|---|---|---|---|---|---|
| `B2-C01` | `Review_Comment` | `P-U01-02` | `TC1` | Tighten expected error assertion to distinguish format vs. required error | `Accept` | — | Prevents placebo truthiness checks | `20` |
| `B2-C02` | `Review_Comment` | `P-U01-03` | `TC3` | Cover both `validateRegisterInput` and `validateOrderRecipient` | `Modify` | `R5` | Keep boundary duplicate minimal; test `validateOrderRecipient` required path explicitly | `30` |
| `B2-S01` | `Suggested_TC` | `AI-U01-01` | `TC5` | Add empty/whitespace phone test for both validators | `Accept` | — | Directly targets `Required` vs. `Format` branch | `18` |
| `B2-S02` | `Suggested_TC` | `AI-U01-02` | `TC3` | Add 10-char alphanumeric phone `"09123a5678"` | `Accept` | — | Ensures regex `\d{9}` rather than length-only check | `15` |
| `B2-S03` | `Suggested_TC` | `AI-U01-03` | `TC4` | Add whitespace-padded valid phone `"  0912345678  "` | `Accept` | — | Kills trim-removal mutant | `22` |

---

## Step B4 & B5 — Baseline Diagnostics and Agent 3 Review Report

To anchor Agent 3's review format (Appendix B) in **real executable tool output**, we inspect what StrykerJS 10.1.1 + Vitest 2.1.9 (V8 coverage) actually observed on the existing repository baseline (`origin/main` `ae6fe95`) for the phone-validation logic inside `src/utils/validation.ts`:

- **Observed Baseline Coverage (`src/utils/validation.ts`)**: `96.33%` Stmts / Lines (`105/109`), `91.48%` Branches (`43/47`), `100%` Funcs (`6/6`). Uncovered line `156` sits inside `if (!trimmedPhone)` (`validateOrderRecipient`).
- **Observed Baseline Mutation Score**:
  - `validateRegisterInput` (`src/utils/validation.ts:70-110`): `93.65%` (`59` detected, `4` survived out of `63` mutants).
  - `validateOrderRecipient` (`src/utils/validation.ts:143-169`): `75.00%` (`27` detected, `5` survived, `4` no coverage out of `36` mutants).
- **Concrete Phone-Related Surviving / Uncovered Mutants from `stryker-pure-functions.json`**:
  1. `[Survived]` `src/utils/validation.ts:74:24` `MethodExpression`: `input.phoneNumber.trim()` -> `input.phoneNumber`
  2. `[Survived]` `src/utils/validation.ts:102:7` `ConditionalExpression`: `if (!trimmedPhone)` -> `if (false)`
  3. `[NoCoverage]` `src/utils/validation.ts:155:22` `BlockStatement`: `{ errors.recipientPhone = ... }` -> `{}`
  4. `[NoCoverage]` `src/utils/validation.ts:156:29` `StringLiteral`: `'Vui lòng nhập số điện thoại người nhận.'` -> `""`
  5. `[Survived]` `src/utils/validation.ts:155:7` `ConditionalExpression`: `if (!trimmedPhone)` -> `if (false)`

### Sample Agent 3 Review Report (Appendix B Format, Grounded in Real Baseline Mutants)

```text
REVIEW REPORT — Unit: 01 PhoneFormat (baseline audit)    Run: 2026-11-21, StrykerJS 10.1.1 + Vitest 2.1.9
Summary: baseline 42 repo tests | pass 42 | validation.ts coverage 96.33% lines / 91.48% branches | validateRegisterInput mutation 93.65%, validateOrderRecipient mutation 75.00%
Findings:
  [F1] Test: test_validates_register_boundaries_including_whitespace_password_and_max_lengths   TC: baseline-reg-phone   Criterion: RC7   Severity: high
       Problem: Removing `.trim()` from `input.phoneNumber` is not detected by any test in the baseline suite.
       Evidence: src/utils/validation.ts:74:24 (MethodExpression survived: `input.phoneNumber.trim()` -> `input.phoneNumber`).
       Suggestion: Execute approved TC `AI-U01-03` passing `"  0912345678  "` and assert `{}` (zero errors).

  [F2] Test: test_validates_recipient_fields_and_free_text_500_char_limit   TC: baseline-order-phone   Criterion: RC2   Severity: high
       Problem: Error assertions check generic existence (`toBeDefined()`) or skip empty-string recipient phone, letting `if (!trimmedPhone)` collapse to `if (false)` and leaving line 156 uncovered.
       Evidence: src/utils/validation.ts:155-156 (NoCoverage BlockStatement/StringLiteral on line 155-156; ConditionalExpression survived on lines 102 and 155).
       Suggestion: Execute approved TC `AI-U01-01` passing `""` and `"   "` to both `validateRegisterInput` and `validateOrderRecipient`, asserting exact required message text (`Vui lòng nhập số điện thoại...`) distinct from format error text.

TCs without a test (against pilot B3 set): AI-U01-01, AI-U01-03 (in baseline suite prior to Workflow C B4 run)
Surviving mutants needing attention:
  - src/utils/validation.ts:74:24 (MethodExpression) `input.phoneNumber.trim()` -> `input.phoneNumber` [Survived]
  - src/utils/validation.ts:102:7 (ConditionalExpression) `if (!trimmedPhone)` -> `if (false)` [Survived]
  - src/utils/validation.ts:155:7 (ConditionalExpression) `if (!trimmedPhone)` -> `if (false)` [Survived]
  - src/utils/validation.ts:155-156 (BlockStatement / StringLiteral) [NoCoverage]
```
