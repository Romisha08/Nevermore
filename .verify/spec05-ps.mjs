// Spec 05 scratch: list node processes whose command line contains the given text (read-only).
//   node .verify/spec05-ps.mjs preview
import { execFileSync } from "node:child_process";

const needle = process.argv[2] ?? "";
const out = execFileSync(
  "powershell",
  [
    "-NoProfile",
    "-Command",
    `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -like '*${needle}*' } | ForEach-Object { "$($_.ProcessId) parent=$($_.ParentProcessId) $($_.CreationDate) $($_.CommandLine)" }`,
  ],
  { encoding: "utf8" },
);
console.log(out || "(none)");
