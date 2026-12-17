# NOIRÉ — project guide for Claude Code

Luxury perfume e-commerce portfolio project (Pixelora Studio). React 19 + Vite 8 + TypeScript, React Three Fiber/Drei, GSAP, Framer Motion, Tailwind CSS v4, Zustand, React Router 8.

## Commands
- `npm run dev` — dev server (http://localhost:5173)
- `npm run build` — `tsc -b` + production build (also emits sitemap.xml / robots.txt from `SITE_URL`)
- `npm run test:e2e` — Playwright suite (builds, serves on :4173, runs desktop/tablet/mobile projects)
- `npm run render:assets` — re-render product & story imagery from the 3D bottles (needs `npm run dev` running)

## Conventions
- Design tokens live in `src/styles/index.css` (`@theme`). Use `bg-noir`, `text-gold`, `text-stone`, `border-line`, `font-serif`, `.label`, `.eyebrow`, `.container-luxe`. No new colours without adding a token.
- Square corners, hairline borders, generous whitespace. Avoid rounded cards and gradients except the gold accents already defined.
- Prices are integer **USD cents** (`priceCents`); format only with `formatPrice`.
- GSAP: scroll reveals via `useReveal()` + `data-reveal` / `SplitHeading`. Framer Motion: buttons, cards, modals, drawers. Always respect reduced motion.
- 3D: never depend on remote assets (no HDR presets, no CDN fonts in drei `Text`). Lighting is procedural (`StudioEnvironment`). Dispose anything created with `new THREE.*` in a `useEffect` cleanup.
- 3D quality tiers: `?3d=high|low|off` URL override; `getDeviceTier()` otherwise.
- Honesty rules: forms must not claim success unless a configured endpoint returned 2xx; checkout is a labelled demo and must never collect card data; reviews are labelled sample content.
- Overlays (drawer, dialogs, menu) use `useOverlay` for focus trap, Escape and scroll lock.

## Skills
See `.claude/skills/` — `noire-design-system`, `noire-add-fragrance`, `noire-qa`.
