const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/engine.js');

const failing = (g) => E.pairs(g).filter((p) => !p.advisory && (p.l < p.min || p.d < p.min));
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const randomHex = () => '#' + Math.floor(rand() * 0xffffff).toString(16).padStart(6, '0');

test('defaults and every starting colour meet AA in both themes', () => {
  for (const brand of [E.DEFAULTS.brand, ...E.STARTS]) {
    const g = E.generate(E.clean({brand}));
    assert.deepEqual(failing(g).map((p) => `${brand}: ${p.key}`), []);
  }
});

test('any brand colour, harmony and contrast level passes every non-advisory pair', () => {
  for (let i = 0; i < 150; i++) {
    const brand = randomHex();
    for (const harmony of Object.keys(E.HARMONIES)) {
      for (const contrast of ['AA', 'AAA']) {
        const neutral = ['pure', 'cool', 'warm', 'brand'][i % 4];
        const g = E.generate(E.clean({brand, harmony, contrast, neutral, sat: 0.4 + (i % 11) * 0.1}));
        assert.deepEqual(failing(g).map((p) => `${brand} ${harmony} ${contrast}: ${p.key} ${p.l.toFixed(2)}/${p.d.toFixed(2)}`), []);
      }
    }
  }
});

test('brand is kept exact; primary equals brand when text on it is readable', () => {
  const g = E.generate(E.clean({brand: '#2f5bea'}));
  assert.equal(g.L.brand, '#2f5bea');
  assert.equal(g.roles.primary.hex, '#2f5bea');
  assert.equal(g.roles.primary.auto, true);
  const light = E.generate(E.clean({brand: '#f2e600'}));
  assert.equal(light.L.brand, '#f2e600');
  assert.ok(E.contrast(light.L.primary, light.L['on-primary']) >= 4.5);
});

test('role overrides are used and marked custom', () => {
  const g = E.generate(E.clean({brand: '#2f5bea', secondary: '#118844'}));
  assert.equal(g.roles.secondary.hex, '#118844');
  assert.equal(g.roles.secondary.auto, false);
  assert.equal(g.L.secondary, '#118844');
});

test('clean() rejects bad input and keeps valid values', () => {
  const s = E.clean({name: '', prefix: '9 Bad Prefix!', brand: 'red', primary: 'nope', usecase: 'x', modules: ['charts', 'bogus', 'roles'], harmony: 'x', sat: 9, radius: 99, base: 13, ratio: 3, heading: 'Comic Sans'});
  assert.equal(s.name, 'Untitled');
  assert.equal(s.prefix, 'badprefix');
  assert.equal(s.brand, E.DEFAULTS.brand);
  assert.equal(s.primary, '');
  assert.equal(s.usecase, 'ui');
  assert.deepEqual(s.modules, ['roles', 'charts']);
  assert.equal(s.harmony, 'auto');
  assert.equal(s.sat, 1.4);
  assert.equal(s.radius, 24);
  assert.equal(s.base, 16);
  assert.equal(s.ratio, 1.25);
  assert.equal(s.heading, E.DEFAULTS.heading);
});

test('every use case lists known modules', () => {
  for (const [k, mods] of Object.entries(E.USECASES)) {
    assert.ok(mods.length, k);
    for (const m of mods) assert.ok(E.MODULES.includes(m), `${k}: ${m}`);
  }
});

test('Product UI shows the colours first, then the gallery; Everything leaves the gallery out', () => {
  assert.deepEqual(E.USECASES.ui, ['roles', 'palette', 'gallery']);
  assert.ok(!E.USECASES.all.includes('gallery'));
  assert.deepEqual(E.USECASES.all, E.MODULES.filter((m) => m !== 'gallery'));
  // Saved settings still on the old Product UI default move to the new one; a custom selection is kept.
  const old = ['roles', 'components', 'library', 'app', 'typography', 'palette', 'shape'];
  assert.deepEqual(E.clean({usecase: 'ui', modules: old}).modules, E.USECASES.ui);
  assert.deepEqual(E.clean({usecase: 'ui', modules: ['roles', 'library']}).modules, ['roles', 'library']);
});

test('colours edited by hand override one token in one theme', () => {
  const s = E.clean({overrides: {light: {'surface-100': '#ABCDEF', 'nope': '#000000', ink: 'red'}, dark: {line: '#123456'}}});
  assert.deepEqual(s.overrides, {light: {'surface-100': '#abcdef'}, dark: {line: '#123456'}});
  const base = E.generate(E.clean({})), g = E.generate(s);
  assert.equal(g.L['surface-100'], '#abcdef');
  assert.equal(g.D['surface-100'], base.D['surface-100']);
  assert.equal(g.D.line, '#123456');
  assert.equal(g.L.line, base.L.line);
  assert.match(E.tokensCss(g, s), /--surface-100: #abcdef;/);
  assert.deepEqual(E.clean({overrides: 'x'}).overrides, {light: {}, dark: {}});
});

test('clean() keeps an uploaded logo only as a small image data URL', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  assert.equal(E.clean({logo: png, logoAspect: 3}).logo, png);
  assert.equal(E.clean({logo: png, logoAspect: 3}).logoAspect, 3);
  assert.equal(E.clean({logo: 'data:text/html;base64,PGI+'}).logo, '');
  assert.equal(E.clean({logo: 'javascript:alert(1)'}).logo, '');
  assert.equal(E.clean({logo: 'data:image/png;base64,' + 'A'.repeat(E.LOGO_BYTES * 2)}).logo, '');
  assert.equal(E.clean({logoAspect: 5}).logoAspect, 1);
});

