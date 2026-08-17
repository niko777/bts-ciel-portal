# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static single-page landing site for the BTS Cybersécurité (CIEL) portal at Paul Cornu (Lisieux). No build step, no dependencies to install — a plain HTML/CSS/JS page with a cybersecurity-dashboard visual theme (dark, terminal/HUD styling, animated 3D tesseract on canvas) that links out to the school's various services (Moodle, presentation slides, download/install pages, revision QCMs, documentation, exam).

To preview locally, just open [index.html](index.html) in a browser, or serve the directory (e.g. `python3 -m http.server`) if testing relative asset paths.

## Structure

- [index.html](index.html) — the page. A topbar, a hero section (intro text + animated tesseract canvas), and an `.access` grid of `.card` links, one per external service.
- [css/style_index2.css](css/style_index2.css) — the stylesheet used by index.html.
- [js/tesseract.js](js/tesseract.js) — vanilla-JS/canvas animation: rotates a 4D tesseract (16 vertices, 32 edges) and projects it 4D → 3D → 2D; respects `prefers-reduced-motion`.
- [assets/](assets/) — icons used by the cards (PNG/SVG), named after the service they represent (e.g. `moodle.png`, `download.png`). Kept trimmed to only the files actually referenced by index.html — don't add images here that aren't linked from it. Icons that are plain black line art need the `icon-mono` class (CSS `invert` filter) to stay visible against the dark card background — `moodle.png` is a colored logo and doesn't need it.
- [css/style_menu.css](css/style_menu.css) — **currently unreferenced** by index.html; leftover from an earlier hexagon-menu design. Ask before touching/removing — confirm with whoever's working on the deliverable before assuming it's safe to delete.

## Editing the menu

Each service entry is a self-contained `<a class="card">` block: a `.card-tag` (category label — reuse an existing tag like `MOODLE`/`INSTALLATION`/`RÉVISION` when the new entry belongs to that group), a `.card-icon` (`<img>` from `assets/`, add `class="icon-mono"` for black line-art icons), a `.card-title`, and a `.card-arrow`. Copy an existing `.card` block wholesale when adding a new one. The grid (`.grid`, CSS `repeat(auto-fill, minmax(230px, 1fr))`) reflows automatically — no manual row/column bookkeeping needed when the item count changes.

Several links are hardcoded to specific hosts depending on where the deliverable is deployed:
- `srv522360.hstgr.cloud` (and `:8442`) — the hosted/web environment.
- `10.78.5.252` — the school's local (Lycée) network.

When adding or changing a link, check which environment it belongs to and keep the two in sync if the same service exists on both.

## Context
Utilise toujours context7 lorsque j'ai besoin de génération de code, d'étapes de configuration ou d'installation, ou de documentation de bibliothèque/API. Cela signifie que tu dois automatiquement utiliser les outils MCP Context7 pour résoudre l'identifiant de bibliothèque et obtenir la documentation de bibliothèque sans que j'aie à le demander explicitement.