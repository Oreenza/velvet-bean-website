# Contributing

This is a client-owned, proprietary codebase (see [LICENSE](LICENSE)). Contributions are limited to the Owner's team and approved contractors.

## Getting started

1. Serve the project locally with any static server (`python -m http.server 8000`).
2. Open the page you're working on and verify in the browser (Chrome DevTools).

## Conventions

- **No build step.** All HTML/CSS/JS is committed as-is and works on any static host.
- **Styles:** edit `scss/style.scss`, then compile to `css/style.css` with Prepros. Never hand-edit only `css/style.css` without updating the SCSS source.
- **Cart:** `js/cart.js` (key `vb_cart_v1`). Add-to-cart buttons use `data-name` / `data-price` / `data-img`. Keep the cart API (`window.VB_CART`) backwards-compatible.
- **Forms:** `js/forms.js` with `data-endpoint="email@example.com"` on each `.vb-form`. No secrets, no API keys — never introduce any.
- **JS style:** ES5 (`var`, `function`) matching the existing files. No comments unless they explain *why*.

## Commit style

- One logical change per commit, descriptive subject line (e.g. `Cart: fix item removal on checkout`).
- Don't commit generated files, logs, or `.DS_Store`.

## Pull requests

- Branch from `main`, PR into `main`.
- Include a screenshot or repro steps for visual/UI changes.
- Verify the cart flow end-to-end (add → cart → checkout) before requesting review.
