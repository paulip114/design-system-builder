/* Builder UI: setup rail, live preview (in an iframe, so the generated CSS cannot touch the chrome), contrast report, exports.
   The chrome is plain-HTML @paultech/ui markup (src/vendor/paultech-ui.css); the preview is the system being built. */
(function () {
'use strict';
const E = window.DSEngine, I = window.DSI18n, SH = window.DSSheet, TPL = window.DSTemplates, esc = SH.esc;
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

/* Colour pickers fire `input` on every pointer move while dragging: merge those into one update per frame. */
let livePatch = null, liveRaf = 0;
function setLive(patch) {
  livePatch = {...livePatch, ...patch};
  if (!liveRaf) liveRaf = requestAnimationFrame(() => { liveRaf = 0; const p = livePatch; livePatch = null; if (p) set(p); });
}
function set(patch, commit) {
  if (livePatch) { patch = {...livePatch, ...patch}; livePatch = null; cancelAnimationFrame(liveRaf); liveRaf = 0; }
  const now = Date.now();
  if (commit !== false && now - lastPush > 700) { hist.push(S); if (hist.length > 80) hist.shift(); }
  lastPush = now;
  const next = {...S, ...patch};
  if (!('style' in patch) && STYLE_KEYS.some((k) => k in patch)) next.style = matchStyle(next);
  apply(E.clean(next));
}
/* Saving serialises the whole state (logo included): do it once things settle, not on every drag step. */
let saveT = 0;
const persist = () => { clearTimeout(saveT); saveT = 0; store.set('dsb-v2', JSON.stringify(S)); };
addEventListener('pagehide', () => { if (saveT) persist(); });
function apply(next) {
  S = next; G = E.generate(S);
  clearTimeout(saveT); saveT = setTimeout(persist, 300);
  sync(); render(); cedit.refresh();
}

/* ---------- @paultech/ui markup helpers ---------- */
const CHEV = '<svg class="pt-select-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const opt = (v, label, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`;
const btn = (label, attrs, variant, size) => `<button type="button" class="pt-btn pt-btn-${variant || 'secondary'}${size === '' ? '' : ' pt-btn-' + (size || 'sm')}" ${attrs || ''}>${esc(label)}</button>`;
/** A labelled field. `out` adds an <output> to the label row (slider values). */
const field = (id, label, control, out) => `<div class="pt-field"><div class="pt-label-row"><label class="pt-label" for="${id}">${esc(label)}</label>${out ? `<output id="${out}" for="${id}"></output>` : ''}</div>${control}</div>`;
const group = (label, control) => `<div class="pt-field"><span class="pt-label">${esc(label)}</span>${control}</div>`;
const input = (id, attrs, cls) => `<div class="pt-ctl pt-ctl-md"><input class="pt-ctl-input${cls ? ' ' + cls : ''}" id="${id}" ${attrs || ''}></div>`;
const select = (id, k, options) => `<div class="pt-select-wrap"><select class="pt-input pt-select" id="${id}" data-k="${k}">${options}</select>${CHEV}</div>`;
/** ToggleButtonGroup; the "seg" class lets sync() and the click handler treat it as one setting. */
const seg = (k, vals, label) => `<div class="pt-toggle-group full seg" role="group" aria-label="${esc(label)}" data-k="${k}">${vals.map(([v, l]) => `<button type="button" class="pt-toggle" data-val="${v}" aria-pressed="false"><span>${esc(l)}</span></button>`).join('')}</div>`;
const check = (id, k, label) => `<label class="pt-check"><input type="checkbox" class="pt-check-input" id="${id}" data-k="${k}"><span class="pt-check-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="pt-check-tick" d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg></span><span class="pt-check-text"><span>${esc(label)}</span></span></label>`;
const range = (id, k, min, max, step) => `<input type="range" min="${min}" max="${max}" step="${step}" data-k="${k}" id="${id}">`;
const badge = (text, tone) => `<span class="pt-badge${tone ? ' pt-badge-' + tone : ''}">${esc(text)}</span>`;
const INFO = '<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 7.5v4M8 5h.01"></path></svg>';
const LOGO = (id) => `<span class="pt-logo pt-logo-official pt-logo-sm"><span class="pt-logo-mark" aria-hidden="true"><svg viewBox="0 0 48 48" width="1em" height="1em" fill="none" aria-hidden="true"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><rect width="48" height="48" fill="#fff"></rect><polygon points="0,0 16,38 0,30 -16,38" transform="translate(18 18) rotate(-30) scale(0.66)" fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round"></polygon></mask><g mask="url(#${id})"><circle cx="18" cy="18" r="6.5" stroke="var(--brand)" stroke-width="2"></circle><circle cx="18" cy="18" r="12.5" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.45"></circle></g><polygon points="0,0 16,38 0,30 -16,38" transform="translate(18 18) rotate(-30) scale(0.66)" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"></polygon></svg></span><span class="pt-logo-name">PaulTech<span class="pt-logo-cursor" aria-hidden="true">_</span></span></span>`;
const PT_URL = 'https://paultech.cc';

/* ---------- setup rail ---------- */
function buildRail() {
  const fonts = (list) => list.map((f) => opt(f.n, f.n || t('f.none'))).join('');
  $('rail').innerHTML = `
<div class="grp"><h2 class="gh"><span class="n">1</span>${esc(t('s.usecase'))}</h2>
<div class="ucs">${Object.keys(E.USECASES).map((u) => `<button type="button" class="uc" data-uc="${u}" aria-pressed="false"><b>${esc(t('uc.' + u))}</b><small>${esc(t('uc.' + u + '.d'))}</small></button>`).join('')}</div></div>
<div class="grp"><h2 class="gh"><span class="n">2</span>${esc(t('s.brand'))}</h2>
<div class="row">${field('f-name', t('f.name'), input('f-name', 'data-k="name" maxlength="32" autocomplete="off"'))}${field('f-prefix', t('f.prefix'), input('f-prefix', 'data-k="prefix" maxlength="12" autocomplete="off" spellcheck="false"', 'mono'))}</div>
<p class="pt-hint" id="o-prefix" style="margin:0"></p>
<div class="pt-field"><span class="pt-label" id="logo-l">${esc(t('f.logo'))}</span>
<div class="logo-up"><div class="logo-pv" id="logo-pv" aria-labelledby="logo-l"></div><div class="btns">${btn(t('f.logo.up'), 'data-act="logo-up" id="logo-up"')}${btn(t('f.logo.rm'), 'data-act="logo-rm" id="logo-rm"', 'ghost')}</div></div>
<input type="file" id="f-logo" accept="image/svg+xml,image/png,image/webp,image/jpeg" hidden>
<span class="pt-hint">${esc(t('f.logo.h'))}</span><span class="pt-hint logo-msg" id="logo-msg" role="status"></span></div></div>
<div class="grp"><h2 class="gh"><span class="n">3</span>${esc(t('s.color'))}</h2>
<p class="pt-hint" style="margin:0">${esc(t('f.start'))}</p>
<div class="starts">${E.STARTS.map((h) => `<button type="button" class="st" data-start="${h}" style="background:${h}" aria-label="${h}" aria-pressed="false"></button>`).join('')}</div>
${field('f-hex', t('f.hex'), `<div class="pt-ctl pt-ctl-md"><span class="pt-ctl-affix"><input type="color" class="cpick" id="f-brand" data-k="brand" aria-label="${esc(t('f.pick'))}"></span><input class="pt-ctl-input mono" id="f-hex" maxlength="7" autocomplete="off" spellcheck="false"></div>`)}
<h3 class="gh" style="margin-top:6px">${esc(t('s.roles'))}</h3>
<div class="rolesum" id="rolesum"></div>
<p class="pt-hint" style="margin:0">${esc(t('roles.hint'))}</p></div>
<div class="grp"><h2 class="gh"><span class="n">4</span>${esc(t('s.type'))}</h2>
<div class="btns" role="group" aria-label="${esc(t('f.style'))}">${Object.keys(E.STYLES).map((k) => btn(t('style.' + k), `data-style="${k}" aria-pressed="false"`)).join('')}</div>
<div class="row">${field('f-heading', t('f.heading'), select('f-heading', 'heading', fonts(E.FONTS)))}${field('f-body', t('f.body'), select('f-body', 'body', fonts(E.FONTS)))}</div>
<div class="row">${field('f-mono', t('f.mono'), select('f-mono', 'mono', fonts(E.MONOS)))}${field('f-cjk', t('f.cjk'), select('f-cjk', 'cjk', fonts(E.CJKS)))}</div>
<div class="row">${field('f-base', t('f.base'), select('f-base', 'base', [14, 15, 16, 17, 18].map((v) => opt(v, v + 'px')).join('')))}${field('f-ratio', t('f.ratio'), select('f-ratio', 'ratio', [1.125, 1.2, 1.25, 1.333, 1.414].map((v) => opt(v, '× ' + v)).join('')))}</div>
${group(t('f.weight'), seg('hWeight', [[500, '500'], [600, '600'], [700, '700'], [800, '800']], t('f.weight')))}</div>
<div class="grp"><h2 class="gh"><span class="n">5</span>${esc(t('s.shape'))}</h2>
${field('f-radius', t('f.radius'), range('f-radius', 'radius', 0, 24, 1), 'o-radius')}
${group(t('f.density'), seg('density', ['compact', 'default', 'roomy'].map((d) => [d, t('density.' + d)]), t('f.density')))}</div>
<div class="railfoot"><a class="builtby" href="${PT_URL}" aria-label="${esc(t('built.aria'))}" target="_blank" rel="noopener noreferrer"><span class="builtby-t">${esc(t('built.pre'))}</span>${LOGO('pt-logo-gap-rail')}${t('built.post') ? `<span class="builtby-t">${esc(t('built.post'))}</span>` : ''}</a><span>${esc(t('built.with', {v: TPL.PT_VERSION || ''}))}</span></div>`;
}

/* ---------- preview ---------- */
function buildPreview() {
  const harm = Object.keys(E.HARMONIES).map((h) => opt(h, t('harm.' + h))).join('');
  const open = (store.get('dsb-tune') || (innerWidth > 860 ? '1' : '0')) === '1';
  $('view').innerHTML = `<div class="pvtop">
<div class="pt-accordion"><div class="pt-accordion-item" data-open="${open}"><h2 class="pt-accordion-h"><button type="button" class="pt-accordion-trigger" id="tune-b" aria-expanded="${open}" aria-controls="tune-p"><span>${esc(t('tune.title'))}</span><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" class="pt-accordion-chev"><path d="M4 6l4 4 4-4"></path></svg></button></h2>
<div id="tune-p" role="region" aria-labelledby="tune-b" class="pt-accordion-panel"${open ? '' : ' hidden'}>
<div class="tune">
${group(t('tune.theme'), `<div class="pt-toggle-group full" role="group" aria-label="${esc(t('tune.theme'))}" id="modeseg"><button type="button" class="pt-toggle" data-mode="light"><span>${esc(t('theme.light'))}</span></button><button type="button" class="pt-toggle" data-mode="dark"><span>${esc(t('theme.dark'))}</span></button></div>`)}
${field('f-harmony', t('tune.harmony'), select('f-harmony', 'harmony', harm))}
${group(t('tune.contrast'), seg('contrast', [['AA', 'AA 4.5:1'], ['AAA', 'AAA 7:1']], t('tune.contrast')))}
${group(t('tune.neutral'), seg('neutral', ['pure', 'cool', 'warm', 'brand'].map((n) => [n, t('neutral.' + n)]), t('tune.neutral')))}
</div>
<p class="sub-h">${esc(t('tune.roles'))}</p>
<div class="rps">${['primary', 'secondary', 'accent'].map((r) => `<div class="rp"><input type="color" class="cpick" data-role="${r}" aria-label="${esc(t('role.' + r))}"><span><b>${esc(t('role.' + r))}<span id="rt-${r}"></span></b><code id="rh-${r}"></code></span>${btn(t('tune.auto'), `data-clear="${r}" title="${esc(t('tune.autoTitle'))}"`, 'ghost')}</div>`).join('')}</div>
<div class="tune" style="margin-top:14px">
${field('f-sat', t('tune.sat'), range('f-sat', 'sat', 0.4, 1.4, 0.05), 'o-sat')}
${field('f-tint', t('tune.tint'), range('f-tint', 'tint', 0, 2.5, 0.1), 'o-tint')}
${field('f-depth', t('tune.depth'), range('f-depth', 'depth', 0.1, 0.24, 0.005), 'o-depth')}
<div style="align-self:center">${check('f-cb', 'cb', t('tune.cb'))}</div>
</div></div></div></div>
<div class="pt-message pt-message-info" role="status">
<span class="pt-message-icon">${INFO}</span><div class="pt-message-content"><div class="pt-message-body"><span>${esc(t('ed.hint'))}</span><span id="ed-n"></span>${btn(t('ed.resetAll'), 'data-act="edreset" id="ed-reset"', 'ghost')}</div></div></div>
<div class="mods"><div class="tune-h"><h2>${esc(t('mod.title'))}</h2><div class="btns">${btn(t('mod.defaults'), 'data-act="moddef"')}${btn(t('mod.all'), 'data-act="modall"')}</div></div>
<div class="btns" role="group" aria-label="${esc(t('mod.title'))}">${E.MODULES.map((m) => btn(t('mod.' + m), `data-mod="${m}" aria-pressed="false"`)).join('')}</div></div>
</div>
<div class="pvwrap"><iframe class="pvframe" id="pvf" title="${esc(t('tab.preview'))}"></iframe></div>`;
  const f = $('pvf'), d = f.contentDocument;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link id="fonts" rel="stylesheet"><style id="st-static"></style><style id="st-tok"></style><style>${EDIT_CSS}</style></head><body><div id="root"></div><script>${SH.SHEET_JS}<\/script></body></html>`);
  d.close();
  const fit = () => { f.style.height = Math.max(400, Math.ceil(d.body.getBoundingClientRect().height)) + 'px'; };
  try { new f.contentWindow.ResizeObserver(fit).observe(d.body); } catch (e) { setInterval(fit, 1000); }
  f._fit = fit;
  // Colours in the roles and palette modules open the colour editor.
  const pick = (e) => e.target.closest && e.target.closest('[data-edit]');
  d.addEventListener('click', (e) => { const el = pick(e); if (el) { e.preventDefault(); cedit.open(el); } else cedit.close(); });
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { cedit.close(); return; }
    const el = pick(e); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); cedit.open(el); }
  });
}
/* Only in the builder: editable colours show they can be clicked. Not part of any export. */
const EDIT_CSS = '[data-edit]{cursor:pointer;transition:box-shadow .12s}.role[data-edit]:hover,.sw[data-edit]:hover,[data-edit]:focus-visible{box-shadow:0 0 0 2px var(--surface-0),0 0 0 4px var(--focus);outline:none}.mix [data-edit]:hover,.mix [data-edit]:focus-visible{box-shadow:inset 0 0 0 2px var(--focus);outline:none}[data-edit].is-editing{box-shadow:0 0 0 2px var(--surface-0),0 0 0 4px var(--focus)}';
function updatePreview() {
  const f = $('pvf'); if (!f) return;
  const d = f.contentDocument, h = d.documentElement;
  h.dataset.theme = mode; h.lang = lang;
  const href = SH.fontsHref(S), link = d.getElementById('fonts');
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  const put = (id, css) => { const el = d.getElementById(id); if (el.textContent !== css) el.textContent = css; };
  put('st-static', 'html,body{margin:0;background:var(--surface-0)}\n' + SH.staticCss(S));
  put('st-tok', E.tokensCss(G, S));
  // Replace only the modules whose markup changed: a colour edit must not re-parse the whole component gallery.
  const root = d.getElementById('root'), cls = `sheet ${S.prefix}-root`;
  let sheet = root.firstElementChild;
  if (!sheet || sheet.className !== cls) { root.innerHTML = `<div class="${cls}"></div>`; sheet = root.firstElementChild; }
  const ps = SH.parts(G, S, S.modules, t, mode);
  if (!ps.length) { sheet.innerHTML = SH.empty(t); f._fit(); return; }
  const have = new Map(Array.from(sheet.children).filter((n) => n._html).map((n) => [n.dataset.mod, n]));
  const tmp = d.createElement('div');
  const want = ps.map(({id, html}) => {
    const old = have.get(id);
    if (old && old._html === html) return old;
    tmp.innerHTML = html;
    const n = tmp.firstElementChild; n._html = html;
    n.querySelectorAll('[data-edit]').forEach((el) => {
      const name = el.dataset.label || el.dataset.edit.split(':')[1];
      el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', t('ed.swatch', {name})); el.title = t('ed.swatch', {name});
    });
    return n;
  });
  want.forEach((n, i) => { if (sheet.children[i] !== n) sheet.insertBefore(n, sheet.children[i] || null); });
  while (sheet.children.length > want.length) sheet.lastElementChild.remove();
  f._fit();
}

/* ---------- colour editor (click a colour in the preview) ---------- */
/* "role:x" edits a role colour (both themes are derived from it). "tok:x" edits one token in the theme on screen;
   in the light theme the four role tokens are edited as roles, so their hover, soft and text colours follow. */
const cedit = (() => {
  let cur = null, anchor = null;
  const host = () => $('cedit-host');
  const target = (spec) => {
    const [kind, key] = spec.split(':');
    if (kind === 'role' || (E.ROLE_TOKENS.includes(key) && mode === 'light')) return {kind: 'role', key, mode};
    return {kind: 'tok', key, mode};
  };
  const value = (x) => x.kind === 'role' ? (x.key === 'brand' ? S.brand : G.roles[x.key].hex) : (x.mode === 'dark' ? G.D : G.L)[x.key];
  const isEdited = (x) => x.kind === 'role' ? (x.key !== 'brand' && !G.roles[x.key].auto) : !!S.overrides[x.mode][x.key];
  const write = (x, hex, put = set) => {
    if (x.kind === 'role') { put(x.key === 'brand' ? {brand: hex} : {[x.key]: hex}); return; }
    const o = {...S.overrides[x.mode]};
    if (hex) o[x.key] = hex; else delete o[x.key];
    put({overrides: {...S.overrides, [x.mode]: o}});
  };
  function place() {
    const box = host().firstElementChild, f = $('pvf');
    if (!box || !anchor || !f) return;
    const fr = f.getBoundingClientRect(), r = anchor.getBoundingClientRect(), w = box.offsetWidth, hgt = box.offsetHeight;
    let x = fr.left + r.left, y = fr.top + r.bottom + 8;
    if (y + hgt > innerHeight - 8) y = Math.max(8, fr.top + r.top - hgt - 8);
    x = Math.max(8, Math.min(x, innerWidth - w - 8));
    box.style.left = x + 'px'; box.style.top = y + 'px';
  }
  function fill() {
    if (!cur) return;
    const hex = value(cur), bg = (cur.mode === 'dark' ? G.D : G.L)['surface-0'];
    const p = $('ce-pick'), h = $('ce-hex');
    if (p && document.activeElement !== p) p.value = hex;
    if (h && document.activeElement !== h) h.value = hex;
    $('ce-c').textContent = t('ed.contrast', {r: E.contrast(hex, bg).toFixed(2)});
    $('ce-reset').hidden = !isEdited(cur);
  }
  function open(el) {
    close(true);
    anchor = el; el.classList.add('is-editing');
    cur = target(el.dataset.edit);
    const label = el.dataset.label || cur.key;
    const scope = cur.kind === 'role' ? t('ed.scope.role') : t('ed.scope.tok', {theme: t('theme.' + cur.mode)});
    host().innerHTML = `<div class="pt-float pt-pop pt-popover cedit" role="dialog" aria-labelledby="ce-t">
<div><h3 id="ce-t">${esc(label)}</h3><p class="cedit-scope">${esc(scope)}</p></div>
${field('ce-hex', t('f.hex'), `<div class="pt-ctl pt-ctl-md"><span class="pt-ctl-affix"><input type="color" class="cpick" id="ce-pick" aria-label="${esc(t('f.pick'))}"></span><input class="pt-ctl-input mono" id="ce-hex" maxlength="7" autocomplete="off" spellcheck="false"></div>`)}
<p class="cedit-c" id="ce-c"></p>
<div class="cedit-acts">${btn(t('ed.reset'), 'data-ce="reset" id="ce-reset"', 'ghost')}${btn(t('ed.done'), 'data-ce="done"', 'primary')}</div></div>`;
    fill(); place();
    $('ce-hex').focus(); $('ce-hex').select();
  }
  function close(silent) {
    if (!cur) return;
    const spec = anchor && anchor.dataset.edit;
    if (anchor) anchor.classList.remove('is-editing');
    cur = null; anchor = null; host().innerHTML = '';
    if (!silent && spec) {
      const f = $('pvf'), el = f && f.contentDocument.querySelector(`[data-edit="${spec}"]`);
      if (el) el.focus({preventScroll: true});
    }
  }
  /** After a re-render the swatch element may have been replaced: re-attach to the new one and refresh the values. */
  function refresh() {
    if (!cur || !anchor) return;
    if (!anchor.isConnected) {
      const f = $('pvf'), el = f && f.contentDocument.querySelector(`[data-edit="${anchor.dataset.edit}"]`);
      if (el) { anchor = el; el.classList.add('is-editing'); }
    }
    fill();
  }
  function onInput(e) {
    if (!cur) return;
    if (e.target.id === 'ce-pick') write(cur, e.target.value.toLowerCase(), setLive);
    else if (e.target.id === 'ce-hex') { let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) write(cur, v.toLowerCase()); }
  }
  function onClick(e) {
    const b = e.target.closest('[data-ce]');
    if (b && b.dataset.ce === 'reset') { lastPush = 0; write(cur, cur.kind === 'role' ? '' : null); return; }
    if (b && b.dataset.ce === 'done') close();
  }
  return {open, close, refresh, onInput, onClick, isOpen: () => !!cur, contains: (n) => host().contains(n)};
})();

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
  const tag = (auto) => badge(t(auto ? 'role.auto' : 'role.custom'), auto ? '' : 'accent');
  for (const r of ['primary', 'secondary', 'accent']) {
    const inp = document.querySelector(`[data-role="${r}"]`); if (!inp) continue;
    const role = G.roles[r];
    if (inp !== a) inp.value = role.hex;
    $('rh-' + r).textContent = role.hex; $('rt-' + r).innerHTML = tag(role.auto);
    document.querySelector(`[data-clear="${r}"]`).disabled = role.auto;
  }
  const pv = $('logo-pv');
  if (pv) {
    pv.innerHTML = S.logo ? `<img src="${S.logo}" alt="${esc(S.name)}">` : `<span class="logo-none">${esc(t('f.logo.none', {name: S.name}))}</span>`;
    $('logo-rm').hidden = !S.logo;
    $('logo-up').textContent = t(S.logo ? 'f.logo.replace' : 'f.logo.up');
  }
  const n = Object.keys(S.overrides.light).length + Object.keys(S.overrides.dark).length;
  set_('ed-n', n ? t('ed.count', {n}) : '');
  const er = $('ed-reset'); if (er) er.hidden = !n;
  const rs = $('rolesum');
  if (rs) {
    const row = (r, bg, fg, hex, tg) => `<div class="rs"><i style="background:${bg};color:${fg}">Aa</i><span><b>${esc(t('role.' + r))}${tg || ''}</b><small>${esc(t('role.' + r + '.d'))}</small></span><code>${hex}</code></div>`;
    rs.innerHTML = row('brand', G.L.brand, G.L['on-brand'], G.L.brand, '') +
      ['primary', 'secondary', 'accent'].map((r) => row(r, G.L[r], G.L['on-' + r], G.L[r], tag(G.roles[r].auto))).join('') +
      row('neutral', G.L.ink, G.L['ink-inverse'], G.L.ink, '');
  }
  const root = document.documentElement.style;
  root.setProperty('--c1', G.L.brand); root.setProperty('--c2', G.L.secondary); root.setProperty('--c3', G.L.accent);
  $('undo').disabled = !hist.length;
}

/* ---------- views ---------- */
function render() {
  $('main').dataset.v = view;
  document.querySelectorAll('.viewtabs [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === view)));
  const key = view + '|' + lang;
  if (view !== 'preview') cedit.close(true);
  if (view === 'preview') {
    if (built !== key) { buildPreview(); built = key; sync(); }
    updatePreview();
  } else if (view === 'contrast') { built = key; renderContrast(); }
  else if (view === 'export') { if (built !== key) { buildExport(); built = key; } updateExport(); }
  else built = key;
  syncTop();
  const noZip = !(window.JSZip && DL);
  $('zipTop').disabled = noZip; document.querySelectorAll('[data-act=zip]').forEach((b) => { b.disabled = noZip; });
}
function renderContrast() {
  const ps = E.pairs(G), main = ps.filter((p) => !p.advisory), adv = ps.filter((p) => p.advisory);
  const bad = main.filter((p) => p.l < p.min || p.d < p.min).length;
  const cell = (fg, bg, r, min) => `<td class="num"><span class="pair" style="background:${bg};color:${fg}">Aa</span>${r.toFixed(2)}${badge(t(r >= min ? 'c.pass' : 'c.fail'), r >= min ? 'success' : 'danger')}</td>`;
  const table = (list) => `<div class="pt-table-wrap"><table class="pt-table"><thead><tr><th>${esc(t('c.use'))}</th><th>${esc(t('c.pair'))}</th><th>${esc(t('c.light'))}</th><th>${esc(t('c.dark'))}</th><th class="pt-right">${esc(t('c.min'))}</th></tr></thead><tbody>${list.map((p) => `<tr><td>${esc(t('pair.' + p.key))}</td><td class="pt-mono">${p.fg} / ${p.bg}</td>${cell(G.L[p.fg], G.L[p.bg], p.l, p.min)}${cell(G.D[p.fg], G.D[p.bg], p.d, p.min)}<td class="pt-right pt-mono">${p.min}:1</td></tr>`).join('')}</tbody></table></div>`;
  $('view').innerHTML = `<div class="panel"><h2 class="pt-heading pt-text-heading-2">${esc(bad ? t('c.bad', {n: bad}) : t('c.ok', {n: main.length, lvl: S.contrast}))}</h2><p class="lead">${esc(t('c.intro'))}</p>${table(main)}
<h3>${esc(t('c.adv'))}</h3><p class="lead">${esc(t('c.adv.d'))}</p>${table(adv)}</div>`;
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
  $('view').innerHTML = `<div class="panel"><h2 class="pt-heading pt-text-heading-2" id="x-title"></h2><p class="lead">${esc(t('x.intro'))}</p>
<section class="pt-card zipcard"><div><h3 class="pt-card-title">${esc(t('x.pkg'))}</h3><ul>${FILES.map((f) => `<li><code>${f}</code> <span>· ${esc(t('x.f.' + f))}</span></li>`).join('')}</ul></div><div class="btns zipacts">${btn(t('zip'), 'data-act="zip"', 'primary', '')}${btn(t('x.pngOnly'), 'data-act="png"', 'secondary', '')}</div></section>
<div style="max-width:280px;margin-bottom:12px">${group(t('x.pngTheme'), `<div class="pt-toggle-group full" role="group" aria-label="${esc(t('x.pngTheme'))}"><button type="button" class="pt-toggle" data-mode="light"><span>${esc(t('theme.light'))}</span></button><button type="button" class="pt-toggle" data-mode="dark"><span>${esc(t('theme.dark'))}</span></button></div>`)}</div>
<div class="btns files" role="group" aria-label="${esc(t('x.files'))}">${FILES.map((f) => btn(f, `data-file="${f}" aria-pressed="false"`)).join('')}</div>
<div class="pt-snippet codeview"><div class="pt-snippet-bar"><span class="pt-snippet-lang" id="codelang"></span></div><pre class="pt-snippet-pre" id="code" tabindex="0"></pre></div>
<div class="acts">${btn(t('x.copy'), 'data-act="copy" id="copy"', 'secondary', '')}${btn(t('x.dl'), 'data-act="dl" id="dlone"', 'secondary', '')}<label class="pt-btn pt-btn-secondary" for="imp">${esc(t('x.import'))}</label><input type="file" id="imp" accept=".json,application/json" hidden><span class="msg" id="msg" role="status"></span></div></div>`;
}
function updateExport() {
  $('x-title').textContent = t('x.title', {name: S.name});
  const data = fileData(file), bin = data instanceof Uint8Array, img = data === null;
  $('codelang').textContent = file;
  $('code').textContent = img ? t('x.pngNote', {theme: t('theme.' + mode)}) : bin ? t('x.binary') + `\n\n${data.length} bytes · ASEF` : data;
  $('copy').disabled = bin || img;
  document.querySelectorAll('[data-file]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.file === file)));
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  const allowed = DL === nativeDL || /\.(json|md|svg|html|png)$/.test(file);
  $('dlone').disabled = !allowed || !DL; $('dlone').title = allowed ? '' : t('x.zipOnly');
}
const TOAST_ICON = {
  info: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 7.5v4M8 5h.01',
  success: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM5.5 8.2l1.8 1.8 3.2-3.6',
  critical: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM6 6l4 4M10 6l-4 4'
};
let toastTimer = 0;
/** One PaulTech toast at a time. "info" stays until replaced (work in progress); the others close after a few seconds. */
function toast(text, tone) {
  tone = tone || 'info';
  const host = $('toasts'), urgent = tone === 'critical';
  host.innerHTML = `<div class="pt-toast pt-toast-${tone}" role="${urgent ? 'alert' : 'status'}" aria-live="${urgent ? 'assertive' : 'polite'}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" class="pt-toast-icon"><path d="${TOAST_ICON[tone]}"></path></svg><div class="pt-toast-text"><div class="pt-toast-title">${esc(text)}</div></div><button type="button" class="pt-icon-btn" data-act="toast-x" aria-label="${esc(t('toast.close'))}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8"></path></svg></button></div>`;
  clearTimeout(toastTimer);
  if (tone !== 'info') toastTimer = setTimeout(() => { host.innerHTML = ''; }, urgent ? 8000 : 4000);
}
const say = (s, tone) => { const m = $('msg'); if (m && view === 'export') m.textContent = s; else toast(s, tone); };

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
  if (!DL) { say(t('msg.nodl'), 'critical'); return; }
  try { await DL.save({filename, data}); say(t('msg.saved', {f: filename}), 'success'); }
  catch (e) { say(e && e.code === 'declined' ? t('msg.cancel') : e && e.code === 'rate_limited' ? t('msg.busy') : t('msg.fail', {e: (e && e.message) || '?'}), e && e.code === 'declined' ? 'success' : 'critical'); }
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
  catch (e) { say(t('msg.pngfail', {e: (e && e.message) || '?'}), 'critical'); }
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
  document.querySelectorAll('[data-i-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.iLabel)); });
  $('builtby').setAttribute('aria-label', t('built.aria'));
  $('lang').innerHTML = I.LANGS.map((l) => opt(l.id, l.name, lang)).join('');
  buildRail(); built = '';
}

/* ---------- back to top ---------- */
const syncTop = () => { const b = $('totop'); if (b) b.hidden = !(view === 'preview' && $('view').scrollTop > 600); };
$('view').addEventListener('scroll', syncTop, {passive: true});
$('totop').addEventListener('click', () => {
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('view').scrollTo({top: 0, behavior: still ? 'auto' : 'smooth'});
  // Keyboard users land at the start of the preview controls, not on a button that is about to disappear.
  const first = $('tune-b'); if (first) first.focus({preventScroll: true});
});

/* ---------- logo upload ---------- */
const LOGO_TYPES = ['image/svg+xml', 'image/png', 'image/webp', 'image/jpeg'];
const logoMsg = (m) => { const el = $('logo-msg'); if (el) el.textContent = m; };
function loadLogo(f) {
  if (!LOGO_TYPES.includes(f.type)) { logoMsg(t('f.logo.type')); return; }
  if (f.size > E.LOGO_BYTES) { logoMsg(t('f.logo.big', {kb: Math.round(f.size / 1024)})); return; }
  const r = new FileReader();
  r.onload = () => {
    const url = String(r.result), img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 1, h = img.naturalHeight || 1;
      lastPush = 0; set({logo: url, logoAspect: w / h});
      logoMsg(f.type !== 'image/svg+xml' && h < 64 ? t('f.logo.small', {h}) : t('f.logo.ok'));
    };
    img.onerror = () => logoMsg(t('f.logo.type'));
    img.src = url;
  };
  r.onerror = () => logoMsg(t('f.logo.type'));
  r.readAsDataURL(f);
}

/* ---------- events ---------- */
function onField(e) {
  const el = e.target;
  if (cedit.contains(el)) { cedit.onInput(e); return; }
  if (el.id === 'f-hex') { let v = el.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) set({brand: v.toLowerCase()}); return; }
  const put = el.type === 'color' || el.type === 'range' ? setLive : set;
  if (el.dataset.role) { put({[el.dataset.role]: el.value}); return; }
  if (!el.dataset.k || el.classList.contains('seg')) return;
  if (el.tagName === 'SELECT' && e.type === 'input') return;
  put({[el.dataset.k]: el.type === 'checkbox' ? el.checked : el.value});
}
document.addEventListener('input', onField);
document.addEventListener('change', async (e) => {
  if (e.target.id === 'lang') { lang = e.target.value; store.set('dsb-lang', lang); applyLang(); sync(); render(); return; }
  if (e.target.id === 'imp' && e.target.files[0]) {
    try { const j = JSON.parse(await e.target.files[0].text()); const st = j.settings || (j.meta && j.meta.settings); if (!st) throw new Error('x'); lastPush = 0; set(st); say(t('msg.imported')); }
    catch (err) { say(t('msg.badimport')); }
    e.target.value = ''; return;
  }
  if (e.target.id === 'f-logo' && e.target.files[0]) { loadLogo(e.target.files[0]); e.target.value = ''; return; }
  if (cedit.contains(e.target)) return;
  if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') onField(e);
});
document.addEventListener('focusout', (e) => { if (e.target.id === 'f-prefix' || e.target.id === 'f-hex' || e.target.id === 'f-name') sync(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cedit.isOpen()) cedit.close(); });
document.addEventListener('mousedown', (e) => { if (cedit.isOpen() && !cedit.contains(e.target)) cedit.close(true); });
document.addEventListener('click', async (e) => {
  if (cedit.contains(e.target)) { cedit.onClick(e); return; }
  const b = e.target.closest('button'); if (!b) return;
  const sg = b.closest('.seg[data-k]');
  if (sg) { set({[sg.dataset.k]: b.dataset.val}); return; }
  if (b.id === 'tune-b') {
    const on = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(on)); b.closest('.pt-accordion-item').dataset.open = String(on); $('tune-p').hidden = !on;
    store.set('dsb-tune', on ? '1' : '0'); return;
  }
  if (b.dataset.mode) { mode = b.dataset.mode; cedit.close(true); sync(); if (view === 'export') updateExport(); else updatePreview(); return; }
  if (b.dataset.uc) { lastPush = 0; set({usecase: b.dataset.uc, modules: E.USECASES[b.dataset.uc].slice()}); return; }
  if (b.dataset.start) { set({brand: b.dataset.start}); return; }
  if (b.dataset.style) { lastPush = 0; set({style: b.dataset.style, ...E.STYLES[b.dataset.style]}); return; }
  if (b.dataset.clear) { set({[b.dataset.clear]: ''}); return; }
  if (b.dataset.mod) { const m = b.dataset.mod; set({modules: S.modules.includes(m) ? S.modules.filter((x) => x !== m) : [...S.modules, m]}); return; }
  if (b.dataset.file) { file = b.dataset.file; updateExport(); return; }
  if (b.dataset.v && b.getAttribute('role') === 'tab') { view = b.dataset.v; render(); return; }
  switch (b.dataset.act) {
    case 'moddef': set({modules: E.USECASES[S.usecase].slice()}); return;
    case 'modall': set({modules: E.MODULES.slice()}); return;
    case 'logo-up': $('f-logo').click(); return;
    case 'logo-rm': lastPush = 0; set({logo: '', logoAspect: 1}); logoMsg(''); return;
    case 'edreset': lastPush = 0; set({overrides: {light: {}, dark: {}}}); return;
    case 'zip': zip(); return;
    case 'copy': try { await navigator.clipboard.writeText(fileData(file)); say(t('msg.copied', {f: file})); } catch (err) { say(t('msg.clip')); } return;
    case 'png': savePng(); return;
    case 'toast-x': clearTimeout(toastTimer); $('toasts').innerHTML = ''; return;
    case 'dl': if (file === 'preview.png') { savePng(); return; } save(file === 'README.md' ? slug() + '-README.md' : slug() + '-' + file, fileData(file)); return;
  }
});
$('undo').addEventListener('click', () => { if (hist.length) apply(hist.pop()); });
$('reset').addEventListener('click', () => { lastPush = 0; set({...E.DEFAULTS}); });
$('zipTop').addEventListener('click', zip);

applyLang(); sync(); render();
})();
