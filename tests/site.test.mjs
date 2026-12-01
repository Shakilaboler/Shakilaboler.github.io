// Checks every page for broken local links, missing images, missing alt text and
// the basics of accessible, mobile friendly HTML. Runs with the built-in Node test runner.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { PAGES, ROOT } from "../scripts/site-files.mjs";

const read = (page) => readFileSync(join(ROOT, page), "utf8");
const all = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[1]);

/** Local file a link points at, or null for external, mail and in-page links. */
function localTarget(url) {
  if (/^(https?:|mailto:|tel:|#|data:)/.test(url)) return null;
  const path = url.split(/[?#]/)[0].replace(/^\//, "");
  return path === "" ? "index.html" : path;
}

for (const page of PAGES) {
  describe(page, () => {
    const html = read(page);

    it("has the document basics", () => {
      assert.match(html, /^<!doctype html>/i);
      assert.match(html, /<html lang="en"/);
      assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1"/);
      assert.match(html, /<title>[^<]+<\/title>/);
      assert.match(html, /<meta\s+name="description"\s+content="[^"]{10,}"/);
    });

    it("has one h1, a main landmark and a skip link", () => {
      assert.equal(all(html, /<h1\b([^>]*)>/g).length, 1);
      assert.match(html, /<main id="main"/);
      assert.match(html, /<a class="skip-link" href="#main">/);
    });

    it("has no placeholder or broken local links", () => {
      const urls = [...all(html, /\shref="([^"]+)"/g), ...all(html, /\ssrc="([^"]+)"/g)];
      for (const url of urls) {
        assert.notEqual(url, "#", "placeholder link");
        assert.ok(!url.includes("your-username"), `placeholder link: ${url}`);
        const target = localTarget(url);
        if (target) assert.ok(existsSync(join(ROOT, target)), `${page} links to missing ${url}`);
      }
    });

    it("gives every image alt text and a size", () => {
      for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
        assert.match(tag, /\salt="[^"]+"/, `missing alt: ${tag}`);
        assert.match(tag, /\swidth="\d+"/, `missing width: ${tag}`);
        assert.match(tag, /\sheight="\d+"/, `missing height: ${tag}`);
      }
    });

    it("opens new tabs safely and labels icon links", () => {
      for (const tag of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) {
        assert.match(tag, /rel="noopener/, `missing rel: ${tag}`);
      }
      for (const tag of html.match(/<a\b[^>]*>\s*<svg/g) ?? []) {
        assert.match(tag, /aria-label="[^"]+"/, `icon link without a label: ${tag}`);
      }
    });

    it("has a working mobile menu button", () => {
      assert.match(html, /<button\s+class="nav-toggle"[\s\S]*?aria-controls="site-nav"/);
      assert.match(html, /<nav id="site-nav"/);
    });
  });
}

describe("contact form", () => {
  const html = read("contact.html");

  it("labels every field", () => {
    for (const id of all(html, /<(?:input|textarea)[^>]*\sid="([^"]+)"/g)) {
      assert.match(html, new RegExp(`<label for="${id}">`), `no label for ${id}`);
    }
  });

  it("announces the result to screen readers", () => {
    assert.match(html, /id="form-status"[^>]*role="status"/);
  });
});

describe("repository hygiene", () => {
  it("does not ship server packages or secrets in package.json", () => {
    const pkg = JSON.parse(read("package.json"));
    assert.deepEqual(pkg.dependencies ?? {}, {});
  });

  it("keeps the resume download", () => {
    assert.ok(existsSync(join(ROOT, "ShakilaBoler_SDE_Resume.pdf")));
  });
});
