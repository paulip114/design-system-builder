const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../src/i18n.js');
const E = require('../src/engine.js');
const SH = require('../src/sheet.js');

test('every language has exactly the English keys', () => {
  const keys = Object.keys(I.DICT.en).sort();
  for (const l of I.LANGS) assert.deepEqual(Object.keys(I.DICT[l.id]).sort(), keys, l.id);
});

test('names exist for every module, use case, style, harmony and contrast pair', () => {
  const en = I.DICT.en, need = [
    ...E.MODULES.flatMap((m) => ['mod.' + m, 'mod.' + m + '.d']),
    ...Object.keys(E.USECASES).flatMap((u) => ['uc.' + u, 'uc.' + u + '.d']),
    ...Object.keys(E.STYLES).map((s) => 'style.' + s),
    ...Object.keys(E.HARMONIES).map((h) => 'harm.' + h),
    ...E.pairs(E.generate(E.clean({}))).map((p) => 'pair.' + p.key)
  ];
  assert.deepEqual(need.filter((k) => !(k in en)), []);
});

test('detect() maps browser languages', () => {
  assert.equal(I.detect('zh-TW'), 'zh-Hant');
  assert.equal(I.detect('zh-HK'), 'zh-Hant');
  assert.equal(I.detect('zh-CN'), 'zh-Hans');
  assert.equal(I.detect('zh-Hans-SG'), 'zh-Hans');
  assert.equal(I.detect('fr-FR'), 'en');
});

test('t() fills placeholders and falls back to the key', () => {
  const t = I.make('en');
  assert.equal(t('x.title', {name: 'Acme'}), 'Export Acme');
  assert.equal(t('no.such.key'), 'no.such.key');
});

test('the sheet renders every module in every language without raw keys', () => {
  const s = E.clean({name: '<Acme>'}), g = E.generate(s);
  for (const l of I.LANGS) {
    const html = SH.render(g, s, E.MODULES, I.make(l.id), 'light');
    for (const m of E.MODULES) assert.match(html, new RegExp(`data-mod="${m}"`));
    assert.doesNotMatch(html, />(sm|mod|role|ch|pal|spec|id|shape)\.[\w.-]+</);
    assert.doesNotMatch(html, /<Acme>/);
  }
  const doc = SH.doc(g, s, ['roles'], I.make('zh-Hant'), 'zh-Hant');
  assert.match(doc, /<html lang="zh-Hant"/);
});

test('the gallery uses the chosen prefix and every colour in roles and palette is editable', () => {
  const s = E.clean({prefix: 'acme', overrides: {light: {'surface-200': '#eeeeee'}}}), g = E.generate(s), t = I.make('en');
  const gallery = SH.render(g, s, ['gallery'], t, 'light');
  assert.match(gallery, /class="acme-btn/);
  assert.doesNotMatch(gallery, /class="pt-/);
  assert.match(gallery, /id="g-button"/);
  const pal = SH.render(g, s, ['roles', 'palette'], t, 'light');
  for (const k of E.ORDER.filter((k) => !/^on-|-hover$|^ink-inverse$/.test(k))) assert.match(pal, new RegExp(`data-edit="tok:${k}"`), k);
  for (const r of E.ROLE_TOKENS) assert.match(pal, new RegExp(`data-edit="role:${r}"`), r);
  assert.equal((pal.match(/class="sw-ed"/g) || []).length, 1);
  assert.equal((SH.render(g, s, ['palette'], t, 'dark').match(/class="sw-ed"/g) || []).length, 0);
  assert.deepEqual(SH.parts(g, s, ['palette', 'roles'], t, 'light').map((p) => p.id), ['roles', 'palette']);
});

test('logo slots show the brand name, or the uploaded logo, never the PaulTech logo', () => {
  const t = I.make('en'), png = 'data:image/png;base64,iVBORw0KGgo=';
  const named = E.clean({name: 'Nimbus'}), g = E.generate(named);
  const html = SH.render(g, named, ['gallery', 'library'], t, 'light');
  assert.doesNotMatch(html, /PaulTech<span|pt-logo-gap|logo-official/);
  assert.match(html, /data-brand-logo="full"><span class="bl-mono"[^>]*>N<\/span><span class="ds-logo-name">Nimbus<\/span>/);
  const wide = E.clean({name: 'Nimbus', logo: png, logoAspect: 4});
  const withLogo = SH.render(g, wide, ['gallery', 'app'], t, 'light');
  assert.match(withLogo, /data-brand-logo="full"><img class="bl-img" src="data:image\/png;base64,iVBORw0KGgo="/);
  assert.match(withLogo, /data-brand-logo="mark"><span class="bl-mono"/, 'a wide logo is not squeezed into a square mark');
  assert.match(withLogo, /class="am-logo"><img/);
  assert.match(SH.render(g, E.clean({logo: png, logoAspect: 1}), ['gallery'], t, 'light'), /data-brand-logo="mark"><img/);
});
