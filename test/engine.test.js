const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/engine.js');

const settings = (patch = {}) => E.clean({...E.PRESETS.paultech, ...patch});
const failing = (g, skip = []) => E.pairs(g).filter((p) => !skip.includes(p.fg) && (p.l < p.min || p.d < p.min));

test('every preset meets WCAG AA in both themes', () => {
  for (const [key, preset] of Object.entries(E.PRESETS)) {
    const g = E.generate(E.clean(preset));
    assert.deepEqual(failing(g).map((p) => `${key}: ${p.label}`), []);
  }
});

test('derived text colours meet AA for any brand colour', () => {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) {
    const brand = '#' + Math.floor(rand() * 0xffffff).toString(16).padStart(6, '0');
    for (const neutral of ['pure', 'cool', 'warm', 'brand']) {
      const g = E.generate(settings({brand, neutral, cb: i % 2 === 0}));
      // on-brand depends on the brand itself (a mid-tone can't reach 4.5:1 with any text); the UI reports it instead.
      assert.deepEqual(failing(g, ['on-brand']).map((p) => p.label), [], `brand ${brand} ${neutral}`);
    }
  }
});

test('the chosen brand colour is kept exactly in the light theme', () => {
  assert.equal(E.generate(settings({brand: '#3D7A3A'})).L.brand, '#3d7a3a');
});

test('colour-blind-safe mode moves success off the red–green axis', () => {
  const hue = (hex) => E.toOklch(hex)[2];
  const plain = E.generate(settings({cb: false})), safe = E.generate(settings({cb: true}));
  assert.ok(hue(safe.L.success) > hue(plain.L.success) + 30);
});

test('clean() sanitises untrusted settings', () => {
  const s = E.clean({name: 'x'.repeat(80), prefix: '9 Bad<Prefix>', brand: 'red', heading: 'Comic Sans', base: 99, radius: -5, density: 'huge'});
  assert.equal(s.name.length, 32);
  assert.equal(s.prefix, 'badprefix');
  assert.equal(s.brand, E.PRESETS.paultech.brand);
  assert.equal(s.heading, E.PRESETS.paultech.heading);
  assert.equal(s.base, 16);
  assert.equal(s.radius, 0);
  assert.equal(s.density, 'default');
});

test('type scale follows base size and ratio, line heights on a 4px grid', () => {
  const g = E.generate(settings({base: 16, ratio: 1.25}));
  const by = Object.fromEntries(g.type.map((t) => [t.name, t]));
  assert.equal(by.body.size, 16);
  assert.equal(by['heading-3'].size, 20);
  assert.equal(by['heading-1'].size, 31);
  for (const t of g.type) assert.equal(t.lh % 4, 0, t.name);
});

test('tokens.json matches the @paultech/ui token format', () => {
  const s = settings();
  const j = JSON.parse(E.tokensJson(E.generate(s), s));
  assert.deepEqual(j.color.themes.map((t) => t.id), ['light', 'dark']);
  for (const t of j.color.tokens) assert.match(t.value.light, /^#[0-9a-f]{6}$/) && assert.match(t.value.dark, /^#[0-9a-f]{6}$/);
  assert.ok(j.type.families.sans && j.type.families.mono);
  for (const fam of ['spacing', 'radius']) assert.ok(j[fam].tokens.every((t) => /^\d+px$/.test(t.value)));
  assert.deepEqual(j.meta.settings, s);
});

test('CSS exports use the chosen prefix and ship both themes', () => {
  const s = settings({prefix: 'acme'});
  const g = E.generate(s);
  const comp = E.compCss(s);
  assert.ok(comp.includes('.acme-btn-primary') && !comp.includes('.pt-'));
  const css = E.tokensCss(g, s);
  assert.ok(css.includes('[data-theme="dark"]') && css.includes('prefers-color-scheme: dark') && css.includes('.acme-text-display'));
  assert.ok(E.tailwind(g, s).includes('"brand": "var(--brand)"'));
});
