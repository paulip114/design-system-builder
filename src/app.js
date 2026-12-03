/* Builder UI: setup rail, live preview (in an iframe, so the generated CSS cannot touch the chrome), contrast report, exports. */
(function () {
'use strict';
const E = window.DSEngine, I = window.DSI18n, SH = window.DSSheet, esc = SH.esc;
const $ = (id) => document.getElementById(id);
const store = {get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }};

/* ---------- language ---------- */
let lang = store.get('dsb-lang');
if (!I.DICT[lang]) lang = I.detect(navigator.language);
let t = I.make(lang);

/* ---------- state ---------- */
const STYLE_KEYS = Object.keys(E.STYLES.modern);
const matchStyle = (s) => (Object.entries(E.STYLES).find(([, p]) => STYLE_KEYS.every((k) => String(p[k]) === String(s[k]))) || ['custom'])[0];
let saved = null;
try { saved = JSON.parse(store.get('dsb-v2') || 'null'); } catch (e) {}
const hot = window.claude && window.claude.hot;
let S = E.clean((hot && hot.data && hot.data.S) || saved || {});
let G = E.generate(S);
let view = 'preview', mode = 'light', file = 'tokens.css', hist = [], lastPush = 0, built = '';
if (hot && hot.snapshot) hot.snapshot(() => ({S}));

function set(patch, commit) {
  const now = Date.now();
  if (commit !== false && now - lastPush > 700) { hist.push(S); if (hist.length > 80) hist.shift(); }
  lastPush = now;
  const next = {...S, ...patch};
  if (!('style' in patch) && STYLE_KEYS.some((k) => k in patch)) next.style = matchStyle(next);
  apply(E.clean(next));
}
function apply(next) {
  S = next; G = E.generate(S);
  store.set('dsb-v2', JSON.stringify(S));
  sync(); render();
}

/* ---------- setup rail ---------- */
const opt = (v, label, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`;
const seg = (k, vals, label) => `<div class="seg" role="group" aria-label="${esc(label)}" data-k="${k}">${vals.map(([v, l]) => `<button type="button" data-val="${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>`;
const fld = (label, inner, out) => `<label class="fld"><span class="lab">${esc(label)}${out ? `<output id="${out}"></output>` : ''}</span>${inner}</label>`;
const div = (label, inner, out) => `<div class="fld"><span class="lab">${esc(label)}${out ? `<output id="${out}"></output>` : ''}</span>${inner}</div>`;
function buildRail() {
  const fonts = (list) => list.map((f) => opt(f.n, f.n || t('f.none'))).join('');
  $('rail').innerHTML = `
<div class="grp"><h2 class="gh"><span class="n">1</span>${esc(t('s.usecase'))}</h2>
<div class="ucs">${Object.keys(E.USECASES).map((u) => `<button type="button" class="uc" data-uc="${u}" aria-pressed="false"><b>${esc(t('uc.' + u))}</b><small>${esc(t('uc.' + u + '.d'))}</small></button>`).join('')}</div></div>
<div class="grp"><h2 class="gh"><span class="n">2</span>${esc(t('s.brand'))}</h2>
<div class="row">${fld(t('f.name'), '<input class="in" id="f-name" data-k="name" maxlength="32" autocomplete="off">')}${fld(t('f.prefix'), '<input class="in mono" id="f-prefix" data-k="prefix" maxlength="12" autocomplete="off" spellcheck="false">')}</div>
<p class="hint" id="o-prefix"></p></div>
<div class="grp"><h2 class="gh"><span class="n">3</span>${esc(t('s.color'))}</h2>
<p class="hint">${esc(t('f.start'))}</p>
<div class="starts">${E.STARTS.map((h) => `<button type="button" class="st" data-start="${h}" style="background:${h}" aria-label="${h}" aria-pressed="false"></button>`).join('')}</div>
<div class="colorrow"><input type="color" id="f-brand" data-k="brand" aria-label="${esc(t('f.pick'))}"><input class="in mono" id="f-hex" aria-label="${esc(t('f.hex'))}" maxlength="7" autocomplete="off" spellcheck="false"></div>
<h3 class="gh" style="margin-top:6px">${esc(t('s.roles'))}</h3>
<div class="rolesum" id="rolesum"></div>
<p class="hint">${esc(t('roles.hint'))}</p></div>
<div class="grp"><h2 class="gh"><span class="n">4</span>${esc(t('s.type'))}</h2>
<div class="chips" role="group" aria-label="${esc(t('f.style'))}">${Object.keys(E.STYLES).map((k) => `<button type="button" class="chip" data-style="${k}" aria-pressed="false">${esc(t('style.' + k))}</button>`).join('')}</div>
<div class="row">${fld(t('f.heading'), `<select class="in" data-k="heading" id="f-heading">${fonts(E.FONTS)}</select>`)}${fld(t('f.body'), `<select class="in" data-k="body" id="f-body">${fonts(E.FONTS)}</select>`)}</div>
<div class="row">${fld(t('f.mono'), `<select class="in" data-k="mono" id="f-mono">${fonts(E.MONOS)}</select>`)}${fld(t('f.cjk'), `<select class="in" data-k="cjk" id="f-cjk">${fonts(E.CJKS)}</select>`)}</div>
<div class="row">${fld(t('f.base'), `<select class="in" data-k="base" id="f-base">${[14, 15, 16, 17, 18].map((v) => opt(v, v + 'px')).join('')}</select>`)}${fld(t('f.ratio'), `<select class="in" data-k="ratio" id="f-ratio">${[1.125, 1.2, 1.25, 1.333, 1.414].map((v) => opt(v, '× ' + v)).join('')}</select>`)}</div>
${div(t('f.weight'), seg('hWeight', [[500, '500'], [600, '600'], [700, '700'], [800, '800']], t('f.weight')))}</div>
<div class="grp"><h2 class="gh"><span class="n">5</span>${esc(t('s.shape'))}</h2>
${fld(t('f.radius'), '<input type="range" min="0" max="24" step="1" data-k="radius" id="f-radius">', 'o-radius')}
${div(t('f.density'), seg('density', ['compact', 'default', 'roomy'].map((d) => [d, t('density.' + d)]), t('f.density')))}</div>`;
}

/* ---------- preview ---------- */
function buildPreview() {
  const harm = Object.keys(E.HARMONIES).map((h) => opt(h, t('harm.' + h))).join('');
  $('view').innerHTML = `<div class="pvtop">
<details class="tw" id="tunebox"${(store.get('dsb-tune') || (innerWidth > 860 ? '1' : '0')) === '1' ? ' open' : ''}><summary><h2>${esc(t('tune.title'))}</h2></summary>
<div class="tune">
${div(t('tune.theme'), `<div class="seg" role="group" aria-label="${esc(t('tune.theme'))}" id="modeseg"><button type="button" data-mode="light">${esc(t('theme.light'))}</button><button type="button" data-mode="dark">${esc(t('theme.dark'))}</button></div>`)}
${fld(t('tune.harmony'), `<select class="in" data-k="harmony" id="f-harmony">${harm}</select>`)}
${div(t('tune.contrast'), seg('contrast', [['AA', 'AA 4.5:1'], ['AAA', 'AAA 7:1']], t('tune.contrast')))}
${div(t('tune.neutral'), seg('neutral', ['pure', 'cool', 'warm', 'brand'].map((n) => [n, t('neutral.' + n)]), t('tune.neutral')))}
</div>
<p class="lab" style="margin:16px 0 6px">${esc(t('tune.roles'))}</p>
<div class="rps">${['primary', 'secondary', 'accent'].map((r) => `<div class="rp"><input type="color" data-role="${r}" aria-label="${esc(t('role.' + r))}"><span><b>${esc(t('role.' + r))}<span class="tag" id="rt-${r}"></span></b><code id="rh-${r}"></code></span><button type="button" class="btn sm" data-clear="${r}" title="${esc(t('tune.autoTitle'))}">${esc(t('tune.auto'))}</button></div>`).join('')}</div>
<div class="tune" style="margin-top:14px">
${fld(t('tune.sat'), '<input type="range" min="0.4" max="1.4" step="0.05" data-k="sat" id="f-sat">', 'o-sat')}
${fld(t('tune.tint'), '<input type="range" min="0" max="2.5" step="0.1" data-k="tint" id="f-tint">', 'o-tint')}
${fld(t('tune.depth'), '<input type="range" min="0.1" max="0.24" step="0.005" data-k="depth" id="f-depth">', 'o-depth')}
<label class="chk" style="align-self:center"><input type="checkbox" data-k="cb" id="f-cb">${esc(t('tune.cb'))}</label>
</div></details>
<div class="mods"><div class="tune-h"><h2>${esc(t('mod.title'))}</h2><div style="display:flex;gap:6px"><button type="button" class="btn sm" data-act="moddef">${esc(t('mod.defaults'))}</button><button type="button" class="btn sm" data-act="modall">${esc(t('mod.all'))}</button><button type="button" class="btn sm" data-act="png">${esc(t('x.png'))}</button></div></div>
<div class="chips" role="group" aria-label="${esc(t('mod.title'))}">${E.MODULES.map((m) => `<button type="button" class="chip ck" data-mod="${m}" aria-pressed="false">${esc(t('mod.' + m))}</button>`).join('')}</div></div>
</div>
<div class="pvwrap"><iframe class="pvframe" id="pvf" title="${esc(t('tab.preview'))}"></iframe></div>`;
  $('tunebox').addEventListener('toggle', (e) => store.set('dsb-tune', e.target.open ? '1' : '0'));
  const f = $('pvf'), d = f.contentDocument;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link id="fonts" rel="stylesheet"><style id="st"></style></head><body><div id="root"></div><script>${SH.SHEET_JS}<\/script></body></html>`);
  d.close();
  const fit = () => { f.style.height = Math.max(400, d.documentElement.scrollHeight) + 'px'; };
  try { new f.contentWindow.ResizeObserver(fit).observe(d.body); } catch (e) { setInterval(fit, 1000); }
  f._fit = fit;
}
function updatePreview() {
  const f = $('pvf'); if (!f) return;
  const d = f.contentDocument, h = d.documentElement;
  h.dataset.theme = mode; h.lang = lang;
  const href = SH.fontsHref(S), link = d.getElementById('fonts');
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  d.getElementById('st').textContent = 'html,body{margin:0;background:var(--surface-0)}\n' + SH.css(G, S);
  d.getElementById('root').innerHTML = SH.render(G, S, S.modules, t, mode);
  f._fit();
}

/* ---------- keep controls in step with state ---------- */
function sync() {
  const a = document.activeElement;
  document.querySelectorAll('[data-k]').forEach((el) => {
    const k = el.dataset.k;
    if (el.classList.contains('seg')) { el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(String(S[k]) === b.dataset.val))); return; }
    if (el === a && el.type !== 'range' && el.type !== 'color') return;
    if (el.type === 'checkbox') el.checked = !!S[k]; else el.value = String(S[k]);
  });
  const hex = $('f-hex'); if (hex && hex !== a) hex.value = S.brand;
  const op = $('o-prefix'); if (op) op.textContent = t('f.prefix.h', {x: `.${S.prefix}-btn`});
  const set_ = (id, v) => { const o = $(id); if (o) o.textContent = v; };
  set_('o-radius', S.radius + 'px'); set_('o-sat', Math.round(S.sat * 100) + '%'); set_('o-tint', Math.round(S.tint * 100) + '%'); set_('o-depth', Math.round(S.depth * 100) + '% L');
  document.querySelectorAll('[data-uc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.uc === S.usecase)));
  document.querySelectorAll('[data-start]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.start === S.brand)));
  document.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === S.style)));
  document.querySelectorAll('[data-mod]').forEach((b) => b.setAttribute('aria-pressed', String(S.modules.includes(b.dataset.mod))));
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  for (const r of ['primary', 'secondary', 'accent']) {
    const inp = document.querySelector(`[data-role="${r}"]`); if (!inp) continue;
    const role = G.roles[r];
    if (inp !== a) inp.value = role.hex;
    $('rh-' + r).textContent = role.hex; $('rt-' + r).textContent = t(role.auto ? 'role.auto' : 'role.custom');
    document.querySelector(`[data-clear="${r}"]`).disabled = role.auto;
  }
  const rs = $('rolesum');
  if (rs) {
    const row = (r, bg, fg, hex, tag) => `<div class="rs"><i style="background:${bg};color:${fg}">Aa</i><span><b>${esc(t('role.' + r))}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}</b><small>${esc(t('role.' + r + '.d'))}</small></span><code>${hex}</code></div>`;
    rs.innerHTML = row('brand', G.L.brand, G.L['on-brand'], G.L.brand, '') +
      ['primary', 'secondary', 'accent'].map((r) => row(r, G.L[r], G.L['on-' + r], G.L[r], t(G.roles[r].auto ? 'role.auto' : 'role.custom'))).join('') +
      row('neutral', G.L.ink, G.L['ink-inverse'], G.L.ink, '');
  }
  const root = document.documentElement.style;
  root.setProperty('--c1', G.L.brand); root.setProperty('--c2', G.L.secondary); root.setProperty('--c3', G.L.accent);
  $('undo').disabled = !hist.length;
}

/* ---------- views ---------- */
function render() {
  $('main').dataset.v = view;
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === view)));
  const key = view + '|' + lang;
  if (view === 'preview') {
    if (built !== key) { buildPreview(); built = key; sync(); }
    updatePreview();
  } else if (view === 'contrast') { built = key; renderContrast(); }
  else if (view === 'export') { if (built !== key) { buildExport(); built = key; } updateExport(); }
  else built = key;
  const noZip = !(window.JSZip && DL);
  $('zipTop').disabled = noZip; document.querySelectorAll('[data-act=zip]').forEach((b) => { b.disabled = noZip; });
}
function renderContrast() {
  const ps = E.pairs(G), main = ps.filter((p) => !p.advisory), adv = ps.filter((p) => p.advisory);
  const bad = main.filter((p) => p.l < p.min || p.d < p.min).length;
  const cell = (fg, bg, r, min) => `<td class="num"><span class="pair" style="background:${bg};color:${fg}">Aa</span>${r.toFixed(2)} <span class="${r >= min ? 'pass' : 'fail'}">${esc(t(r >= min ? 'c.pass' : 'c.fail'))}</span></td>`;
  const table = (list) => `<div class="scroll"><table class="ct"><thead><tr><th>${esc(t('c.use'))}</th><th>${esc(t('c.pair'))}</th><th>${esc(t('c.light'))}</th><th>${esc(t('c.dark'))}</th><th>${esc(t('c.min'))}</th></tr></thead><tbody>${list.map((p) => `<tr><td>${esc(t('pair.' + p.key))}</td><td class="mono" style="font-size:12px">${p.fg} / ${p.bg}</td>${cell(G.L[p.fg], G.L[p.bg], p.l, p.min)}${cell(G.D[p.fg], G.D[p.bg], p.d, p.min)}<td class="num">${p.min}:1</td></tr>`).join('')}</tbody></table></div>`;
  $('view').innerHTML = `<div class="panel"><h2>${esc(bad ? t('c.bad', {n: bad}) : t('c.ok', {n: main.length, lvl: S.contrast}))}</h2><p>${esc(t('c.intro'))}</p>${table(main)}
<h3>${esc(t('c.adv'))}</h3><p>${esc(t('c.adv.d'))}</p>${table(adv)}</div>`;
}

/* ---------- exports ---------- */
const USAGE = {
  'surface-0': 'Page background', 'surface-100': 'Raised areas, table headers', 'surface-200': 'Hover, wells', 'line': 'Dividers', 'line-strong': 'Input borders (3:1)',
  'ink': 'Body text', 'ink-muted': 'Secondary text', 'ink-inverse': 'Text on ink', 'brand': 'Identity colour, kept exact', 'on-brand': 'Text on brand (check contrast)',
  'primary': 'Main actions', 'on-primary': 'Text on primary', 'primary-text': 'Links and primary-coloured text', 'primary-soft': 'Selected and tinted backgrounds',
  'secondary': 'Supporting actions', 'accent': 'Highlights, used sparingly', 'focus': 'Focus ring'
};
const FILES = ['tokens.css', 'components.css', 'tokens.json', 'tailwind.preset.js', 'variables.scss', 'palette.svg', 'brand-guidelines.html', 'README.md', 'builder-config.json', 'palette.ase', 'preview.png'];
const slug = () => (S.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design-system');
function readme() {
  const p = S.prefix, rows = ['brand', 'primary', 'secondary', 'accent'].map((r) => `| ${t('role.' + r)} | \`${G.L[r]}\` | ${t('role.' + r + '.d')} |`);
  rows.push(`| ${t('role.neutral')} | \`${G.L.ink}\` | ${t('role.neutral.d')} |`);
  return `# ${S.name}

${t('rd.intro')}

## ${t('rd.roles')}

| ${t('rd.role')} | Hex | ${t('rd.use')} |
| --- | --- | --- |
${rows.join('\n')}

## ${t('rd.files')}

| ${t('rd.file')} | ${t('rd.what')} |
| --- | --- |
${FILES.map((f) => `| \`${f}\` | ${t('x.f.' + f)} |`).join('\n')}

## ${t('rd.how')}

${t('rd.how.d')}

\`\`\`html
<link rel="stylesheet" href="${SH.fontsHref(S)}">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components.css">

<body class="${p}-root">
  <button class="${p}-btn ${p}-btn-primary">${t('sm.create')}</button>
</body>
\`\`\`

\`\`\`css
.card {
  background: var(--surface-0);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}
\`\`\`

## ${t('rd.themes')}

${t('rd.themes.d')}

## ${t('rd.a11y')}

${t('rd.a11y.d', {lvl: S.contrast, n: G.target})}

## ${t('rd.edit')}

${t('rd.edit.d')}
`;
}
function fileData(f) {
  switch (f) {
    case 'tokens.css': return E.tokensCss(G, S);
    case 'components.css': return E.compCss(S);
    case 'tokens.json': return E.tokensJson(G, S, USAGE);
    case 'tailwind.preset.js': return E.tailwind(G, S);
    case 'variables.scss': return E.scss(G, S);
    case 'palette.svg': return E.paletteSvg(G, S, {brand: t('role.brand'), primary: t('role.primary'), secondary: t('role.secondary'), accent: t('role.accent')});
    case 'brand-guidelines.html': return SH.doc(G, S, S.modules.length ? S.modules : E.USECASES[S.usecase], t, lang);
    case 'README.md': return readme();
    case 'builder-config.json': return JSON.stringify({builder: 'design-system-builder', version: 2, settings: S}, null, 2) + '\n';
    case 'palette.ase': return E.ase(G, S);
    case 'preview.png': return null;
  }
  return '';
}
function buildExport() {
  $('view').innerHTML = `<div class="panel"><h2 id="x-title"></h2><p>${esc(t('x.intro'))}</p>
<div class="zipcard"><div><strong>${esc(t('x.pkg'))}</strong><ul>${FILES.map((f) => `<li><code>${f}</code> <span>· ${esc(t('x.f.' + f))}</span></li>`).join('')}</ul></div><button class="btn pri" type="button" data-act="zip">${esc(t('zip'))}</button></div>
<div class="fld" style="max-width:280px;margin-bottom:12px"><span class="lab">${esc(t('x.pngTheme'))}</span><div class="seg" role="group" aria-label="${esc(t('x.pngTheme'))}"><button type="button" data-mode="light">${esc(t('theme.light'))}</button><button type="button" data-mode="dark">${esc(t('theme.dark'))}</button></div></div>
<div class="files" role="group" aria-label="${esc(t('x.files'))}">${FILES.map((f) => `<button type="button" data-file="${f}" aria-pressed="false">${f}</button>`).join('')}</div>
<pre class="code" id="code" tabindex="0"></pre>
<div class="acts"><button class="btn" type="button" data-act="copy" id="copy">${esc(t('x.copy'))}</button><button class="btn" type="button" data-act="dl" id="dlone">${esc(t('x.dl'))}</button><label class="btn" for="imp">${esc(t('x.import'))}</label><input type="file" id="imp" accept=".json,application/json" hidden><span class="msg" id="msg" role="status"></span></div></div>`;
}
function updateExport() {
  $('x-title').textContent = t('x.title', {name: S.name});
  const data = fileData(file), bin = data instanceof Uint8Array, img = data === null;
  $('code').textContent = img ? t('x.pngNote', {theme: t('theme.' + mode)}) : bin ? t('x.binary') + `\n\n${data.length} bytes · ASEF` : data;
  $('copy').disabled = bin || img;
  document.querySelectorAll('[data-file]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.file === file)));
  const allowed = DL === nativeDL || /\.(json|md|svg|html|png)$/.test(file);
  $('dlone').disabled = !allowed || !DL; $('dlone').title = allowed ? '' : t('x.zipOnly');
}
const say = (s) => { const m = $('msg'); if (m) m.textContent = s; };

/* Inside claude.ai the page asks the viewer through the downloads capability; anywhere else it is a normal browser download. */
const MIME = {png: 'image/png', json: 'application/json', md: 'text/markdown', svg: 'image/svg+xml', html: 'text/html', css: 'text/css', js: 'text/javascript', scss: 'text/x-scss', ase: 'application/octet-stream', zip: 'application/zip'};
const nativeDL = {save: async ({filename, data}) => {
  const blob = data instanceof Blob ? data : new Blob([data], {type: MIME[filename.split('.').pop()] || 'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return {status: 'saved'};
}};
let DL = nativeDL;
if (window.claude && window.claude.use) (async () => { try { DL = (await window.claude.use('downloads')) || null; } catch (e) { DL = null; } built = ''; render(); })();
async function save(filename, data) {
  if (!DL) { say(t('msg.nodl')); return; }
  try { await DL.save({filename, data}); say(t('msg.saved', {f: filename})); }
  catch (e) { say(e && e.code === 'declined' ? t('msg.cancel') : e && e.code === 'rate_limited' ? t('msg.busy') : t('msg.fail', {e: (e && e.message) || '?'})); }
}
/* PNG of the guidelines sheet. Rendered in a throwaway off-screen frame at a fixed desktop width,
   with html-to-image loaded inside that frame (it expects to run in the document it captures). */
const H2I = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/dist/html-to-image.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pngBusy = false;
async function renderPng() {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = 'position:fixed;left:-13000px;top:0;width:1200px;height:900px;border:0';
  document.body.appendChild(f);
  try {
    const d = f.contentDocument, w = f.contentWindow;
    d.open();
    d.write(`<!doctype html><html data-theme="${mode}" lang="${lang}"><head><meta charset="utf-8"><link rel="stylesheet" crossorigin="anonymous" href="${SH.fontsHref(S)}"><style>html,body{margin:0;background:var(--surface-0)}\n${SH.css(G, S)}</style><script src="${H2I}"><\/script></head><body>${SH.render(G, S, S.modules, t, mode)}</body></html>`);
    d.close();
    for (let i = 0; !w.htmlToImage && i < 150; i++) await sleep(100);
    if (!w.htmlToImage) throw new Error('html-to-image did not load');
    const el = d.querySelector('.sheet');
    void el.offsetHeight;
    try { await d.fonts.ready; } catch (e) {}
    await sleep(100);
    const W = el.scrollWidth, H = el.scrollHeight;
    // Safari refuses canvases over ~16.7 million pixels; other browsers allow far more.
    const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const ratio = Math.max(0.5, Math.min(2, Math.sqrt((safari ? 15.5e6 : 60e6) / (W * H))));
    const blob = await w.htmlToImage.toBlob(el, {pixelRatio: ratio, width: W, height: H, backgroundColor: (mode === 'dark' ? G.D : G.L)['surface-0']});
    if (!blob) throw new Error('empty image');
    return blob;
  } finally { f.remove(); }
}
async function savePng() {
  if (pngBusy) return;
  pngBusy = true; say(t('msg.rendering'));
  document.querySelectorAll('[data-act=png]').forEach((b) => { b.disabled = true; });
  try { await save(`${slug()}-preview-${mode}.png`, await renderPng()); }
  catch (e) { say(t('msg.pngfail', {e: (e && e.message) || '?'})); }
  finally { pngBusy = false; document.querySelectorAll('[data-act=png]').forEach((b) => { b.disabled = false; }); }
}
async function zip() {
  const z = new window.JSZip(), dir = z.folder(slug());
  for (const f of FILES) { if (f !== 'preview.png') dir.file(f, fileData(f)); }
  try { dir.file('preview.png', await renderPng()); } catch (e) { /* the rest of the package is still useful without the image */ }
  const blob = await z.generateAsync({type: 'blob'});
  if (view !== 'export') { view = 'export'; render(); }
  await save(slug() + '-design-system.zip', blob);
}

/* ---------- language ---------- */
function applyLang() {
  t = I.make(lang);
  document.documentElement.lang = lang;
  document.title = t('app.title');
  document.querySelectorAll('[data-i]').forEach((el) => { el.textContent = t(el.dataset.i); });
  $('lang').innerHTML = I.LANGS.map((l) => opt(l.id, l.name, lang)).join('');
  buildRail(); built = '';
}

/* ---------- events ---------- */
function onField(e) {
  const el = e.target;
  if (el.id === 'f-hex') { let v = el.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) set({brand: v.toLowerCase()}); return; }
  if (el.dataset.role) { set({[el.dataset.role]: el.value}); return; }
  if (!el.dataset.k || el.classList.contains('seg')) return;
  if (el.tagName === 'SELECT' && e.type === 'input') return;
  set({[el.dataset.k]: el.type === 'checkbox' ? el.checked : el.value});
}
document.addEventListener('input', onField);
document.addEventListener('change', async (e) => {
  if (e.target.id === 'lang') { lang = e.target.value; store.set('dsb-lang', lang); applyLang(); sync(); render(); return; }
  if (e.target.id === 'imp' && e.target.files[0]) {
    try { const j = JSON.parse(await e.target.files[0].text()); const st = j.settings || (j.meta && j.meta.settings); if (!st) throw new Error('x'); lastPush = 0; set(st); say(t('msg.imported')); }
    catch (err) { say(t('msg.badimport')); }
    e.target.value = ''; return;
  }
  if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') onField(e);
});
document.addEventListener('focusout', (e) => { if (e.target.id === 'f-prefix' || e.target.id === 'f-hex' || e.target.id === 'f-name') sync(); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const sg = b.closest('.seg[data-k]');
  if (sg) { set({[sg.dataset.k]: b.dataset.val}); return; }
  if (b.dataset.mode) { mode = b.dataset.mode; sync(); if (view === 'export') updateExport(); else updatePreview(); return; }
  if (b.dataset.uc) { lastPush = 0; set({usecase: b.dataset.uc, modules: E.USECASES[b.dataset.uc].slice()}); return; }
  if (b.dataset.start) { set({brand: b.dataset.start}); return; }
  if (b.dataset.style) { lastPush = 0; set({style: b.dataset.style, ...E.STYLES[b.dataset.style]}); return; }
  if (b.dataset.clear) { set({[b.dataset.clear]: ''}); return; }
  if (b.dataset.mod) { const m = b.dataset.mod; set({modules: S.modules.includes(m) ? S.modules.filter((x) => x !== m) : [...S.modules, m]}); return; }
  if (b.dataset.file) { file = b.dataset.file; updateExport(); return; }
  if (b.classList.contains('tab')) { view = b.dataset.v; render(); return; }
  switch (b.dataset.act) {
    case 'moddef': set({modules: E.USECASES[S.usecase].slice()}); return;
    case 'modall': set({modules: E.MODULES.slice()}); return;
    case 'zip': zip(); return;
    case 'copy': try { await navigator.clipboard.writeText(fileData(file)); say(t('msg.copied', {f: file})); } catch (err) { say(t('msg.clip')); } return;
    case 'png': savePng(); return;
    case 'dl': if (file === 'preview.png') { savePng(); return; } save(file === 'README.md' ? slug() + '-README.md' : slug() + '-' + file, fileData(file)); return;
  }
});
$('undo').addEventListener('click', () => { if (hist.length) apply(hist.pop()); });
$('reset').addEventListener('click', () => { lastPush = 0; set({...E.DEFAULTS}); });
$('zipTop').addEventListener('click', zip);

applyLang(); sync(); render();
})();
