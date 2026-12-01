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

describe("search engines and sharing", () => {
  const sitemap = read("sitemap.xml");

  it("lists every public page in the sitemap and points robots.txt at it", () => {
    for (const page of PAGES.filter((p) => p !== "404.html")) {
      const url = page === "index.html" ? "" : page;
      assert.ok(sitemap.includes(`<loc>https://shakilaboler.github.io/${url}</loc>`), page);
    }
    assert.ok(read("robots.txt").includes("Sitemap: https://shakilaboler.github.io/sitemap.xml"));
  });

  it("gives public pages a canonical URL, a preview image and a favicon", () => {
    for (const page of PAGES.filter((p) => p !== "404.html")) {
      const html = read(page);
      assert.ok(html.includes('<link rel="canonical" href="https://shakilaboler.github.io/'), page);
      assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+og-image\.jpg"/, page);
      assert.match(html, /<meta name="twitter:card" content="summary_large_image"/, page);
      assert.match(html, /<link rel="icon" href="[^"]*favicon\.svg"/, page);
    }
  });

  it("keeps the 404 page out of search results", () => {
    assert.match(read("404.html"), /<meta name="robots" content="noindex"/);
  });

  it("does not load fonts from a third party", () => {
    for (const page of PAGES) assert.ok(!read(page).includes("fonts.googleapis.com"), page);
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
