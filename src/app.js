/* UI: controls, live proof sheet, contrast view, exports. */
{
'use strict';
const {FONTS, MONOS, CJKS, PRESETS, KEYS, clean, generate, cssVars, flatVars, tokensCss, compCss, tokensJson, tailwind, pairs, readme} = window.DSEngine;
const TPL = window.DSTemplates;
/* ---------- proof sheet markup ---------- */
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const ICON = {info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', success: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>', warning: '<path d="M12 3.5L21.5 20h-19z"/><path d="M12 9v4M12 16h.01"/>', danger: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'};
function sheet(g, s, mode) {
  const p = s.prefix, c = mode === 'dark' ? g.D : g.L, n = esc(s.name);
  const sw = ['brand', 'brand-text', 'brand-soft', 'on-brand', 'ink', 'ink-muted', 'surface-0', 'surface-100', 'surface-200', 'line', 'line-strong', 'info', 'success', 'warning', 'danger', 'focus']
    .map(k => `<div class="sw"><i style="background:var(--${k})"></i><b>${k}</b><code>${c[k]}</code></div>`).join('');
  const sample = {display: n, 'heading-1': '部署設定', 'heading-2': '環境變數', 'heading-3': 'paultech-web', body: '每個尺寸都來自 token，對齊勝過裝飾。The quick brown fox.', 'body-sm': '最後部署 12 分鐘前 · Production', label: 'API 金鑰', code: 'v2.4.1 · 128ms · a9f3c2e'};
  const types = g.type.map(t => `<div class="ty"><small>${t.name}<br>${t.size}/${t.lh} · ${t.w}</small><div class="${p}-text-${t.name}" style="font-family:var(--font-${t.fam})">${sample[t.name]}</div></div>`).join('');
  const rows = [['v2.4.1', 'main', 'success', '成功', 128], ['v2.4.0-rc.2', 'feat/billing', 'danger', '失敗', 37], ['v2.3.9', 'main', 'warning', '緩慢', 212]]
    .map(r => `<tr><td class="${p}-mono">${r[0]}</td><td>${r[1]}</td><td><span class="${p}-badge ${p}-badge-${r[2]} ${p}-badge-dot">${r[3]}</span></td><td class="${p}-right ${p}-mono">${r[4]}</td></tr>`).join('');
  const alert = (t, title, body) => `<div class="${p}-alert ${p}-alert-${t}" role="${t === 'danger' ? 'alert' : 'status'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg><div><p class="${p}-alert-title">${title}</p><p class="${p}-alert-body">${body}</p></div></div>`;
  return `<div class="sheet ${p}-root">
<section class="hero"><div><h1>${n}</h1><p>一套由 token 驅動的設計系統：${esc(s.heading)} 標題、${esc(s.body)} 內文、${s.radius}px 圓角。</p></div><div class="blocks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></section>
<section><h2 class="sec">色彩</h2><div class="swatches">${sw}</div></section>
<section><h2 class="sec">字級</h2><div class="types">${types}</div></section>
<section><h2 class="sec">元件</h2>
<div class="two">
<div class="stack">
<div class="rowx"><button class="${p}-btn ${p}-btn-primary">建立專案</button><button class="${p}-btn ${p}-btn-secondary">取消</button><button class="${p}-btn ${p}-btn-ghost">查看紀錄</button><button class="${p}-btn ${p}-btn-danger">刪除</button></div>
<div class="rowx"><button class="${p}-btn ${p}-btn-primary ${p}-btn-sm">小尺寸</button><button class="${p}-btn ${p}-btn-primary ${p}-btn-lg">大尺寸</button><button class="${p}-btn ${p}-btn-secondary" disabled>停用</button></div>
<div class="${p}-field"><label class="${p}-label" for="pv-a">專案名稱</label><input class="${p}-input" id="pv-a" placeholder="paultech-web"><span class="${p}-hint">只能使用小寫英文、數字與 -</span></div>
<div class="${p}-field"><label class="${p}-label" for="pv-b">API 金鑰</label><input class="${p}-input" id="pv-b" value="pt_live_83a…" aria-invalid="true"><span class="${p}-error">金鑰已過期。到設定重新產生一組。</span></div>
<div class="${p}-field"><label class="${p}-label" for="pv-c">部署區域</label><select class="${p}-input ${p}-select" id="pv-c"><option>台北 (asia-east1)</option><option>東京 (asia-northeast1)</option></select></div>
<label class="${p}-check"><input type="checkbox" checked><span class="${p}-check-box"></span>部署結果寄 Email 通知</label>
<label class="${p}-switch-wrap"><button type="button" role="switch" class="${p}-switch" aria-checked="true" data-sw></button>自動套用安全更新</label>
<div class="rowx"><span class="${p}-badge">草稿</span><span class="${p}-badge ${p}-badge-brand">新功能</span><span class="${p}-badge ${p}-badge-info ${p}-badge-dot">建置中</span><span class="${p}-badge ${p}-badge-success ${p}-badge-dot">運作中</span><span class="${p}-badge ${p}-badge-warning ${p}-badge-dot">即將到期</span><span class="${p}-badge ${p}-badge-danger ${p}-badge-dot">失敗</span></div>
</div>
<div class="stack">
${alert('info', '新版本可用', 'v2.5 加入了環境變數群組。')}${alert('success', '部署完成', 'paultech-web 已上線。')}${alert('warning', '憑證 7 天後到期', '到設定更新 SSL 憑證。')}${alert('danger', '建置失敗', 'npm install 失敗，查看紀錄找出原因。')}
<div data-tabs><div class="${p}-tabs-list" role="tablist"><button class="${p}-tab" role="tab" aria-selected="true" data-panel="總覽：專案狀態、最近部署與流量摘要。">總覽</button><button class="${p}-tab" role="tab" aria-selected="false" data-panel="部署：所有部署紀錄，最新的在最上面。">部署</button><button class="${p}-tab" role="tab" aria-selected="false" data-panel="設定：網域、環境變數與通知。">設定</button></div><div class="${p}-tab-panel" role="tabpanel">總覽：專案狀態、最近部署與流量摘要。</div></div>
</div>
</div>
</section>
<section class="two">
<div class="${p}-card"><h3 class="${p}-card-title">最近部署</h3><p class="${p}-card-desc">Production · 3 筆</p><div class="${p}-table-wrap"><table class="${p}-table"><thead><tr><th>版本</th><th>分支</th><th>狀態</th><th class="${p}-right">耗時 (s)</th></tr></thead><tbody>${rows}</tbody></table></div><div class="${p}-card-footer"><button class="${p}-btn ${p}-btn-ghost">全部紀錄</button><button class="${p}-btn ${p}-btn-primary">重新部署</button></div></div>
<div class="stage"><div class="${p}-dialog" role="dialog" aria-labelledby="pv-dt"><h2 class="${p}-dialog-title" id="pv-dt">刪除 paultech-web？</h2><p class="${p}-dialog-desc">專案、部署紀錄與環境變數都會永久刪除，無法復原。</p><div class="${p}-dialog-footer"><button class="${p}-btn ${p}-btn-secondary">取消</button><button class="${p}-btn ${p}-btn-danger">永久刪除</button></div></div></div>
</section>
<section class="two">
<div><h2 class="sec">間距</h2><div class="scale">${g.space.map(x => `<div><code>${x.name}</code><code>${x.v}px</code><i style="width:${x.v}px"></i></div>`).join('')}</div></div>
<div><h2 class="sec">圓角</h2><div class="radii">${g.radius.slice(0, 3).map(([nm, v]) => `<div style="border-radius:${v}px">${v}</div>`).join('')}<div style="border-radius:999px;width:96px;height:40px;place-items:center">pill</div></div></div>
</section>
</div>`;
}
const SHEET_JS = `document.addEventListener('click',function(e){var s=e.target.closest('[data-sw]');if(s){s.setAttribute('aria-checked',s.getAttribute('aria-checked')==='true'?'false':'true');}var t=e.target.closest('[role=tab][data-panel]');if(t){var w=t.closest('[data-tabs]');w.querySelectorAll('[role=tab]').forEach(function(b){b.setAttribute('aria-selected',b===t?'true':'false');});w.querySelector('[role=tabpanel]').textContent=t.getAttribute('data-panel');}});`;
function fontsHref(s) {
  const all = [...FONTS, ...MONOS, ...CJKS].filter(f => f.n);
  const fams = [...new Set([s.heading, s.body, s.mono, s.cjk].filter(Boolean))];
  return 'https://fonts.googleapis.com/css2?' + fams.map(f => { const d = all.find(x => x.n === f); return 'family=' + f.replace(/ /g, '+') + ':wght@' + (d ? d.w : '400;700'); }).join('&') + '&display=swap';
}
function previewHtml(g, s) {
  return `<!doctype html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(s.name)} — 樣張</title>
<link rel="stylesheet" href="${fontsHref(s)}">
<link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="components.css">
<style>body{margin:0}${TPL.SHEET_CSS}</style>
</head>
<body>
${sheet(g, s, 'light')}
<script>${SHEET_JS}<\/script>
</body>
</html>
`;
}

/* ---------- state ---------- */
let saved = null;
try { saved = JSON.parse(localStorage.getItem('dsb-state') || 'null'); } catch (e) {}
const hot = window.claude && window.claude.hot;
let S = clean((hot && hot.data && hot.data.S) || saved || PRESETS.paultech);
let view = 'preview', mode = 'light', file = 'tokens.json', hist = [], lastPush = 0, G = generate(S);
if (hot && hot.snapshot) hot.snapshot(() => ({S}));

const $ = id => document.getElementById(id);
const fill = (sel, list) => { sel.innerHTML = list.map(f => `<option value="${esc(f.n)}">${f.n ? esc(f.n) : '不指定'}</option>`).join(''); };
fill($('f-heading'), FONTS); fill($('f-body'), FONTS); fill($('f-mono'), MONOS); fill($('f-cjk'), CJKS);
$('presets').innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button class="pre" type="button" data-pre="${k}" aria-pressed="false"><i style="background:${p.brand}"></i>${p.label}</button>`).join('');

function set(patch, commit) {
  const now = Date.now();
  if (commit !== false && now - lastPush > 700) { hist.push(S); if (hist.length > 60) hist.shift(); }
  lastPush = now;
  S = clean({...S, ...patch}); G = generate(S);
  try { localStorage.setItem('dsb-state', JSON.stringify(S)); } catch (e) {}
  syncControls(); render();
}
function syncControls() {
  const a = document.activeElement;
  if (a !== $('f-name')) $('f-name').value = S.name;
  if (a !== $('f-prefix')) $('f-prefix').value = S.prefix;
  $('o-prefix').textContent = '.' + S.prefix + '-btn';
  $('f-brand').value = S.brand; if (a !== $('f-brandhex')) $('f-brandhex').value = S.brand;
  $('f-cb').checked = S.cb; $('f-heading').value = S.heading; $('f-body').value = S.body; $('f-mono').value = S.mono; $('f-cjk').value = S.cjk;
  $('f-ratio').value = String(S.ratio); $('f-radius').value = S.radius; $('o-radius').textContent = S.radius + 'px';
  document.querySelectorAll('.seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(String(S[sg.dataset.k]) === b.dataset.val))));
  document.querySelectorAll('[data-pre]').forEach(b => { const p = PRESETS[b.dataset.pre]; b.setAttribute('aria-pressed', String(KEYS.every(k => k === 'name' || k === 'prefix' || String(p[k]) === String(S[k])))); });
  $('undo').disabled = !hist.length;
}

/* ---------- views ---------- */
function applyPreviewStyle() {
  $('pvstyle').textContent = `.pv{${cssVars(G, mode).join('')}${flatVars(G, S).join('')}}\n` + compCss(S) + TPL.SHEET_CSS + `\n${G.type.map(t => `.${S.prefix}-text-${t.name}{font-size:${t.size}px;line-height:${t.lh}px;font-weight:${t.w};${t.ls ? `letter-spacing:${t.ls};` : ''}}`).join('\n')}`;
  const href = fontsHref(S); if ($('pvfonts').getAttribute('href') !== href) $('pvfonts').setAttribute('href', href);
}
function render() {
  applyPreviewStyle();
  const v = $('view'); $('main').dataset.v = view;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.v === view)));
  if (view === 'settings') return;
  if (view === 'preview') {
    const strip = ['brand', 'brand-text', 'brand-soft', 'ink', 'surface-100', 'info', 'success', 'warning', 'danger'].map(k => `<i style="background:${(mode === 'dark' ? G.D : G.L)[k]}"></i>`).join('');
    v.innerHTML = `<div class="pvbar"><div class="seg" role="group" aria-label="預覽主題"><button type="button" data-mode="light" aria-pressed="${mode === 'light'}">亮</button><button type="button" data-mode="dark" aria-pressed="${mode === 'dark'}">暗</button></div><div class="strip" aria-hidden="true">${strip}</div></div><div class="pvwrap"><div class="pv" data-theme="${mode}" style="color-scheme:${mode}">${sheet(G, S, mode)}</div></div>`;
  } else {
    if (view === 'contrast') {
      const ps = pairs(G), bad = ps.filter(p => p.l < p.min || p.d < p.min).length;
      const cell = (fg, bg, r, min) => `<td class="num"><span class="pair" style="background:${bg};color:${fg}">Aa</span>${r.toFixed(2)} <span class="${r >= min ? 'pass' : 'fail'}">${r >= min ? '通過' : '未達'}</span></td>`;
      v.innerHTML = `<div class="panel"><h2>${bad ? `${bad} 組配色未達標準` : '所有配色都達到 WCAG AA'}</h2><p>建構器會自動調整文字色的明度來達標；只有品牌色本身太接近中間調時，主要按鈕的文字才可能不夠清楚。換一個更深或更亮的品牌色就能解決。</p>
      <div class="scroll"><table class="ct stk"><thead><tr><th>用途</th><th>組合</th><th>亮色</th><th>暗色</th><th>標準</th></tr></thead><tbody>${ps.map(p => `<tr><td>${p.label}</td><td class="mono" style="font-size:12.5px">${p.fg} / ${p.bg}</td>${cell(G.L[p.fg], G.L[p.bg], p.l, p.min)}${cell(G.D[p.fg], G.D[p.bg], p.d, p.min)}<td class="num">${p.min}:1</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (view === 'export') {
      v.innerHTML = `<div class="panel"><h2>匯出 ${esc(S.name)}</h2><p>ZIP 包含所有檔案，可以直接放進專案；tokens.json 與 @paultech/ui 的格式相同，換掉 repo 裡的檔案就能重新建置。</p>
      <div class="zipcard"><div><strong>完整套件</strong><ul><li>tokens.css</li><li>components.css</li><li>tokens.json</li><li>tailwind.preset.js</li><li>preview.html</li><li>README.md</li><li>builder-config.json</li></ul></div><button class="btn pri" type="button" data-act="zip">下載 ZIP</button></div>
      <div class="files" role="group" aria-label="檔案">${['tokens.json', 'tokens.css', 'components.css', 'tailwind.preset.js', 'README.md'].map(f => `<button type="button" data-file="${f}" aria-pressed="${f === file}">${f}</button>`).join('')}</div>
      <pre class="code" id="code" tabindex="0"></pre>
      <div class="acts"><button class="btn" type="button" data-act="copy">複製</button><button class="btn" type="button" data-act="dl" id="dlone">下載此檔</button><label class="btn" style="display:inline-flex;align-items:center" for="imp">匯入設定…</label><input type="file" id="imp" accept=".json,application/json" hidden><span class="msg" id="msg" role="status"></span></div></div>`;
    }
  }
  if (view === 'export') {
    const code = $('code'); if (code) code.textContent = fileText(file);
    document.querySelectorAll('[data-file]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.file === file)));
    const one = $('dlone'); if (one) { const okExt = DL === nativeDL || /\.(json|md)$/.test(file); one.disabled = !okExt || !DL; one.title = okExt ? '' : '這個格式請用 ZIP 下載'; }
  }
  const z = !(window.JSZip && DL); $('zipTop').disabled = z; document.querySelectorAll('[data-act=zip]').forEach(b => b.disabled = z);
}
const fileText = f => ({'tokens.json': () => tokensJson(G, S), 'tokens.css': () => tokensCss(G, S), 'components.css': () => compCss(S), 'tailwind.preset.js': () => tailwind(G, S), 'README.md': () => readme(G, S)}[f])();
const say = t => { const m = $('msg'); if (m) m.textContent = t; };

/* ---------- downloads ---------- */
// Inside claude.ai the page asks the viewer through the downloads capability; anywhere else it is a normal browser download.
const nativeDL = {save: async ({filename, data}) => {
  const blob = data instanceof Blob ? data : new Blob([data], {type: /\.json$/.test(filename) ? 'application/json' : 'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return {status: 'saved'};
}};
let DL = nativeDL;
if (window.claude && window.claude.use) (async () => { try { DL = (await window.claude.use('downloads')) || null; } catch (e) { DL = null; } render(); })();
const slug = () => (S.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design-system');
async function save(filename, data) {
  if (!DL) { say('這個檢視不支援下載，請用「複製」。'); return; }
  try { await DL.save({filename, data}); say('已交給瀏覽器下載：' + filename); }
  catch (e) { say(e && e.code === 'declined' ? '已取消下載。' : e && e.code === 'rate_limited' ? '已有一個下載確認視窗，請先處理它。' : '無法下載：' + ((e && e.message) || '未知錯誤')); }
}
async function zip() {
  const z = new window.JSZip(), dir = z.folder(slug());
  dir.file('tokens.css', tokensCss(G, S)); dir.file('components.css', compCss(S)); dir.file('tokens.json', tokensJson(G, S));
  dir.file('tailwind.preset.js', tailwind(G, S)); dir.file('preview.html', previewHtml(G, S)); dir.file('README.md', readme(G, S));
  dir.file('builder-config.json', JSON.stringify({builder: 'paultech-ds-builder', version: 1, settings: S}, null, 2));
  const blob = await z.generateAsync({type: 'blob'});
  if (view !== 'export') { view = 'export'; render(); }
  await save(slug() + '-design-system.zip', blob);
}

/* ---------- events ---------- */
$('f-name').addEventListener('input', e => set({name: e.target.value}));
$('f-prefix').addEventListener('input', e => set({prefix: e.target.value}));
$('f-prefix').addEventListener('blur', () => syncControls());
$('f-brand').addEventListener('input', e => set({brand: e.target.value}));
$('f-brandhex').addEventListener('input', e => { let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) set({brand: v.toLowerCase()}); });
$('f-brandhex').addEventListener('blur', () => syncControls());
$('f-cb').addEventListener('change', e => set({cb: e.target.checked}));
['heading', 'body', 'mono', 'cjk', 'ratio'].forEach(k => $('f-' + k).addEventListener('change', e => set({[k]: e.target.value})));
$('f-radius').addEventListener('input', e => set({radius: e.target.value}));
document.querySelectorAll('.seg[data-k]').forEach(sg => sg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set({[sg.dataset.k]: b.dataset.val}); }));
$('presets').addEventListener('click', e => { const b = e.target.closest('[data-pre]'); if (b) { const {label, ...p} = PRESETS[b.dataset.pre]; lastPush = 0; set(p); } });
$('undo').addEventListener('click', () => { if (!hist.length) return; S = hist.pop(); G = generate(S); try { localStorage.setItem('dsb-state', JSON.stringify(S)); } catch (e) {} syncControls(); render(); });
$('reset').addEventListener('click', () => { const {label, ...p} = PRESETS.paultech; lastPush = 0; set(p); });
$('zipTop').addEventListener('click', zip);
document.querySelector('.tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) { view = t.dataset.v; render(); } });
$('view').addEventListener('click', async e => {
  const m = e.target.closest('[data-mode]'); if (m) { mode = m.dataset.mode; render(); return; }
  const f = e.target.closest('[data-file]'); if (f) { file = f.dataset.file; render(); return; }
  const a = e.target.closest('[data-act]'); if (!a) { const sw = e.target.closest('[data-sw]'); if (sw) sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
    const tb = e.target.closest('[role=tab][data-panel]'); if (tb) { const w = tb.closest('[data-tabs]'); w.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', String(x === tb))); w.querySelector('[role=tabpanel]').textContent = tb.dataset.panel; } return; }
  if (a.dataset.act === 'zip') zip();
  if (a.dataset.act === 'copy') { try { await navigator.clipboard.writeText(fileText(file)); say('已複製 ' + file); } catch (err) { say('無法存取剪貼簿，請手動選取上方程式碼。'); } }
  if (a.dataset.act === 'dl') save((file === 'README.md' ? slug() + '-README.md' : slug() + '-' + file), fileText(file));
});
$('view').addEventListener('change', async e => {
  if (e.target.id !== 'imp' || !e.target.files[0]) return;
  try { const j = JSON.parse(await e.target.files[0].text()); const st = j.settings || (j.meta && j.meta.settings); if (!st) throw new Error('x'); lastPush = 0; set(st); say('已匯入設定。'); }
  catch (err) { say('這個檔案不是建構器的設定（builder-config.json 或建構器產生的 tokens.json）。'); }
  e.target.value = '';
});
syncControls(); render();
}
