---
name: spellcheck-maintenance
description: >-
  Use this skill when editing root Markdown files (`*.md`), `_config.yml`,
  `.spellcheck.yml`, or `.wordlist.txt`, or when fixing a failing spellcheck
  GitHub Actions workflow.
---

# Spellcheck Maintenance

This repository runs `rojopolis/spellcheck-github-actions` on every push (`.github/workflows/spellcheck.yml`) using `.spellcheck.yml`.

## What Is Checked

- Only root `*.md` files (`about.md`, `collections.md`, `index.md`, `privacy-policy.md`, `projects.md`, `README.md`, `AGENTS.md`, etc.) and `_config.yml` are checked (`sources` in `.spellcheck.yml`).
- Posts in `_posts/` and tag pages in `tags/` are not currently included in `.spellcheck.yml`.
- `code`, `pre`, and `blockquote` elements are ignored by the HTML filter.

## Steps

1. **Review new or edited root `*.md` / `_config.yml` content:**
   Check for typos, unescaped technical jargon, product names, or proper nouns outside backticks/code blocks.

2. **Prefer code formatting for identifiers:**
   Wrap file paths, CLI commands, config keys, and code identifiers in backticks (`` `...` ``) so they are ignored by the spellchecker.

3. **Update `.wordlist.txt` when needed:**
   For legitimate prose words, brand names, or acronyms not in the standard English `aspell` dictionary, append them to `.wordlist.txt` (one word per line, matching exact casing if needed).

4. **Check `.spellcheck.yml` before modifying:**
   Keep `expect_match: false` and `apsell.mode: en` intact unless intentionally changing the CI spellcheck behavior.
