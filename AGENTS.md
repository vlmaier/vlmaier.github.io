# AGENTS.md

Guidelines for AI coding assistants working in this repository (Vladas Maier's personal website and project portfolio hosted on GitHub Pages at `https://vlmaier.github.io`).

## Tech Stack

- **Static Site Generator:** Jekyll on GitHub Pages (`jekyll-feed`, `jekyll-seo-tag`, `kramdown` with `rouge` syntax highlighting) using custom layouts (no external theme dependency)
- **Frontend:** Custom V1 Obsidian Schematic stylesheet (`assets/site.css`) and vanilla JavaScript interactive engine (`assets/site.js`)
- **CI:** GitHub Actions spellcheck workflow (`.github/workflows/spellcheck.yml`) using `rojopolis/spellcheck-github-actions` and `.spellcheck.yml`

## Repository Structure

```text
.
├── _config.yml                 # Site metadata, kramdown, plugins, header_pages
├── index.html                  # Frontdoor projects showcase & 3D cylinder slogan
├── about.md                    # Personal bio page (/about)
├── archive.md                  # Archived 2023 blog notes index (/archive)
├── projects.html               # Legacy /projects redirect to /
├── privacy-policy.md           # Legal & privacy policy (/privacy-policy)
├── 404.html                    # Custom 404 page
├── _layouts/                   # Custom layouts (default.html, page.html, post.html, tag-page.html)
├── _includes/                  # Partials (head.html, header.html, footer.html)
├── _posts/                     # Archived 2023 blog posts (kept for permalink stability)
├── tags/                       # Legacy tag pages for archived 2023 posts
├── assets/
│   ├── site.css                # Production stylesheet (no Sass/CDN runtime dependency)
│   ├── site.js                 # 3D drum, 60fps spring tilt, hover counters & canvas effects
│   ├── pygments-inkpot.css     # Syntax highlighting for archived posts
│   └── images/                 # Portrait, project artwork, logos & favicons
├── .spellcheck.yml             # pyspelling configuration
├── .wordlist.txt               # Custom dictionary for spellcheck CI
└── .github/workflows/          # CI workflows
```

## Build & Verification Commands

- **Install dependencies (when Ruby/Bundler 2.3.26 is configured):**
  ```sh
  bundle install
  ```
- **Local preview server:**
  ```sh
  bundle exec jekyll serve
  ```
- **Production build check:**
  ```sh
  bundle exec jekyll build
  ```

## Content & Style Guidelines

### Voice & Copy
- Do not use em dashes in prose.
- Write out full verb forms such as `I have` and `I am` rather than contractions like `I've` or `I'm`.
- Keep project descriptions factual, concise, and free of marketing buzzwords.
- Do not add numeric prefixes (`01`, `02`, etc.) to project cards, and keep card title typography consistent across all cards.

### Archived Blog (`_posts/`)
- The 2023 blog is archived under `/archive`. Keep existing `_posts/2023-*.md` files and their `_posts/assets/badges/` includes intact so legacy URLs continue to work.

### Spellcheck CI
- `.github/workflows/spellcheck.yml` runs on every push and checks root `*.md` files and `_config.yml` (configured in `.spellcheck.yml`).
- Inline `code`, `pre`, and `blockquote` elements are ignored.
- Add legitimate technical terms, brand names, or proper nouns used in root `*.md` or `_config.yml` to `.wordlist.txt` (one word per line) so CI passes.

### Git Hygiene
- Never commit build outputs or local caches: `_site/`, `.sass-cache/`, `.jekyll-cache/`, `.jekyll-metadata`, `vendor/`, `.DS_Store`.
- Do not modify `Gemfile.lock` unless intentionally updating Ruby gems.
