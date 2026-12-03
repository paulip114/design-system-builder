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
