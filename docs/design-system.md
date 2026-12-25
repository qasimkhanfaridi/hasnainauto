# Night Showroom: the Hasnain Auto design system

Adopted 2026-12-06. The source of truth for the look is **`src/app/showroom.css`**; this document explains the thinking and the rules behind it.

## Read this first: how the spec maps to the code

- **Every class is prefixed `ns-` in the code, and every custom property `--ns-`.**
  The spec below writes `.btn--primary`, `.well`, `--card`; the code uses `.ns-btn--primary`, `.ns-well`, `--ns-card`.
- **Stylesheet:** `src/app/showroom.css` (imported after `globals.css` in `src/app/layout.tsx`). Tailwind utilities still work everywhere and are fine for layout; use the `ns-` classes for the look.
- **Tokens in Tailwind:** `tailwind.config.ts` exposes the same colours: `carbon-*`, `chrome-*`, `race`, `led`, and the theme-aware `well`, `card`, `plate`, `line`, `price`, `cod`, `ink` / `ink-2` / `ink-3` (for example `bg-card border-line text-ink`). The variable colours take no opacity modifier.
- **Theme:** the toggle sets `html.dark` ("Lights off"). Only the ten well variables change. Inside wells, use the variables (or the Tailwind names above), not `dark:` variants.
- **Fonts:** `src/app/fonts.ts` (Barlow Condensed + Barlow through `next/font`); Tailwind `font-display` and `font-sans`.
- **Icons:** `lucide-react` with `className="ns-i"`; the WhatsApp logo, the headlight "beam" icon, `<Slashes />` and `<Drl />` are in `src/components/ui/icons.tsx`.
- **State classes** are plain: `is-on`, `is-open`, `is-hidden`.
- **Page shell:** `<main class="ns-main">` is a bright surface by default, so a page that has not been moved over stays readable. A page built on the system wraps itself in `.ns-page` (the black wall) and puts its content in `.ns-well` panels, under a `.ns-pagehd` title bar.
- **Categories and navigation** come from one list: `src/config/navigation.ts`.

## Where the build differs from the spec

- **Scroll reveals stay.** The spec says not to hide content behind scroll-triggered reveals (that rule was for the static mockup). The site keeps its small reveal system (`src/components/ScrollReveal.tsx`, `data-reveal`): content is server-rendered visible, anything on screen is never hidden, and it is off for reduced motion.
- **Ratings.** The spec says no stars. No product shows stars or a review count: on 2026-12-25 the owner had the product ratings removed, so every product has `rating: 0` and `reviewCount: 0`. The small monochrome rating row still exists in the code and shows only when a product's data has reviews (`reviewCount > 0`); do not fill it in unless the reviews can be read on the product page. What the site shows instead is the shop's own Google rating, as one sentence with a link to the reviews: `src/components/GoogleRating.tsx` (`.ns-grate`), numbers and the date they were read in `src/config/business.ts` (`reviews`). It appears in the Reviews block of every product page and as a row of the "Walk in today" info list (home and contact). It is text only, never structured data.
- **Header search** is a button that opens the search modal, styled as the search field.
- **Carousels** (hero, hot deals) stack their slides in one grid cell and cross-fade (`.ns-hero__slide`, `.ns-deal__slide`).
- **Extra shared pieces** for the inner pages are at the bottom of `showroom.css`: `.ns-pagehd`, `.ns-crumbs`, `.ns-h1`, `.ns-panel`, `.ns-card`, `.ns-input` / `.ns-textarea`, `.ns-opt`, `.ns-fchip`, `.ns-stepper`, `.ns-table`, `.ns-assure`, `.ns-buybar`, `.ns-steps`, `.ns-radio`, `.ns-empty`, `.ns-sheet`, `.ns-modal`, `.ns-grid`, `.ns-pcard--compact`.

---

# The specification

Direction A. Dark chrome structure, bright product wells. The site is a car showroom at night: the walls (announcement line, header, hero, consoles, feature bands, footer, bottom nav) are layered carbon black with racing red, chrome hairlines and white LED glow. Wherever people browse products, a bright rounded "well" is set into the black wall, lit from above, and product photos sit on light plates inside white cards.

The design began as a static homepage mockup; this document is the designer's specification for it. Class names below are written as in that mockup.

---

## 1. Colour tokens

### 1.1 Fixed tokens (identical in both themes)

| Token | Hex | Tailwind name | Role |
|---|---|---|---|
| carbon-950 | `#060709` | `carbon-950` | deepest black: announcement line, hero base, footer, bottom nav, input fill on dark |
| carbon-900 | `#0B0D11` | `carbon-900` | page background, header, drawer, mega menu, number-plate badge |
| carbon-850 | `#11141A` | `carbon-850` | raised dark surface: drawer tiles, chrome button fill |
| carbon-800 | `#181C24` | `carbon-800` | hover on dark rows |
| carbon-750 | `#1B2029` | `carbon-750` | end stop of dark gradients (deal header, feature tile) |
| carbon-700 | `#232833` | `carbon-700` | pressed / selected on dark |
| chrome-50 | `#F5F7FA` | `chrome-50` | primary text on dark |
| chrome-200 | `#D5DAE1` | `chrome-200` | body text on dark |
| chrome-400 | `#A3ABB8` | `chrome-400` | secondary text and labels on dark |
| chrome-500 | `#8A93A1` | `chrome-500` | tertiary text on dark (counts, SEO paragraph) |
| race | `#E10600` | `race` | racing red fill: primary button, badges, slashes, cart button |
| race-700 | `#B80500` | `race-700` | button tail, pressed red |
| race-500 | `#FF2E20` | `race-500` | red display type on black only (hero line 2), with red glow |
| race-400 | `#FF4A3D` | `race-400` | red text and icons on dark surfaces |
| race-300 | `#FF6A5E` | `race-300` | small red text on dark gradients |
| led | `#EAF4FF` | `led` | LED white: DRL bar, active states |
| led-blue | `#9CCBFF` | `led-blue` | LED halo colour (only inside shadows and radial gradients) |
| whatsapp | `#25D366` | `whatsapp` | WhatsApp button fill |
| whatsapp-ink | `#052E13` | `whatsapp-ink` | text and icon on WhatsApp green (white fails contrast) |

