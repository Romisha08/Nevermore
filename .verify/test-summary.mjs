// Temporary (F3): summarise the Vitest JSON report: totals, skipped/pending/todo, and per-file counts. Read-only.
import { readFileSync } from "node:fs";

const r = JSON.parse(readFileSync(".verify/f3-test-results.json", "utf8"));
console.log(`files: ${r.numTotalTestSuites !== undefined ? r.testResults.length : "?"}  passed files: ${r.numPassedTestSuites}  failed files: ${r.numFailedTestSuites}`);
console.log(`tests: ${r.numTotalTests}  passed: ${r.numPassedTests}  failed: ${r.numFailedTests}  pending/skipped: ${r.numPendingTests}  todo: ${r.numTodoTests}`);
console.log(`success: ${r.success}`);
const statuses = {};
for (const file of r.testResults)
  for (const t of file.assertionResults) statuses[t.status] = (statuses[t.status] ?? 0) + 1;
console.log(`assertion statuses: ${JSON.stringify(statuses)}`);
for (const file of r.testResults.sort((a, b) => a.name.localeCompare(b.name))) {
  const name = file.name.replace(/\\/g, "/").replace(/^.*\/src\//, "src/");
  console.log(`${String(file.assertionResults.length).padStart(3)}  ${file.status}  ${name}`);
}
