# Baseline Coverage & Mutation Report (Existing Repository Reference Suite)

**Repository & Commit:** `origin/main` (`ae6fe95`), evaluated on branch `docs/research-workflow-c-draft` (no production or baseline test files modified)  
**Date:** 2026-11-21  
**Tooling Versions:** Node.js `v26.4.0` · TypeScript `5.9.3` · Vitest `2.1.9` · `@vitest/coverage-v8` `2.1.9` · `@stryker-mutator/core` & `@stryker-mutator/vitest-runner` `10.1.1`

> **Role in Study Design:** Per Section IV-B and the clean-room constraint, these measurements describe the **existing AI-drafted, human-reviewed baseline suite** (`tests/unit/*.test.{ts,tsx}`) as an external descriptive reference benchmark (`62` baseline UTCIDs mapped across 12 client units). They establish technical feasibility and highlight existing blind spots (surviving/uncovered mutants) before the human-first Workflow C experiment begins.

---

## 1. Baseline Test Execution & Build Verification

- `npm test` (`vitest run`): **8/8 test files passed, 42/42 tests passed** (16.05s baseline run).
- `npm run build` (`tsc && vite build`): **passed** in 2.75s (1,664 modules transformed; `dist/assets/index-CS_xLLQ6.js` 384.72 kB).

---

## 2. Vitest V8 Coverage (4 Target Source Files)

Command executed:
```powershell
npx vitest run --coverage --coverage.provider=v8 --coverage.include="src/utils/validation.ts" --coverage.include="src/utils/order.ts" --coverage.include="src/utils/date.ts" --coverage.include="src/features/returns/ReturnRequestPage.tsx" --coverage.reportsDirectory="docs/research/workflow-c/pilot/coverage" --coverage.reporter=text --coverage.reporter=json-summary
```

| File | Statements | Branches | Functions | Lines | Covered / Total Lines | Covered / Total Branches |
|---|---|---|---|---|---|---|
| `src/utils/validation.ts` | 96.33% | 91.48% | 100.00% | 96.33% | 105 / 109 | 43 / 47 |
| `src/utils/order.ts` | 80.00% | 64.00% | 91.66% | 80.00% | 64 / 80 | 16 / 25 |
| `src/utils/date.ts` | 95.00% | 77.77% | 100.00% | 95.00% | 38 / 40 | 14 / 18 |
| `src/features/returns/ReturnRequestPage.tsx` | 89.61% | 79.06% | 62.50% | 89.61% | 233 / 260 | 34 / 43 |
| **Combined (4 Files)** | **89.97%** | **80.45%** | **85.71%** | **89.97%** | **440 / 489** | **107 / 133** |

---

## 3. StrykerJS Mutation Baseline

Two targeted StrykerJS runs (`coverageAnalysis: "perTest"`, `concurrency: 2`, `checkers: []`) were executed:
1. **Pure-Function Units (10 units across 3 files):** `npx stryker run docs/research/workflow-c/stryker.config.mjs` — completed in **7 min 26 sec**, averaging **1.80 tests/mutant**, **0 errors**, **0 timeouts**.
2. **React Component Units (2 units in 1 file):** `npx stryker run docs/research/workflow-c/stryker-react.config.mjs` — completed in **2 min 4 sec**, averaging **0.95 tests/mutant**, **0 errors**, **0 timeouts**.

### 3.1 File-Level Summary

| Scope | File | Total Mutants | Killed | Survived | No Coverage | Mutation Score (Total) | Mutation Score (Covered) |
|---|---|---|---|---|---|---|---|
| Pure functions | `src/utils/validation.ts` | 152 | 129 | 15 | 8 | 84.87% | 89.58% |
| Pure functions | `src/utils/date.ts` | 47 | 38 | 6 | 3 | 80.85% | 86.36% |
| Pure functions | `src/utils/order.ts` | 16 | 9 | 5 | 2 | 56.25% | 64.29% |
| **Pure Subtotal** | **3 files (10 units)** | **215** | **176** | **26** | **13** | **81.86%** | **87.13%** |
| React component | `src/features/returns/ReturnRequestPage.tsx` | 135 | 75 | 31 | 29 | 55.56% | 70.75% |
| **Combined Total** | **4 files (12 units)** | **350** | **251** | **57** | **42** | **71.71%** | **81.49%** |

### 3.2 Per-Function / Per-Region Breakdown Mapped to Study Units

