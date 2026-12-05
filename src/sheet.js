/* Brand-guidelines sheet: one renderer per preview module. Returns HTML strings; no DOM access.
   Every colour comes from a CSS variable, so the same markup works in light and dark. */
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports;
const E = node ? require('./engine.js') : root.DSEngine;
const TPL = node ? require('./templates.js') : root.DSTemplates;

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const ICON = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
  warning: '<path d="M12 3.5L21.5 20h-19z"/><path d="M12 9v4M12 16h.01"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'
};
const initial = (name) => ([...String(name).trim()][0] || 'A').toUpperCase();

/** Logo heights (px) for the sm / md / lg logo sizes. */
const LOGO_H = {sm: 20, md: 24, lg: 32};
/** The brand's logo for a header: the uploaded image, or a monogram with the brand name when there is none.
    `mark` asks for the symbol alone: the image when it is roughly square, otherwise the monogram. */
function brandLogo(s, variant, h) {
  const name = esc(s.name), img = s.logo && (variant === 'full' || s.logoAspect <= 1.5);
  if (img) return `<img class="bl-img" src="${s.logo}" alt="${name}" style="height:${h}px;max-width:${Math.round(h * 8)}px">`;
  const mono = `<span class="bl-mono" style="width:${h}px;height:${h}px;font-size:${Math.round(h * 0.55)}px"${variant === 'full' ? ' aria-hidden="true"' : ` role="img" aria-label="${name}"`}>${esc(initial(s.name))}</span>`;
  return variant === 'full' ? `${mono}<span class="pt-logo-name">${name}</span>` : mono;
}
/** Fill the empty logo slots that the synced markup leaves (data-brand-logo). Runs before the class prefix is applied. */
const fillLogos = (html, s) => html.replace(/<(a|span)([^>]*?) data-brand-logo="(full|mark)"((?: data-brand-size="\d+")?)><\/\1>/g, (m, tag, attrs, variant, size) => {
  const k = (attrs.match(/pt-logo-(sm|md|lg)/) || [])[1] || 'md', px = size ? +size.match(/\d+/)[0] : LOGO_H[k];
  return `<${tag}${attrs} data-brand-logo="${variant}">${brandLogo(s, variant, px)}</${tag}>`;
});

function sec(id, t, body) {
  return `<section data-mod="${id}"><h2 class="sec">${esc(t('mod.' + id))}</h2><p class="sec-d">${esc(t('mod.' + id + '.d'))}</p>${body}</section>`;
}

/* Colours in the roles and palette modules carry data-edit: "role:<name>" edits a role colour (both themes follow),
   "tok:<token>" edits one token in the theme on screen. The builder makes them clickable; elsewhere the attribute does nothing. */
