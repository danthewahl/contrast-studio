# Contrast Studio

Dependency-free, private browser utility for testing two opaque sRGB colors against WCAG 2.2 AA and AAA text contrast thresholds. Not a page audit, transparency/compositing tool, or certification. The ratio shown is truncated to two decimal places, while thresholds use the full result.

Copy the contents of dist/ into a static subdirectory. Serve .mjs as JavaScript. All assets are relative; no API, analytics, or build required. Copy uses the Clipboard API over HTTPS/localhost, with a selection fallback.

Unit: node --test tests/contrast.test.mjs
Browser: python3 -m http.server 8732, then node tests/browser.cjs (requires Playwright and installed Chromium). Environment overrides: DEMO_URL, CHROMIUM_BIN, SPARTICUZ_MODULE (absolute package entry path).

