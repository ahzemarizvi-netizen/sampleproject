---
name: noire-qa
description: Verify the NOIRÉ site before declaring work done — type-check, production build, Playwright e2e across desktop/tablet/mobile, console errors and visual screenshots of the 3D scenes.
---

# NOIRÉ quality control

Run in order and do not claim success for a step that did not pass.

1. `npx tsc -b` — zero errors.
2. `npm run build` — must succeed; check `dist/sitemap.xml` and `dist/robots.txt` exist and `three-vendor` is **not** in `dist/index.html` modulepreloads (3D must stay lazy).
3. `npx playwright test --trace off` — all projects (desktop, tablet, mobile). Suites:
   routes/SEO/images, catalog (filters, sort, search, finder, quick view, wishlist), cart (quantities, sizes, persistence, totals, checkout), forms (newsletter/contact validation + honest demo messages), navigation (mobile menu, keyboard, focus trap), responsive-3d (overflow, WebGL render + drag, static fallback, viewer zoom).
4. Visual check: screenshot `/?3d=high` at 1440×900, `/?3d=low` at 390×844 and `/?3d=off` at 1024×768 with Chromium launched with `--use-angle=swiftshader --enable-unsafe-swiftshader`, then look at the images. Headless software rendering is slow: wait ~10 s for the preloader.
5. Known harmless console noise in headless: `THREE.Clock deprecated` (from R3F) and `GPU stall due to ReadPixels` (SwiftShader). Anything else is a bug.