const edited = (s, mode, k) => !!(s.overrides && s.overrides[mode === 'dark' ? 'dark' : 'light'][k]);
const R = {
  roles(g, s, c, t, mode) {
    const card = (r, bg, fg, hex, auto, edit) => `<div class="role" data-edit="${edit}" data-label="${esc(t('role.' + r))}"><div class="role-sw" style="background:var(--${bg});color:var(--${fg})"><b>${esc(t('role.' + r))}</b><span>${hex}${auto === null ? '' : ' · ' + esc(t(auto ? 'role.auto' : 'role.custom'))}</span></div><div class="role-m">${esc(t('role.' + r + '.d'))}</div></div>`;
    const cards = card('brand', 'brand', 'on-brand', c.brand, null, 'role:brand') +
      ['primary', 'secondary', 'accent'].map((r) => card(r, r, 'on-' + r, c[r], g.roles[r].auto, 'role:' + r)).join('') +
      card('neutral', 'ink', 'ink-inverse', c.ink, edited(s, mode, 'ink') ? false : null, 'tok:ink');
    const mix = `<div class="mix" role="img" aria-label="${esc(t('mix.title'))}"><i data-edit="tok:surface-100" data-label="surface-100" style="flex:60;background:var(--surface-100);color:var(--ink)">60% ${esc(t('role.neutral'))}</i><i data-edit="role:primary" data-label="${esc(t('role.primary'))}" style="flex:30;background:var(--primary);color:var(--on-primary)">30% ${esc(t('role.primary'))}</i><i data-edit="role:accent" data-label="${esc(t('role.accent'))}" style="flex:10;background:var(--accent);color:var(--on-accent)">10%</i></div>`;
    return sec('roles', t, `<div class="roles">${cards}</div><p class="grp-t">${esc(t('mix.title'))}</p>${mix}`);
  },
  palette(g, s, c, t, mode) {
    const groups = [
      ['pal.neutral', ['surface-0', 'surface-100', 'surface-200', 'line', 'line-strong', 'ink-muted', 'ink']],
      ['pal.roles', ['brand', 'primary', 'primary-text', 'primary-soft', 'secondary', 'secondary-text', 'secondary-soft', 'accent', 'accent-text', 'accent-soft']],
      ['pal.status', ['info', 'info-soft', 'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'focus']],
      ['pal.chart', ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6']]
    ];
    return sec('palette', t, groups.map(([k, keys]) => `<p class="grp-t">${esc(t(k))}</p><div class="swatches">${keys.map((x) => `<div class="sw" data-edit="tok:${x}" data-label="${x}"><i style="background:var(--${x})"></i><b>${x}${edited(s, mode, x) ? `<span class="sw-ed">${esc(t('pal.edited'))}</span>` : ''}</b><code>${c[x]}</code></div>`).join('')}</div>`).join(''));
  },
  specs(g, s, c, t) {
    const rows = [['brand', 'role.brand'], ['primary', 'role.primary'], ['secondary', 'role.secondary'], ['accent', 'role.accent'], ['ink', 'role.neutral'], ['surface-0', 'spec.surface']].map(([k, lab]) => {
      const hex = g.L[k], [r, gg, b] = E.rgb255(hex), [cc, m, y, kk] = E.toCmyk(hex), [h, sat, l] = E.toHsl(hex);
      return `<tr><td><i style="background:${hex}"></i>${esc(t(lab))}</td><td>${hex.toUpperCase()}</td><td>${r} ${gg} ${b}</td><td>${cc} ${m} ${y} ${kk}</td><td>${h}° ${sat}% ${l}%</td><td>${E.contrast(hex, '#ffffff').toFixed(2)}</td></tr>`;
    }).join('');
    return sec('specs', t, `<div class="spec-wrap"><table class="spec"><thead><tr><th>${esc(t('spec.colour'))}</th><th>HEX</th><th>RGB</th><th>CMYK</th><th>HSL</th><th>${esc(t('spec.white'))}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="sec-d" style="margin-top:var(--space-3)">${esc(t('spec.note'))}</p>`);
  },
  typography(g, s, c, t) {
    const p = s.prefix;
    const spec = (fam, name) => `<div class="stack" style="gap:var(--space-1)"><div style="font-family:var(--font-${fam});font-size:64px;line-height:1;font-weight:${fam === 'heading' ? s.hWeight : 400}">Aa</div><b style="font-size:14px">${esc(name)}</b><small style="color:var(--ink-muted);font-size:12px">${esc(t('type.' + fam))}</small></div>`;
    const rows = g.type.map((x) => `<div class="ty"><small>${x.name}<br>${x.size}/${x.lh} · ${x.w}</small><div class="${p}-text-${x.name}" style="font-family:var(--font-${x.fam})">${esc(x.name === 'display' ? s.name : t('sm.type.' + x.name))}</div></div>`).join('');
    return sec('typography', t, `<div class="rowx" style="gap:var(--space-8);margin-bottom:var(--space-6)">${spec('heading', s.heading)}${spec('body', s.body)}${spec('mono', s.mono)}</div><div class="types">${rows}</div>`);
  },
  components(g, s, c, t) {
    const p = s.prefix;
    const alert = (k) => `<div class="${p}-alert ${p}-alert-${k}" role="${k === 'danger' ? 'alert' : 'status'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><div><p class="${p}-alert-title">${esc(t('sm.alert.' + k))}</p><p class="${p}-alert-body">${esc(t('sm.alert.' + k + '.d'))}</p></div></div>`;
    const tab = (i) => `<button class="${p}-tab" role="tab" aria-selected="${i === 1}" data-panel="${esc(t('sm.tab' + i + '.d'))}">${esc(t('sm.tab' + i))}</button>`;
    const badges = [['', 'sm.b.draft'], ['primary', 'sm.b.new'], ['accent', 'sm.b.promo'], ['info', 'sm.b.building'], ['success', 'sm.b.live'], ['warning', 'sm.b.expiring'], ['danger', 'sm.b.failed']]
      .map(([k, l]) => `<span class="${p}-badge${k ? ` ${p}-badge-${k}` : ''}${['info', 'success', 'warning', 'danger'].includes(k) ? ` ${p}-badge-dot` : ''}">${esc(t(l))}</span>`).join('');
    return sec('components', t, `<div class="two">
<div class="stack">
<div class="rowx"><button class="${p}-btn ${p}-btn-primary">${esc(t('sm.create'))}</button><button class="${p}-btn ${p}-btn-secondary">${esc(t('sm.secondary'))}</button><button class="${p}-btn ${p}-btn-accent">${esc(t('sm.accent'))}</button></div>
<div class="rowx"><button class="${p}-btn ${p}-btn-outline">${esc(t('sm.cancel'))}</button><button class="${p}-btn ${p}-btn-ghost">${esc(t('sm.log'))}</button><button class="${p}-btn ${p}-btn-danger">${esc(t('sm.delete'))}</button><button class="${p}-btn ${p}-btn-primary" disabled>${esc(t('sm.disabled'))}</button></div>
<div class="rowx"><button class="${p}-btn ${p}-btn-primary ${p}-btn-sm">${esc(t('sm.small'))}</button><button class="${p}-btn ${p}-btn-primary ${p}-btn-lg">${esc(t('sm.large'))}</button></div>
<div class="${p}-field"><label class="${p}-label" for="pv-a">${esc(t('sm.f.name'))}</label><input class="${p}-input" id="pv-a" placeholder="${esc(t('sm.f.name.ph'))}"><span class="${p}-hint">${esc(t('sm.f.name.h'))}</span></div>
<div class="${p}-field"><label class="${p}-label" for="pv-b">${esc(t('sm.f.email'))}</label><input class="${p}-input" id="pv-b" value="hello@" aria-invalid="true"><span class="${p}-error">${esc(t('sm.f.email.e'))}</span></div>
<div class="${p}-field"><label class="${p}-label" for="pv-c">${esc(t('sm.f.plan'))}</label><select class="${p}-input ${p}-select" id="pv-c"><option>${esc(t('sm.f.plan1'))}</option><option>${esc(t('sm.f.plan2'))}</option></select></div>
<label class="${p}-check"><input type="checkbox" checked><span class="${p}-check-box"></span>${esc(t('sm.check'))}</label>
<label class="${p}-switch-wrap"><button type="button" role="switch" class="${p}-switch" aria-checked="true" data-sw></button>${esc(t('sm.switch'))}</label>
<div class="rowx">${badges}</div>
</div>
<div class="stack">
${['info', 'success', 'warning', 'danger'].map(alert).join('')}
<div data-tabs><div class="${p}-tabs-list" role="tablist">${tab(1)}${tab(2)}${tab(3)}</div><div class="${p}-tab-panel" role="tabpanel">${esc(t('sm.tab1.d'))}</div></div>
</div>
</div>
<div class="two" style="margin-top:var(--space-6)">
${card(p, t)}
<div class="stage"><div class="${p}-dialog" role="dialog" aria-labelledby="pv-dt"><h2 class="${p}-dialog-title" id="pv-dt">${esc(t('sm.dlg'))}</h2><p class="${p}-dialog-desc">${esc(t('sm.dlg.d'))}</p><div class="${p}-dialog-footer"><button class="${p}-btn ${p}-btn-outline">${esc(t('sm.cancel'))}</button><button class="${p}-btn ${p}-btn-danger">${esc(t('sm.delete'))}</button></div></div></div>
</div>`);
  },
  library(g, s, c, t) {
    const html = TPL.LIBRARY_HTML[t('ui.lang')] || TPL.LIBRARY_HTML.en;
    return sec('library', t, fillLogos(html, s).replace(/\bpt-/g, s.prefix + '-'));
  },
  gallery(g, s, c, t) {
    const all = TPL.GALLERY_HTML || {}, html = all[t('ui.lang')] || all.en || '';
    return sec('gallery', t, `<div class="gal">${fillLogos(html, s).replace(/\bpt-/g, s.prefix + '-')}</div>`);
  },
  app(g, s, c, t) {
    const p = s.prefix;
    const nav = [1, 2, 3, 4].map((i) => `<div class="am-nav${i === 1 ? ' on' : ''}">${esc(t('sm.nav' + i))}</div>`).join('');
    const kpi = (i, v, d, k) => `<div class="kpi"><small>${esc(t('sm.kpi' + i))}</small><b>${v}</b><span class="${p}-badge ${p}-badge-${k}">${d}</span></div>`;
    return sec('app', t, `<div class="am"><div class="am-side"><div class="am-logo">${s.logo ? brandLogo(s, 'full', 28) : `<span class="mono-m">${esc(initial(s.name))}</span>${esc(s.name)}`}</div>${nav}</div>
<div class="am-main"><div class="am-head"><h3>${esc(t('sm.nav1'))}</h3><div class="rowx"><button class="${p}-btn ${p}-btn-outline ${p}-btn-sm">${esc(t('sm.export'))}</button><button class="${p}-btn ${p}-btn-primary ${p}-btn-sm">${esc(t('sm.create'))}</button></div></div>
<div class="kpis">${kpi(1, '$48,210', '+12.4%', 'success')}${kpi(2, '3,982', '+4.1%', 'success')}${kpi(3, '2.8%', '−0.3%', 'danger')}</div>
${R.charts.bars(t, 4)}
${card(p, t)}
</div></div>`);
  },
  identity(g, s, c, t) {
    const n = esc(s.name), m = esc(initial(s.name));
    const tile = (bg, mk, mkfg, fg, border) => `<div class="idt" style="background:var(--${bg});${border ? '' : 'border-color:transparent'}"><div class="wm"><span class="mk" style="background:var(--${mk});color:var(--${mkfg})">${m}</span><span class="nm" style="color:var(--${fg})">${n}</span></div></div>`;
    return sec('identity', t, `<div class="ids">
${tile('surface-0', 'brand', 'on-brand', 'ink', true)}
${tile('brand', 'surface-0', 'ink', 'on-brand')}
${tile('ink', 'brand', 'on-brand', 'ink-inverse')}
<div class="idt" style="background:var(--surface-100)"><div class="rowx" style="gap:var(--space-6)"><span class="wm"><span class="mk" style="background:var(--brand);color:var(--on-brand);width:88px;height:88px;font-size:44px">${m}</span></span><span class="wm"><span class="mk" style="background:var(--surface-0);color:var(--brand);border:2px solid var(--brand);width:56px;height:56px">${m}</span></span><span class="wm"><span class="mk" style="background:var(--accent);color:var(--on-accent);border-radius:50%;width:40px;height:40px;font-size:18px">${m}</span></span></div></div>
</div>
<p class="grp-t">${esc(t('id.rules'))}</p>
<ul class="sec-d" style="margin:0;padding-left:1.2em;display:grid;gap:4px"><li>${esc(t('id.r1'))}</li><li>${esc(t('id.r2'))}</li><li>${esc(t('id.r3'))}</li></ul>`);
  },
  stationery(g, s, c, t) {
    const n = esc(s.name), m = esc(initial(s.name)), dom = esc(s.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand') + '.com';
    return sec('stationery', t, `<div class="station">
<div class="cards">
<div class="bc" style="background:var(--brand);color:var(--on-brand);border-color:transparent;justify-content:center;align-items:center"><div class="wm"><span class="mk" style="background:var(--on-brand);color:var(--brand)">${m}</span><span class="nm" style="color:var(--on-brand);font-size:28px">${n}</span></div></div>
<div class="bc" style="background:#ffffff;color:#1a1a1a"><div><div class="who">${esc(t('sm.person'))}</div><small style="color:${g.L['primary-text']}">${esc(t('sm.title'))}</small></div><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:8px"><small>+1 555 0100<br>${esc(t('sm.mail'))}@${dom}<br>${dom}</small><span class="mk" style="width:28px;height:28px;border-radius:6px;display:grid;place-items:center;background:var(--brand);color:var(--on-brand);font-family:var(--font-heading);font-weight:800;font-size:14px">${m}</span></div></div>
</div>
<div class="letter"><div class="lh"><div class="wm" style="gap:8px"><span class="mk" style="width:26px;height:26px;font-size:13px;border-radius:6px;background:var(--brand);color:var(--on-brand)">${m}</span><span class="nm" style="font-size:16px;color:#1a1a1a">${n}</span></div><span style="color:#777">${dom}</span></div>
<p style="color:#777">${esc(t('sm.date'))}</p><p style="color:#1a1a1a;font-weight:600">${esc(t('sm.dear'))}</p><p>${esc(t('sm.letter'))}</p>
<div class="ln"></div><div class="ln" style="width:92%"></div><div class="ln" style="width:96%"></div><div class="ln" style="width:70%"></div>
<p style="color:#1a1a1a">${esc(t('sm.regards'))}<br><b>${esc(t('sm.person'))}</b></p>
<div class="ft"><span>${n}</span><span>${esc(t('sm.address'))}</span></div></div>
</div>`);
  },
  social(g, s, c, t) {
    const p = s.prefix, n = esc(s.name);
    const bars = [40, 62, 48, 80, 66, 92].map((h, i) => `<i style="height:${h}%;background:var(--chart-${i % 3 + 1})"></i>`).join('');
    return sec('social', t, `<div class="socials">
<div class="post" style="background:var(--primary);color:var(--on-primary)"><span class="blob" style="background:var(--accent)"></span><span class="tag" style="background:var(--on-primary);color:var(--primary)">${esc(t('sm.b.new'))}</span><div style="position:relative"><p class="hd">${esc(t('sm.launch'))}</p><p style="margin:8px 0 0;font-size:13px;opacity:.9">${n} · ${esc(t('sm.launch.d'))}</p></div></div>
<div class="banners">
<div class="banner" style="background:var(--secondary);color:var(--on-secondary)"><p class="hd">${esc(t('sm.banner'))}</p><span class="${p}-btn ${p}-btn-sm" style="background:var(--on-secondary);color:var(--secondary)">${esc(t('sm.more'))}</span></div>
<div class="story"><div><p class="hd" style="font-size:clamp(18px,2.4vw,28px)">+38%</p><p style="margin:6px 0 0;font-size:13px;color:var(--ink-muted)">${esc(t('sm.stat'))}</p></div><div class="bars2" aria-hidden="true">${bars}</div></div>
</div>
</div>`);
  },
  slide(g, s, c, t) {
    const n = esc(s.name);
    const col = (i, v) => `<div><b style="color:var(--chart-${i})">${v}</b><span>${esc(t('sm.kpi' + i))}</span></div>`;
    return sec('slide', t, `<div class="slides">
<div class="slide" style="background:var(--primary);color:var(--on-primary);border-color:transparent"><small style="font-weight:700;letter-spacing:.08em;text-transform:uppercase">${n}</small><div><p class="hd">${esc(t('sm.deck'))}</p><small style="opacity:.85">${esc(t('sm.deck.d'))}</small></div><span style="position:absolute;right:6%;top:12%;width:18%;aspect-ratio:1;border-radius:50%;background:var(--accent)"></span></div>
<div class="slide" style="background:var(--surface-0);color:var(--ink)"><small style="color:var(--primary-text);font-weight:700">02</small><p class="hd" style="font-size:clamp(16px,2.2vw,26px)">${esc(t('sm.results'))}</p><div class="cols">${col(1, '$48k')}${col(2, '3,982')}${col(3, '2.8%')}</div></div>
</div>`);
  },
  charts(g, s, c, t) {
    const pts = [[12, 20, 18, 30, 26, 38, 44], [8, 12, 16, 14, 22, 24, 30], [4, 8, 6, 10, 9, 14, 18]];
    const W = 320, H = 150, line = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${(i * W / 6).toFixed(1)},${(H - v * 3).toFixed(1)}`).join(' ');
    const svg = `<svg class="linec" viewBox="0 -6 ${W} ${H + 12}" preserveAspectRatio="none" role="img" aria-label="${esc(t('ch.trend'))}">${[0, 1, 2, 3].map((i) => `<line x1="0" x2="${W}" y1="${i * 50}" y2="${i * 50}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}${pts.map((a, i) => `<path d="${line(a)}" fill="none" stroke="var(--chart-${i + 1})" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
    const share = [30, 22, 18, 12, 10, 8];
    let acc = 0;
    const cg = share.map((v, i) => { const a = acc; acc += v; return `var(--chart-${i + 1}) ${a}% ${acc}%`; }).join(',');
    const legend = (k) => `<div class="legend">${Array.from({length: k}, (_, i) => `<span><i style="background:var(--chart-${i + 1})"></i>${esc(t('ch.s' + (i + 1)))}</span>`).join('')}</div>`;
    return sec('charts', t, `<div class="charts"><div><p class="grp-t" style="margin-top:0">${esc(t('ch.bars'))}</p>${R.charts.bars(t, 6)}</div>
<div><p class="grp-t" style="margin-top:0">${esc(t('ch.trend'))}</p>${svg}${legend(3)}<div class="rowx" style="margin-top:var(--space-6);gap:var(--space-6)"><div class="donut" style="background:conic-gradient(${cg})" role="img" aria-label="${esc(t('ch.share'))}"></div>${legend(6)}</div></div></div>`);
  },
  shape(g, s, c, t) {
    return sec('shape', t, `<div class="two"><div><p class="grp-t" style="margin-top:0">${esc(t('shape.space'))}</p><div class="scale">${g.space.map((x) => `<div><code>${x.name}</code><code>${x.v}px</code><i style="width:${x.v}px"></i></div>`).join('')}</div></div>
<div><p class="grp-t" style="margin-top:0">${esc(t('shape.radius'))}</p><div class="radii">${g.radius.slice(0, 3).map(([nm, v]) => `<div style="border-radius:${v}px">${v}</div>`).join('')}<div style="border-radius:999px;width:96px;height:40px;place-items:center">pill</div></div>
<p class="grp-t">${esc(t('shape.control'))}</p><div class="rowx">${g.control.map(([nm, v]) => `<span style="display:inline-grid;place-items:center;height:${v}px;padding:0 12px;border:1px dashed var(--line-strong);border-radius:var(--radius-md);font:12px var(--font-mono);color:var(--ink-muted)">${v}px</span>`).join('')}</div></div></div>`);
  }
};
R.charts.bars = (t, k) => {
  const v = [92, 74, 61, 48, 33, 21].slice(0, k), max = v[0];
  return `<div class="hbars">${v.map((x, i) => `<div class="hbar"><span>${esc(t('ch.s' + (i + 1)))}</span><i style="width:${x / max * 100}%;background:var(--chart-${i + 1})"></i><span>${x}k</span></div>`).join('')}</div>`;
};
function card(p, t) {
  const rows = [['#1042', 'success', 'sm.b.live', '$1,280'], ['#1041', 'warning', 'sm.b.expiring', '$640'], ['#1040', 'danger', 'sm.b.failed', '$95']]
    .map((r) => `<tr><td class="${p}-mono">${r[0]}</td><td><span class="${p}-badge ${p}-badge-${r[1]} ${p}-badge-dot">${esc(t(r[2]))}</span></td><td class="${p}-right ${p}-mono">${r[3]}</td></tr>`).join('');
  return `<div class="${p}-card"><h3 class="${p}-card-title">${esc(t('sm.card'))}</h3><p class="${p}-card-desc">${esc(t('sm.card.d'))}</p><div class="${p}-table-wrap"><table class="${p}-table"><thead><tr><th>${esc(t('sm.th1'))}</th><th>${esc(t('sm.th2'))}</th><th class="${p}-right">${esc(t('sm.th3'))}</th></tr></thead><tbody>${rows}</tbody></table></div><div class="${p}-card-footer"><button class="${p}-btn ${p}-btn-ghost">${esc(t('sm.all'))}</button><button class="${p}-btn ${p}-btn-primary">${esc(t('sm.view'))}</button></div></div>`;
}

/** Each chosen module's markup, in the order of E.MODULES: [{id, html}]. Lets the builder re-render only the modules that changed. */
function parts(g, s, modules, t, mode) {
  const c = mode === 'dark' ? g.D : g.L;
  return E.MODULES.filter((m) => modules.includes(m)).map((m) => ({id: m, html: R[m](g, s, c, t, mode)}));
}
const empty = (t) => `<p class="sec-d">${esc(t('mod.empty'))}</p>`;
/** The sheet body for the chosen modules, in the order of E.MODULES. */
function render(g, s, modules, t, mode) {
  const body = parts(g, s, modules, t, mode).map((p) => p.html).join('\n');
  return `<div class="sheet ${s.prefix}-root">${body || empty(t)}</div>`;
}

/** Small script that makes the sample switch and tabs respond, and makes in-page links scroll instead of navigating. */
const SHEET_JS = `document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();var id=a.getAttribute('href').slice(1),el=id&&document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}var s=e.target.closest('[data-sw]');if(s){s.setAttribute('aria-checked',s.getAttribute('aria-checked')==='true'?'false':'true');}var t=e.target.closest('[role=tab][data-panel]');if(t){var w=t.closest('[data-tabs]');w.querySelectorAll('[role=tab]').forEach(function(b){b.setAttribute('aria-selected',b===t?'true':'false');});w.querySelector('[role=tabpanel]').textContent=t.getAttribute('data-panel');}});`;

function fontsHref(s) {
  const all = [...E.FONTS, ...E.MONOS, ...E.CJKS].filter((f) => f.n);
  const fams = [...new Set([s.heading, s.body, s.mono, s.cjk].filter(Boolean))];
  return 'https://fonts.googleapis.com/css2?' + fams.map((f) => { const d = all.find((x) => x.n === f); return 'family=' + f.replace(/ /g, '+') + ':wght@' + (d ? d.w : '400;700'); }).join('&') + '&display=swap';
}

/** CSS the sheet needs: tokens (both themes), components and sheet layout. */
const staticCss = (s) => E.compCss(s) + TPL.SHEET_CSS + (TPL.GALLERY_CSS ? TPL.GALLERY_CSS + '\n' : '');
const css = (g, s) => E.tokensCss(g, s) + staticCss(s);

/** A standalone brand-guidelines page with a light/dark switch. */
function doc(g, s, modules, t, lang) {
  return `<!doctype html>
<html lang="${esc(lang || 'en')}" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(s.name)} · ${esc(t('doc.title'))}</title>
<link rel="stylesheet" href="${fontsHref(s)}">
<style>
body{margin:0;background:var(--surface-0)}
.doc-top{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 24px;background:var(--surface-100);border-bottom:1px solid var(--line);font-family:var(--font-body);color:var(--ink)}
.doc-top b{font-family:var(--font-heading)}
${css(g, s)}
</style>
</head>
<body class="${s.prefix}-root">
<div class="doc-top"><b>${esc(s.name)} · ${esc(t('doc.title'))}</b><button class="${s.prefix}-btn ${s.prefix}-btn-outline ${s.prefix}-btn-sm" type="button" onclick="var h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'">${esc(t('theme.light'))} / ${esc(t('theme.dark'))}</button></div>
${render(g, s, modules, t, 'light')}
<script>${SHEET_JS}<\/script>
</body>
</html>
`;
}

const api = {render, parts, empty, doc, css, staticCss, fontsHref, SHEET_JS, esc, initial};
if (node) module.exports = api; else root.DSSheet = api;
})(this);
