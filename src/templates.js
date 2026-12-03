/* CSS shipped with every generated system. "pt-" is replaced by the chosen prefix on export. */
(function (root) {
  const T = {
    COMPONENT_CSS: String.raw`.pt-root { font-family: var(--font-body); font-size: var(--text-body-size); line-height: var(--text-body-lh); background: var(--surface-0); color: var(--ink); -webkit-font-smoothing: antialiased; }
.pt-btn { font: inherit; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); height: var(--control-md); padding: 0 var(--space-4); font-size: var(--text-body-sm-size); border-radius: var(--radius-md); border: 1px solid transparent; cursor: pointer; transition: background-color 120ms cubic-bezier(0.2,0,0,1), border-color 120ms; white-space: nowrap; }
.pt-btn:focus-visible, .pt-input:focus-visible, .pt-switch:focus-visible, .pt-tab:focus-visible, .pt-check input:focus-visible + .pt-check-box { outline: 2px solid var(--focus); outline-offset: 2px; }
.pt-btn:disabled { opacity: .45; cursor: not-allowed; }
.pt-btn-sm { height: var(--control-sm); padding: 0 var(--space-2); font-size: var(--text-label-size); }
.pt-btn-lg { height: var(--control-lg); padding: 0 var(--space-6); font-size: var(--text-body-size); }
.pt-btn-primary { background: var(--brand); color: var(--on-brand); }
.pt-btn-primary:hover:not(:disabled) { background: var(--brand-text); color: var(--ink-inverse); }
.pt-btn-secondary { background: var(--surface-0); color: var(--ink); border-color: var(--line-strong); }
.pt-btn-secondary:hover:not(:disabled) { background: var(--surface-200); }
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
.pt-check-box { flex: none; width: 16px; height: 16px; border: 1px solid var(--line-strong); border-radius: var(--radius-sm); background: var(--surface-0); display: grid; place-items: center; color: var(--on-brand); }
.pt-check-box::after { content: ""; width: 8px; height: 4px; border-left: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(-45deg) translate(1px, -1px); opacity: 0; }
.pt-check input:checked + .pt-check-box { background: var(--brand); border-color: var(--brand); }
.pt-check input:checked + .pt-check-box::after { opacity: 1; }
.pt-switch-wrap { display: inline-flex; align-items: center; gap: var(--space-3); font-size: var(--text-body-sm-size); cursor: pointer; }
.pt-switch { position: relative; width: 36px; height: 20px; flex: none; border-radius: var(--radius-pill); border: 1px solid var(--line-strong); background: var(--surface-200); padding: 0; cursor: pointer; }
.pt-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: var(--radius-pill); background: var(--ink-muted); transition: transform 200ms cubic-bezier(0.2,0,0,1); }
.pt-switch[aria-checked="true"] { background: var(--brand); border-color: var(--brand); }
.pt-switch[aria-checked="true"]::after { transform: translateX(16px); background: var(--on-brand); }
.pt-badge { display: inline-flex; align-items: center; gap: var(--space-1); height: 20px; padding: 0 var(--space-2); font-size: 12px; font-weight: 500; line-height: 20px; border-radius: var(--radius-sm); background: var(--surface-200); color: var(--ink); white-space: nowrap; }
.pt-badge-dot::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.pt-badge-brand { background: var(--brand-soft); color: var(--brand-text); }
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
.pt-tab[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--brand); font-weight: 600; }
.pt-tab-panel { padding-top: var(--space-4); font-size: var(--text-body-sm-size); color: var(--ink-muted); }
.pt-alert { display: grid; grid-template-columns: 20px 1fr; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); font-size: var(--text-body-sm-size); color: var(--ink); }
.pt-alert svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.pt-alert-title { font-weight: 600; margin: 0; }
.pt-alert-body { margin: 0; }
.pt-alert-info { background: var(--info-soft); } .pt-alert-info svg { color: var(--info); }
.pt-alert-success { background: var(--success-soft); } .pt-alert-success svg { color: var(--success); }
.pt-alert-warning { background: var(--warning-soft); } .pt-alert-warning svg { color: var(--warning); }
.pt-alert-danger { background: var(--danger-soft); } .pt-alert-danger svg { color: var(--danger); }
.pt-dialog { background: var(--surface-0); color: var(--ink); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow-overlay); padding: var(--space-6); max-width: 440px; width: 100%; }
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
    SHEET_CSS: String.raw`.sheet { padding: var(--space-8) var(--space-6); display: grid; gap: var(--space-12); background: var(--surface-0); color: var(--ink); }
.sheet h2.sec { font-family: var(--font-heading); font-size: var(--text-heading-2-size); line-height: var(--text-heading-2-lh); font-weight: var(--heading-weight); letter-spacing: -0.01em; margin: 0 0 var(--space-4); }
.hero { display: grid; grid-template-columns: minmax(0,1.3fr) minmax(0,1fr); gap: var(--space-8); align-items: end; }
.hero h1 { font-family: var(--font-heading); font-size: clamp(32px, 6vw, var(--text-display-size)); line-height: 1.02; font-weight: var(--heading-weight); letter-spacing: -0.025em; margin: 0; overflow-wrap: anywhere; }
.hero p { margin: var(--space-3) 0 0; color: var(--ink-muted); max-width: 46ch; }
.blocks { display: grid; grid-template-columns: 2fr 1fr 1fr; grid-template-rows: 72px 48px; gap: var(--space-2); }
.blocks i { border-radius: var(--radius-lg); }
.blocks i:nth-child(1) { background: var(--brand); grid-row: span 2; }
.blocks i:nth-child(2) { background: var(--ink); }
.blocks i:nth-child(3) { background: var(--brand-soft); }
.blocks i:nth-child(4) { background: var(--info); }
.blocks i:nth-child(5) { background: var(--surface-200); }
.swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: var(--space-3); }
.sw { border: 1px solid var(--line); border-radius: var(--radius-md); overflow: hidden; background: var(--surface-0); }
.sw i { display: block; height: 44px; border-bottom: 1px solid var(--line); }
.sw b { display: block; font-size: 12.5px; font-weight: 600; padding: 6px 8px 0; }
.sw code { display: block; font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted); padding: 0 8px 6px; }
.types { display: grid; gap: var(--space-4); }
.ty { display: grid; grid-template-columns: 120px minmax(0,1fr); gap: var(--space-4); align-items: baseline; border-bottom: 1px solid var(--line); padding-bottom: var(--space-3); }
.ty small { font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted); line-height: 1.4; }
.ty div { overflow-wrap: anywhere; }
.two { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: var(--space-6); }
.stack { display: grid; gap: var(--space-4); align-content: start; }
.rowx { display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center; }
.stage { background: color-mix(in srgb, var(--ink) 40%, transparent); border-radius: var(--radius-lg); padding: var(--space-8) var(--space-4); display: grid; place-items: center; }
.scale { display: grid; gap: var(--space-2); }
.scale div { display: grid; grid-template-columns: 80px 48px minmax(0,1fr); gap: var(--space-3); align-items: center; font-size: 12.5px; }
.scale code { font-family: var(--font-mono); color: var(--ink-muted); }
.scale i { height: 12px; background: var(--brand); border-radius: 2px; }
.radii { display: flex; gap: var(--space-4); flex-wrap: wrap; }
.radii div { width: 72px; height: 72px; border: 2px solid var(--ink); display: grid; place-items: end start; padding: 6px; font: 12px var(--font-mono); color: var(--ink-muted); }
@media (max-width: 720px) { .hero, .two { grid-template-columns: minmax(0,1fr); } .ty { grid-template-columns: minmax(0,1fr); gap: var(--space-1); } .sheet { padding: var(--space-6) var(--space-4); } }
`
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.DSTemplates = T;
})(this);
