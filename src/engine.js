/* Design system engine: colour math, palette roles, token generation and export formats.
   Pure functions, no DOM access. Shared by the browser app and the Node tests. */
(function (root) {
'use strict';
const TPL = typeof module !== 'undefined' && module.exports ? require('./templates.js') : root.DSTemplates;

/* ---------- catalogues ---------- */
const FONTS = [
  {n: 'Inter', k: 'sans', w: '400;500;600;700;800'}, {n: 'Inter Tight', k: 'sans', w: '400;500;600;700;800'},
  {n: 'Manrope', k: 'sans', w: '400;500;600;700;800'}, {n: 'Plus Jakarta Sans', k: 'sans', w: '400;500;600;700;800'},
  {n: 'DM Sans', k: 'sans', w: '400;500;600;700;800'}, {n: 'Work Sans', k: 'sans', w: '400;500;600;700;800'},
  {n: 'IBM Plex Sans', k: 'sans', w: '400;500;600;700'}, {n: 'Figtree', k: 'sans', w: '400;500;600;700;800'},
  {n: 'Schibsted Grotesk', k: 'sans', w: '400;500;600;700;800'}, {n: 'Space Grotesk', k: 'sans', w: '400;500;600;700'},
  {n: 'Fraunces', k: 'serif', w: '400;500;600;700;800'}, {n: 'Playfair Display', k: 'serif', w: '400;500;600;700;800'},
  {n: 'Lora', k: 'serif', w: '400;500;600;700'}, {n: 'Source Serif 4', k: 'serif', w: '400;500;600;700;800'},
  {n: 'Noto Sans TC', k: 'sans', w: '400;500;700'}, {n: 'Noto Sans SC', k: 'sans', w: '400;500;700'},
  {n: 'Noto Sans JP', k: 'sans', w: '400;500;700'}, {n: 'Noto Serif TC', k: 'serif', w: '400;500;700'}
];
const MONOS = [{n: 'JetBrains Mono', w: '400;500'}, {n: 'IBM Plex Mono', w: '400;500'}, {n: 'Fira Code', w: '400;500'}, {n: 'Space Mono', w: '400;700'}];
const CJKS = [{n: '', w: ''}, {n: 'Noto Sans TC', w: '400;500;700'}, {n: 'Noto Sans SC', w: '400;500;700'}, {n: 'Noto Sans JP', w: '400;500;700'}, {n: 'Noto Serif TC', w: '400;500;700'}, {n: 'Noto Serif SC', w: '400;500;700'}];

/** Starting colours offered as swatches. Any colour can be picked instead. */
const STARTS = ['#d7263d', '#ff6b4a', '#f2a900', '#7cb518', '#12a150', '#0f8b8d', '#0ea5e9', '#2f5bea', '#4f46e5', '#8b3fd9', '#d1287a', '#8c5a3c', '#2b2f36', '#c8a97e'];

/** Type and shape presets. Colour is chosen separately. */
const STYLES = {
  modern: {heading: 'Inter Tight', body: 'Inter', mono: 'JetBrains Mono', base: 16, ratio: 1.25, hWeight: 700, density: 'default', radius: 8},
  technical: {heading: 'IBM Plex Sans', body: 'IBM Plex Sans', mono: 'IBM Plex Mono', base: 15, ratio: 1.2, hWeight: 600, density: 'compact', radius: 4},
  friendly: {heading: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', mono: 'JetBrains Mono', base: 16, ratio: 1.25, hWeight: 800, density: 'default', radius: 14},
  editorial: {heading: 'Fraunces', body: 'DM Sans', mono: 'JetBrains Mono', base: 17, ratio: 1.333, hWeight: 600, density: 'roomy', radius: 6},
  classic: {heading: 'Playfair Display', body: 'Lora', mono: 'IBM Plex Mono', base: 17, ratio: 1.333, hWeight: 700, density: 'roomy', radius: 2},
  geometric: {heading: 'Space Grotesk', body: 'Space Grotesk', mono: 'Space Mono', base: 15, ratio: 1.2, hWeight: 600, density: 'compact', radius: 0}
};

/** Preview modules, and which ones each use case turns on. */
const MODULES = ['roles', 'palette', 'specs', 'typography', 'components', 'library', 'gallery', 'app', 'identity', 'stationery', 'social', 'slide', 'charts', 'shape'];
const USECASES = {
  // Product UI reads like the @paultech/ui gallery: the colours first, then every component.
  ui: ['roles', 'palette', 'gallery'],
  brand: ['roles', 'identity', 'stationery', 'specs', 'typography'],
  marketing: ['roles', 'social', 'slide', 'identity', 'typography'],
  dataviz: ['roles', 'charts', 'palette', 'specs'],
  // The gallery is large; Everything keeps the compact component library instead.
  all: MODULES.filter((m) => m !== 'gallery')
};
/** The Product UI modules before the gallery existed, so saved settings that still use them can move to the new default. */
const OLD_UI = ['roles', 'components', 'library', 'app', 'typography', 'palette', 'shape'];

/** Hue offsets (degrees) for [secondary, accent] per harmony. */
const HARMONIES = {auto: [32, 180], analogous: [30, -30], complementary: [180, 30], split: [150, 210], triadic: [120, 240], mono: [0, 0]};

const DEFAULTS = Object.assign({
  name: 'Acme', prefix: 'ds', logo: '', logoAspect: 1, brand: '#2f5bea', usecase: 'ui', modules: USECASES.ui.slice(),
  harmony: 'auto', primary: '', secondary: '', accent: '', overrides: {light: {}, dark: {}},
  sat: 1, tint: 1, depth: 0.165, contrast: 'AA', neutral: 'cool', cb: false, style: 'modern', cjk: ''
}, STYLES.modern);

/* ---------- colour math: OKLCH <-> sRGB, WCAG 2 contrast ---------- */
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hexRgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const rgbHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
function toOklch(hex) {
  const [r, g, b] = hexRgb(hex).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  let H = Math.atan2(B, A) * 180 / Math.PI; if (H < 0) H += 360;
  return [L, Math.hypot(A, B), H];
}
function linFromOklch(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
const inGamut = (v) => v.every((x) => x >= -1e-4 && x <= 1 + 1e-4);
/** OKLCH to hex; chroma is reduced until the colour fits sRGB. */
function ok(L, C, H) {
  L = clamp(L, 0, 1); H = ((H % 360) + 360) % 360;
  let c = Math.max(0, C);
  if (!inGamut(linFromOklch(L, c, H))) { let lo = 0, hi = c; for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (inGamut(linFromOklch(L, mid, H))) lo = mid; else hi = mid; } c = lo; }
  return rgbHex(linFromOklch(L, c, H).map((v) => delin(clamp(v, 0, 1))));
}
const lum = (hex) => { const [r, g, b] = hexRgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Walk lightness from L0 in `dir` until the colour reaches `target` contrast on every background. */
function solve(H, C, L0, bgs, target, dir) {
  let L = L0;
  for (let i = 0; i < 220; i++) { const hex = ok(L, C, H); if (bgs.every((bg) => contrast(hex, bg) >= target)) return hex; L += dir * 0.005; if (L < 0 || L > 1) break; }
  return ok(clamp(L, 0, 1), C, H);
}
function toCmyk(hex) {
  const [r, g, b] = hexRgb(hex), k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100));
}
function toHsl(hex) {
  const [r, g, b] = hexRgb(hex), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
const rgb255 = (hex) => hexRgb(hex).map((v) => Math.round(v * 255));

/* ---------- settings ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
/** An uploaded logo is kept as a data URL in the settings (and so in localStorage): SVG, PNG, WebP or JPEG, about 400 KB at most. */
const LOGO_URL = /^data:image\/(svg\+xml|png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/;
const LOGO_BYTES = 400 * 1024, LOGO_MAX = Math.ceil(LOGO_BYTES * 4 / 3) + 40;
function clean(raw) {
  raw = raw || {};
  const d = DEFAULTS, o = {};
  for (const k of Object.keys(d)) o[k] = raw[k] !== undefined ? raw[k] : d[k];
  o.name = String(o.name).slice(0, 32).trim() || 'Untitled';
  o.prefix = (String(o.prefix).toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^[^a-z]+/, '') || 'ds').slice(0, 12);
  o.brand = HEX.test(o.brand) ? o.brand.toLowerCase() : d.brand;
  o.logo = typeof o.logo === 'string' && o.logo.length <= LOGO_MAX && LOGO_URL.test(o.logo) ? o.logo : '';
  o.logoAspect = o.logo ? clamp(+o.logoAspect || 1, 0.2, 12) : 1;
  for (const k of ['primary', 'secondary', 'accent']) o[k] = HEX.test(o[k]) ? o[k].toLowerCase() : '';
  if (!USECASES[o.usecase]) o.usecase = d.usecase;
  o.modules = Array.isArray(o.modules) ? MODULES.filter((m) => o.modules.includes(m)) : d.modules.slice();
  if (o.usecase === 'ui' && o.modules.length === OLD_UI.length && OLD_UI.every((m) => o.modules.includes(m))) o.modules = USECASES.ui.slice();
  o.overrides = cleanOverrides(o.overrides);
  if (!HARMONIES[o.harmony]) o.harmony = d.harmony;
  if (!['pure', 'cool', 'warm', 'brand'].includes(o.neutral)) o.neutral = d.neutral;
  if (!['AA', 'AAA'].includes(o.contrast)) o.contrast = 'AA';
  o.sat = clamp(+o.sat || 1, 0.4, 1.4);
  o.tint = isNaN(+o.tint) ? 1 : clamp(+o.tint, 0, 2.5);
  o.depth = clamp(+o.depth || 0.165, 0.1, 0.24); o.cb = !!o.cb;
  if (!STYLES[o.style] && o.style !== 'custom') o.style = 'custom';
  if (!FONTS.some((f) => f.n === o.heading)) o.heading = d.heading;
  if (!FONTS.some((f) => f.n === o.body)) o.body = d.body;
  if (!MONOS.some((f) => f.n === o.mono)) o.mono = d.mono;
  if (!CJKS.some((f) => f.n === o.cjk)) o.cjk = '';
  o.base = [14, 15, 16, 17, 18].includes(+o.base) ? +o.base : 16;
  o.ratio = [1.125, 1.2, 1.25, 1.333, 1.414].includes(+o.ratio) ? +o.ratio : 1.25;
  o.hWeight = [500, 600, 700, 800].includes(+o.hWeight) ? +o.hWeight : 700;
  o.density = ['compact', 'default', 'roomy'].includes(o.density) ? o.density : 'default';
  o.radius = clamp(Math.round(+o.radius || 0), 0, 24);
  return o;
}

/** Colours edited one by one in the preview: {light: {token: hex}, dark: {token: hex}}. Unknown tokens and bad values are dropped. */
function cleanOverrides(raw) {
  const out = {light: {}, dark: {}};
  for (const m of ['light', 'dark']) {
    const src = raw && typeof raw === 'object' && raw[m] && typeof raw[m] === 'object' ? raw[m] : {};
    for (const k of ORDER) if (HEX.test(src[k])) out[m][k] = src[k].toLowerCase();
  }
  return out;
}

/* ---------- generator ---------- */
const ORDER = [
  'surface-0', 'surface-100', 'surface-200', 'line', 'line-strong', 'ink', 'ink-muted', 'ink-inverse',
  'brand', 'on-brand',
  'primary', 'on-primary', 'primary-hover', 'primary-text', 'primary-soft',
  'secondary', 'on-secondary', 'secondary-hover', 'secondary-text', 'secondary-soft',
  'accent', 'on-accent', 'accent-hover', 'accent-text', 'accent-soft',
  'info', 'info-soft', 'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'focus',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'
];
function generate(s) {
  const target = s.contrast === 'AAA' ? 7 : 4.5, sat = s.sat;
  const [bL, bC, bH0] = toOklch(s.brand);
  const gray = bC < 0.03, bH = gray ? 255 : bH0;
  const nh = {pure: 0, cool: 250, warm: 70, brand: bH}[s.neutral];
  const nc = {pure: 0, cool: 0.012, warm: 0.012, brand: 0.016}[s.neutral] * s.tint;
  const N = (Lv, k = 1) => ok(Lv, nc * k, nh);
  const L = {}, D = {};
  // neutrals
  L['surface-0'] = s.neutral === 'pure' || s.tint === 0 ? '#ffffff' : N(0.993, 0.4);
  L['surface-100'] = N(0.972); L['surface-200'] = N(0.948); L['line'] = N(0.905);
  L['line-strong'] = solve(nh, nc, 0.68, [L['surface-0'], L['surface-100']], 3.05, -1);
  L['ink'] = N(0.2, 1.4); L['ink-inverse'] = L['surface-0'];
  L['ink-muted'] = solve(nh, nc * 1.6, 0.53, [L['surface-0'], L['surface-100'], L['surface-200']], target + 0.1, -1);
  const d = s.depth;
  D['surface-0'] = N(d); D['surface-100'] = N(d + 0.03); D['surface-200'] = N(d + 0.07); D['line'] = N(d + 0.145);
  D['line-strong'] = solve(nh, nc, d + 0.315, [D['surface-0'], D['surface-100']], 3.05, 1);
  D['ink'] = N(0.95, 0.6); D['ink-inverse'] = L['ink'];
  D['ink-muted'] = solve(nh, nc * 1.6, 0.72, [D['surface-0'], D['surface-100'], D['surface-200']], target + 0.1, 1);
  const pickOn = (bg) => (contrast(L['ink'], bg) >= contrast('#ffffff', bg) ? L['ink'] : '#ffffff');
  const fits = (hex) => Math.max(contrast(hex, '#ffffff'), contrast(hex, L['ink'])) >= target;
  const ensureOn = (hex) => { if (fits(hex)) return hex; const [l, c, h] = toOklch(hex); return solve(h, c, l, ['#ffffff'], target, -1); };
  // brand: kept exactly; it is an identity colour
  L['brand'] = s.brand; L['on-brand'] = pickOn(s.brand);
  D['brand'] = contrast(s.brand, D['surface-0']) >= 3 ? s.brand : ok(Math.max(bL, 0.72), bC, bH);
  D['on-brand'] = pickOn(D['brand']);
  // roles
  const [o2, o3] = HARMONIES[s.harmony];
  const mono = s.harmony === 'mono';
  const auto = {
    primary: fits(s.brand) ? s.brand : solve(bH, bC, bL, ['#ffffff'], target, -1),
    secondary: ensureOn(mono ? ok(bL > 0.5 ? bL - 0.22 : bL + 0.24, bC * 0.7 * sat, bH) : ok(clamp(bL, 0.42, 0.7), clamp(Math.max(bC, 0.08) * 0.8, 0.06, 0.2) * sat, bH + o2)),
    accent: ensureOn(mono ? ok(0.82, Math.min(bC, 0.1) * sat, bH) : ok(bL > 0.6 ? 0.48 : 0.74, clamp(Math.max(bC, 0.12), 0.1, 0.22) * sat, bH + o3))
  };
  const roles = {};
  for (const r of ['primary', 'secondary', 'accent']) {
    const base = s[r] || auto[r];
    const [l, c, h] = toOklch(base);
    roles[r] = {hex: base, auto: !s[r]};
    L[r] = base; L['on-' + r] = pickOn(base); L[r + '-hover'] = ok(l + (l > 0.5 ? -0.06 : 0.06), c, h);
    L[r + '-soft'] = ok(0.962, Math.min(c * 0.3, 0.04) * sat, h);
    L[r + '-text'] = solve(h, c, Math.min(l, 0.7), [L['surface-0'], L[r + '-soft']], target + 0.1, -1);
    D[r] = l < 0.62 ? ok(Math.max(l, 0.72), c, h) : (l > 0.9 ? ok(0.82, c, h) : base);
    if (!fits(D[r])) D[r] = solve(h, c, toOklch(D[r])[0], [L['ink']], target, 1);
    const dl = toOklch(D[r])[0];
    D['on-' + r] = pickOn(D[r]); D[r + '-hover'] = ok(dl + 0.05, c, h);
    D[r + '-soft'] = ok(d + 0.105, Math.min(c * 0.45, 0.06) * sat, h);
    D[r + '-text'] = solve(h, c, Math.max(l, 0.72), [D['surface-0'], D[r + '-soft']], target + 0.1, 1);
  }
  // status
  const ST = {info: [262, 0.17], success: [s.cb ? 200 : 150, 0.13], warning: [72, 0.14], danger: [24, 0.19]};
  for (const [k, [h, c]] of Object.entries(ST)) {
    L[k + '-soft'] = ok(0.962, 0.035 * sat, h); L[k] = solve(h, c * sat, 0.56, [L['surface-0'], L[k + '-soft']], target + 0.1, -1);
    D[k + '-soft'] = ok(d + 0.095, 0.055 * sat, h); D[k] = solve(h, c * 0.8 * sat, 0.78, [D['surface-0'], D[k + '-soft']], target + 0.1, 1);
  }
  L['focus'] = L['info']; D['focus'] = D['info'];
  // categorical chart palette: the three roles, then three hues spaced around the wheel
  const ph = toOklch(L.primary)[2];
  const extra = [90, 200, 290].map((o, i) => ok([0.55, 0.7, 0.5][i], 0.14 * sat, ph + o));
  [L.primary, L.secondary, L.accent, ...extra].forEach((hex, i) => {
    L['chart-' + (i + 1)] = hex;
    const [l, c, h] = toOklch(hex); D['chart-' + (i + 1)] = l < 0.62 ? ok(0.7, c, h) : hex;
  });
  // Colours edited by hand win over the generated ones. Text on an edited fill is re-picked unless it was edited too.
  const ov = s.overrides || {light: {}, dark: {}};
  for (const [T, m] of [[L, 'light'], [D, 'dark']]) {
    const o = ov[m] || {};
    for (const k of ORDER) if (o[k]) T[k] = o[k];
    for (const k of ['brand', 'primary', 'secondary', 'accent']) {
      if (o[k] && !o['on-' + k]) T['on-' + k] = contrast(L['ink'], T[k]) >= contrast('#ffffff', T[k]) ? L['ink'] : '#ffffff';
    }
  }
  const [ir, ig, ib] = rgb255(L['ink']);
  // Three elevation shadows, tinted with the ink colour in light mode; dark mode adds a hairline so edges stay visible.
  const tint = (a) => `rgba(${ir},${ig},${ib},${a})`;
  const shadows = {
    raised: {light: `0 1px 2px ${tint(0.06)}, 0 2px 8px ${tint(0.05)}`, dark: `0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px ${D['line']}`},
    floating: {light: `0 4px 12px ${tint(0.1)}, 0 1px 2px ${tint(0.08)}`, dark: `0 4px 12px rgba(0,0,0,0.45), 0 0 0 1px ${D['line']}`},
    overlay: {light: `0 8px 24px ${tint(0.12)}, 0 1px 2px ${tint(0.08)}`, dark: `0 8px 24px rgba(0,0,0,0.5), 0 0 0 1px ${D['line']}`}
  };
  const shadow = shadows.overlay;
  // type scale
  const b = s.base, r = s.ratio, lh = (sz, f) => Math.ceil(sz * f / 4) * 4, hw = s.hWeight;
  const type = [
    ['display', Math.round(b * r ** 4), 1.1, hw, 'heading', '-0.02em'],
    ['heading-1', Math.round(b * r ** 3), 1.2, hw, 'heading', '-0.015em'],
    ['heading-2', Math.round(b * r ** 2), 1.25, hw, 'heading', '-0.01em'],
    ['heading-3', Math.round(b * r), 1.35, Math.max(500, hw - 100), 'heading', ''],
    ['body', b, 1.5, 400, 'body', ''],
    ['body-sm', Math.round(b * 0.875), 1.45, 400, 'body', ''],
    ['label', Math.max(12, Math.round(b * 0.8125)), 1.25, 500, 'body', ''],
    ['code', Math.max(12, Math.round(b * 0.8125)), 1.55, 400, 'mono', '']
  ].map(([name, size, f, w, fam, ls]) => ({name, size, lh: lh(size, f), w, fam, ls}));
  const mult = {compact: 0.75, default: 1, roomy: 1.25}[s.density];
  const space = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((k) => ({name: 'space-' + k, v: Math.round(4 * k * mult)}));
  const md = {compact: 28, default: 32, roomy: 36}[s.density];
  const control = [['control-sm', md - 8], ['control-md', md], ['control-lg', md + 8]];
  const rr = s.radius;
  const radius = [['radius-sm', Math.round(rr * 0.6)], ['radius-md', rr], ['radius-lg', Math.round(rr * 1.6)], ['radius-pill', 999]];
  const fam = (f) => { const kind = (FONTS.find((x) => x.n === f) || {k: 'sans'}).k; return `"${f}", ${s.cjk && s.cjk !== f ? `"${s.cjk}", ` : ''}${kind === 'serif' ? 'Georgia, serif' : 'system-ui, sans-serif'}`; };
  const families = {heading: fam(s.heading), body: fam(s.body), mono: `"${s.mono}", ui-monospace, Menlo, monospace`};
  roles.brand = {hex: s.brand, auto: false};
  roles.neutral = {hex: L['ink'], auto: true};
  return {order: ORDER, L, D, roles, shadow, shadows, type, space, control, radius, families, target};
}

/* ---------- checks ---------- */
function pairs(g) {
  const t = g.target, P = (fg, bg, min, key, advisory) => ({fg, bg, min, key, advisory: !!advisory});
  return [
    P('ink', 'surface-0', t, 'text'), P('ink-muted', 'surface-100', t, 'muted'),
    P('on-primary', 'primary', t, 'onPrimary'), P('primary-text', 'surface-0', t, 'primaryText'), P('primary-text', 'primary-soft', t, 'primarySoft'),
    P('on-secondary', 'secondary', t, 'onSecondary'), P('secondary-text', 'surface-0', t, 'secondaryText'),
    P('on-accent', 'accent', t, 'onAccent'), P('accent-text', 'surface-0', t, 'accentText'),
    P('line-strong', 'surface-0', 3, 'border'), P('focus', 'surface-0', 3, 'focus'),
    P('info', 'info-soft', t, 'info'), P('success', 'success-soft', t, 'success'), P('warning', 'warning-soft', t, 'warning'), P('danger', 'danger-soft', t, 'danger'),
    P('on-brand', 'brand', t, 'onBrand', true)
  ].map((p) => ({...p, l: contrast(g.L[p.fg], g.L[p.bg]), d: contrast(g.D[p.fg], g.D[p.bg])}));
}

/* ---------- export formats ---------- */
const cssVars = (g, mode) => g.order.map((k) => `--${k}: ${(mode === 'dark' ? g.D : g.L)[k]};`)
  .concat(Object.entries(g.shadows).map(([n, v]) => `--shadow-${n}: ${v[mode]};`));
/** Motion, border, layer and breakpoint tokens: the same for every brand (synced from @paultech/ui). */
const X = TPL.TOKENS_EXTRA;
const extraFlat = () => [...X.border, ...X.borderStyles, ...X.elevation, ...X.breakpoint, ...X.duration, ...X.easing]
  .map((x) => `--${x.name}: ${x.value};`);
const extraAnim = (p) => X.animations.map((x) => `--${x.name}: ${x.value.replace(/\bpt-/g, p + '-')};`);
function flatVars(g, s) {
  return [
    ...g.space.map((x) => `--${x.name}: ${x.v}px;`), ...g.control.map(([n, v]) => `--${n}: ${v}px;`), ...g.radius.map(([n, v]) => `--${n}: ${v}px;`),
    `--font-heading: ${g.families.heading};`, `--font-body: ${g.families.body};`, `--font-sans: ${g.families.body};`, `--font-mono: ${g.families.mono};`, `--heading-weight: ${s.hWeight};`,
    ...g.type.flatMap((t) => [`--text-${t.name}-size: ${t.size}px;`, `--text-${t.name}-lh: ${t.lh}px;`]),
    ...extraFlat(), ...extraAnim(s.prefix)
  ];
}
function tokensCss(g, s) {
  const ind = (a, n = 2) => a.map((x) => ' '.repeat(n) + x).join('\n');
  let c = `/* ${s.name} design tokens. Generated by Design System Builder. */\n`;
  c += `:root, [data-theme="light"] {\n  color-scheme: light;\n${ind(cssVars(g, 'light'))}\n}\n`;
  c += `[data-theme="dark"] {\n  color-scheme: dark;\n${ind(cssVars(g, 'dark'))}\n}\n`;
  c += `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    color-scheme: dark;\n${ind(cssVars(g, 'dark'), 4)}\n  }\n}\n`;
  c += `:root {\n${ind(flatVars(g, s))}\n}\n`;
  for (const k of X.keyframes) c += `@keyframes ${s.prefix}-${k.name} { ${k.frames} }\n`;
  c += `@media (prefers-reduced-motion: reduce) {\n  :root {\n${X.duration.map((x) => `    --${x.name}: 0ms;`).join('\n')}\n    --animation-spin: ${s.prefix}-spin 2.4s linear infinite;\n    --animation-shimmer: none;\n    --animation-indeterminate: ${s.prefix}-indeterminate 4s ease-in-out infinite;\n  }\n}\n`;
  for (const t of g.type) c += `.${s.prefix}-text-${t.name} { font-family: var(--font-${t.fam}); font-size: ${t.size}px; line-height: ${t.lh}px; font-weight: ${t.w};${t.ls ? ` letter-spacing: ${t.ls};` : ''} }\n`;
  return c;
}
const compCss = (s) => TPL.COMPONENT_CSS.trim().replace(/\.pt-/g, '.' + s.prefix + '-')
  .replace(new RegExp('\\bpt-(' + X.keyframes.map((k) => k.name).join('|') + ')\\b', 'g'), s.prefix + '-$1') + '\n';
function tokensJson(g, s, usage) {
  usage = usage || {};
  return JSON.stringify({
    name: s.name, version: 1,
    meta: {generator: 'Design System Builder', roles: {brand: g.roles.brand.hex, primary: g.roles.primary.hex, secondary: g.roles.secondary.hex, accent: g.roles.accent.hex}, settings: s},
    color: {themes: [{id: 'light', name: 'Light'}, {id: 'dark', name: 'Dark'}], tokens: g.order.map((k) => ({name: k, value: {light: g.L[k], dark: g.D[k]}, ...(usage[k] ? {usage: usage[k]} : {})}))},
    type: {fonts: [], families: {sans: g.families.body, heading: g.families.heading, mono: g.families.mono},
      groups: [['Display', 'heading', 'heading'], ['Text', 'sans', 'body'], ['Mono', 'mono', 'mono']].map(([name, family, f]) => ({name, family,
        styles: g.type.filter((t) => t.fam === f).map((t) => ({name: t.name, fontSize: t.size + 'px', lineHeight: t.lh + 'px', fontWeight: t.w, ...(t.ls ? {letterSpacing: t.ls} : {})}))}))},
    spacing: {tokens: g.space.map((x) => ({name: x.name, value: x.v + 'px'}))},
    radius: {tokens: g.radius.map(([n, v]) => ({name: n, value: v + 'px'}))},
    size: {tokens: g.control.map(([n, v]) => ({name: n, value: v + 'px'}))},
    shadow: {tokens: Object.entries(g.shadows).map(([n, v]) => ({name: 'shadow-' + n, value: v}))},
    animation: {duration: X.duration, easing: X.easing, keyframes: X.keyframes,
      animations: X.animations.map((x) => ({...x, value: x.value.replace(/\bpt-/g, s.prefix + '-')}))},
    border: {tokens: X.border, styles: X.borderStyles},
    elevation: {tokens: X.elevation},
    breakpoint: {tokens: X.breakpoint}
  }, null, 2) + '\n';
}
function tailwind(g, s) {
  const cfg = {darkMode: ['selector', '[data-theme="dark"]'], theme: {extend: {
    colors: Object.fromEntries(g.order.map((k) => [k, `var(--${k})`])),
    fontSize: Object.fromEntries(g.type.map((t) => [t.name, [`${t.size}px`, {lineHeight: `${t.lh}px`, fontWeight: String(t.w), ...(t.ls ? {letterSpacing: t.ls} : {})}]])),
    spacing: Object.fromEntries(g.space.map((x) => [x.name.replace('space-', ''), `var(--${x.name})`])),
    borderRadius: {sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)', full: 'var(--radius-pill)'},
    fontFamily: {heading: 'var(--font-heading)', body: 'var(--font-body)', mono: 'var(--font-mono)'},
    height: Object.fromEntries(g.control.map(([n]) => [n, `var(--${n})`])), boxShadow: Object.fromEntries(Object.keys(g.shadows).map((n) => [n, `var(--shadow-${n})`])),
    zIndex: Object.fromEntries(X.elevation.map((x) => [x.name.replace('z-', ''), `var(--${x.name})`])),
    transitionDuration: Object.fromEntries(X.duration.map((x) => [x.name.replace('duration-', ''), `var(--${x.name})`])),
    transitionTimingFunction: Object.fromEntries(X.easing.map((x) => [x.name.replace('easing-', ''), `var(--${x.name})`])),
    animation: Object.fromEntries(X.animations.map((x) => [x.name.replace('animation-', ''), `var(--${x.name})`])),
    borderWidth: {DEFAULT: 'var(--border-width-thin)', thick: 'var(--border-width-thick)'}},
    screens: Object.fromEntries(X.breakpoint.map((x) => [x.name.replace('bp-', ''), x.value]))}};
  return `// ${s.name} Tailwind preset. Load tokens.css first, then: presets: [require('./tailwind.preset.js')]\nmodule.exports = ${JSON.stringify(cfg, null, 2)};\n`;
}
function scss(g, s) {
  const p = s.prefix;
  let out = `// ${s.name} design tokens (SCSS). Values are the light theme; $${p}-dark holds the dark theme.\n`;
  out += g.order.map((k) => `$${p}-${k}: ${g.L[k]};`).join('\n') + '\n\n';
  out += `$${p}-dark: (\n${g.order.map((k) => `  "${k}": ${g.D[k]},`).join('\n')}\n);\n\n`;
  out += g.space.map((x) => `$${p}-${x.name}: ${x.v}px;`).join('\n') + '\n';
  out += g.radius.map(([n, v]) => `$${p}-${n}: ${v}px;`).join('\n') + '\n';
  out += [...X.duration, ...X.easing, ...X.border, ...X.elevation, ...X.breakpoint].map((x) => `$${p}-${x.name}: ${x.value};`).join('\n') + '\n';
  out += `$${p}-font-heading: ${g.families.heading};\n$${p}-font-body: ${g.families.body};\n$${p}-font-mono: ${g.families.mono};\n`;
  return out;
}
/** Adobe Swatch Exchange (.ase): roles first, then every light-theme token, as RGB process colours. */
function ase(g, s) {
  const entries = [['Brand', g.L.brand], ['Primary', g.L.primary], ['Secondary', g.L.secondary], ['Accent', g.L.accent], ...g.order.map((k) => [k, g.L[k]])];
  const blocks = entries.map(([name, hex]) => {
    const nm = `${s.name} ${name}`.slice(0, 60), nameLen = nm.length + 1, len = 2 + nameLen * 2 + 4 + 12 + 2;
    const buf = new DataView(new ArrayBuffer(6 + len));
    let o = 0; buf.setUint16(o, 0x0001); o += 2; buf.setUint32(o, len); o += 4; buf.setUint16(o, nameLen); o += 2;
    for (let i = 0; i < nm.length; i++) { buf.setUint16(o, nm.charCodeAt(i)); o += 2; }
    buf.setUint16(o, 0); o += 2;
    [82, 71, 66, 32].forEach((c) => { buf.setUint8(o++, c); });
    hexRgb(hex).forEach((v) => { buf.setFloat32(o, v); o += 4; });
    buf.setUint16(o, 2);
    return new Uint8Array(buf.buffer);
  });
  const head = new DataView(new ArrayBuffer(12));
  [65, 83, 69, 70].forEach((c, i) => head.setUint8(i, c)); head.setUint16(4, 1); head.setUint16(6, 0); head.setUint32(8, blocks.length);
  const total = 12 + blocks.reduce((a, b) => a + b.length, 0), out = new Uint8Array(total);
  out.set(new Uint8Array(head.buffer), 0); let pos = 12; for (const b of blocks) { out.set(b, pos); pos += b.length; }
  return out;
}
/** A printable SVG swatch sheet: the four roles large, every token small. */
function paletteSvg(g, s, labels) {
  labels = labels || {brand: 'Brand', primary: 'Primary', secondary: 'Secondary', accent: 'Accent'};
  const e = (v) => String(v).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const W = 960, cols = 6, cw = (W - 64 - (cols - 1) * 12) / cols, ink = g.L.ink, muted = g.L['ink-muted'];
  let y = 120, out = '';
  ['brand', 'primary', 'secondary', 'accent'].forEach((r, i) => {
    const w = (W - 64 - 36) / 4, x = 32 + i * (w + 12), hex = g.L[r], [R, G, B] = rgb255(hex), [c, m, yy, k] = toCmyk(hex);
    out += `<rect x="${x}" y="${y}" width="${w}" height="140" rx="10" fill="${hex}"/><text x="${x + 14}" y="${y + 30}" font-size="15" font-weight="700" fill="${g.L['on-' + r]}">${e(labels[r])}</text>`;
    out += `<text x="${x}" y="${y + 166}" font-size="13" fill="${ink}" font-family="monospace">${hex}</text><text x="${x}" y="${y + 186}" font-size="12" fill="${muted}" font-family="monospace">RGB ${R} ${G} ${B}</text><text x="${x}" y="${y + 204}" font-size="12" fill="${muted}" font-family="monospace">CMYK ${c} ${m} ${yy} ${k}</text>`;
  });
  y += 240;
  g.order.forEach((k, i) => {
    const x = 32 + (i % cols) * (cw + 12), yy = y + Math.floor(i / cols) * 86;
    out += `<rect x="${x}" y="${yy}" width="${cw}" height="44" rx="6" fill="${g.L[k]}" stroke="${g.L.line}"/><text x="${x}" y="${yy + 62}" font-size="12" font-weight="600" fill="${ink}">${k}</text><text x="${x}" y="${yy + 78}" font-size="11" fill="${muted}" font-family="monospace">${g.L[k]}</text>`;
  });
  const H = y + Math.ceil(g.order.length / cols) * 86 + 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif"><rect width="${W}" height="${H}" fill="#ffffff"/><text x="32" y="72" font-size="36" font-weight="700" fill="${ink}">${e(s.name)}</text>${out}</svg>\n`;
}

const api = {LOGO_BYTES, FONTS, MONOS, CJKS, STARTS, STYLES, MODULES, USECASES, HARMONIES, DEFAULTS, ORDER, ROLE_TOKENS: ['brand', 'primary', 'secondary', 'accent'],
  clean, toOklch, ok, contrast, solve, toCmyk, toHsl, rgb255, generate, pairs,
  cssVars, flatVars, tokensCss, compCss, tokensJson, tailwind, scss, ase, paletteSvg};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DSEngine = api;
})(this);
