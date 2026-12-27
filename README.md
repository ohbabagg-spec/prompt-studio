# Prompt Studio

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-blue)](#quickstart)
[![Works Offline](https://img.shields.io/badge/offline-ready-brightgreen)](#features)

An interactive, **zero-dependency prompt engineering workspace** that runs directly in your browser. Compose structured prompts, auto-fill `{{variables}}`, estimate token usage, score prompt quality in real time, and manage your own reusable template library — with **no backend, no sign-up, and no data leaving your device**.

---

## Features

- **16 curated, production-ready templates** across Coding, AI Agents, Architecture, Writing, Research, Product, Data, and Career.
- **Live `{{variable}}` detection** — wrap any word in double braces and instant input fields appear with live preview substitution.
- **Structured prompt builder** — Role, Context, Task, Constraints, Output Format, Tone, and Few-Shot Examples.
- **Real-time quality score** — checks clarity, specificity, constraints, formatting instructions, and examples.
- **Token & character estimator** — live word, character, and approximate token counts as you type.
- **One-click export** — copy as Markdown, copy as plain text, or download `.md` files.
- **Custom template library** — save your own prompts to `localStorage` with instant search and category filters.
- **Dark & light theme** + responsive mobile layout + keyboard shortcuts (`Ctrl/Cmd+K` search, `Ctrl/Cmd+Shift+C` copy).

---

## Quickstart

### Open locally
1. Clone or download this repository.
2. Open `index.html` in any modern browser.

### Deploy free on GitHub Pages
1. Go to **Settings → Pages** in this repository.
2. Select **Deploy from a branch** → `main` / `(root)`.
3. Click **Save** and open the generated URL.

---

## Template Categories

| Category | Included Templates |
| --- | --- |
| **AI Agents** | Agent System Prompt Designer, Tool-Use Specification, Multi-Agent Handoff Brief |
| **Coding** | Bug Root-Cause Debugger, Code Review & Security Audit, Refactor for Maintainability, Unit Test Generator |
| **Architecture** | System Design Reviewer, API Contract Designer |
| **Data** | Text-to-SQL Query Writer, Data Analysis Summary |
| **Writing** | Technical README Polisher, Executive One-Pager |
| **Product & Research** | PRD Generator, Competitive Research Brief |
| **Career** | Resume Impact Rewriter |

---

## Files

- `index.html` — Semantic workspace layout and accessible controls
- `styles.css` — Modern dark/light theme system and responsive grid
- `templates.js` — Curated template catalog (easy to extend via PR!)
- `app.js` — Variable parser, quality scorer, exporter, and `localStorage` persistence
- `CONTRIBUTING.md` — Guide for contributing new prompt templates

## Contributing

Have a battle-tested prompt template? Check [CONTRIBUTING.md](CONTRIBUTING.md) and open a pull request adding it to `templates.js`!

## License

Released under the [MIT License](LICENSE).
