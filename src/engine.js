/* Design system engine: colour math, token generation and exports. No DOM access. */
(function (root) {
'use strict';
const TPL = typeof module !== 'undefined' && module.exports ? require('./templates.js') : root.DSTemplates;
/* ---------- data ---------- */
const FONTS = [
  {n:'Schibsted Grotesk',k:'sans',w:'400;500;600;700;800'},{n:'Inter Tight',k:'sans',w:'400;500;600;700;800'},
  {n:'IBM Plex Sans',k:'sans',w:'400;500;600;700'},{n:'DM Sans',k:'sans',w:'400;500;600;700;800'},
  {n:'Manrope',k:'sans',w:'400;500;600;700;800'},{n:'Figtree',k:'sans',w:'400;500;600;700;800'},
  {n:'Space Grotesk',k:'sans',w:'400;500;600;700'},{n:'Noto Sans TC',k:'sans',w:'400;500;700'},
  {n:'Fraunces',k:'serif',w:'400;500;600;700;800'},{n:'Source Serif 4',k:'serif',w:'400;500;600;700;800'},
  {n:'Noto Serif TC',k:'serif',w:'400;500;700'}];
const MONOS = [{n:'JetBrains Mono',w:'400;500'},{n:'IBM Plex Mono',w:'400;500'},{n:'Fira Code',w:'400;500'},{n:'Space Mono',w:'400;700'}];
const CJKS = [{n:'Noto Sans TC',w:'400;500;700'},{n:'Noto Serif TC',w:'400;500;700'},{n:'',w:''}];
const PRESETS = {
  paultech:{label:'PaulTech',name:'PaulTech',prefix:'pt',brand:'#ff5b1f',neutral:'cool',cb:false,heading:'Schibsted Grotesk',body:'Schibsted Grotesk',mono:'JetBrains Mono',cjk:'Noto Sans TC',base:16,ratio:1.25,hWeight:700,density:'default',radius:6},
  harbor:{label:'港灣',name:'Harbor',prefix:'hb',brand:'#0f7c8c',neutral:'cool',cb:false,heading:'IBM Plex Sans',body:'IBM Plex Sans',mono:'IBM Plex Mono',cjk:'Noto Sans TC',base:15,ratio:1.2,hWeight:600,density:'compact',radius:4},
  cobalt:{label:'鈷藍',name:'Cobalt',prefix:'co',brand:'#2f5bea',neutral:'pure',cb:true,heading:'Inter Tight',body:'Inter Tight',mono:'Fira Code',cjk:'Noto Sans TC',base:15,ratio:1.25,hWeight:700,density:'default',radius:8},
  moss:{label:'苔綠',name:'Moss',prefix:'ms',brand:'#3d7a3a',neutral:'warm',cb:false,heading:'Fraunces',body:'DM Sans',mono:'JetBrains Mono',cjk:'Noto Serif TC',base:16,ratio:1.333,hWeight:600,density:'roomy',radius:12},
  berry:{label:'莓紅',name:'Berry',prefix:'br',brand:'#c0265e',neutral:'warm',cb:true,heading:'Manrope',body:'Manrope',mono:'JetBrains Mono',cjk:'Noto Sans TC',base:16,ratio:1.25,hWeight:800,density:'default',radius:16},
  graphite:{label:'石墨',name:'Graphite',prefix:'gr',brand:'#1f2328',neutral:'pure',cb:false,heading:'Space Grotesk',body:'Space Grotesk',mono:'Space Mono',cjk:'Noto Sans TC',base:15,ratio:1.2,hWeight:600,density:'compact',radius:0}
};
const USAGE = {
  'surface-0':'頁面底色。','surface-100':'次層底色：側欄、表頭、停用輸入框。','surface-200':'hover 底色、軌道、Badge neutral 底。',
  'line':'髮絲線：Card 邊框、分隔線。','line-strong':'控制項邊框；在 surface-0 上 ≥3:1。',
  'ink':'主要文字與圖示。','ink-muted':'次要文字、說明、placeholder；所有 surface 上 ≥4.5:1。','ink-inverse':'在 ink 實底上的文字。',
  'brand':'品牌色：主要按鈕底、選中指示、品牌記號。上面的字用 on-brand。','on-brand':'brand 實底上的文字與圖示。',
  'brand-text':'品牌色文字：連結、選中 Tab；在 surface-0 與 brand-soft 上 ≥4.5:1。','brand-soft':'品牌淺底：Badge、選中列。',
  'info':'資訊狀態文字與圖示。','info-soft':'資訊狀態底色。','success':'成功狀態文字與圖示，搭配文字或圖示使用。','success-soft':'成功狀態底色。',
  'warning':'警告狀態文字與圖示。','warning-soft':'警告狀態底色。','danger':'錯誤／破壞性操作文字、圖示、邊框。','danger-soft':'錯誤狀態底色。',
  'focus':'鍵盤 focus ring：2px 實線外推 2px；所有 surface 上 ≥3:1。'
};

/* ---------- color math (OKLCH <-> sRGB, WCAG contrast) ---------- */
const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const delin = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const hexRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const rgbHex = rgb => '#' + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
function toOklch(hex) {
  const [r, g, b] = hexRgb(hex).map(lin);
  const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b), m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b), s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
  const L = 0.2104542553*l + 0.7936177850*m - 0.0040720468*s, A = 1.9779984951*l - 2.4285922050*m + 0.4505937099*s, B = 0.0259040371*l + 0.7827717662*m - 0.8086757660*s;
  let H = Math.atan2(B, A) * 180 / Math.PI; if (H < 0) H += 360;
  return [L, Math.hypot(A, B), H];
}
function linFromOklch(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774*a + 0.2158037573*b) ** 3, m = (L - 0.1055613458*a - 0.0638541728*b) ** 3, s = (L - 0.0894841775*a - 1.2914855480*b) ** 3;
  return [4.0767416621*l - 3.3077115913*m + 0.2309699292*s, -1.2684380046*l + 2.6097574011*m - 0.3413193965*s, -0.0041960863*l - 0.7034186147*m + 1.7076147010*s];
}
const inGamut = v => v.every(x => x >= -1e-4 && x <= 1 + 1e-4);
function ok(L, C, H) {
  L = Math.min(1, Math.max(0, L));
  let c = C;
  if (!inGamut(linFromOklch(L, c, H))) { let lo = 0, hi = c; for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; inGamut(linFromOklch(L, mid, H)) ? lo = mid : hi = mid; } c = lo; }
  return rgbHex(linFromOklch(L, c, H).map(v => delin(Math.min(1, Math.max(0, v)))));
}
const lum = hex => { const [r, g, b] = hexRgb(hex).map(lin); return 0.2126*r + 0.7152*g + 0.0722*b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function solve(H, C, L0, bgs, target, dir) {
  let L = L0;
  for (let i = 0; i < 220; i++) { const hex = ok(L, C, H); if (bgs.every(bg => contrast(hex, bg) >= target)) return hex; L += dir * 0.005; if (L < 0 || L > 1) break; }
  return ok(Math.min(1, Math.max(0, L)), C, H);
}

/* ---------- generator ---------- */
function generate(s) {
  const [bL, bC, bH] = toOklch(s.brand);
  const nh = {pure: 0, cool: 250, warm: 70, brand: bH}[s.neutral];
  const nc = {pure: 0, cool: 0.012, warm: 0.012, brand: 0.016}[s.neutral];
  const N = (L, k = 1) => ok(L, nc * k, nh);
  const L = {}, D = {};
  L['surface-0'] = s.neutral === 'pure' ? '#ffffff' : N(0.993, 0.4); L['surface-100'] = N(0.972); L['surface-200'] = N(0.948);
  L['line'] = N(0.905); L['line-strong'] = solve(nh, nc, 0.68, [L['surface-0'], L['surface-100']], 3.05, -1);
  L['ink'] = N(0.2, 1.4); L['ink-muted'] = solve(nh, nc * 1.6, 0.53, [L['surface-0'], L['surface-100'], L['surface-200']], 4.6, -1); L['ink-inverse'] = L['surface-0'];
  D['surface-0'] = N(0.165); D['surface-100'] = N(0.195); D['surface-200'] = N(0.235);
  D['line'] = N(0.31); D['line-strong'] = solve(nh, nc, 0.48, [D['surface-0'], D['surface-100']], 3.05, 1);
  D['ink'] = N(0.95, 0.6); D['ink-muted'] = solve(nh, nc * 1.6, 0.72, [D['surface-0'], D['surface-100'], D['surface-200']], 4.6, 1); D['ink-inverse'] = L['ink'];
  const pickOn = (bg, dark, light) => contrast(dark, bg) >= contrast(light, bg) ? dark : light;
  L['brand'] = s.brand.toLowerCase();
  L['on-brand'] = pickOn(L['brand'], L['ink'], '#ffffff');
  L['brand-soft'] = ok(0.965, Math.min(bC * 0.25, 0.035), bH);
  L['brand-text'] = solve(bH, bC, Math.min(bL, 0.7), [L['surface-0'], L['brand-soft']], 4.6, -1);
  D['brand'] = bL < 0.64 ? ok(Math.max(bL, 0.7), bC, bH) : L['brand'];
  D['on-brand'] = pickOn(D['brand'], L['ink'], '#ffffff');
  D['brand-soft'] = ok(0.27, Math.min(bC * 0.45, 0.06), bH);
  D['brand-text'] = solve(bH, bC, Math.max(bL, 0.72), [D['surface-0'], D['brand-soft']], 4.6, 1);
  const ST = {info: [262, 0.17], success: [s.cb ? 200 : 150, 0.13], warning: [72, 0.14], danger: [24, 0.19]};
  for (const [k, [h, c]] of Object.entries(ST)) {
    L[k + '-soft'] = ok(0.962, 0.035, h); L[k] = solve(h, c, 0.56, [L['surface-0'], L[k + '-soft']], 4.6, -1);
    D[k + '-soft'] = ok(0.26, 0.055, h); D[k] = solve(h, c * 0.8, 0.78, [D['surface-0'], D[k + '-soft']], 4.6, 1);
  }
  L['focus'] = L['info']; D['focus'] = D['info'];
  const order = ['surface-0','surface-100','surface-200','line','line-strong','ink','ink-muted','ink-inverse','brand','on-brand','brand-text','brand-soft','info','info-soft','success','success-soft','warning','warning-soft','danger','danger-soft','focus'];
  const [ir, ig, ib] = hexRgb(L['ink']).map(v => Math.round(v * 255));
  const shadow = {light: `0 8px 24px rgba(${ir},${ig},${ib},0.12), 0 1px 2px rgba(${ir},${ig},${ib},0.08)`, dark: `0 8px 24px rgba(0,0,0,0.5), 0 0 0 1px ${D['line']}`};
  // type
  const b = +s.base, r = +s.ratio, lh = (sz, f) => Math.ceil(sz * f / 4) * 4, hw = +s.hWeight;
  const type = [
    ['display', Math.round(b * r ** 4), 1.1, hw, 'heading', '-0.02em', '品牌頁、空狀態主標，一頁最多一個。'],
    ['heading-1', Math.round(b * r ** 3), 1.2, hw, 'heading', '-0.015em', '頁面標題。'],
    ['heading-2', Math.round(b * r ** 2), 1.25, hw, 'heading', '-0.01em', '區塊標題。'],
    ['heading-3', Math.round(b * r), 1.35, Math.max(500, hw - 100), 'heading', '', 'Card 與對話框標題。'],
    ['body', b, 1.5, 400, 'body', '', '預設內文。'],
    ['body-sm', Math.round(b * 0.875), 1.45, 400, 'body', '', '密集 UI、表格、說明。'],
    ['label', Math.max(12, Math.round(b * 0.8125)), 1.25, 500, 'body', '', '表單標籤、Badge、小按鈕。'],
    ['code', Math.max(12, Math.round(b * 0.8125)), 1.55, 400, 'mono', '', '程式碼、ID、數字欄位。']
  ].map(([name, size, f, w, fam, ls, usage]) => ({name, size, lh: lh(size, f), w, fam, ls, usage}));
  const mult = {compact: 0.75, default: 1, roomy: 1.25}[s.density];
  const space = [1, 2, 3, 4, 6, 8, 12, 16].map(k => ({name: 'space-' + k, v: Math.round(4 * k * mult)}));
  const md = {compact: 28, default: 32, roomy: 36}[s.density];
  const control = [['control-sm', md - 8], ['control-md', md], ['control-lg', md + 8]];
  const rr = +s.radius;
  const radius = [['radius-sm', Math.round(rr * 0.6)], ['radius-md', rr], ['radius-lg', Math.round(rr * 1.6)], ['radius-pill', 999]];
  const fam = f => { const kind = (FONTS.find(x => x.n === f) || {k: 'sans'}).k; return `"${f}", ${s.cjk && s.cjk !== f ? `"${s.cjk}", ` : ''}${kind === 'serif' ? 'Georgia, serif' : 'system-ui, sans-serif'}`; };
  const families = {heading: fam(s.heading), body: fam(s.body), mono: `"${s.mono}", ui-monospace, Menlo, monospace`};
  return {order, L, D, shadow, type, space, control, radius, families};
}

/* ---------- outputs ---------- */
const cssVars = (g, mode) => g.order.map(k => `--${k}: ${(mode === 'dark' ? g.D : g.L)[k]};`).concat(`--shadow-overlay: ${g.shadow[mode]};`);
function flatVars(g, s) {
  return [
    ...g.space.map(x => `--${x.name}: ${x.v}px;`), ...g.control.map(([n, v]) => `--${n}: ${v}px;`), ...g.radius.map(([n, v]) => `--${n}: ${v}px;`),
    `--font-heading: ${g.families.heading};`, `--font-body: ${g.families.body};`, `--font-sans: ${g.families.body};`, `--font-mono: ${g.families.mono};`, `--heading-weight: ${s.hWeight};`,
    ...g.type.flatMap(t => [`--text-${t.name}-size: ${t.size}px;`, `--text-${t.name}-lh: ${t.lh}px;`])
  ];
}
function tokensCss(g, s) {
  const p = s.prefix, ind = a => a.map(x => '  ' + x).join('\n');
  let c = `/* ${s.name} tokens — generated by the PaulTech design system builder. */\n`;
  c += `:root, [data-theme="light"] {\n  color-scheme: light;\n${ind(cssVars(g, 'light'))}\n}\n`;
  c += `[data-theme="dark"] {\n  color-scheme: dark;\n${ind(cssVars(g, 'dark'))}\n}\n`;
  c += `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    color-scheme: dark;\n${cssVars(g, 'dark').map(x => '    ' + x).join('\n')}\n  }\n}\n`;
  c += `:root {\n${ind(flatVars(g, s))}\n}\n`;
  for (const t of g.type) c += `.${p}-text-${t.name} { font-family: var(--font-${t.fam}); font-size: ${t.size}px; line-height: ${t.lh}px; font-weight: ${t.w};${t.ls ? ` letter-spacing: ${t.ls};` : ''} }\n`;
  return c;
}
const compCss = s => TPL.COMPONENT_CSS.trim().replace(/\.pt-/g, '.' + s.prefix + '-') + '\n';
function tokensJson(g, s) {
  return JSON.stringify({
    name: s.name, version: 1,
    meta: {generator: 'PaulTech design system builder', settings: s},
    color: {themes: [{id: 'light', name: 'Light'}, {id: 'dark', name: 'Dark'}], tokens: g.order.map(k => ({name: k, value: {light: g.L[k], dark: g.D[k]}, usage: USAGE[k]}))},
    type: {fonts: [], families: {sans: g.families.body, heading: g.families.heading, mono: g.families.mono},
      groups: [{name: 'Display', family: 'heading', styles: g.type.filter(t => t.fam === 'heading')}, {name: 'Text', family: 'sans', styles: g.type.filter(t => t.fam === 'body')}, {name: 'Mono', family: 'mono', styles: g.type.filter(t => t.fam === 'mono')}]
        .map(gr => ({...gr, styles: gr.styles.map(t => ({name: t.name, fontSize: t.size + 'px', lineHeight: t.lh + 'px', fontWeight: t.w, ...(t.ls ? {letterSpacing: t.ls} : {}), usage: t.usage}))}))},
    spacing: {tokens: g.space.map(x => ({name: x.name, value: x.v + 'px', usage: '間距'}))},
    radius: {tokens: g.radius.map(([n, v]) => ({name: n, value: v + 'px', usage: {'radius-sm': 'Badge、Checkbox', 'radius-md': '按鈕、輸入框', 'radius-lg': 'Card、Alert、對話框', 'radius-pill': 'Switch、頭像'}[n]}))},
    size: {tokens: g.control.map(([n, v]) => ({name: n, value: v + 'px', usage: '控制項高度'}))},
    shadow: {tokens: [{name: 'shadow-overlay', value: g.shadow, usage: '只用在浮層：選單、Popover、對話框。'}]}
  }, null, 2) + '\n';
}
function tailwind(g, s) {
  const colors = Object.fromEntries(g.order.map(k => [k, `var(--${k})`]));
  const fontSize = Object.fromEntries(g.type.map(t => [t.name, [`${t.size}px`, {lineHeight: `${t.lh}px`, fontWeight: String(t.w), ...(t.ls ? {letterSpacing: t.ls} : {})}]]));
  const cfg = {darkMode: ['selector', '[data-theme="dark"]'], theme: {extend: {colors, fontSize,
    spacing: Object.fromEntries(g.space.map(x => [x.name.replace('space-', ''), `var(--${x.name})`])),
    borderRadius: {sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)', full: 'var(--radius-pill)'},
    fontFamily: {heading: 'var(--font-heading)', body: 'var(--font-body)', mono: 'var(--font-mono)'},
    height: Object.fromEntries(g.control.map(([n]) => [n, `var(--${n})`])), boxShadow: {overlay: 'var(--shadow-overlay)'}}}};
  return `// ${s.name} Tailwind preset — load tokens.css first, then: presets: [require('./tailwind.preset.js')]\nmodule.exports = ${JSON.stringify(cfg, null, 2)};\n`;
}
function pairs(g) {
  const P = (fg, bg, min, label) => ({fg, bg, min, label});
  return [P('ink', 'surface-0', 4.5, '主要文字'), P('ink-muted', 'surface-100', 4.5, '次要文字'), P('brand-text', 'surface-0', 4.5, '品牌文字'), P('brand-text', 'brand-soft', 4.5, '品牌 Badge'),
    P('on-brand', 'brand', 4.5, '主要按鈕文字'), P('line-strong', 'surface-0', 3, '控制項邊框'), P('focus', 'surface-0', 3, 'Focus ring'),
    P('info', 'info-soft', 4.5, '資訊'), P('success', 'success-soft', 4.5, '成功'), P('warning', 'warning-soft', 4.5, '警告'), P('danger', 'danger-soft', 4.5, '錯誤')]
    .map(p => ({...p, l: contrast(g.L[p.fg], g.L[p.bg]), d: contrast(g.D[p.fg], g.D[p.bg])}));
}
function readme(g, s) {
  const ps = pairs(g), fails = ps.filter(p => p.l < p.min || p.d < p.min);
  const t = g.type.map(x => `| \`${x.name}\` | ${x.size}px / ${x.lh}px | ${x.w} | ${x.fam} |`).join('\n');
  return `# ${s.name} 設計系統

由 PaulTech 設計系統建構器產生。品牌色 \`${s.brand}\`，中性色調「${{pure: '純灰', cool: '冷', warm: '暖', brand: '帶品牌色'}[s.neutral]}」，圓角 ${s.radius}px，密度「${{compact: '緊湊', default: '標準', roomy: '寬鬆'}[s.density]}」。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| \`tokens.css\` | CSS 變數（亮／暗主題，跟隨系統，或用 \`data-theme\` 強制）與 \`.${s.prefix}-text-*\` 字級 class |
| \`components.css\` | 元件樣式，class 前綴 \`${s.prefix}-\`；需要先載入 tokens.css |
| \`tokens.json\` | 原始 tokens，與 @paultech/ui 的 \`tokens/tokens.json\` 格式相同，可直接替換 |
| \`tailwind.preset.js\` | Tailwind preset，顏色與間距都指向 CSS 變數 |
| \`preview.html\` | 離線打開的樣張，示範每個元件 |
| \`builder-config.json\` | 建構器設定；在建構器的「匯出」頁匯入即可繼續編輯 |

## 使用規則

- 底色 \`surface-0\`；次層 \`surface-100\`；hover 與軌道 \`surface-200\`。文字只用 \`ink\` 與 \`ink-muted\`。
- \`brand\` 只給主要按鈕、選中狀態與品牌記號，上面的字用 \`on-brand\`；品牌色文字用 \`brand-text\`。
- 狀態色成對使用：文字／圖示用 \`info\` \`success\` \`warning\` \`danger\`，底色用 \`*-soft\`，並一律搭配文字或圖示。
- 用 \`line\` 邊框分層；\`shadow-overlay\` 只給浮層。Focus 一律 \`outline: 2px solid var(--focus)\`。
- 間距只用 \`space-*\`，控制項高度用 \`control-sm/md/lg\`。

## 色彩

| Token | 亮 | 暗 |
| --- | --- | --- |
${g.order.map(k => `| \`${k}\` | \`${g.L[k]}\` | \`${g.D[k]}\` |`).join('\n')}

