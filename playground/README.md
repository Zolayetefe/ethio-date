# ethio-date Interactive Playground

A standalone, zero-dependency browser playground for testing `ethio-date` conversions, formatting styles, locales (`en`, `am`, `ti`, `om`), Ge'ez numerals, and timezone-aware `nowEthiopian()` dates.

It is intentionally excluded from the published npm tarball (`package.json` `"files"`).

## Run Locally

1. Build the library so `dist/index.js` is up to date:
   ```bash
   npm run build
   ```
2. Serve the repository root over HTTP (ES modules require HTTP, not `file://`):
   ```bash
   npx serve .
   # or: python -m http.server 8080
   ```
3. Open `http://localhost:8080/playground/` in your browser.

## Deploying to GitHub Pages

Because `dist/` is gitignored, a GitHub Pages workflow can build the package and stage `dist/` beside `playground/`:

```bash
npm ci
npm run build
mkdir -p _site
cp -r playground/* _site/
cp -r dist _site/dist
```

`playground/app.js` automatically tries `../dist/index.js` first (repo root) and `./dist/index.js` second (standalone `_site` directory).
