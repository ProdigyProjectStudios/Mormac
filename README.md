# Mormac Packaging

### Perth packaging supplies & Italian machinery — interactive homepage concept

A private, single-page homepage concept for **Mormac Packaging** (Balcatta, Western Australia), preserving the brand's signature M-cube mark, yellow/slate palette, and real product photography while elevating presentation with interactive 3D point-cloud sculptures, scroll-choreographed sections, and bespoke desktop and mobile navigation.

**React · TypeScript · Vite · Tailwind CSS · Three.js · GSAP / ScrollTrigger · Lenis**

[Live preview](https://mormac.designstudioperth.com.au) · [Repository structure](#repository-structure) · [Develop locally](#develop)

![Mormac Packaging desktop hero with 3D particle Mormac cube](screenshots/hero-desktop.jpg)

---

## Highlights

- **Interactive 3D hero stage (`Three.js` custom shaders)** — Opens on the 3D Mormac cube and morphs across 10 real packaging consumables and Italian machines (pallet wrapper, strapping arch, carton sealer, shrink tunnel, film roll, cartons, and shrink-wrapped bundles), with subtle cursor dispersal and click/brush morphing.
- **Sticky one-stop range & category drawer** — Horizontal scroll-linked category rail on desktop, swipeable carousel on mobile, and a detailed product slide-over/bottom-sheet drawer with direct call and pre-filled enquiry routing.
- **Made in Italy machinery index** — Sticky desktop preview card paired with a 9-machine editorial index; inline expandable accordion rows on mobile.
- **Custom carton flute lab & 3D particle wordmark** — Interactive corrugated board flute comparator and a footer wordmark that assembles from drifting particles.
- **Thumb-zone mobile navigation** — Keeps the mobile hero header minimal; a floating bottom-left menu pill animates in on scroll, expands radially into a full-screen editorial menu, and fades cleanly away at the footer.

<table>
  <tr>
    <td><img src="screenshots/machines-desktop.jpg" alt="Made in Italy machinery section on desktop" /></td>
    <td><img src="screenshots/mobile-menu.jpg" alt="Full-screen radial mobile navigation" width="240" /></td>
  </tr>
</table>

---

## Repository structure

- `artifacts/mormac-homepage` — Mormac Packaging web application, 3D particle shapes, shaders, and brand assets
- `artifacts/api-server` — shared workspace API server
- `lib` — shared workspace libraries
- `scripts` — workspace scripts
- `screenshots` — desktop and mobile captures used in this README

---

## Develop

Install workspace dependencies with `pnpm install`, then run the homepage locally:

```sh
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/mormac-homepage run dev
```

Typecheck and build:

```sh
pnpm --filter @workspace/mormac-homepage run typecheck
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/mormac-homepage run build
```

---

<sub>Design concept prepared for Tracy — not the live Mormac Packaging website. All product copy, photography, and supplier marks are sourced from mormac.com.au.</sub>
