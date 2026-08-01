# Velvet Bean Coffee Roasters — Website

Static marketing + e-commerce website for **Velvet Bean**, a specialty coffee roastery and cafe on Brick Lane, Shoreditch, London.

Built by [OREENZA](https://oreenza.com) for the client Velvet Bean Coffee Roasters Ltd. This is a client-owned, proprietary codebase — see [LICENSE](LICENSE).

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Home — hero, featured menu, testimonials |
| `menu.html` | Full cafe menu with add-to-cart |
| `shop.html` | Online shop grid with add-to-cart |
| `product-single.html` | Product detail with quantity stepper |
| `cart.html` | Cart page — qty update, remove, totals |
| `checkout.html` | Billing form + order summary + email submit |
| `services.html` | Wholesale / services |
| `blog.html` / `blog-single.html` | Blog list and article |
| `about.html`, `contact.html`, `privacy.html`, `404.html` | Standard pages |

## Features

- **No build step** — pure static HTML/CSS/JS. Runs on any static host or shared hosting.
- **LocalStorage cart** (`js/cart.js`, key `vb_cart_v1`) — shared across every page:
  - "Add to Cart" buttons use `data-name` / `data-price` / `data-img` attributes
  - Cart badge in the navbar updates live on all pages
  - Cart page: quantity steppers, remove, subtotal/delivery/total (delivery £3.50, free over £25)
  - Checkout renders the order summary with thumbnails, totals and hidden `order_total` / `order_items` fields
- **No payment processing on site** — card is taken on delivery or collection.
- **Order/contact forms** (`js/forms.js`) — AJAX email via [FormSubmit](https://formsubmit.co). No backend or API key required. Each `.vb-form` declares its recipient with `data-endpoint="email@example.com"`. Honeypot (`_honey`) spam protection built in.
- Animation, carousels and sliders via Owl Carousel, AOS, Magnific Popup, Stellar parallax.

## Tech stack

- HTML5, Bootstrap 4, jQuery 3.2.1
- SCSS source in `scss/` compiled to `css/style.css` with [Prepros](https://prepros.io) (`prepros-6.config`)
- Fonts: Poppins, Josefin Sans, Great Vibes (Google Fonts)
- No package.json / npm dependencies

## Run locally

```bash
# from the project root — any static server works
python -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`. No environment variables or build step needed.

## Editing styles

- Edit `scss/style.scss`, then compile with Prepros (project is already configured).
- `css/style.css` is the compiled output — do not edit it by hand unless you also update the SCSS.

## Forms (checkout & contact)

Change the recipient email in the `data-endpoint` attribute:

```html
<form class="vb-form" data-endpoint="orders@velvetbean.co.uk" data-clears-cart="1">
```

- `data-clears-cart="1"` clears the localStorage cart after a successful submit (used on checkout).
- FormSubmit relays the email; response is rendered into `.form-status` inside the form.

## Deployment

The site is fully static — deploy to Netlify, Vercel, GitHub Pages, Cloudflare Pages or any web host. Production domain: `https://www.velvetbean.co.uk` (see `robots.txt` / `sitemap.xml`).

## Repository hygiene

- `.gitignore` excludes `.DS_Store`, `.kombai/`, `Thumbs.db`, `desktop.ini`, `*.log`
- No secrets or API keys are used anywhere in this codebase — FormSubmit requires none.
- Cart schema: `{ name, price, qty, img }[]` stored in `vb_cart_v1`.

## License

All rights reserved. © Velvet Bean Coffee Roasters Ltd / OREENZA. See [LICENSE](LICENSE).
