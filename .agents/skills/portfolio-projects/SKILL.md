---
name: portfolio-projects
description: >-
  Use this skill when adding, updating, or reordering projects and utilities on
  the frontdoor (`index.html`), updating artwork in `assets/images/`, or editing
  `assets/site.css` and `assets/site.js`.
---

# Portfolio Projects Maintenance

Follow these steps when updating the frontdoor project cards or utilities row on `vlmaier.github.io`.

## Steps

1. **Maintain consistent card anatomy in `index.html`:**
   - Each primary card in `.bento-grid` uses `.kinetic-panel` with `data-tilt="1"`, four `.corner-tick` elements, `.card-header` (official brand SVG/logo + category label + `.card-badge`), `.stage-box` (`stage-row-1` or `stage-row-2`), `.card-body` (uniform `.card-title` without partial italics or numbering + `.card-desc`), and `.card-actions` (`.action-btn` links at `34px` height).
   - Smaller repositories belong in `.utilities-grid` using `.utility-card`.

2. **Follow voice and copy rules:**
   - Never use em dashes in copy.
   - Use `"I have"` / `"I am"` rather than contractions.
   - Keep descriptions factual and understated.

3. **Optimize new images:**
   - Store optimized project images in `assets/images/` (target `< 60 KB` per asset where possible).

4. **Verify layout and spellcheck:**
   - Check desktop (`1440px`) and mobile (`390px`) layouts in a browser to ensure equal row heights and non-wrapping badges.
   - If any root `*.md` file or `_config.yml` changed, verify new proper nouns/terms against `.wordlist.txt` for `.github/workflows/spellcheck.yml`.
