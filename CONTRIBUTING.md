# Contributing

Thanks for helping. Bug reports, translations and pull requests are all welcome.

## Run it locally

There is no build step and nothing to install.

```bash
npm start
```

Then open http://localhost:4173. Opening `index.html` straight from disk works too.

## Run the tests

```bash
npm test
```

The tests use Node's built-in `node:test` (Node 18 or newer). They cover colour contrast across hundreds of random brand colours, every export format, and translation coverage.

## Where things live

| Path | What it does |
| --- | --- |
| `src/engine.js` | Colour maths (OKLCH), colour roles, tokens and every export format. No DOM; shared by the browser and the tests. |
| `src/templates.js` | Component CSS shipped in exports, and the CSS for the guidelines sheet. |
| `src/sheet.js` | Renders each preview module (roles, palette, identity, charts…) as HTML. |
| `src/i18n.js` | UI strings and sample content for every language. |
| `src/app.js` | The builder UI. |
| `src/app.css` | Styles for the builder itself. |

## Add a language

1. In `src/i18n.js`, copy the `en` object, translate the values and add it to `DICT` and `LANGS`.
2. Run `npm test`. A test fails if any key is missing or extra.

## Add a preview module

1. Add its id to `MODULES` in `src/engine.js`, and to any `USECASES` it belongs to.
2. Add a renderer with the same id to `R` in `src/sheet.js`, and any CSS to `SHEET_CSS` in `src/templates.js`.
3. Add `mod.<id>` and `mod.<id>.d` to every language in `src/i18n.js`.

## Pull requests

- Keep the contrast guarantee: `npm test` must pass.
- Check the change in light and dark, and at phone width.
- Keep the app dependency-free apart from JSZip and html-to-image, both loaded from a CDN.
