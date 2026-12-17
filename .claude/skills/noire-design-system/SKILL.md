---
name: noire-design-system
description: Build or restyle NOIRÉ UI (sections, pages, components) so it matches the luxury editorial design system — tokens, typography, spacing, motion and accessibility rules. Use for any visual change in this repository.
---

# NOIRÉ design system

## Tokens (src/styles/index.css)
| Token | Value | Use |
|---|---|---|
| `noir` / `noir-2` / `noir-3` | #080808 / #111111 / #1a1918 | page, panels, hover panels |
| `line` | #2a2724 | hairline borders/dividers |
| `gold` / `gold-light` / `gold-deep` | #C6A15B / #E4C98C / #8a6d38 | accents, primary button, prices |
| `ivory` / `stone` | #F5F1E8 / #A6A09A | primary / secondary text |

Typography: `font-serif` (Cormorant Garamond) for headings and prices; `font-sans` (Manrope) for body; `.label` / `.eyebrow` for uppercase tracked labels. Heading scale: `.heading-xl`, `.heading-lg`, `.heading-md`.

## Layout rules
1. Wrap content in `.container-luxe`; sections use `py-24 md:py-36`.
2. Square corners only. Separate areas with `border-line` hairlines or `gap-px bg-line` grids.
3. Alternate section rhythm (split 7/5 grids, offset cards, full-bleed) — never repeat the same layout back-to-back.
4. Gold is an accent: one primary gold CTA per view.

## Motion
- Section entrances: `const ref = useReveal<HTMLElement>()` on the section, `data-reveal` on children, `<SplitHeading>` for headings.
- Interactive elements: Framer Motion (`Button`, `ButtonLink`, `motion.*` with variants in `src/animations/motion.ts`).
- Everything must degrade with `prefers-reduced-motion` (GSAP hook checks it; `MotionConfig reducedMotion="user"` is global).

## Accessibility checklist
- One `h1` per page; sections have `aria-labelledby`.
- Icon buttons need `aria-label`; toggles use `aria-pressed`.
- Form fields use `TextField`/`SelectField`/`TextArea` (label, error with `role="alert"`, `aria-invalid`).
- Dialogs/drawers use `useOverlay` (focus trap + Escape + focus restore).
- Add `<Seo title description />` to every page.
