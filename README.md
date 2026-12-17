# NOIRÉ — The Art of Leaving an Impression

A premium, fully interactive 3D luxury perfume e-commerce experience — a portfolio project by **Pixelora Studio**.

NOIRÉ is a fictional maison de parfum. Every bottle is an **original procedural 3D model** built with React Three Fiber (no downloaded models or HDRs), and all product and editorial imagery is rendered from those same bottles, so the site never depends on a broken external asset.

## Highlights
- **Cinematic 3D hero** — transmissive glass, gold-leaf label, metallic cap, procedural studio lighting, gold particles, camera dolly entrance, mouse parallax, drag/touch rotation with inertia, scroll-linked motion. The glass genuinely refracts the NOIRÉ wordmark behind it.
- **Interactive 3D showcase** — orbit, pinch/Ctrl+scroll zoom, zoom buttons, auto-rotate toggle, reset; product switching with notes pyramid, size, quantity and add-to-bag.
- **Adaptive performance** — 3D scenes are lazy-loaded (separate chunk), pause when offscreen, adapt DPR with `PerformanceMonitor`, use a lighter material tier on low-power devices and a pre-rendered fallback with no WebGL / data-saver (`?3d=high|low|off` to force a tier).
- **Store** — Signature Collection, Best Sellers with filters, sorting, quick view and wishlist; collection page with URL-synced search/filter/sort; fragrance finder; product detail pages with JSON-LD.
- **Cart** (Zustand, persisted) — add/remove, quantities, size switching with line merge, live subtotal, free-shipping meter, integer-cent totals.
- **Honest demo flows** — checkout with full validation and a clearly labelled demo confirmation (no card fields, nothing charged); newsletter/contact only report success if a real endpoint you configure accepts the request; reviews labelled as sample content.
- **Accessibility & SEO** — semantic landmarks, one h1 per page, skip link, focus traps, keyboard shortcuts (`/` or Ctrl+K for search), reduced-motion support, per-route titles/descriptions/canonical, sitemap.xml and robots.txt.

## Tech stack
React 19 · Vite 8 · TypeScript 7 · Three.js 0.187 · React Three Fiber 9 · Drei 10 · GSAP 3.15 (ScrollTrigger) · Framer Motion 15 · Tailwind CSS 4 · Zustand 5 · React Router 8 · Lucide React · Playwright.

## Getting started
Requires Node.js 20.19+ (22 recommended).

```bash
npm install
npm run dev            # http://localhost:5173
```

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Development server with HMR |
| `npm run build` | Type-check + production build to `dist/` (emits `sitemap.xml`, `robots.txt`) |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm run test:e2e` | Playwright end-to-end tests (desktop, tablet, mobile) |
| `npm run render:assets` | Re-render product/story imagery from the 3D bottles (run while `npm run dev` is up) |

First-time Playwright users: `npx playwright install chromium`.

## Environment variables
Copy `.env.example` to `.env`:

| Variable | Purpose |
|---|---|
| `SITE_URL` | Public URL used for canonical links, Open Graph, sitemap and robots (default `https://www.example.com`) |
| `VITE_NEWSLETTER_ENDPOINT` | Optional. POST `{ email }` JSON; a 2xx response shows the success message |
| `VITE_CONTACT_ENDPOINT` | Optional. POST contact form JSON |

## Production build & deployment
```bash
SITE_URL=https://your-domain.com npm run build
```
Deploy the `dist/` folder to any static host. It is a single-page app, so unknown paths must fall back to `index.html`:
- **Vercel** — `vercel.json` is included (SPA rewrite + long-term caching for hashed assets). Framework preset: Vite.
- **Netlify** — `public/_redirects` is included. Build command `npm run build`, publish directory `dist`.
- **Cloudflare Pages / others** — build `npm run build`, output `dist`, enable SPA fallback.

To take real payments, replace the demo step in `src/pages/CheckoutPage.tsx` with a hosted checkout from a PCI-compliant provider (e.g. Stripe Checkout) created by a backend — never collect card data in this frontend.

## Architecture
```
src/
  components/  common/ navigation/ products/ cart/ forms/   reusable UI
  sections/    homepage sections (Hero, SignatureCollection, ProductShowcase, …)
  pages/       routed pages (lazy-loaded except Home)
  three/
    models/     PerfumeBottle (procedural), bottleGeometry, ShadowBlob
    materials/  glass / liquid / metal factories, canvas label textures
    scenes/     HeroScene, ShowcaseScene, StudioEnvironment, Backdrop, render-entry (dev-only asset renderer)
    controls/   pointer parallax + drag-with-inertia input
  animations/  GSAP setup, useReveal hook, Framer Motion variants
  store/       cart, wishlist, ui, preload (Zustand)
  hooks/ data/ types/ utils/ styles/
scripts/render-assets.mjs   Playwright-driven renderer for product photography
tests/e2e/                  Playwright specs
.claude/skills/             custom Claude Code skills for this project
```

## Custom Claude Code skills
- `noire-design-system` — tokens, layout, motion and accessibility rules for new UI.
- `noire-add-fragrance` — add a product end-to-end (data, bottle, imagery, sitemap, tests).
- `noire-qa` — the verification checklist (type-check, build, e2e, visual checks).

---
© NOIRÉ is a fictional brand created for portfolio purposes by Pixelora Studio. No real orders are processed.