test('text on an edited fill is re-picked unless it was edited too', () => {
  const dark = E.generate(E.clean({overrides: {dark: {primary: '#111111'}}}));
  assert.equal(dark.D['on-primary'], '#ffffff');
  const pinned = E.generate(E.clean({overrides: {dark: {primary: '#111111', 'on-primary': '#ff0000'}}}));
  assert.equal(pinned.D['on-primary'], '#ff0000');
});

test('CSS exports cover every token and apply the prefix', () => {
  const s = E.clean({prefix: 'acme'}), g = E.generate(s), css = E.tokensCss(g, s);
  for (const k of E.ORDER) assert.match(css, new RegExp(`--${k}: #[0-9a-f]{6};`));
  assert.match(css, /\[data-theme="dark"\]/);
  const comp = E.compCss(s);
  assert.match(comp, /\.acme-btn-primary/);
  assert.doesNotMatch(comp, /\.pt-/);
  assert.doesNotMatch(comp, /--brand-text|--brand-soft/);
});

test('tokens.json, Tailwind and SCSS are well formed', () => {
  const s = E.clean({}), g = E.generate(s);
  const j = JSON.parse(E.tokensJson(g, s, {ink: 'Body text'}));
  assert.equal(j.color.tokens.length, E.ORDER.length);
  assert.equal(j.color.tokens.find((x) => x.name === 'ink').usage, 'Body text');
  assert.equal(j.meta.roles.brand, s.brand);
  const tw = {}; new Function('module', E.tailwind(g, s))(tw);
  assert.equal(tw.exports.theme.extend.colors.primary, 'var(--primary)');
  const sc = E.scss(g, s);
  assert.match(sc, /\$ds-primary: #[0-9a-f]{6};/);
  assert.match(sc, /\$ds-dark: \(/);
});

test('ASE file has a valid header and one block per swatch', () => {
  const s = E.clean({}), g = E.generate(s), a = E.ase(g, s);
  assert.equal(String.fromCharCode(...a.slice(0, 4)), 'ASEF');
  const v = new DataView(a.buffer);
  assert.equal(v.getUint16(4), 1);
  assert.equal(v.getUint32(8), 4 + E.ORDER.length);
  let pos = 12, n = 0;
  while (pos < a.length) { assert.equal(v.getUint16(pos), 1); pos += 6 + v.getUint32(pos + 2); n++; }
  assert.equal(pos, a.length);
  assert.equal(n, 4 + E.ORDER.length);
});

test('palette SVG escapes the brand name', () => {
  const s = E.clean({name: 'A&B <Co>'}), svg = E.paletteSvg(E.generate(s), s);
  assert.match(svg, /^<svg /);
  assert.match(svg, /A&amp;B &lt;Co&gt;/);
});

test('exported CSS defines every variable and keyframe it uses, under any prefix', () => {
  const g = E.generate(E.DEFAULTS);
  const s = {...E.DEFAULTS, prefix: 'acme'};
  const css = E.tokensCss(g, s) + E.compCss(s);
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const local = new Set(['--acme-page-side', '--acme-page-detail', '--acme-tab', '--pt-page-side', '--pt-page-detail', '--pt-tab', '--sv-status']);
  const missing = [...new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))].filter((v) => !defined.has(v) && !local.has(v));
  assert.deepEqual(missing, []);
  const kf = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
  const refs = [...css.matchAll(/(?:animation(?:-name)?|--animation-[\w-]+):\s*([\w-]+)/g)].map((m) => m[1]).filter((n) => !n.startsWith('var') && n !== 'none');
  assert.deepEqual([...new Set(refs)].filter((n) => !kf.has(n)), []);
  assert.ok(kf.has('acme-fade-in') && !kf.has('pt-fade-in'));
});

test('tokens.json carries motion, border, layer and breakpoint tokens', () => {
  const j = JSON.parse(E.tokensJson(E.generate(E.DEFAULTS), E.DEFAULTS));
  assert.ok(j.animation.duration.length >= 4 && j.animation.easing.length >= 4);
  assert.deepEqual(j.shadow.tokens.map((x) => x.name), ['shadow-raised', 'shadow-floating', 'shadow-overlay']);
  assert.ok(j.elevation.tokens.some((x) => x.name === 'z-popover'));
  assert.ok(j.breakpoint.tokens.some((x) => x.name === 'bp-md'));
});
