# Shakila Boler: Portfolio Site

My personal portfolio, served by GitHub Pages at
[shakilaboler.github.io](https://shakilaboler.github.io). It has a home page with my resume, a
projects page and a contact form.

Plain HTML, CSS and JavaScript. No framework and no build step needed to publish.

Author: Shakila Boler

![Home page with my name, title, resume button and portrait](docs/screenshots/home.png)

## Version 2 upgrade

Version 1 was built in 2023. It looked good on a laptop but had broken links, problems on phones
and a few bugs. Version 2 keeps the same look (dark theme, purple to blue gradients, glowing photo
frame) and fixes the rest.

### Bugs fixed

- `app.js` ran twice on the home page, so it called the GitHub API twice.
- On the contact page `app.js` crashed, because it looked for an avatar element that was not there.
- The error handler used a variable that was out of scope, so a failed request threw a second
  error.
- Every page used `<link rel="import">`, an HTML feature browsers removed years ago.
- The social icons were loaded by fetching `social-icons.html` after the page loaded. Two of the
  three icons linked to `#`.
- Two project buttons linked to `github.com/your-username/project1`.
- The projects page reused the home page layout, a fixed `100vh` row, so cards ran off the side of
  the screen on phones.
- The menu had no mobile layout.
- All text started invisible and relied on animations to appear, with no reduced motion option.
- `package.json` listed a server stack (Express, Nodemailer, CORS, body-parser, dotenv) that the
  static site never used.

### Improvements

- **Mobile first layout** with a menu button for small screens. Tested at 390 px wide with no
  sideways scrolling.
- **Accessibility:** skip link, one `h1` per page, labelled form fields, error messages tied to
  their fields, a status message that screen readers announce, alt text and sizes on every image,
  labelled icon links, visible focus outlines and `prefers-reduced-motion` support.
- **Contact form:** upgraded to the current EmailJS SDK, with validation, a sending state and clear
  success and error messages.
- **Projects page:** real links and current projects, including the Version 2 Spotify guessing game
  and the SLY landing page, plus my live portfolio sites.
- **Home page:** a written bio that shows right away. The current GitHub bio replaces it when it
  loads, with a timeout so a slow API never blocks the page.
- **Clean structure:** `assets/css`, `assets/js` and `assets/images`, consistent file names, a
  `404.html` page and `.nojekyll` so GitHub Pages serves the files as they are.
- **Icons** are inline SVG instead of a third-party icon font.

### Quality

- 28 tests with the built-in Node test runner. They check every page for broken local links,
  placeholder links, missing alt text, missing image sizes, unsafe `target="_blank"` links, unlabelled
  icon links, labelled form fields and the page basics (language, title, description, viewport, one
  `h1`, main landmark).
- `html-validate`, ESLint and Prettier.
- GitHub Actions runs lint, format check, build and tests on every push and pull request.

### Security notes

- The site has no server and stores no secrets.
- The EmailJS public key in `assets/js/contact.js` is meant to be public. To stop it being reused on
  other sites, add `shakilaboler.github.io` under Allowed origins in the EmailJS dashboard.
- Every link that opens a new tab uses `rel="noopener"`.

## December 2026 update

- **Live demos on the projects page.** The Spotify game has a no-login demo, SLY has a live site, and
  the Java Mortgage Calculator has a browser version at `mortgage.html`. Back-end services are
  labeled as such. A new section links live products.
- **Browser mortgage calculator.** Exact decimal math with BigInt and the same cent rounding as the
  Java app. `tests/mortgage.test.mjs` checks it against values produced by the Java app.
- **Faster pages.** Poppins is self-hosted and preloaded instead of loaded from Google Fonts.
  Images are WebP with responsive sizes, and only the first image loads eagerly.
- **Search and sharing.** Favicon, `robots.txt`, `sitemap.xml`, a 1200x630 preview image, Twitter
  card tags, Person structured data, and a noindex 404 page.

## Screenshots

| Projects                                        | Phone                                                | Phone menu                                                |
| ----------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| ![Projects page](docs/screenshots/projects.png) | ![Home on a phone](docs/screenshots/home-mobile.png) | ![Open menu on a phone](docs/screenshots/menu-mobile.png) |

## Run locally

You need Node.js 22 or later.

```bash
npm ci
npm start    # preview at http://127.0.0.1:8080
```

You can also open `index.html` directly in a browser.

## Test

```bash
npm test               # link, image, accessibility and structure checks
npm run lint           # ESLint and html-validate
npm run format:check   # Prettier
npm run build          # copies the published files into dist/ for a final check
```

## Publish

GitHub Pages serves the repository root of the `main` branch. Merging to `main` publishes the
site. There is no build step.

## Project structure

```text
index.html, projects.html, mortgage.html, contact.html, 404.html
robots.txt, sitemap.xml
assets/css/style.css
assets/js/main.js       menu, footer year, GitHub bio
assets/js/contact.js    contact form
assets/js/mortgage*.js  browser mortgage calculator (math in mortgage-core.js, tested against Java)
assets/fonts/           self-hosted Poppins (SIL Open Font License)
assets/images/
ShakilaBoler_SDE_Resume.pdf
scripts/                build and preview helpers
tests/                  site checks
```

## License

MIT for the code. Images and the resume belong to Shakila Boler.
