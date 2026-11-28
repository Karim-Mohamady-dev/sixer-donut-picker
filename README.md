# six. — Pick Six Donuts, Build Your Box

An original rebuild of the "Sixer" donut picker site (brand "six.") from
SmartDuke Technologies Facebook reel 21 ("Seriously fun Web Design / Pick…",
270 views).

## Honest source note

**Cover-frame-only build.** The reel was not watchable in full behind
Facebook's login wall, so this is a faithful interpretation of a donut picker
of this type — a playful "pick six donuts, fill the box" site — not a
frame-by-frame copy. The one concrete figure from the reel is kept: a donut
at **$10.75**. Here the whole six-pack box is $10.75 total, clearly labeled
as a demo deal price. No source code, assets, or branding were copied; all
donuts are drawn with CSS/SVG.

## What it does

- **Pick 6 donuts:** a donut-box visual with 6 slots and a live "n of 6
  picked" counter + progress bar. 10 flavors, each with its own SVG donut
  (glaze color, sprinkles, drizzle, bacon, crumbs, salt, zest):
  Strawberry Glaze, Chocolate Fudge, Maple Bacon, Matcha Cloud, Blueberry
  Burst, Salted Caramel, Vanilla Sprinkles, Lemon Zing, Cookies & Cream,
  Raspberry Rush.
- Clicking a flavor fills the next empty slot; clicking a filled slot selects
  it so the next flavor swaps it in; each filled slot has a clear (×) button.
- **Surprise me** fills the box with 6 random flavors; **Clear box** empties it.
- **Pricing (demo):** six-pack box **$10.75 total** (headline, labeled demo
  price). Extra single donuts can be added at **$2.50 each**.
- **Add to cart** is disabled with a clear message until all 6 slots are
  filled. Cart drawer with quantities, subtotal, and a validated demo
  checkout (name, phone, pickup/delivery, address required only for
  delivery) that returns a demo order number. No payment is taken.
- Header with EN/عربي language switcher, cart badge with pop animation,
  working search over flavors (matches English and Arabic names/descriptions).
- Bilingual EN/AR with full RTL for Arabic; language preference and cart
  persist in localStorage (`sixer-lang`, `sixer-cart`).

## Stack

React 19 + TypeScript + Vite + Tailwind v4, `@phosphor-icons/react`,
Baloo 2 + Manrope fonts. No external photos — all visuals are CSS/SVG.

## Run / verify

```bash
npm run build   # tsc + vite; must pass
```

Verified 2026-11-27: build passes, `dist/index.html` exists, locales
EN/AR have 93 keys each with exact parity, `grep -c '{{' dist/assets/*.js`
returns **0**.

## Status

Local build + verification only. Not pushed to GitHub, not deployed to Vercel.
