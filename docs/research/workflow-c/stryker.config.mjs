// Rebuilt from the "config" field of pilot/stryker-pure-functions.json. Only the output path differs.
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
    "src/utils/validation.ts:50-53",
    "src/utils/validation.ts:70-110",
    "src/utils/validation.ts:112-141",
    "src/utils/validation.ts:143-169",
    "src/utils/validation.ts:171-183",
    "src/utils/order.ts:63-76",
    "src/utils/date.ts:7-34",
    "src/utils/date.ts:36-50"
  ],
  "reporters": [
    "clear-text",
    "progress",
    "json"
  ],
  "jsonReporter": {
    "fileName": "reports/mutation/stryker-pure-functions.json"
  },
  "coverageAnalysis": "perTest",
  "concurrency": 2,
  "timeoutMS": 15000,
  "tempDirName": ".stryker-tmp"
};
