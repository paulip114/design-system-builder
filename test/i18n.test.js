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
