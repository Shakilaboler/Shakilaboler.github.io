// Copies the published files into dist/ so the site can be previewed and checked
// exactly as GitHub Pages will serve it. GitHub Pages itself serves the repo root.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

import { ROOT, siteFiles } from "./site-files.mjs";

const out = join(ROOT, "dist");
rmSync(out, { recursive: true, force: true });

const files = siteFiles();
for (const file of files) {
  mkdirSync(dirname(join(out, file)), { recursive: true });
  cpSync(join(ROOT, file), join(out, file));
}
console.log(`Built ${files.length} files into dist/`);
