// Rebuild workers/feeds-refresh/worker.bundle.js.
// The bundle inlines data/feeds.json and has no imports, so it can be uploaded
// as a single ES module with main_module = worker.bundle.js.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const result = spawnSync(
  "npx",
  [
    "--yes",
    "esbuild@0.25.12",
    join(here, "src/index.js"),
    "--bundle",
    "--format=esm",
    "--platform=neutral",
    "--outfile=" + join(here, "worker.bundle.js"),
  ],
  { stdio: "inherit" }
);
process.exit(result.status == null ? 1 : result.status);
