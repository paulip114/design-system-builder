<div align="center">

<img src="docs/logo.svg" width="64" height="64" alt="">

# Design System Builder

**Start from any colour. Leave with an accessible design system.**

Pick a brand colour, and the builder works out primary, secondary and accent colours, a full light and dark palette, a type scale and ready-made components. Every text colour is checked against WCAG. Export it as CSS, JSON, Tailwind, SCSS or Adobe swatches, or as a brand-guidelines page.

[![Tests](https://github.com/paulip114/design-system-builder/actions/workflows/test.yml/badge.svg)](https://github.com/paulip114/design-system-builder/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
![WCAG AA / AAA](https://img.shields.io/badge/contrast-WCAG%20AA%20%2F%20AAA-6f42c1.svg)

English · [繁體中文](README.zh-Hant.md)

<img src="docs/screenshot-builder.png" alt="The builder: setup on the left, colour tuning and the live preview of the colour roles on the right" width="900">

</div>

## Features

- **Your own logo.** Upload an SVG or PNG logo; app headers in the preview use it, or your brand name when there is none.
- **Any starting colour.** Choose one of 14 starting swatches or use the colour picker. Your brand colour is kept exactly as you chose it.
- **Clear colour roles.** The builder labels each colour, so everyone knows which one is the **brand**, **primary**, **secondary**, **accent** and **neutral** colour, and what each is for. It also suggests a 60 · 30 · 10 balance.
- **Palette rules built in.** Secondary and accent colours follow a harmony you choose: balanced, analogous, complementary, split complementary, triadic or monochrome. You can override any role with your own colour, and click any colour in the Colour roles or Palette preview to change it directly.
- **Contrast you can trust.** Text, borders and focus rings are adjusted until they meet WCAG AA (4.5:1) or AAA (7:1) in both light and dark themes. A Contrast tab shows every pair.
- **Live colour tuning.** In the preview you can switch light and dark, and adjust saturation, neutral tint, dark background depth, neutral tone and a colour-blind safe success colour.
- **For any kind of design.** Pick a use case, then choose which modules to show:

  | Use case | Modules shown |
  | --- | --- |
  | Product UI | Colour roles and palette, then every `@paultech/ui` component, one section each as in the [PaulTech UI gallery](https://ui.paultech.cc) |
  | Corporate identity | Colour roles, logo lockups, business card and letterhead, colour specs (HEX / RGB / CMYK / HSL), typography |
  | Marketing | Colour roles, social posts and banners, presentation slides, logo, typography |
  | Data & reports | Colour roles, chart palette, palette, colour specs |
  | Everything | Every module except the component gallery (it keeps the compact component library), for a full brand book |

- **Typography presets.** Six styles (Modern, Technical, Friendly, Editorial, Classic, Geometric), or pick fonts, base size, scale ratio and heading weight yourself. CJK fallback fonts are supported.
- **Three languages.** English, 繁體中文 and 简体中文, for the interface, the sample content and the exported README.
- **Works anywhere.** It is a static page with no build step and no tracking. Your settings stay in your browser.

<table>
<tr>
<td width="68%"><img src="docs/screenshot-dark.png" alt="Logo lockups and stationery in the dark theme, with an editorial serif style"></td>
<td width="32%"><img src="docs/screenshot-phone.png" alt="The builder on a phone, in Traditional Chinese"></td>
</tr>
</table>

## Quick start

Run it on your own computer:

```bash
git clone https://github.com/paulip114/design-system-builder.git
```

```bash
cd design-system-builder && npm start
```

Then open http://localhost:4173. You can also open `index.html` directly from disk.

## What you get

**Export ZIP** downloads one folder with all of these files. The preview can also be saved on its own as a PNG with **Download PNG**.

| File | What it is |
| --- | --- |
| `tokens.css` | CSS variables for light and dark, plus text-style classes |
| `components.css` | The full component stylesheet from `@paultech/ui`: buttons, forms, overlays, navigation, tables, filters, code editor, charts and more. Plain-HTML markup works for the basics (buttons, fields, select, checkbox, switch, badges, alerts, tabs, card, table, dialog) |
| `tokens.json` | Every token with light and dark values, for tools and pipelines |
| `tailwind.preset.js` | A Tailwind CSS preset that points at the CSS variables |
| `variables.scss` | Sass variables, with a map for the dark theme |
| `palette.ase` | Adobe Swatch Exchange file for Illustrator, Photoshop and InDesign |
| `palette.svg` | A printable palette sheet with HEX, RGB and CMYK values |
| `brand-guidelines.html` | A standalone guidelines page with the modules you chose |
| `README.md` | How to use the files, in your chosen language |
| `builder-config.json` | Your settings. Import it later to keep editing |
| `preview.png` | The whole preview as one image, in the light or dark theme |

To use the exported files in a web page:

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components.css">

<button class="ds-btn ds-btn-primary">Create project</button>
```

```css
.card {
  background: var(--surface-0);
  color: var(--ink);
  border-radius: var(--radius-lg);
}
```

Set `data-theme="dark"` on `<html>` for the dark theme. Without the attribute, pages follow the system setting. The `ds-` class prefix can be changed in the builder.

## How the colours are made

The builder works in [OKLCH](https://oklch.com), a colour space where lightness matches what people see.

1. **Brand** is your colour, unchanged.
2. **Primary** is the brand if white or dark text on it meets the contrast target. If not, the builder darkens it step by step until it does.
3. **Secondary** and **accent** are placed around the colour wheel by the harmony rule, then checked the same way.
4. **Neutrals** take a slight cool, warm or brand tint. Text colours are made lighter or darker until they meet the target on every background they sit on.
5. **Dark theme** colours are made separately, not by inverting the light ones, and checked again.
6. Any colour outside the sRGB gamut has its chroma reduced until it fits.

Text placed straight on the exact brand colour cannot always meet the target, because the brand is never changed. The Contrast tab lists this pair as reference only, and the guidelines use primary for anything that carries text.

## Deploy

The site is plain static files. `npm run build` copies `index.html` and `src/` into `_site/`.

**Cloudflare Pages:** in the Cloudflare dashboard go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, pick this repository and use these settings:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `_site` |

Every push to `main` updates the site, and every pull request gets its own preview link. Any other static host (Netlify, Vercel, GitHub Pages, S3) works with the same build command and output folder.

## Project structure

```
index.html          app shell
src/engine.js       colour maths, roles, tokens and export formats (no DOM, shared with the tests)
src/sheet.js        preview and guidelines modules
src/templates.js    component CSS, library and gallery markup, synced from @paultech/ui (scripts/sync-builder.mjs there); guidelines CSS
src/vendor/         @paultech/ui stylesheet for the builder's own interface (synced too; do not edit)
src/i18n.js         English, 繁體中文 and 简体中文
src/app.js          the builder interface
src/app.css         layout for the builder itself (its components are @paultech/ui)
test/               node:test suites
```

## Contributing

Issues and pull requests are welcome, and new translations especially so. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to run the tests, add a language or add a preview module.

## License

[MIT](LICENSE)
