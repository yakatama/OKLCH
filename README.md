# dColor

**Perceptual color scales and design tokens for designers, in a single HTML file.**

Type a HEX and dColor turns it into a 20‑step [OKLCH](https://oklch.com) scale, ready to sit next to your grey scale in Figma. Around that core it bundles the small tools a UI designer reaches for every day: palettes, contrast checks, dark mode, fluid type and spacing, grids, and token export.

### ▶ [Open dColor](https://yakatama.github.io/OKLCH/dcolor.html)

[![Support dColor on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20dColor-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/yakatama)

No install, no account, no build step. It runs entirely in your browser and keeps working offline.

![The Scale view: a HEX becomes a 20-step OKLCH scale, next to the grey scale](docs/scale.png)

---

## Why OKLCH

OKLCH describes a color by **L**ightness, **C**hroma and **H**ue in a perceptually uniform space. Two colors with the same L look equally light, whatever their hue. That makes it a good base for scales: the same step of brand, accent, success, warning and error carries the same visual weight, and lines up with the same step of the grey scale.

In dColor the HEX you type becomes the reference step (`brand-50` sits where `grey-50` sits). The other 19 steps are derived in OKLCH, mapped back into the sRGB gamut, and exported as HEX.

## Features

The page is organised as a sidebar with one view per tool, grouped into **Color**, **Check and use**, **Typography and layout** and **Export** (collapsible sections that remember whether they are open). Most views have a **Settings** drawer and an **(i)** button that explains the method behind them.

### Home
- On first launch dColor opens on a **Home** page with a slow, blurred animated background in the logo colors (a still frame if you prefer reduced motion) and four cards that link to every tool. Afterwards the page reopens on the last view you used; the dColor logo in the sidebar always brings you back Home.

### Color: scale
- **Scale**: the reference scale (00, 02, 03, 05, 07, 10 … 90, 93, 95, 97, 98, 100) or a regular one (00, 10 … 100) from one HEX, several colors side by side with the grey, lightness difference from the grey, white/black text contrast per step, readable text steps, light/dark preview, optional Display P3 gamut badges. "States from primary/secondary" generates success, warning and error in harmony with your brand colors.
- **dBlank** (optional, switch on "dBlank features" in the sidebar): the four dBlank palettes with their `scheme-*` variables and contrast.

### Color: palette
- **Generator**: generative palettes (spacebar to shuffle, lock the colors you like) plus curated sources: Sanzo Wada, Werner's Nomenclature, Nippon Colors, ColorBrewer, Pantone Color of the Year, Itten's color wheel and Hues (complementary, analogous, triad at equal lightness and chroma). Each source has an (i) panel with its history, how to use it on the web and where the data comes from. "From image" is a source too: drop or paste a logo or photo and its colors become the palette (the image never leaves the browser). The generative source has "Use primary" / "Use secondary", a Chroma slider (Auto picks vivid, balanced or soft; any other value recolors the current palette live) and a row of harmonies you can lock so Generate only uses those. Variations, conversions and gradients live in the same view.
- **Saved palettes**: a local library per client or project (save straight from the Generator with "Save to palettes"), with `.ase` export (Illustrator, Photoshop, InDesign), PNG and JSON backup.

### Check and use
- **Contrast**: pick text and background, then move lightness until the pair passes AA or AAA.
- **Mockup**: four typical e-commerce sections (editorial intro, product banner, products on a color section, featured product) colored with either the **Palette generator** or **My scale**. The accent is kept for small details, as in real interfaces.
- **Color blindness**: protanopia, deuteranopia, tritanopia and achromatopsia simulations, with pairs that become hard to tell apart.
- **Targets and readability**: minimum touch target sizes and line length.
- **WCAG for designers**: the WCAG 2.2 criteria that depend on design decisions, AA by default with an AAA toggle, linked to the W3C pages.

### Typography and layout
- **Fluid scale**: a fluid type scale from the smallest to the largest screen, with a dropdown of classic ratios, Google Fonts preview, heading weight, Display / Heading / Body groups and px or rem units. Steps never invert (a smaller step never becomes larger than the next one). CSS output as `clamp()`, `calc()` with media queries, or stepped per breakpoint; one Figma mode per breakpoint.
- **Fluid space**: spacing tokens per breakpoint, snapped to a 2px grid by default so values are never odd.
- **Fluid grid**: columns, gutters and margins per breakpoint, with preview, CSS and Figma layout grids.
- **Ratios**: solve `A : B = C : D`, simplify ratios and find the nearest standard format.
- **Radii, shadows and borders**: token scales with light and dark previews.

### Export
- **All tokens**: colors, typography, spacing, grid, radii, shadows and borders in one CSS or JSON export.
- **Semantic tokens**: background, text, border and other roles mapped onto scale steps, in light and dark mode.
- The Scale view also copies HEX, CSS variables, JSON or SVG, and downloads **Figma variables** (`Light.tokens.json` / `Dark.tokens.json`) ready to import.

### Everywhere
- **8 UI languages**: English, Italiano, Español, Français, Deutsch, Português, 中文, 日本語.
- **Built-in Guide** in every UI language, plus (i) buttons that explain the method behind each tool.
- **Light, dark or system theme.**
- **Copy link**: a URL that reopens the page with your colors and settings, handy as a bookmark.
- **Works offline**: everything is inline in one file. Save `dcolor.html` anywhere and open it, even without a connection.

## Screenshots

| Palette generator: Sanzo Wada source and its info panel | Fluid type scale |
| --- | --- |
| ![Palette generator with the Sanzo Wada dictionary](docs/palette-generator.png) | ![Fluid type scale with ratio presets, units and CSS output](docs/fluid-type.png) |
| **Mockup: four e-commerce sections** | |
| ![Mockup with the palette applied to e-commerce sections](docs/mockup.png) | |

## Use it

| How | What to do |
| --- | --- |
| Online | Open **https://yakatama.github.io/OKLCH/dcolor.html** and bookmark it. |
| Offline | Download [`dcolor.html`](dcolor.html) and open it in any modern browser. |
| As an app | The [`app/`](app/) folder is an installable PWA version (manifest + service worker). Open [the PWA](https://yakatama.github.io/OKLCH/app/) and use **Install** (or your browser's install button). |

dColor stores your settings and saved palettes in the browser's `localStorage`. Nothing is sent to a server. Back up the **Saved palettes** library as JSON from time to time.

## Figma plugin

A Figma plugin version of dColor (the same page running inside Figma, writing variables straight into your file) is being tested. When it's ready, its source will live in this repository and the ready-to-import `.zip` will be attached to a [GitHub Release](https://github.com/yakatama/OKLCH/releases).

## Repository

```
dcolor.html        the whole app: HTML, CSS and JavaScript in one file
index.html         redirects the GitHub Pages root to dcolor.html
scala-oklch.html   old name: redirects to dcolor.html (keeps bookmarks, share links and local saved data)
app/               installable PWA version (same page + manifest, service worker, icons)
docs/              screenshots used in this README
oklch.rtf          notes on the OKLCH method the scales are based on
```

## Data and credits

The palette sources in the Generator are embedded in the page so they work offline. Credit goes to their authors and maintainers:

- **Sanzo Wada**, *A Dictionary of Color Combinations*. Data from [sanzo-wada.dmbk.io](https://sanzo-wada.dmbk.io).
- **Werner's Nomenclature of Colours** (Patrick Syme, 1821). Names and HEX values from [meodai/color-name-lists](https://github.com/meodai/color-name-lists) (MIT), based on the digital edition by [Nicholas Rougeux](https://www.c82.net/werner/).
- **Nippon Colors**, traditional Japanese colors, from the [`nippon-colors`](https://www.npmjs.com/package/nippon-colors) package (MIT), after [nipponcolors.com](https://nipponcolors.com).
- **ColorBrewer** by Cynthia Brewer, Mark Harrower and The Pennsylvania State University, via the [`colorbrewer`](https://www.npmjs.com/package/colorbrewer) package (Apache 2.0). See [colorbrewer2.org](https://colorbrewer2.org).
- **Pantone Color of the Year** 2000–2027. HEX values are approximate screen references, not official Pantone values. PANTONE® is a trademark of Pantone LLC; this project is not affiliated with or endorsed by Pantone.
- **Johannes Itten's** 12‑hue color wheel, with approximate HEX values.
- OKLCH color space by [Björn Ottosson](https://bottosson.github.io/posts/oklab/). Fluid type approach inspired by [Utopia](https://utopia.fyi). Accessibility criteria from [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Privacy

The live site counts visits with [GoatCounter](https://www.goatcounter.com): no cookies, no personal data, only page views. Nothing is counted when you open the file locally or use the app offline. Your colors and saved palettes stay in your browser.

## Support

dColor is free. If it saves you time, you can [buy me a coffee on Ko-fi](https://ko-fi.com/yakatama) ☕

## License

[MIT](LICENSE). The embedded palette data keeps the terms of the sources listed under *Data and credits*.
