# Mormac Packaging — Homepage Concept

A private, single-page homepage concept for Mormac Packaging (Perth packaging supplies and machinery distributor), prepared for Tracy. Not the live client site.

## Run & Operate

- Workflow `artifacts/mormac-homepage: web` — Vite dev server for the concept (served at `/`)
- `pnpm --filter @workspace/mormac-homepage run typecheck` — typecheck the homepage
- The API server and mockup sandbox artifacts exist from the template but are unused.

## Stack

- React + Vite + Tailwind v4, three.js (custom shaders) for particles, GSAP + ScrollTrigger, Lenis smooth scroll

## Where things live

- `artifacts/mormac-homepage/docs/source-content.md` — the only allowed source of facts/copy (from mormac.com.au)
- `artifacts/mormac-homepage/docs/motion-references.md` — analysis of the user's reference recordings (Gremlin Works, Oreko, Sirion) and the agreed Mormac adaptation
- `artifacts/mormac-homepage/public/brand/` — real logos, category/product images and supplier logos downloaded from mormac.com.au
- `src/pages/Home.tsx` (all sections), `src/components/ParticleStage.tsx` + `src/lib/shapes.ts` (hero particles), `Preloader.tsx`, `DustWordmark.tsx`, `Logo.tsx` (SVG cube mark)

## Product

- One homepage only; nav links scroll to sections. Contact form opens the visitor's email app (no backend).

## User preferences

- Creative hierarchy: Gremlin Works first, Oreko second, selective Sirion and Fello effects.
- Preserve Mormac's identity (M-cube, yellow + slate) while radically elevating presentation.
- Never fabricate product info, stats, prices or testimonials — use existing site content only.
- Mormac is a distributor, not a print/design studio.
- Exceptional desktop and mobile; optimised animation performance.

## Gotchas

- Site product photos are small supplier stock (150–400px); keep them in duotone cards, never full-bleed.