### 1.2 Well tokens (the only tokens the theme toggle changes)

CSS variables on `:root`, overridden on `html.dark` (the mockup uses `html[data-theme="dark"]`; the build keeps Tailwind's `darkMode: "class"`).

| Variable | Default "Showroom" | `html.dark` "Lights off" | Role |
|---|---|---|---|
| `--well` | `#EEF0F3` | `#11141A` | well panel background |
| `--card` | `#FFFFFF` | `#181C24` | product card, tile, hot-deal card, light inputs |
| `--plate` | `#F4F5F7` | `#E9ECF0` | backing behind every product photo (stays light in both themes) |
| `--ink` | `#0B0D11` | `#F5F7FA` | headings, names, prices in wells |
| `--ink2` | `#4A5260` | `#C3C9D3` | body text in wells |
| `--ink3` | `#5F6773` | `#8A93A1` | labels, counts, old price |
| `--line` | `#DDE1E7` | `#2A303B` | 1px borders in wells |
| `--price` | `#C80500` | `#FF4A3D` | "Rs", red heading word, red links in wells |
| `--cod` | `#0B7A3A` | `#4ADE80` | the COD line ("COD · Free Delivery" / "COD · Delivery Rs 250") |
| `--spot` | `rgba(255,255,255,.95)` | `rgba(156,203,255,.10)` | spotlight gradient at the top of a well |

### 1.3 Theme strategy

- Default = **Showroom** (hybrid). Dark surfaces: announcement line, header, nav row, mega menu, drawer, category rail, hero, hot-deals/trust console, vehicle finder, poshish band, brands strip, walk-in section, footer, bottom nav, cart drawer shell, order-summary panel, sticky buy bar. Light surfaces: wells (top collections, best sellers, shop grid, product page body, checkout form, contact form) and everything inside them.
- Toggle = **Lights off**. Only the ten well variables change: wells go carbon, cards go `#181C24`, text flips to chrome. The structure does not change at all, so there is no flash and no second set of component styles. Photo plates stay light so studio shots on white never sit on black.
- Build: all well components read the variables, so no `dark:` utilities are needed inside wells. Store the choice in `localStorage` as today; set the class in the existing inline head script.

### 1.4 `tailwind.config.ts` (replace the current `carbon`, add the rest under `theme.extend`)

```ts
colors: {
  carbon: { 950:"#060709", 900:"#0B0D11", 850:"#11141A", 800:"#181C24", 750:"#1B2029", 700:"#232833", 600:"#2A303B" },
  chrome: { 50:"#F5F7FA", 200:"#D5DAE1", 400:"#A3ABB8", 500:"#8A93A1" },
  race:   { DEFAULT:"#E10600", 700:"#B80500", 500:"#FF2E20", 400:"#FF4A3D", 300:"#FF6A5E" },
  led:    { DEFAULT:"#EAF4FF", blue:"#9CCBFF" },
  whatsapp: { DEFAULT:"#25D366", ink:"#052E13" },
  well:"var(--well)", card:"var(--card)", plate:"var(--plate)", line:"var(--line)", price:"var(--price)", cod:"var(--cod)",
  ink: { DEFAULT:"var(--ink)", 2:"var(--ink2)", 3:"var(--ink3)" },
},
fontFamily: {
  display: ['"Barlow Condensed"','"Roboto Condensed"','"Arial Narrow"','system-ui','sans-serif'],
  sans:    ['Barlow','Roboto','"Segoe UI"','system-ui','-apple-system','sans-serif'],
},
borderRadius: { badge:"5px", ctl:"8px", plate:"10px", card:"14px", panel:"16px", well:"24px", "well-md":"30px", "well-lg":"36px" },
maxWidth: { wrap:"1304px" },
```

Variable colours do not take opacity modifiers (`bg-card/50`); none are needed.

---

## 2. Typography

Two families, self-hosted with `next/font/google` (built into Next 14): **Barlow Condensed** 600, 700 (normal) and 700, 800 (italic); **Barlow** 400, 500, 600, 700. `display: "swap"`.

Rule: Barlow Condensed is always uppercase. Italic 800 is for headlines, 700 italic for buttons, upright 600/700 for labels, numbers and prices. Barlow is for everything a person reads as a sentence, and for product names.

| Style | Family / weight | Phone | Desktop (>=1024) | Tracking | Case |
|---|---|---|---|---|---|
| Display (hero) | Barlow Condensed italic 800 | `clamp(50px,16vw,72px)` / 0.9 | `clamp(72px,6.4vw,112px)` / 0.9 | -0.005em | upper |
| H1 (page title: shop, contact, cart) | Barlow Condensed italic 800 | 40px / 0.95 | 56px / 0.95 | 0.005em | upper |
| H1 (product title) | Barlow 600 | 22px / 1.25 | 28px / 1.2 | 0 | as written |
| H2 (section, `.h2`) | Barlow Condensed italic 800 | `clamp(34px,9.6vw,40px)` / 0.95 | 48px from 768, 56px from 1024 | 0.005em | upper |
| H3 group (`.grp-hd`) | Barlow Condensed italic 800 | 23px / 1 | 23px / 1 | 0.03em | upper |
| H3 panel (finder, cart, summary) | Barlow Condensed italic 800 | 26px / 1 | 30px / 1 | 0.01em | upper |
| Tile / trust title | Barlow Condensed 700 | 17px / 1.05 | 20px / 1.05 | 0.03em | upper |
| Body | Barlow 400 | 15px / 1.55 | 16px / 1.6 (hero text 17px) | 0 | sentence |
| Product name | Barlow 600 | 15px / 1.27 (compact card 14px / 1.25) | 15px / 1.27 | 0 | as written |
| Eyebrow (`.eyebrow`) | Barlow Condensed 600 | 13px / 1 | 13px / 1 | 0.2em | upper |
| Small label (`.cat`, field labels) | Barlow Condensed 600 | 12px / 1 | 12px / 1 | 0.16em to 0.18em | upper |
| Small text (counts, notes) | Barlow 500 | 12.5px / 1.2 | 13px / 1.3 | 0 | sentence |
| Button | Barlow Condensed italic 700 | 17px / 1 (small 16px) | same | 0.06em | upper |
| Nav link | Barlow Condensed 600 | chips: Barlow 600 13.5px | 16px / 1 | 0.1em | upper |
| Price now | Barlow Condensed 700 | 30px / 1 (compact card 24px) | 34px in hot deal, 40px on product page | -0.005em | n/a |
| Price "Rs" | Barlow Condensed 700 | 15px / 1 | 15px | 0.06em | upper |
| Old price | Barlow 500, line-through | 13.5px / 1 | 13.5px | 0 | n/a |

Minimum size anywhere: 11px (only the "Decoration Accessories" line under the wordmark). Everything else is 12px or more.

Chrome text (hero line 1, wordmark, brand names) is a vertical gradient clipped to the glyphs, with a plain white fallback:

```css
.chrome{color:#fff}
@supports ((-webkit-background-clip:text) or (background-clip:text)){
  .chrome{background:linear-gradient(180deg,#FFF 0%,#F2F5F9 40%,#AEB6C2 58%,#E6EAF0 80%,#FFF 100%);
    -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
}
```
Use it only at 20px and above, only on dark surfaces, never on body text. Give italic chrome spans `padding-right:.08em` so the last glyph is not clipped.

---

## 3. Shape, borders, light, spacing, textures

### Radii
5px badges (number plate, discount) · 8px buttons, inputs, selects, socket chips · 10px photo plates, icon buttons, mega-menu rows · 12px trust cards · 14px product cards, tiles, info lists · 16px hot-deal card, finder panel, large photos · wells 24px (phone) / 30px (>=768) / 36px (>=1024) · 17px category chips (34px tall) · 50% logo badge, quick-view eye, WhatsApp button.

### Borders
- Hairline on dark: `1px solid rgba(255,255,255,.08)` (dividers) to `.16` (controls) to `.2` (inputs).
- Hairline in wells: `1px solid var(--line)`.
- **Chrome edge** (panels and secondary buttons on dark): a 1px gradient border, no extra element.
  ```css
  --chrome-edge:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 32%,rgba(255,255,255,.08) 68%,rgba(255,255,255,.32));
  .edge{border:1px solid transparent;background:linear-gradient(#11141A,#11141A) padding-box,var(--chrome-edge) border-box}
  ```
- **Header / footer rail**: `height:1px;background:linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.45) 22%,#E10600 50%,rgba(255,255,255,.45) 78%,rgba(255,255,255,.06))`.

### Shadows and glows (all static; nothing animates a shadow)
| Name | Value | Used on |
|---|---|---|
| card | `0 1px 2px rgba(11,13,17,.05),0 16px 24px -20px rgba(11,13,17,.45)` | product card, tile |
| well rim | `0 -1px 0 rgba(255,255,255,.95),0 -20px 60px -20px rgba(156,203,255,.42),0 26px 50px -30px #000` | `.well` |
| deal | `0 0 0 1px rgba(255,255,255,.75),0 -16px 50px -16px rgba(156,203,255,.5),0 30px 50px -26px #000` | hot-deal card |
| red lift | `inset 0 1px 0 rgba(255,255,255,.28),0 10px 22px -12px rgba(225,6,0,.9)` | primary button |
| led focus | `0 0 0 3px rgba(156,203,255,.35),0 0 18px rgba(156,203,255,.35)` | focused input on dark |
| icon halo | `inset 0 0 0 1px rgba(255,255,255,.28),0 0 16px rgba(156,203,255,.38)` | round trust icons |
| badge ring | `0 0 0 1.5px rgba(255,255,255,.8),0 0 0 3px #0B0D11,0 0 0 4px #E10600,0 0 16px rgba(225,6,0,.5)` | logo badge |

No `backdrop-filter`, no `filter: blur()`: both are slow on low-end Android.

### Spacing rhythm
4px base. `.wrap`: `max-width:1304px`, side padding 16px (phone) / 24px (>=768). Wells: outer margin 6 / 12 / 20px, inner side padding 12 / 20 / 24px, vertical padding 34-36 / 48 / 64-68px. Dark bands: 44-48px vertical (phone), 84-88px (desktop). Section header to content: 22px (phone) / 30px (desktop). Grid gaps: 10px (phone tiles and compact cards), 12px (card rail, tablet tiles), 16px (cards from 768). Inside cards: 12px padding, 7px between lines. Control heights: 48px default button and select, 44px small button and socket chip, 34px visual chips inside a 46px tap area.

### Background textures (exact CSS)
```css
/* carbon weave on the page: 6px checker at 2.2% white */
body{background-color:#0B0D11;
  background-image:linear-gradient(45deg,rgba(255,255,255,.022) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.022) 75%),
                   linear-gradient(45deg,rgba(255,255,255,.022) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.022) 75%);
  background-size:6px 6px;background-position:0 0,3px 3px}
/* red neon wash behind a dark console */
.console::before{background:radial-gradient(70% 90% at 100% 0,rgba(225,6,0,.16),transparent 60%),linear-gradient(180deg,#060709,rgba(6,7,9,0))}
/* spotlight at the top of every well */
.well::before{height:240px;background:radial-gradient(64% 100% at 50% 0,var(--spot),rgba(255,255,255,0) 72%)}
/* light streak across a feature band */
.posh::before{background:radial-gradient(60% 70% at 0 30%,rgba(225,6,0,.18),transparent 62%),linear-gradient(100deg,transparent 58%,rgba(255,255,255,.035) 58.2%,transparent 70%)}
```

---

## 4. Components

### 4.1 Buttons
```css
.btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:0 20px;border-radius:8px;overflow:hidden;white-space:nowrap;
  font:italic 700 17px/1 "Barlow Condensed";letter-spacing:.06em;text-transform:uppercase}
.btn--primary{color:#fff;background:#E10600;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 22px -12px rgba(225,6,0,.9)}
.btn--tail{padding-right:60px;background:linear-gradient(105deg,#E10600 0,#E10600 calc(100% - 48px),#B80500 calc(100% - 48px))} /* arrow icon sits in the darker slanted tail */
.btn--chrome{color:#fff;border:1px solid transparent;background:linear-gradient(#11141A,#11141A) padding-box,var(--chrome-edge) border-box} /* secondary, dark surfaces */
.btn--ink{color:var(--well);background:var(--ink)}                        /* secondary, inside wells */
.btn--ghost{color:var(--ink);border:1px solid var(--line);background:var(--card)} /* ghost, inside wells */
.btn--wa{color:#052E13;background:#25D366}
.btn--sm{min-height:44px;padding:0 10px;font-size:16px}
.btn--sq{width:44px;min-height:44px;padding:0;flex:none}                 /* icon-only WhatsApp button on cards */
```
Tailwind equivalent of primary: `relative inline-flex items-center justify-center gap-[9px] min-h-12 px-5 rounded-ctl overflow-hidden whitespace-nowrap font-display italic font-bold text-[17px] leading-none tracking-[.06em] uppercase text-white bg-race shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_10px_22px_-12px_rgba(225,6,0,.9)] active:scale-[.97]`.

Rules: one primary button per card or panel. `.btn--tail` is for the main action of a section (Shop LED Lights, Search, Get directions, Checkout, Place order). Ghost on dark = text link `.more` (Barlow Condensed 700 15px, tracking .1em, 44px tall, red arrow). Disabled: `opacity:.45;pointer-events:none`. Loading: swap the label for "Please wait", keep the width.

### 4.2 Chips
- Category chip (dark rail): 46px tap area, inner pill `height:34px;padding:0 13px;border-radius:17px;border:1px solid rgba(255,255,255,.16);background:#151920;font:600 13.5px Barlow;color:#D5DAE1`. Active/current: `border-color:#E10600;color:#fff`.
- Category / filter chip (inside a well): same shape, `border:1px solid var(--line);background:var(--card);color:var(--ink)`. Selected: `background:var(--ink);color:var(--well);border-color:var(--ink)`.
- Active-filter chip: selected style plus a trailing 44px-tap "x" icon; "Clear all" is a text link in `var(--price)`.
- Socket chip: `height:44px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:#060709;font:700 17px "Barlow Condensed";letter-spacing:.06em;color:#fff`. Pressed/selected: `background:#E10600;border-color:#E10600`. In a well (product options): `border:1px solid var(--line);background:var(--card);color:var(--ink)`, selected `background:var(--ink);color:var(--well)` with a 3px `#E10600` bar on the bottom edge.

### 4.3 Badges
```css
.plate-no,.off{display:inline-flex;align-items:center;height:24px;padding:0 7px;border-radius:5px;font:700 14px/1 "Barlow Condensed";letter-spacing:.06em}
.plate-no{background:#0B0D11;color:#F5F7FA;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 3px 8px rgba(0,0,0,.3)} /* catalogue number as a mini number plate */
.off{background:#E10600;color:#fff;transform:skewX(-10deg)}  /* only when an old price exists */
.hero__tag{height:28px;padding:0 12px;background:#E10600;transform:skewX(-12deg)} /* inner span skewX(12deg), 700 13px, tracking .16em */
.cart__n{min-width:18px;height:18px;border-radius:9px;background:#E10600;color:#fff;font:700 12px/18px "Barlow Condensed"}
```
Badges sit top-left of the photo, 13px in, number plate first, discount second. No "new", "hot" or stock badges.

### 4.4 Section heading pattern
```html
<header class="sec-hd">
  <div><p class="eyebrow"><i class="slashes"></i>15 categories</p>
       <h2 class="h2">Top <em>Collections</em></h2><i class="drl"></i></div>
  <a class="more" href="/shop">All products <svg>arrow</svg></a>
</header>
```
- `.slashes`: three red speed slashes, `width:20px;height:11px;transform:skewX(-22deg)`, 4px bars with 4px gaps.
- The last word of the heading goes in `<em>`: `#FF4A3D` on dark, `var(--price)` in wells.
- `.drl`: the light bar under every heading. `width:132px;height:2px;margin-top:14px`. On dark it is white fading right with a `rgba(156,203,255,.6)` halo and a travelling glint; in wells it is red fading right with no halo.
- Right side: one `.more` link, or prev/next buttons (44px, radius 8, `1px var(--line)`), never both.

### 4.5 Inputs and selects
Dark surfaces (finder, header search, drawer search):
```css
.select,.input{width:100%;height:48px;padding:0 12px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:#060709;color:#fff;font:500 15px Barlow}
.select{padding-right:40px;appearance:none;background-image:url(chevron.svg) /* #A3ABB8, 16px, right 12px */}
.select:focus,.input:focus{outline:none;border-color:#fff;box-shadow:0 0 0 3px rgba(156,203,255,.35),0 0 18px rgba(156,203,255,.35)}
.field label{font:600 12px "Barlow Condensed";letter-spacing:.18em;text-transform:uppercase;color:#A3ABB8;margin-bottom:6px}
```
In wells (checkout, contact, sort select): same geometry, `border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:16px`; label colour `var(--ink2)`; focus `border-color:var(--ink);box-shadow:0 0 0 3px rgba(156,203,255,.55)`; error `border-color:var(--price)` plus a 13px message in `var(--price)` with an icon (never colour alone). Placeholder: `#8A93A1` on dark, `var(--ink3)` in wells. Textarea: min-height 120px, 12px padding. Checkbox/radio: 22px box inside a 44px row.

Header search (desktop): `height:44px;max-width:560px;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:#151920`, with a 54px red submit cut on a slant: `background:linear-gradient(105deg,transparent 0,transparent 8px,#E10600 8px)`.

### 4.6 Photo plate (how mixed product photos are made consistent)
```css
.plate{position:relative;display:block;overflow:hidden;border-radius:10px;background:var(--plate);aspect-ratio:4/3}
.plate img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.plate::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  box-shadow:inset 0 0 0 1px rgba(11,13,17,.09);background:linear-gradient(180deg,rgba(255,255,255,0) 62%,rgba(11,13,17,.07))}
```
Every photo fills the same 4:3 plate edge to edge (studio shots, table shots and dark renders alike), inset 6px from the card edge like a framed print, with the same inner hairline and floor shade. 1:1 only in the hot-deal box and thumbnails. On the product page gallery use `object-fit:contain` so nothing is cropped.

### 4.7 Product card (normal)
```css
.pcard{position:relative;display:flex;flex-direction:column;overflow:hidden;border-radius:14px;border:1px solid var(--line);background:var(--card);
  box-shadow:0 1px 2px rgba(11,13,17,.05),0 16px 24px -20px rgba(11,13,17,.45)}
.pcard .plate{margin:6px 6px 0}
.pcard__badges{position:absolute;left:13px;top:13px;display:flex;gap:5px}
.pcard__eye{position:absolute;right:3px;top:3px;width:44px;height:44px}   /* inner 34px white circle, ink icon */
.pcard__body{flex:1;display:flex;flex-direction:column;gap:7px;padding:12px}
.cat{font:600 12px/1 "Barlow Condensed";letter-spacing:.16em;text-transform:uppercase;color:var(--ink3)}
.pcard__name{font:600 15px/1.27 Barlow;color:var(--ink);min-height:2.54em;-webkit-line-clamp:2}
.actions{display:flex;gap:8px;margin-top:auto;padding-top:5px}             /* Order = .btn--primary.btn--sm flex:1, WhatsApp = .btn--wa.btn--sm.btn--sq */
```
Order of content: plate, category label, name (2 lines reserved), price block, the COD line (`codLine(price)` from `src/utils/delivery.ts`: "COD · Free Delivery" from Rs 3,000, otherwise "COD · Delivery Rs 250"), actions. Hover (pointer devices only): card `translateY(-4px)`, photo `scale(1.045)`. Width: 232-264px in rails; fluid in grids. Homepage rail: `min(62vw,250px)` cards on phones; from 1024px exactly 4 whole cards per view, from 1280px exactly 5, with prev/next buttons in the section header.

### 4.8 Compact product card (two per row on phones, shop grid)
Same card with: `border-radius:12px`; plate margin 4px, radius 8px; body padding 10px, gap 6px; name 14px / 1.25; price now 24px; "Rs" 13px; old price on its own line; the eye button stays (44px tap, 30px circle); spec/socket chips hidden; actions row: Order (`min-height:44px;font-size:15px;padding:0 8px`, cart icon hidden when the card is narrower than 165px) + 44px WhatsApp square. Number plate and discount badges 22px tall. Narrowest card: 157px on a 360px screen (6px well margin, 12px well padding, 10px gap).

### 4.9 Category tile
```css
.tile{position:relative;display:flex;flex-direction:column;overflow:hidden;border-radius:14px;border:1px solid var(--line);background:var(--card)}
.tile .plate{margin:6px 6px 0;aspect-ratio:4/3}
.tile__txt{padding:10px 22px 12px 12px}   /* name: Barlow Condensed 700 17px upper; count: Barlow 500 12.5px var(--ink3) */
.tile::after{content:"";position:absolute;right:0;bottom:0;width:24px;height:24px;background:linear-gradient(135deg,transparent 50%,#E10600 50%)} /* red corner, grows on hover */
```
Phone: 2 columns. 768-1099: 4 columns. From 1100: the two groups sit side by side and each tile turns horizontal (116px plate left, text right, 20px name), so all 15 fit in one screen. Custom Poshish is the feature tile: full row, dark gradient `linear-gradient(120deg,#0B0D11,#1B2029)`, white name, dashed "stitch" frame `1.5px dashed rgba(255,255,255,.75)` inset 5px on its photo.

### 4.10 Price block
```html
<p class="price"><span class="price__rs">Rs</span><span class="price__now">3,850</span><s class="price__was">Rs 4,800</s></p>
<p class="cod">COD · Free Delivery</p>
```
`.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 7px;color:var(--ink)}` · "Rs" in `var(--price)` · number in ink · old price struck through in `var(--ink3)` and present only when the product has one · `.cod` is Barlow 600 12px in `var(--cod)` with a 6px dot. Always format with thousands separators. Use `font-variant-numeric:tabular-nums` in cart and checkout totals.

### 4.11 Dark console panel (finder, fitment box, order summary)
`border-radius:16px;padding:18px 16px (26px 28px desktop);border:1px solid transparent;background:linear-gradient(180deg,#161A22,#0D1015) padding-box,var(--chrome-edge) border-box`, with one red radial glow in the top-right corner (`260x220px`, `rgba(225,6,0,.28)`). Trust cards use the same recipe at radius 12 with a red glint in the bottom-right of the border gradient.

### 4.12 Well
`.well{margin-inline:6px;padding:34px 0 36px;border-radius:24px;background:var(--well);color:var(--ink);box-shadow:<well rim>}` plus the `::before` spotlight. A page may hold several wells; there is always at least 44px of black between two wells or a dark band.

---

## 5. Header and navigation

### Phone and tablet (<1024px)
1. **Announcement line** (32px, carbon-950, 12px Barlow 500): a slow marquee of four facts, each preceded by a red slash. Not sticky. Static under reduced motion.
2. **Header row** (56px, carbon-900, sticky `top:0`, `z-index:40`): hamburger (44px) · logo badge 38px + wordmark "HASNAIN AUTO" (20px italic 800, HASNAIN chrome, AUTO `#FF4A3D`) + "DECORATION ACCESSORIES" (11px) · search icon (opens the existing search modal) · theme toggle · cart with count. Under 372px the theme toggle leaves the row and stays available in the drawer footer. The row never changes height on scroll.
3. **Category rail** (46px, sticky `top:56px`, `z-index:39`): one horizontal scroller with all 15 categories as chips, in two labelled runs ("LIGHTING", "INTERIOR & EXTERIOR"), right edge faded. It slides up under the header on scroll down (after 360px) and returns on scroll up: `transform:translateY(-110%)`, 220ms. On a category page the current chip is marked `aria-current="page"` and scrolled into view.
4. **Drawer** (hamburger, or `?menu=open`): from the left, `width:min(88vw,360px)`, carbon-900, 300ms `cubic-bezier(.2,.8,.2,1)`, scrim `rgba(3,4,6,.74)`. Content: brand + close · search button · LIGHTING (8) and INTERIOR & EXTERIOR (7) as two-column tiles with a 36px photo, name and count (all 15 visible without scrolling on an 812px screen) · All Products / About Us / Showroom · footer with theme toggle and WhatsApp.
   Behaviour: `role="dialog" aria-modal="true"`; focus moves to the close button on open and back to the hamburger on close; focus is trapped inside; Esc, scrim tap and the close button close it; `body` scroll is locked; the rest of the page gets `inert`.
5. **Bottom nav** (62px + safe area, carbon-950): Home, All Products, Cart (count), About Us. Current item: white label, red icon, 2px white LED bar on the top edge. WhatsApp button: 56px, fixed `right:14px;bottom:76px`.

### Desktop (>=1024px)
1. Announcement line (34px): three facts left; hours and "WhatsApp / Call 0312-5127096" right. Static.
2. Main row (68px): logo badge 44px + wordmark 26px · search field (flex, max 560px) · theme toggle · WhatsApp number (chrome-edge pill) · Cart (red, label + count).
3. Nav row (48px): **All Categories** (red tail button) · Lighting 8 · Interior & Exterior 7 · Custom Poshish · All Products · About Us · right-aligned "Find LEDs for my car". Hover/current link: white text and a 2px white LED underline that grows from the left (`scaleX`, 220ms).
4. **Mega menu** (All Categories, Lighting, Interior & Exterior all open the same panel; `?mega=open` pins it): full-width panel under the header, carbon-900, three columns: Lighting (8 rows in 2 columns), Interior & Exterior (7 rows in 2 columns), Custom Poshish feature card (300px). Each row: 48px photo on a light plate, name (Barlow 600 15px), count (13px chrome-500), 60px tall, hover `#181C24`.
   Behaviour: opens on hover or keyboard focus of a trigger; a click pins it open (click again or click outside to unpin); closes 180ms after the pointer leaves header + panel; Esc closes and returns focus to "All Categories"; triggers are `<button aria-expanded aria-controls="mega">`; Tab order runs trigger, panel links in reading order, then the rest of the nav; the panel closes when focus leaves it. Open/close: opacity + `translateY(-8px)`, 180ms. (The mockup implements hover, click-to-pin, outside click and Esc; focus-in/focus-out handling is for the build.)
5. The whole header (main row + nav row, 116px) is sticky. Nothing collapses on desktop.

Focus style everywhere: `outline:2px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px #E10600` (white ring reads on black, red ring reads on white). A "Skip to content" link is the first focusable element.

---

## 6. Rolling the language out

### Shop / category listing
- **Title bar**: dark band (carbon-950, 28px top / 40px bottom padding on phones, 56 / 64px desktop) replacing today's red slab: breadcrumb in eyebrow style, H1 italic 800 with the last word in `#FF4A3D` ("ALL *PRODUCTS*", "LOW *BEAM*"), DRL bar, then the product count in chrome-400 14px.
- The listing lives in **one well** that starts 14px under the title bar.
- **Filter / sort bar**: first row of the well, sticky at `top:56px` on phones (116px desktop), `background:var(--well)`, 10px vertical padding, bottom hairline once stuck. Left: "Filter (0)" `.btn--ghost.btn--sm` with a funnel icon (opens a bottom sheet on phones: carbon-900 shell, light option rows; a left column from 1024px). Right: sort select (well variant, 44px).
- **Active filter chips**: a wrapping row under the bar; selected-chip style with "x"; "Clear all" link at the end.
- **Grid**: 2 columns / 10px gap with the compact card under 768; 3 columns / 16px from 768; 4 from 1024; 5 from 1280.
- **Empty state**: centred in the well, Barlow Condensed italic 800 28px "NO PRODUCTS FOUND", one `.btn--ink` "Clear filters", one `.btn--wa` "Ask on WhatsApp".
- Load more: centred `.btn--ink`.

### Product page
- Breadcrumb on black (eyebrow style), then one well holding gallery + buy column (stacked on phones; 7fr / 5fr from 1024, buy column sticky at `top:132px`).
- **Gallery**: main plate 1:1, radius 16, `object-fit:contain`, number plate top-left; thumbnails 64px plates (radius 8) in a horizontal scroller with 8px gaps, current thumbnail `box-shadow:0 0 0 2px var(--ink)` plus a 3px red bar underneath. Swipe on phones, arrows (44px ghost) from 1024.
- **Title block**: `.cat` label, H1 product title, price block at 40px with the discount badge beside it when an old price exists, `.cod` line.
- **Options**: label in small-label style; socket / variant chips (well variant, 44px); quantity stepper `44px - 48px - 44px`, radius 8, `1px var(--line)`.
- **Buy buttons**: "Order now" `.btn--primary.btn--tail` full width 52px; "Add to cart" `.btn--ink` and "Order on WhatsApp" `.btn--wa` side by side under it. Phones also get a sticky buy bar above the bottom nav: carbon-950, top hairline, 60px, price (white 24px) left, Order (primary small) and WhatsApp square right; it appears once the main buttons scroll out of view.
- **Assurance list** (warranty row for LED products; the Canbus and beam-calibration rows only for car headlight kits, i.e. subcategory "Headlight LEDs" except the motorcycle headlight, 2026-12-08): three rows with 20px `var(--price)` icons, Barlow 500 14px: 1-Year Replacement Warranty on LED lights · Canbus error-free, plug & play · Free fitting and beam calibration at the Saddar workshop. Poshish products show their own `warranty` value instead (owner approved 2026-12-07).
- **Fitment box**: a dark console panel (4.11) set inside the well: round beam icon, "FITS YOUR CAR?" (H3 panel), the saved vehicle and its socket in chrome-200, a `.btn--chrome` "Change vehicle", socket chips (dark variant).
- **Description**: H3 group heading "DESCRIPTION" with the hairline rule; Barlow 400 15/16px in `var(--ink2)`, max-width 68ch, lists with red slash bullets.
- **Specs table**: card (radius 14, `1px var(--line)`), rows min-height 44px with `border-top:1px solid var(--line)`; left cell 40%, small-label style in `var(--ink3)`; right cell Barlow 500 15px in `var(--ink)`. No zebra stripes.
- **Related products**: a second well, section heading pattern, the card rail from the homepage.

### Cart drawer
Right-side panel, `width:min(92vw,420px)`, same motion and scrim as the menu drawer. Shell is dark: header 60px ("YOUR CART" italic 800 20px, count badge, close) with the chrome/red rail under it. The scrolling list is a well surface (`background:var(--well)`, 12px padding): each line is a card (radius 14) with a 72px 1:1 plate, name (Barlow 600 14px, 2 lines), option in `.cat` style, price (Barlow Condensed 700 20px), a compact stepper (36px visual, 44px tap) and a "Remove" text link. Footer is carbon-950 with a top hairline: "Subtotal" (chrome-200) and the total (white Barlow Condensed 700 28px, tabular), `.cod` line in `#4ADE80`, "Checkout" `.btn--primary.btn--tail` full width 52px, "Order on WhatsApp" `.btn--wa` full width 48px. Empty cart: cart icon in a round halo, "YOUR CART IS EMPTY", `.btn--primary` "Shop LED Lights".

### Checkout
Dark title bar ("CHECKOUT"), then a three-step strip on black in trust-card style: 1 Order · 2 We call to confirm · 3 Pay on delivery (Barlow Condensed 700 17px, step numbers italic 800 chrome 28px). Below, two columns from 1024 (7fr / 5fr), stacked on phones:
- **Form** in a well: groups "CONTACT", "DELIVERY ADDRESS", "PAYMENT" with H3 group headings; well-variant inputs, 16px gap, two-up from 640px where it helps (name / phone, city / area). Payment = three radio cards (Cash on Delivery, Meezan Bank, JazzCash): 56px, radius 10, `1px var(--line)`; selected `box-shadow:0 0 0 2px var(--ink)` plus the red corner triangle from the category tile. Errors as in 4.5, with a summary link list at the top of the form on submit.
- **Order summary**: dark console panel, sticky at `top:132px` on desktop: lines with 56px plates, totals in chrome-200 / white, total 34px, "Place order" `.btn--primary.btn--tail` full width 52px, a note "Cash on Delivery all over Pakistan" with the cash icon. On phones the summary collapses to one 52px row (label, total, chevron) above the form.

### Contact / About page
Dark title bar, then the "Walk in today" block unchanged (photo with chrome edge and address plaque, info list, Call / WhatsApp / Get directions, map). The real map embed replaces the placeholder inside the same 190px (phone) / 320px (desktop) frame with radius 14 and the hairline border; keep the address plaque overlaid on its bottom edge. If the page carries a message form, it goes in a well with well-variant inputs and a `.btn--primary` submit. Payment methods reuse the footer `.pay` pills.

### Shared states
Toast: carbon-900, chrome edge, radius 10, 14px text, slides up 16px above the bottom nav, 3s. Skeletons: `var(--plate)` blocks with no shimmer. Quick-view modal: dark shell, the product well inside, same buy column as the product page.

---

## 7. Motion

All motion is CSS, `transform` and `opacity` only, inside `@media (prefers-reduced-motion: no-preference)`. Nothing is hidden until scrolled into view.

| What | How | Duration / easing |
|---|---|---|
| Headlight flares (hero) | opacity .5 to 1, scale .9 to 1.08, second flare offset .5s | 3.4s ease-in-out, infinite |
| DRL glint | 26px white glint travels 106px along the bar, fades out | 3.2s `cubic-bezier(.4,0,.2,1)`, infinite |
| Hero CTA light sweep | white diagonal band crosses the button, then rests | 4.6s ease-in-out, infinite; on hover .6s once |
| Hero slide indicator | active dash fills left to right (`scaleX`) | 6s linear = slide interval |
| Announcement / brand marquee | `translateX(-100%)` on two identical tracks | 34s / 30s linear, infinite |
| WhatsApp button, map pin | ring scales .7 to 1.7 and fades | 2.6s / 2.4s ease-out, infinite |
| Buttons | press `scale(.97)` | 220ms `cubic-bezier(.2,.8,.2,1)` |
| Cards and tiles (hover-capable devices only) | `translateY(-4px)`, photo `scale(1.045)`, tile corner `scale(1.5)` | 220ms same easing |
| Category rail hide / show | `translateY(-110%)` | 220ms same easing |
| Drawers | `translateX`, scrim opacity | 300ms `cubic-bezier(.2,.8,.2,1)`, scrim 250ms ease |
| Mega menu | opacity + `translateY(-8px)` | 180ms ease |
| Hot deals / hero slides | cross-fade (opacity) between stacked slides | 250ms / 500ms ease |
| Home opening overlay (`.ns-opening`) | shapes meet, HA mark, name letters, tag, then the overlay fades | 1.5s in all, once per browser session (`html.ns-opened` removes it; `src/utils/opening.ts`); off for reduced motion |

Carousels: hero advances every 6s, hot deals every 5s; both pause on hover, focus and touch, and never auto-advance under reduced motion (prev/next and dots still work). Build the hot-deal box as five stacked slides in one grid cell so the box never changes height and the next photo is already decoded; the mockup swaps the text and image in place and shows hero slide 1 only.

### Signature moves
1. **Bright wells in a black wall.** Product areas are rounded light panels set 6-20px in from the screen edge, with a white rim line and a cool LED glow spilling over the top edge onto the black. Dark to light always happens at a well edge, never as a flat full-width stripe.
2. **Headlights that are switched on.** Two soft white-blue flares sit exactly on the hero car's headlights and breathe; the same light returns as the DRL bar under every heading, the LED underline on nav links, the bottom-nav indicator and input focus glow.
3. **Chrome and racing red, as in the logo.** Headline line 1 and the wordmark are chrome-gradient type; line 2 is glowing red; panels on black carry a 1px chrome-edge gradient; header and footer end in a chrome-red-chrome rail.
4. **Speed cuts.** Three skewed red slashes open every eyebrow; primary actions end in a darker slanted "tail" holding the arrow; the hero tag and discount badge are skewed 10-12 degrees. Containers stay square-cornered and calm, so the slant always means "action".
5. **Number plates and framed photos.** Catalogue numbers are mini black number plates (the hero car wears a HASNAIN AUTO plate); every product photo fills an identical 4:3 plate with the same hairline and floor shade; poshish photos get a dashed stitch frame.

Hero flare placement (phone, media height 280px, `object-position:92% 50%`): left flare `left:calc(92% - 248px);top:169px`, right flare `left:calc(92% - 125px);top:173px`. Desktop (`object-position:50% 70%`, hero height 36vw): `left:42.2%;top:56%` and `left:66.8%;top:58%`. Hidden from 480 to 1023px. Each hero slide needs its own two coordinates, or no flares.

---

## 8. Accessibility

Contrast pairs checked (WCAG 2.1 ratio):

| Text | Background | Ratio |
|---|---|---|
| chrome-50 `#F5F7FA` | carbon-900 `#0B0D11` | 18.1 |
| chrome-200 `#D5DAE1` | carbon-900 | 13.8 |
| chrome-400 `#A3ABB8` | carbon-900 | 8.4 |
| chrome-500 `#8A93A1` | carbon-950 `#060709` | 6.5 |
| race-400 `#FF4A3D` | carbon-900 | 5.8 |
| race-500 `#FF2E20` (display only) | carbon-950 | 5.4 |
| white | race `#E10600` | 5.0 |
| white | race-700 `#B80500` | 6.9 |
| whatsapp-ink `#052E13` | whatsapp `#25D366` | 7.5 |
| ink `#0B0D11` | well `#EEF0F3` / card `#FFFFFF` | 17.0 / 19.5 |
| ink2 `#4A5260` | well | 6.9 |
| ink3 `#5F6773` | well / card | 5.0 / 5.7 |
| price `#C80500` | well / card | 5.3 / 6.0 |
| cod `#0B7A3A` | card | 5.4 |
| Lights off: `#F5F7FA` / `#C3C9D3` / `#8A93A1` | card `#181C24` | 15.9 / 10.3 / 5.5 |
| Lights off: price `#FF4A3D`, cod `#4ADE80` | card `#181C24` | 5.1 / 9.8 |

- White text on WhatsApp green is 2.0: never use it. The only white-on-green is the WhatsApp logo glyph in the round floating button.
- `#E10600` as text on black is 4.0: use race-400 for red text on dark and `var(--price)` in wells; keep `#E10600` for fills.
- Tap targets: every control is at least 44x44px (chips and the eye button get there with padding around a smaller visual).
- Semantics: one H1 per page; section headings H2; carousels use `aria-roledescription="carousel"` with labelled prev/next; decorative thumbnails have `alt=""`, product photos use the product name; counts are real text ("13 products"), not badges alone; cart links announce the count.
- Chrome-gradient text keeps a solid white `color` fallback and is never used for anything smaller than 20px.
- Everything works from 360px wide; the header wordmark clips rather than wraps if a device is narrower.

## 9. Do not

- Do not put product photos, prices or product names directly on black: they go in a well, on a card, on a plate.
- Do not make a full-width white stripe; light areas are always rounded wells with black showing on both sides.
- Do not use red for body text, large backgrounds or more than one filled button per card.
- Do not add a third typeface, a non-italic 800, or mixed-case Barlow Condensed.
- Do not use white text on WhatsApp green, or `#E10600` text on black.
- Do not animate shadows, filters, width/height or background-position; no `backdrop-filter` or blur.
- Do not add amber/gold, gradients on wells, or more glows: LED light appears once per section (the DRL bar) plus the hero flares.
- Do not add stars, review counts, countdowns, "limited time", stock warnings, customer numbers or any claim beyond the approved trust facts. The one rating on the site is the shop's Google rating line (`GoogleRating.tsx`, see "Ratings" above): do not copy its numbers anywhere else or put them into structured data. Poshish may show its warranty only as written in the product data (`warranty`, currently "5-Year Warranty on Stitching & Fitting"; owner approved 2026-12-07).
- Do not show a discount badge or struck price unless the product has a real old price.
- Do not hide content behind scroll-triggered reveals.