| Function / Code Region | Line Range | Mapped Study Units | Total | Killed | Survived | No Cov | Total Score | Covered Score |
|---|---|---|---|---|---|---|---|---|
| `getNormalizedLength` | `validation.ts:50-53` | 05 MaxLength | 2 | 2 | 0 | 0 | 100.00% | 100.00% |
| `validateRegisterInput` | `validation.ts:70-110` | 01 PhoneFormat, 05 MaxLength, 06 EmailFormat, 08 PasswordLength | 63 | 59 | 4 | 0 | 93.65% | 93.65% |
| `validateOrderLines` | `validation.ts:112-141` | 02 Quantity, 04 OrderLines | 38 | 29 | 5 | 4 | 76.32% | 85.29% |
| `validateOrderRecipient` | `validation.ts:143-169` | 01 PhoneFormat, 03 RequiredText, 05 MaxLength | 36 | 27 | 5 | 4 | 75.00% | 84.38% |
| `validateFreeText` | `validation.ts:171-183` | 05 MaxLength, 16 RequiredReason | 13 | 12 | 1 | 0 | 92.31% | 92.31% |
| `sortStatusHistoryAsc` | `order.ts:63-76` | 18 HistoryOrder | 16 | 9 | 5 | 2 | 56.25% | 64.29% |
| `formatDateTimeVi` | `date.ts:7-34` | 19 DateTimeFormat | 24 | 22 | 1 | 1 | 91.67% | 95.65% |
| `isWithinReturnWindow` | `date.ts:36-50` | 10 ReturnEligibility (helper) | 23 | 16 | 5 | 2 | 69.57% | 76.19% |
| `evaluateReturnEligibility` | `ReturnRequestPage.tsx:24-46` | 10 ReturnEligibility | 25 | 19 | 4 | 2 | 76.00% | 82.61% |
| `useEffect` load & error catch | `ReturnRequestPage.tsx:65-101` | 09/10 Return page lifecycle | 37 | 14 | 7 | 16 | 37.84% | 66.67% |
| `handleSubmit` validation & submit | `ReturnRequestPage.tsx:105-146` | 09 ReturnReason | 44 | 25 | 10 | 9 | 56.82% | 71.43% |
| JSX rendering & cancel handlers | `ReturnRequestPage.tsx:148-319` | 09 ReturnReason, 10 ReturnEligibility | 22 | 13 | 8 | 1 | 59.09% | 61.90% |
| State init & fallback expression | `ReturnRequestPage.tsx:49-64,103` | 09/10 Component state | 7 | 4 | 2 | 1 | 57.14% | 66.67% |

---

## 4. Notable Surviving & Uncovered Mutants (Empirical Motivation for Workflow C)

Despite high line coverage (**89.97% combined**), StrykerJS exposed **99 non-killed mutants** (57 survived, 42 uncovered) across the baseline suite:

1. **Missing exact upper-boundary assertions (`EqualityOperator` `>` -> `>=`):**
   - `validation.ts:151:14` (`validateOrderRecipient` `RECIPIENT_NAME_MAX_LENGTH`): `>` mutated to `>=` **survived** because baseline tests tested `101` characters (overflow) without testing exact `100` characters.
   - `validation.ts:163:14` (`validateOrderRecipient` `ADDRESS_MAX_LENGTH`): `>` mutated to `>=` **survived** because baseline tests did not assert exact `255` characters passing.
   - `validation.ts:179:7` (`validateFreeText` `FREE_TEXT_MAX_LENGTH`): `>` mutated to `>=` **survived** because baseline tests tested `501` characters without exact `500` characters passing.
2. **Untested whitespace trimming and required vs. format error distinction:**
   - `validation.ts:74:24` (`validateRegisterInput`): `input.phoneNumber.trim()` -> `input.phoneNumber` **survived**.
   - `validation.ts:82,90,102,149,155`: `ConditionalExpression` `if (!trimmed...)` -> `if (false)` **survived** (or lines `150,156` had `NoCoverage`), because generic regex checks or truthiness assertions (`toBeDefined()`) did not distinguish empty/whitespace required errors from invalid-format errors.
3. **Lack of direct unit tests for `sortStatusHistoryAsc` (`56.25%` mutation score):**
   - `order.ts:69-70`: Tie-breaking (`timeA === timeB`) and `NaN` timestamp fallback (`Number.isNaN(timeA) || Number.isNaN(timeB)`) survived or lacked coverage because `sortStatusHistoryAsc` was only exercised indirectly via component tests.
4. **Weak date-boundary & NaN checks in `isWithinReturnWindow` (`69.57%` mutation score):**
   - `date.ts:49:10`: `elapsedMinutes >= 0 && elapsedMinutes <= RETURN_WINDOW_MINUTES` mutated to `true && ...` **survived** (negative elapsed time, i.e., delivery timestamp in the future, was never tested).
   - `date.ts:41-42`: Invalid date (`NaN`) handling had `NoCoverage`.
5. **Substantial coverage-mutation gap in React UI (`ReturnRequestPage.tsx`, `89.61%` lines vs. `55.56%` mutation):**
   - API rejection paths (`useEffect` `.catch`, `handleSubmit` `catch`), button `disabled={submitting}` state, cancel button `onClick` navigation, clearing field errors on input change (`setReasonError(undefined)`, `setNotesError(undefined)`), and `getReturnOrderCode(item) === orderCode` fallback remained uncovered or survived (`31 survived + 29 noCov`).

This empirical gap directly justifies both (a) **separating pure functions (10 units) from React components (2 units)** in Section IV-B and (b) feeding **StrykerJS surviving mutants** into Agent 3 (Step B5) so test quality is evaluated beyond line coverage.
