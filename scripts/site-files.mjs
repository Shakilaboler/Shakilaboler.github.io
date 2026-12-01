// The files that make up the published site. Everything else in the repo is tooling.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const PAGES = ["index.html", "projects.html", "mortgage.html", "contact.html", "404.html"];

export const STATIC_FILES = [
  "ShakilaBoler_SDE_Resume.pdf",
  ".nojekyll",
  "robots.txt",
  "sitemap.xml",
];

export const STATIC_DIRS = ["assets"];

/** Every file that ships to GitHub Pages, relative to the repo root. */
export function siteFiles() {
  const walk = (dir) =>
    readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
    );
  return [...PAGES, ...STATIC_FILES, ...STATIC_DIRS.flatMap(walk)];
}
