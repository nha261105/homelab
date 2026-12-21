/**
 * HomeLab scene icons — 24×24 grid, Lucide-style strokes (https://lucide.dev, ISC) redrawn as two layers:
 *   duotone → soft fill, recoloured by the node state (is-active / is-good / is-warn / is-bad / is-out)
 *   ink     → the outline
 * Colours live in CSS (.hl-ic .duotone / .hl-ic .ink in styles/tokens.css), never here.
 *
 * Use through a shape: shapes.entity({ icon: "queue" }), shapes.tile({ icon: "user" }), shapes.packet({ icon: "zap" }).
 * Browse them all at /dev/shapes. To add one: keep the 24 grid, 2px-ish strokes, a fill layer that reads
 * at 16px, then add it to the right group below.
 */

/** [duotone, ink] → SVG markup for one icon. */
const ic = (fill, ink) => `<g class="duotone">${fill}</g><g class="ink">${ink}</g>`;

export const ICON_GROUPS = {
  infra: {
    server: ic(
      '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/>',
      '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M15 6.5h2M15 17.5h2"/>',
    ),
    db: ic(
      '<path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5c0 1.66-3.58 3-8 3S4 6.66 4 5z"/>',
      '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
    ),
    zap: ic('<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>', '<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>'),
    queue: ic(
      '<rect x="3" y="6" width="18" height="12" rx="2"/>',
      '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12M15 6v12M1 12h1M22 12h1"/>',
    ),
    balancer: ic(
      '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="12" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/>',
      '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="12" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v9M12 11.5 5.8 16.6M12 11.5l6.2 5.1"/>',
    ),
    globe: ic(
      '<circle cx="12" cy="12" r="9"/>',
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    ),
    dns: ic(
      '<path d="M5 5h11l3 3.5-3 3.5H5z"/>',
      '<path d="M12 2v3M12 12v10M8 22h8M5 5h11l3 3.5-3 3.5H5z"/>',
    ),
    gateway: ic(
      '<path d="M4 21V10a8 8 0 0 1 16 0v11z"/>',
      '<path d="M4 21V10a8 8 0 0 1 16 0v11M2 21h20M9 21v-5a3 3 0 0 1 6 0v5"/>',
    ),
    container: ic(
      '<path d="M12 2 21 7v10l-9 5-9-5V7z"/>',
      '<path d="M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    ),
    cloud: ic(
      '<path d="M7 19h10a4.5 4.5 0 0 0 .5-8.98A6 6 0 0 0 6 11.5 3.75 3.75 0 0 0 7 19z"/>',
      '<path d="M7 19h10a4.5 4.5 0 0 0 .5-8.98A6 6 0 0 0 6 11.5 3.75 3.75 0 0 0 7 19z"/>',
    ),
    router: ic(
      '<rect x="3" y="13" width="18" height="8" rx="2"/>',
      '<rect x="3" y="13" width="18" height="8" rx="2"/><path d="M7 17h.01M11 17h.01M17 13V8M14 5.5a4.2 4.2 0 0 1 6 0M12 3a7.8 7.8 0 0 1 10 0"/>',
    ),
    window: ic(
      '<rect x="3" y="4" width="18" height="16" rx="2.5"/>',
      '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01M11.5 6.5h.01"/>',
    ),
    phone: ic(
      '<rect x="6" y="2" width="12" height="20" rx="2.5"/>',
      '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    ),
    plug: ic(
      '<path d="M6 8h12v3a6 6 0 0 1-12 0z"/>',
      '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
    ),
    cpu: ic(
      '<rect x="7" y="7" width="10" height="10" rx="2"/>',
      '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>',
    ),
  },
  security: {
    lock: ic(
      '<rect x="4" y="11" width="16" height="10" rx="2"/>',
      '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
    ),
    key: ic(
      '<circle cx="7.5" cy="15.5" r="4.5"/>',
      '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M16 7l3 3M13.5 9.5l2 2"/>',
    ),
    shield: ic(
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    ),
    token: ic(
      '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z"/>',
      '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4zM14 5v2M14 11v2M14 17v2"/>',
    ),
    user: ic(
      '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0z"/>',
      '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
    ),
    users: ic(
      '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0z"/>',
      '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 4 6"/>',
    ),
    eye: ic(
      '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/>',
      '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ),
  },
  data: {
    doc: ic(
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>',
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
    ),
    log: ic(
      '<rect x="3" y="3" width="18" height="18" rx="3"/>',
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h.01M10 8h7M7 12h.01M10 12h7M7 16h.01M10 16h4"/>',
    ),
    table: ic(
      '<rect x="3" y="4" width="18" height="5" rx="2"/>',
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14.5h18M9 9v11"/>',
    ),
    folder: ic(
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    ),
    book: ic(
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/>',
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    ),
    chart: ic(
      '<rect x="4" y="12" width="4" height="8" rx="1"/><rect x="10" y="7" width="4" height="13" rx="1"/><rect x="16" y="4" width="4" height="16" rx="1"/>',
      '<path d="M4 20V12h4v8M10 20V7h4v13M16 20V4h4v16M2 20h20"/>',
    ),
    hash: ic(
      '<path d="M9.3 9h6l-.7 6h-6z"/>',
      '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    ),
    grid: ic(
      '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
      '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
    ),
    layers: ic(
      '<path d="m12 2 10 5-10 5L2 7z"/>',
      '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    ),
    mail: ic(
      '<rect x="2" y="4" width="20" height="16" rx="2"/>',
      '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    ),
    code: ic(
      '<rect x="2" y="4" width="20" height="16" rx="3"/>',
      '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    ),
    terminal: ic(
      '<rect x="3" y="4" width="18" height="16" rx="3"/>',
      '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 10 3 2.5L7 15M12 15h5"/>',
    ),
    git: ic(
      '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>',
      '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M18 9a6 6 0 0 1-6 6H9"/>',
    ),
    flow: ic(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h5a2.5 2.5 0 0 1 2.5 2.5v5"/>',
    ),
  },
  ai: {
    sparkles: ic(
      '<path d="M11 3 13 8l5 2-5 2-2 5-2-5-5-2 5-2z"/>',
      '<path d="M11 3 13 8l5 2-5 2-2 5-2-5-5-2 5-2zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/>',
    ),
    brain: ic(
      '<path d="M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 3.5 8a3.5 3.5 0 0 0 0 6A3 3 0 0 0 6 19a3 3 0 0 0 6 1zM12 5a3 3 0 0 1 5.6-1.5A3 3 0 0 1 20.5 8a3.5 3.5 0 0 1 0 6A3 3 0 0 1 18 19a3 3 0 0 1-6 1z"/>',
      '<path d="M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 3.5 8a3.5 3.5 0 0 0 0 6A3 3 0 0 0 6 19a3 3 0 0 0 6 1zM12 5a3 3 0 0 1 5.6-1.5A3 3 0 0 1 20.5 8a3.5 3.5 0 0 1 0 6A3 3 0 0 1 18 19a3 3 0 0 1-6 1zM12 5v15"/>',
    ),
    prompt: ic(
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 8h8M8 12h5"/>',
    ),
    vector: ic(
      '<circle cx="17" cy="7" r="3"/>',
      '<path d="M4 3v17h17M4 20 15 9"/><circle cx="17" cy="7" r="3"/>',
    ),
    target: ic(
      '<circle cx="12" cy="12" r="5.5"/>',
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.8"/>',
    ),
    gauge: ic(
      '<path d="M3.3 19A10 10 0 1 1 20.7 19z"/>',
      '<path d="M3.3 19A10 10 0 1 1 20.7 19zM12 15l4-5"/>',
    ),
    coin: ic(
      '<circle cx="12" cy="12" r="9"/>',
      '<circle cx="12" cy="12" r="9"/><path d="M15 9.2A3 3 0 0 0 12 7.5c-1.66 0-3 .9-3 2.25S10.34 12 12 12s3 .9 3 2.25-1.34 2.25-3 2.25A3 3 0 0 1 9 14.8M12 6v1.5M12 16.5V18"/>',
    ),
  },
  status: {
    clock: ic(
      '<circle cx="12" cy="12" r="9"/>',
      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ),
    calendar: ic(
      '<rect x="3" y="5" width="18" height="16" rx="2"/>',
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ),
    retry: ic(
      '<circle cx="12" cy="12" r="6"/>',
      '<path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>',
    ),
    alert: ic(
      '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
      '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    ),
    bell: ic(
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>',
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10.3 21a2 2 0 0 0 3.4 0"/>',
    ),
    search: ic(
      '<circle cx="11" cy="11" r="7"/>',
      '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    ),
    filter: ic('<path d="M3 4h18l-7 8v6l-4 2v-8z"/>', '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>'),
    check: ic('<circle cx="12" cy="12" r="9"/>', '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
    x: ic('<circle cx="12" cy="12" r="9"/>', '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>'),
  },
};

/** Flat name → markup map used by the shapes. */
export const ICONS = Object.assign({}, ...Object.values(ICON_GROUPS));

/** Friendly aliases, so lessons can say what the thing IS. */
const ALIASES = {
  cache: "zap", app: "server", api: "plug", lb: "balancer", cdn: "globe", gpu: "cpu", model: "sparkles",
  chunk: "grid", embedding: "vector", eval: "target", metric: "gauge", cost: "coin", ttl: "clock",
  file: "doc", ticket: "token", client: "window", browser: "window", warn: "alert", ok: "check", fail: "x",
};
for (const [alias, name] of Object.entries(ALIASES)) ICONS[alias] = ICONS[name];

export const ICON_ALIASES = ALIASES;
/** Markup for one icon, or "" if the name is unknown. */
export const icon = (name) => (name && ICONS[name]) || "";