## 字體

標題 ${s.heading}、內文 ${s.body}、等寬 ${s.mono}${s.cjk ? `，中文後備 ${s.cjk}` : ''}。字級比例 ${s.ratio}。

| Style | 大小／行高 | 字重 | 字族 |
| --- | --- | --- | --- |
${t}

## 間距與圓角

${g.space.map(x => `\`${x.name}\` ${x.v}px`).join(' · ')}

${g.radius.map(([n, v]) => `\`${n}\` ${v}px`).join(' · ')}

## 對比

${fails.length ? `以下組合未達標準，建議調整品牌色：\n\n${fails.map(p => `- ${p.label}（${p.fg} on ${p.bg}）：亮 ${p.l.toFixed(2)}、暗 ${p.d.toFixed(2)}，需要 ${p.min}:1`).join('\n')}` : '所有文字組合在亮、暗主題都達到 WCAG AA（文字 4.5:1，邊框與 focus 3:1）。'}
`;
}


/* ---------- settings ---------- */
const KEYS = ['name','prefix','brand','neutral','cb','heading','body','mono','cjk','base','ratio','hWeight','density','radius'];
const clean = raw => {
  const d = PRESETS.paultech, o = {};
  for (const k of KEYS) o[k] = raw && raw[k] !== undefined ? raw[k] : d[k];
  o.name = String(o.name).slice(0, 32) || 'Untitled';
  o.prefix = (String(o.prefix).toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^[^a-z]+/, '') || 'ds').slice(0, 12);
  if (!/^#[0-9a-f]{6}$/i.test(o.brand)) o.brand = d.brand;
  if (!['pure','cool','warm','brand'].includes(o.neutral)) o.neutral = d.neutral;
  if (!FONTS.some(f => f.n === o.heading)) o.heading = d.heading;
  if (!FONTS.some(f => f.n === o.body)) o.body = d.body;
  if (!MONOS.some(f => f.n === o.mono)) o.mono = d.mono;
  if (!CJKS.some(f => f.n === o.cjk)) o.cjk = d.cjk;
  o.base = [14,15,16,17].includes(+o.base) ? +o.base : 16; o.ratio = [1.125,1.2,1.25,1.333].includes(+o.ratio) ? +o.ratio : 1.25;
  o.hWeight = [500,600,700,800].includes(+o.hWeight) ? +o.hWeight : 700; o.density = ['compact','default','roomy'].includes(o.density) ? o.density : 'default';
  o.radius = Math.min(20, Math.max(0, Math.round(+o.radius || 0))); o.cb = !!o.cb;
  return o;
};

const api = {FONTS, MONOS, CJKS, PRESETS, USAGE, KEYS, clean, toOklch, ok, contrast, solve, generate, cssVars, flatVars, tokensCss, compCss, tokensJson, tailwind, pairs, readme};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DSEngine = api;
})(this);
