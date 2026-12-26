# Workflow C study package

Materials and raw pilot reports for the paper in `docs/ResearchTopic/Human-First_Agent-Assisted_Unit_Testing.pdf`.

> P1, P2 and P3 must submit their B1 test cases before opening `pilot/`. The reports there list the gaps in the existing tests.

| Path | Content | In the paper |
|---|---|---|
| `agents/` | Prompts of Agents 1, 2 and 3 | Section III, Tables IX and X |
| `templates/b1-participant-task-packet.md` | SRS 1.0.1 excerpts, signatures and role rotation for B1 authors | Tables IV and V |
| `templates/b1-human-test-cases-template.csv` | B1 test case table | Section III |
| `templates/b3-human-approval-gate-template.csv` | B3 decision log | Section III |
| `pilot/coverage-summary.json` | Vitest V8 coverage | Table VIII |
| `pilot/stryker-pure-functions.json` | StrykerJS report for `validation.ts`, `date.ts`, `order.ts` | Table VIII |
| `pilot/stryker-react-component.json` | StrykerJS report for `ReturnRequestPage.tsx` | Table VIII |
| `stryker.config.mjs`, `stryker-react.config.mjs` | StrykerJS 10.1.1 settings, including the mutated line ranges | Table VIII |
| `pilot/baseline-mutation-report.md` | Summary of the three reports | Section V |
| `pilot/pilot-unit01-phoneformat.md` | Dry run on unit 01, excluded from the study results | Section V-C, Appendix B |

Reason codes for the B3 log: R1 violates the specification, R2 redundant, R3 out of unit scope, R4 infeasible or untestable, R5 valid but low priority, R6 other.

## Checking Table VIII

The mutation score is killed mutants divided by all mutants. Run from the repository root:

```bash
node -e "for (const f of ['pure-functions','react-component']) { const r = require('./docs/research/workflow-c/pilot/stryker-' + f + '.json'); for (const [p, v] of Object.entries(r.files)) { const k = v.mutants.filter(m => m.status === 'Killed').length; console.log(p, k + '/' + v.mutants.length, (100 * k / v.mutants.length).toFixed(2) + '%'); } }"
```

## Notes

- The pilot ran on 21 November 2026 at commit `ae6fe95`. Results on a later commit can differ.
- Only the local folder path was removed from the raw reports. The measurements are unchanged.
- The original StrykerJS config files are no longer available. The two files here are rebuilt from the `config` field of each report and write to `reports/mutation/`, so a new run does not overwrite `pilot/`. StrykerJS has not been rerun with them.
- The task packet and commit `ae6fe95` measure length with `.normalize('NFC').length`, which counts UTF-16 code units. SRS issue C-36, settled on 24 December 2026, counts Unicode code points. The two differ only for characters outside the Basic Multilingual Plane, such as most emoji. The packet keeps the pilot convention because it quotes SRS 1.0.1.
