// Rebuilt from the "config" field of pilot/stryker-react-component.json. Only the output path differs.
export default {
  "packageManager": "npm",
  "testRunner": "vitest",
  "vitest": {
    "configFile": "vitest.config.ts",
    "dir": ".",
    "related": true,
    "pool": "threads"
  },
  "checkers": [],
  "mutate": [
    "src/features/returns/ReturnRequestPage.tsx"
  ],
  "reporters": [
    "clear-text",
    "progress",
    "json"
  ],
  "jsonReporter": {
    "fileName": "reports/mutation/stryker-react-component.json"
  },
  "coverageAnalysis": "perTest",
  "concurrency": 2,
  "timeoutMS": 20000,
  "tempDirName": ".stryker-tmp-react"
};
