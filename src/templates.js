/* CSS shipped with every generated system. "pt-" is replaced by the chosen prefix on export. */
(function (root) {
  const T = {
    COMPONENT_CSS: String.raw`
.pt-root { font-family: var(--font-body); font-size: var(--text-body-size); line-height: var(--text-body-lh); background: var(--surface-0); color: var(--ink); -webkit-font-smoothing: antialiased; }
.pt-link { color: var(--primary-text); text-decoration: underline; text-underline-offset: 2px; }
.pt-btn { font: inherit; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); height: var(--control-md); padding: 0 var(--space-4); font-size: var(--text-body-sm-size); border-radius: var(--radius-md); border: 1px solid transparent; cursor: pointer; transition: background-color 120ms cubic-bezier(0.2,0,0,1), border-color 120ms; white-space: nowrap; box-sizing: border-box; }
.pt-btn:focus-visible, .pt-input:focus-visible, .pt-switch:focus-visible, .pt-tab:focus-visible, .pt-check input:focus-visible + .pt-check-box { outline: 2px solid var(--focus); outline-offset: 2px; }
.pt-btn:disabled { opacity: .45; cursor: not-allowed; }
.pt-btn-sm { height: var(--control-sm); padding: 0 var(--space-2); font-size: var(--text-label-size); }
.pt-btn-lg { height: var(--control-lg); padding: 0 var(--space-6); font-size: var(--text-body-size); }
.pt-btn-primary { background: var(--primary); color: var(--on-primary); }
.pt-btn-primary:hover:not(:disabled) { background: var(--primary-hover); }
.pt-btn-secondary { background: var(--secondary); color: var(--on-secondary); }
.pt-btn-secondary:hover:not(:disabled) { background: var(--secondary-hover); }
.pt-btn-accent { background: var(--accent); color: var(--on-accent); }
.pt-btn-accent:hover:not(:disabled) { background: var(--accent-hover); }
.pt-btn-outline { background: var(--surface-0); color: var(--ink); border-color: var(--line-strong); }
.pt-btn-outline:hover:not(:disabled) { background: var(--surface-200); }
.pt-btn-ghost { background: transparent; color: var(--ink); }
.pt-btn-ghost:hover:not(:disabled) { background: var(--surface-200); }
.pt-btn-danger { background: var(--surface-0); color: var(--danger); border-color: var(--danger); }
.pt-btn-danger:hover:not(:disabled) { background: var(--danger-soft); }
.pt-field { display: flex; flex-direction: column; gap: var(--space-1); }
.pt-label { font-size: var(--text-label-size); line-height: var(--text-label-lh); font-weight: 500; color: var(--ink); }
.pt-hint { font-size: var(--text-label-size); line-height: var(--text-label-lh); color: var(--ink-muted); }
.pt-error { font-size: var(--text-label-size); line-height: var(--text-label-lh); color: var(--danger); }
.pt-input { font: inherit; font-size: var(--text-body-sm-size); height: var(--control-md); padding: 0 var(--space-3); border-radius: var(--radius-md); border: 1px solid var(--line-strong); background: var(--surface-0); color: var(--ink); width: 100%; box-sizing: border-box; }
.pt-input::placeholder { color: var(--ink-muted); }
.pt-input[aria-invalid="true"] { border-color: var(--danger); }
.pt-select { appearance: none; -webkit-appearance: none; padding-right: var(--space-8); background-image: linear-gradient(45deg, transparent 50%, var(--ink-muted) 50%), linear-gradient(135deg, var(--ink-muted) 50%, transparent 50%); background-position: calc(100% - 16px) 50%, calc(100% - 11px) 50%; background-size: 5px 5px; background-repeat: no-repeat; cursor: pointer; }
.pt-check { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-body-sm-size); cursor: pointer; position: relative; }
.pt-check input { position: absolute; opacity: 0; width: 16px; height: 16px; margin: 0; }
.pt-check-box { flex: none; width: 16px; height: 16px; box-sizing: border-box; border: 1px solid var(--line-strong); border-radius: var(--radius-sm); background: var(--surface-0); display: grid; place-items: center; color: var(--on-primary); }
.pt-check-box::after { content: ""; width: 8px; height: 4px; border-left: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(-45deg) translate(1px, -1px); opacity: 0; }
.pt-check input:checked + .pt-check-box { background: var(--primary); border-color: var(--primary); }
.pt-check input:checked + .pt-check-box::after { opacity: 1; }
.pt-switch-wrap { display: inline-flex; align-items: center; gap: var(--space-3); font-size: var(--text-body-sm-size); cursor: pointer; }
.pt-switch { position: relative; width: 36px; height: 20px; flex: none; box-sizing: border-box; border-radius: var(--radius-pill); border: 1px solid var(--line-strong); background: var(--surface-200); padding: 0; cursor: pointer; }
.pt-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: var(--radius-pill); background: var(--ink-muted); transition: transform 200ms cubic-bezier(0.2,0,0,1); }
.pt-switch[aria-checked="true"] { background: var(--primary); border-color: var(--primary); }
.pt-switch[aria-checked="true"]::after { transform: translateX(16px); background: var(--on-primary); }
.pt-badge { display: inline-flex; align-items: center; gap: var(--space-1); height: 20px; padding: 0 var(--space-2); font-size: 12px; font-weight: 500; line-height: 20px; border-radius: var(--radius-sm); background: var(--surface-200); color: var(--ink); white-space: nowrap; }
.pt-badge-dot::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.pt-badge-primary { background: var(--primary-soft); color: var(--primary-text); }
.pt-badge-secondary { background: var(--secondary-soft); color: var(--secondary-text); }
.pt-badge-accent { background: var(--accent-soft); color: var(--accent-text); }
.pt-badge-info { background: var(--info-soft); color: var(--info); }
.pt-badge-success { background: var(--success-soft); color: var(--success); }
.pt-badge-warning { background: var(--warning-soft); color: var(--warning); }
.pt-badge-danger { background: var(--danger-soft); color: var(--danger); }
.pt-card { background: var(--surface-0); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: var(--space-6); }
.pt-card-title { margin: 0 0 var(--space-1); font-family: var(--font-heading); font-size: var(--text-heading-3-size); line-height: var(--text-heading-3-lh); font-weight: 600; }
.pt-card-desc { margin: 0 0 var(--space-4); font-size: var(--text-body-sm-size); color: var(--ink-muted); }
.pt-card-footer { display: flex; gap: var(--space-2); justify-content: flex-end; flex-wrap: wrap; margin-top: var(--space-6); padding-top: var(--space-4); border-top: 1px solid var(--line); }
.pt-tabs-list { display: flex; gap: var(--space-6); border-bottom: 1px solid var(--line); overflow-x: auto; }
.pt-tab { font: inherit; font-size: var(--text-body-sm-size); font-weight: 500; background: none; border: 0; padding: var(--space-2) 0 var(--space-3); margin-bottom: -1px; color: var(--ink-muted); border-bottom: 2px solid transparent; cursor: pointer; white-space: nowrap; }
.pt-tab:hover { color: var(--ink); }
.pt-tab[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--primary); font-weight: 600; }
.pt-tab-panel { padding-top: var(--space-4); font-size: var(--text-body-sm-size); color: var(--ink-muted); }
.pt-alert { display: grid; grid-template-columns: 20px 1fr; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); font-size: var(--text-body-sm-size); color: var(--ink); }
.pt-alert svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.pt-alert-title { font-weight: 600; margin: 0; }
.pt-alert-body { margin: 0; }
.pt-alert-info { background: var(--info-soft); } .pt-alert-info svg { color: var(--info); }
.pt-alert-success { background: var(--success-soft); } .pt-alert-success svg { color: var(--success); }
.pt-alert-warning { background: var(--warning-soft); } .pt-alert-warning svg { color: var(--warning); }
.pt-alert-danger { background: var(--danger-soft); } .pt-alert-danger svg { color: var(--danger); }
.pt-dialog { background: var(--surface-0); color: var(--ink); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow-overlay); padding: var(--space-6); max-width: 440px; width: 100%; box-sizing: border-box; }
.pt-dialog-title { margin: 0; font-family: var(--font-heading); font-size: var(--text-heading-3-size); line-height: var(--text-heading-3-lh); font-weight: 600; }
.pt-dialog-desc { margin: var(--space-2) 0 0; font-size: var(--text-body-sm-size); color: var(--ink-muted); }
.pt-dialog-footer { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-6); }
.pt-table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius-lg); }
.pt-table { width: 100%; border-collapse: collapse; font-size: var(--text-body-sm-size); }
.pt-table th { text-align: left; font-size: var(--text-label-size); font-weight: 500; color: var(--ink-muted); background: var(--surface-100); padding: var(--space-2) var(--space-4); border-bottom: 1px solid var(--line); white-space: nowrap; }
.pt-table td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--line); }
.pt-table tbody tr:last-child td { border-bottom: 0; }
.pt-table tbody tr:hover td { background: var(--surface-100); }
.pt-table .pt-right { text-align: right; }
.pt-table .pt-mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .pt-switch::after, .pt-btn { transition: none; } }
`,
    SHEET_CSS: String.raw`
.sheet { padding: var(--space-8) var(--space-6); display: grid; gap: var(--space-12); background: var(--surface-0); color: var(--ink); font-family: var(--font-body); }
.sheet *, .sheet *::before, .sheet *::after { box-sizing: border-box; }
.sheet h2.sec { font-family: var(--font-heading); font-size: var(--text-heading-2-size); line-height: var(--text-heading-2-lh); font-weight: var(--heading-weight); letter-spacing: -0.01em; margin: 0; }
.sheet .sec-d { margin: var(--space-1) 0 var(--space-4); color: var(--ink-muted); font-size: var(--text-body-sm-size); max-width: 70ch; }
.sheet .hd { font-family: var(--font-heading); font-weight: var(--heading-weight); letter-spacing: -0.02em; line-height: 1.05; margin: 0; overflow-wrap: anywhere; }
.roles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--space-3); }
.role { border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; background: var(--surface-0); display: flex; flex-direction: column; }
.role-sw { height: 112px; padding: var(--space-3); display: flex; flex-direction: column; justify-content: space-between; }
.role-sw b { font-size: var(--text-body-sm-size); font-weight: 700; }
.role-sw span { font-family: var(--font-mono); font-size: 12px; opacity: .9; }
.role-m { padding: var(--space-3); font-size: 13px; color: var(--ink-muted); line-height: 1.45; flex: 1; }
.role-m strong { display: block; color: var(--ink); font-size: 12px; font-weight: 600; margin-bottom: 2px; }
.mix { display: flex; height: 40px; border-radius: var(--radius-md); overflow: hidden; margin-top: var(--space-4); border: 1px solid var(--line); }
.mix i { display: grid; place-items: center; font-style: normal; font-size: 12px; font-weight: 600; }
.swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: var(--space-3); }
.sw { border: 1px solid var(--line); border-radius: var(--radius-md); overflow: hidden; background: var(--surface-0); }
.sw i { display: block; height: 40px; border-bottom: 1px solid var(--line); }
.sw b { display: block; font-size: 12px; font-weight: 600; padding: 6px 8px 0; }
.sw code { display: block; font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted); padding: 0 8px 6px; }
.grp-t { font-size: 13px; font-weight: 600; color: var(--ink-muted); margin: var(--space-4) 0 var(--space-2); }
.spec-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius-lg); }
.spec { width: 100%; border-collapse: collapse; font-size: 13px; }
.spec th { text-align: left; font-weight: 500; color: var(--ink-muted); background: var(--surface-100); padding: 8px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.spec td { padding: 10px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; font-family: var(--font-mono); }
.spec td:first-child { font-family: var(--font-body); font-weight: 600; display: flex; gap: 10px; align-items: center; }
.spec td:first-child i { width: 28px; height: 28px; border-radius: var(--radius-sm); border: 1px solid var(--line); flex: none; }
.spec tr:last-child td { border-bottom: 0; }
.types { display: grid; gap: var(--space-4); }
.ty { display: grid; grid-template-columns: 120px minmax(0,1fr); gap: var(--space-4); align-items: baseline; border-bottom: 1px solid var(--line); padding-bottom: var(--space-3); }
.ty small { font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted); line-height: 1.4; }
.ty div { overflow-wrap: anywhere; }
.two { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: var(--space-6); }
.stack { display: grid; gap: var(--space-4); align-content: start; }
.rowx { display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center; }
.stage { background: rgba(10, 12, 16, 0.45); border-radius: var(--radius-lg); padding: var(--space-8) var(--space-4); display: grid; place-items: center; }
.am { display: grid; grid-template-columns: 200px minmax(0,1fr); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; min-height: 420px; }
.am-side { background: var(--surface-100); border-right: 1px solid var(--line); padding: var(--space-4) var(--space-3); display: flex; flex-direction: column; gap: 2px; }
.am-logo { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-weight: var(--heading-weight); margin: 0 var(--space-2) var(--space-4); }
.am-nav { padding: 8px var(--space-2); border-radius: var(--radius-md); font-size: var(--text-body-sm-size); color: var(--ink-muted); }
.am-nav.on { background: var(--primary-soft); color: var(--primary-text); font-weight: 600; }
.am-main { padding: var(--space-6); display: grid; gap: var(--space-4); align-content: start; }
.am-head { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
.am-head h3 { margin: 0; font-family: var(--font-heading); font-size: var(--text-heading-2-size); line-height: var(--text-heading-2-lh); font-weight: var(--heading-weight); }
.kpis { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: var(--space-3); }
.kpi { border: 1px solid var(--line); border-radius: var(--radius-lg); padding: var(--space-4); }
.kpi small { color: var(--ink-muted); font-size: 13px; }
.kpi b { display: block; font-family: var(--font-heading); font-size: var(--text-heading-2-size); line-height: 1.2; margin: 4px 0; font-variant-numeric: tabular-nums; }
.mono-m { width: 28px; height: 28px; border-radius: var(--radius-md); background: var(--brand); color: var(--on-brand); display: grid; place-items: center; font-family: var(--font-heading); font-weight: 800; font-size: 15px; flex: none; }
.ids { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: var(--space-3); }
.idt { border-radius: var(--radius-lg); min-height: 168px; display: grid; place-items: center; padding: var(--space-6); border: 1px solid var(--line); }
.wm { display: flex; align-items: center; gap: 14px; }
.wm .mk { width: 52px; height: 52px; border-radius: calc(var(--radius-md) * 1.4); display: grid; place-items: center; font-family: var(--font-heading); font-weight: 800; font-size: 26px; flex: none; }
.wm .nm { font-family: var(--font-heading); font-weight: var(--heading-weight); font-size: 34px; letter-spacing: -0.02em; line-height: 1; overflow-wrap: anywhere; }
.station { display: grid; grid-template-columns: minmax(0,400px) minmax(0,460px); gap: var(--space-6); align-items: start; }
.cards { display: grid; gap: var(--space-4); }
.bc { aspect-ratio: 85 / 55; border-radius: 10px; padding: 7%; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.08); border: 1px solid var(--line); }
.bc small { font-size: 12px; line-height: 1.5; display: block; }
.bc .who { font-family: var(--font-heading); font-weight: 700; font-size: 18px; }
.letter { aspect-ratio: 1 / 1.414; background: #ffffff; color: #1a1a1a; border: 1px solid var(--line); border-radius: 4px; padding: 9% 9% 7%; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 8px 24px rgba(0,0,0,.08); font-size: 11px; line-height: 1.6; }
.letter .lh { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid var(--brand); padding-bottom: 10px; }
.letter p { margin: 0; color: #444; }
.letter .ln { height: 6px; background: #e6e6e6; border-radius: 3px; }
.letter .ft { margin-top: auto; border-top: 1px solid #ddd; padding-top: 8px; display: flex; justify-content: space-between; color: #777; font-size: 10px; }
.socials { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.3fr); gap: var(--space-4); align-items: start; }
.post { aspect-ratio: 1; border-radius: var(--radius-lg); padding: 8%; display: flex; flex-direction: column; justify-content: space-between; position: relative; overflow: hidden; }
.post .hd { font-size: clamp(22px, 3.4vw, 40px); position: relative; }
.post .blob { position: absolute; width: 48%; aspect-ratio: 1; border-radius: 50%; right: -14%; top: -14%; }
.post .tag { position: relative; display: inline-block; padding: 4px 10px; border-radius: var(--radius-pill); font-size: 12px; font-weight: 700; align-self: flex-start; }
.banners { display: grid; gap: var(--space-4); }
.banner { aspect-ratio: 3 / 1; border-radius: var(--radius-lg); padding: 5% 6%; display: flex; align-items: center; justify-content: space-between; gap: 16px; overflow: hidden; }
.banner .hd { font-size: clamp(18px, 2.6vw, 30px); }
.story { aspect-ratio: 16 / 7; border-radius: var(--radius-lg); padding: 5% 6%; display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; align-items: center; border: 1px solid var(--line); background: var(--surface-100); }
.story .bars2 { display: flex; align-items: flex-end; gap: 6px; height: 100%; }
.story .bars2 i { flex: 1; border-radius: 4px 4px 0 0; }
.slides { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: var(--space-4); }
.slide { aspect-ratio: 16 / 9; border-radius: 8px; padding: 6%; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--line); overflow: hidden; position: relative; }
.slide .hd { font-size: clamp(18px, 2.8vw, 34px); }
.slide small { font-size: 12px; }
.slide .cols { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; }
.slide .cols b { display: block; font-family: var(--font-heading); font-size: clamp(18px, 2.4vw, 30px); line-height: 1.1; }
.slide .cols span { font-size: 11px; color: var(--ink-muted); }
.charts { display: grid; grid-template-columns: minmax(0,1.2fr) minmax(0,1fr); gap: var(--space-6); }
.hbars { display: grid; gap: 10px; }
.hbar { display: grid; grid-template-columns: 84px minmax(0,1fr) 44px; gap: 10px; align-items: center; font-size: 13px; }
.hbar i { height: 18px; border-radius: 3px; display: block; }
.hbar span:last-child { font-family: var(--font-mono); text-align: right; font-variant-numeric: tabular-nums; }
.legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: 12px; color: var(--ink-muted); margin-top: var(--space-3); }
.legend span { display: inline-flex; gap: 6px; align-items: center; }
.legend i { width: 10px; height: 10px; border-radius: 2px; }
.donut { width: 160px; aspect-ratio: 1; border-radius: 50%; position: relative; flex: none; }
.donut::after { content: ""; position: absolute; inset: 26%; border-radius: 50%; background: var(--surface-0); }
.linec { width: 100%; height: 160px; display: block; }
.scale { display: grid; gap: var(--space-2); }
.scale div { display: grid; grid-template-columns: 80px 48px minmax(0,1fr); gap: var(--space-3); align-items: center; font-size: 12.5px; }
.scale code { font-family: var(--font-mono); color: var(--ink-muted); }
.scale i { height: 12px; background: var(--primary); border-radius: 2px; }
.radii { display: flex; gap: var(--space-4); flex-wrap: wrap; }
.radii div { width: 72px; height: 72px; border: 2px solid var(--ink); display: grid; place-items: end start; padding: 6px; font: 12px var(--font-mono); color: var(--ink-muted); }
@media (max-width: 760px) {
  .roles { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .roles .role:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .two, .station, .socials, .slides, .charts, .ids { grid-template-columns: minmax(0,1fr); }
  .ty { grid-template-columns: minmax(0,1fr); gap: var(--space-1); }
  .am { grid-template-columns: minmax(0,1fr); }
  .am-side { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid var(--line); }
  .am-logo { margin: 0 var(--space-3) 0 0; }
  .kpis { grid-template-columns: minmax(0,1fr); }
  .sheet { padding: var(--space-6) var(--space-4); }
}
`
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.DSTemplates = T;
})(this);
