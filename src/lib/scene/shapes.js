/**
 * HomeLab scene shapes. Each builder returns { kind, html, box, ... } where box = [x0, y0, x1, y1]
 * is relative to the node's anchor (bottom-centre) and is used by camera fitting and links.
 * Colours are never set here: style them in CSS (styles/tokens.css) through the `kind` class and node classes.
 *
 * Pick by what the node IS (gallery: /dev/shapes):
 *   values (array cells, DP cells, numbers) ... block · pill · pointer · frame
 *   system parts (app, cache, broker, model) .. entity({ icon }) · db · browser · queue · doc · lane
 *   small actors / items (user, token, chunk) . tile({ icon })
 *   things travelling along a link ............ packet({ icon })
 *   a measured amount ......................... bar
 */
import { ICONS } from "./icons.js";

const r2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const subText = (sub, y = 16) =>
  sub === null ? "" : `<text class="sub" x="0" y="${y}" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`;

const topCap = (x, y, w, h, r) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} H${x} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

const foldDocPath = (x0, y0, w, h, r, fold) => {
  const x1 = x0 + w, y1 = y0 + h;
  return `M${x0 + r} ${y0} H${x1 - fold} L${x1} ${y0 + fold} V${y1 - r} Q${x1} ${y1} ${x1 - r} ${y1} H${x0 + r} Q${x0} ${y1} ${x0} ${y1 - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`;
};

export const shapes = {
  /** A value cell with a little extruded side for depth. `sub` is a small caption under it (e.g. the index). */
  block({ w = 54, h = 54, depth = 6, r = 10, label = "", sub = null } = {}) {
    return {
      kind: "hl-block",
      box: [-w / 2, -(h + depth), w / 2, sub === null ? 0 : 24],
      shadowW: w,
      html:
        `<rect class="side" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-w / 2}" y="${-(h + depth)}" width="${w}" height="${h}" rx="${r}"/>` +
        `<text class="label" x="0" y="${-(depth + h / 2)}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D duotone database cylinder with top lid and disk platter seam. */
  db({ w = 136, h = 86, depth = 7, ry = 10, title = "DATABASE", label = "", sub = null } = {}) {
    const hw = w / 2, topY = -(h + depth) + ry, botY = -depth - ry;
    const cyl = (dy) => `M${-hw} ${topY + dy} L${-hw} ${botY + dy} A${hw} ${ry} 0 0 0 ${hw} ${botY + dy} L${hw} ${topY + dy} Z`;
    const labelY = title ? -28 : -38;
    return {
      kind: "hl-db",
      box: [-hw, -(h + depth), hw, sub === null ? 0 : 24],
      shadowW: w * 0.92,
      html:
        `<path class="side" d="${cyl(depth)}"/>` +
        `<path class="face" d="${cyl(0)}"/>` +
        `<ellipse class="cap" cx="0" cy="${topY}" rx="${hw}" ry="${ry}"/>` +
        `<path class="ink-soft" d="M${-hw} ${topY + 19} A${hw} ${r2(ry * 0.72)} 0 0 0 ${hw} ${topY + 19}"/>` +
        (title ? `<text class="title" x="0" y="${topY + 34}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` : "") +
        `<text class="label" x="0" y="${labelY}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D browser / client window with a titlebar and traffic-light dots. */
  browser({ w = 148, h = 72, depth = 6, r = 11, title = "CLIENT", label = "", sub = null } = {}) {
    const hw = w / 2, yTop = -(h + depth), barH = 22;
    return {
      kind: "hl-browser",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      shadowW: w,
      html:
        `<rect class="side" x="${-hw}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${w}" height="${h}" rx="${r}"/>` +
        `<path class="cap" d="${topCap(-hw, yTop, w, barH, r)}"/>` +
        `<circle class="win-dot" cx="${-hw + 12}" cy="${yTop + 11}" r="2.2"/>` +
        `<circle class="win-dot" cx="${-hw + 20}" cy="${yTop + 11}" r="2.2"/>` +
        `<circle class="win-dot" cx="${-hw + 28}" cy="${yTop + 11}" r="2.2"/>` +
        `<text class="title" x="14" y="${yTop + 11}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` +
        `<text class="label" x="0" y="${yTop + barH + (h - barH) / 2}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D duotone entity card with an extruded left icon badge. */
  entity({ w = 160, h = 68, depth = 6, r = 11, icon = "server", title = "", label = "", sub = null } = {}) {
    // grow to fit the text right of the badge (mono 13.5px label ≈ 8.2px/char, 10.5px title ≈ 7px/char).
    // Width is fixed at setup: if a later step sets a longer `text`, pass `w` for the longest one.
    w = Math.max(w, Math.ceil(62 + Math.max(String(label).length * 8.2, String(title).length * 7)));
    const hw = w / 2, yTop = -(h + depth);
    const bx = -hw + 10, by = yTop + (h - 38) / 2;
    const tx = 24;
    const titleY = -(depth + h * 0.65);
    const labelY = title ? -(depth + h * 0.31) : -(depth + h * 0.5);
    return {
      kind: "hl-entity",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      shadowW: w,
      html:
        `<rect class="side" x="${-hw}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="badge-side" x="${bx}" y="${by + 2.5}" width="38" height="38" rx="9"/>` +
        `<rect class="cap" x="${bx}" y="${by}" width="38" height="38" rx="9"/>` +
        `<g class="hl-ic" transform="translate(${bx + 7} ${by + 7})">${ICONS[icon] || ""}</g>` +
        (title ? `<text class="title" x="${tx}" y="${titleY}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` : "") +
        `<text class="label" x="${tx}" y="${labelY}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  cache(opts = {}) { return shapes.entity({ icon: "zap", title: "CACHE", ...opts }); },
  server(opts = {}) { return shapes.entity({ icon: "server", title: "APP", ...opts }); },
  shield(opts = {}) { return shapes.entity({ icon: "shield", title: "GUARD", ...opts }); },
  model(opts = {}) { return shapes.entity({ icon: "sparkles", title: "MODEL", ...opts }); },
  /**
   * A small square tile with a big icon and a caption under it: users, tokens, chunks, files, keys…
   * Use where a lesson needs many small items (a row of chunks, three users) instead of wide entity cards.
   */
  tile({ w = 62, h = 56, depth = 6, r = 12, icon = "user", label = "", sub = null } = {}) {
    const hw = w / 2, yTop = -(h + depth), cy = -(depth + h / 2), k = 1.25;
    return {
      kind: "hl-tile",
      box: [-hw, yTop, hw, sub !== null ? 40 : label !== "" ? 24 : 0],
      shadowW: w,
      html:
        `<rect class="side" x="${-hw}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${w}" height="${h}" rx="${r}"/>` +
        `<g class="hl-ic" transform="translate(${r2(-12 * k)} ${r2(cy - 12 * k)}) scale(${k})">${ICONS[icon] || ""}</g>` +
        (label === "" ? "" : `<text class="label" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`) +
        subText(sub, 32),
    };
  },
  /** A 2.5D folded document / payload / log card. */
  doc({ w = 138, h = 68, depth = 6, r = 10, fold = 14, title = "", label = "", sub = null } = {}) {
    const hw = w / 2, yTop = -(h + depth);
    const fx = hw - fold;
    const titleY = -(depth + h * 0.65);
    const labelY = title ? -(depth + h * 0.31) : -(depth + h * 0.5);
    return {
      kind: "hl-doc",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      shadowW: w,
      html:
        `<path class="side" d="${foldDocPath(-hw, -h, w, h, r, fold)}"/>` +
        `<path class="face" d="${foldDocPath(-hw, yTop, w, h, r, fold)}"/>` +
        `<path class="cap" d="M${fx} ${yTop} V${yTop + fold - 3} Q${fx} ${yTop + fold} ${fx + 3} ${yTop + fold} H${hw} Z"/>` +
        (title ? `<text class="title" x="-4" y="${titleY}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` : "") +
        `<text class="label" x="-2" y="${labelY}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D queue / buffer channel with slot partitions. */
  queue({ w = 176, h = 58, depth = 6, r = 10, slots = 4, title = "", label = "", sub = null } = {}) {
    const hw = w / 2, yTop = -(h + depth);
    const pad = 8, slotY = title ? yTop + 21 : yTop + 8, slotH = title ? h - 29 : h - 16, slotW = w - pad * 2;
    const divs = Array.from({ length: Math.max(0, slots - 1) }, (_, i) => {
      const dx = r2(-slotW / 2 + ((i + 1) * slotW) / slots);
      // with a label, dividers shrink to short ticks at the slot edges so they never cross the text
      return label === ""
        ? `<path class="ink-soft" d="M${dx} ${slotY + 3} V${slotY + slotH - 3}"/>`
        : `<path class="ink-soft" d="M${dx} ${slotY + 2} v5M${dx} ${slotY + slotH - 7} v5"/>`;
    }).join("");
    return {
      kind: "hl-queue",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      shadowW: w,
      html:
        `<rect class="side" x="${-hw}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="cap" x="${-slotW / 2}" y="${slotY}" width="${slotW}" height="${slotH}" rx="6"/>` +
        divs +
        (title ? `<text class="title" x="0" y="${yTop + 11}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` : "") +
        `<text class="label" x="0" y="${slotY + slotH / 2}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D horizontal swimlane / timeline track. */
  lane({ w = 380, h = 44, depth = 4, r = 10, tagW = 84, title = "", label = "", sub = null } = {}) {
    const hw = w / 2, yTop = -(h + depth);
    return {
      kind: "hl-lane",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      html:
        `<rect class="side" x="${-hw}" y="${-h}" width="${w}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${w}" height="${h}" rx="${r}"/>` +
        (title ? `<path class="cap" d="M${-hw + r} ${yTop} H${-hw + tagW} V${yTop + h} H${-hw + r} Q${-hw} ${yTop + h} ${-hw} ${yTop + h - r} V${yTop + r} Q${-hw} ${yTop} ${-hw + r} ${yTop} Z"/>` : "") +
        (title ? `<text class="title" x="${-hw + tagW / 2}" y="${yTop + h / 2}" text-anchor="middle" dominant-baseline="central">${esc(title)}</text>` : "") +
        `<text class="label" x="${title ? tagW / 2 : 0}" y="${yTop + h / 2}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
    };
  },
  /** A 2.5D progress / metric bar whose fill width tweens through the `w` prop (px). */
  bar({ maxW = 180, h = 28, depth = 4, r = 8, label = "", sub = null } = {}) {
    const hw = maxW / 2, yTop = -(h + depth);
    return {
      kind: "hl-bar",
      box: [-hw, yTop, hw, sub === null ? 0 : 24],
      html:
        `<rect class="track" x="${-hw}" y="${yTop}" width="${maxW}" height="${h + depth}" rx="${r}"/>` +
        `<rect class="side" x="${-hw}" y="${-h}" width="${maxW}" height="${h}" rx="${r}"/>` +
        `<rect class="face" x="${-hw}" y="${yTop}" width="${maxW}" height="${h}" rx="${r}"/>` +
        `<text class="label" x="0" y="${yTop + h / 2}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` +
        (sub === null ? "" : `<text class="sub" x="0" y="16" text-anchor="middle" dominant-baseline="central">${esc(sub)}</text>`),
      draw(g, p) {
        const w = Math.max(0, Math.min(maxW, p.w ?? maxW));
        for (const elBar of g.querySelectorAll("rect.side, rect.face")) elBar.setAttribute("width", r2(w));
      },
    };
  },
  /** A label that sizes itself to its text. Good for sums, notes, verdicts. */
  pill({ text = "", h = 26, pad = 11 } = {}) {
    return {
      kind: "hl-pill",
      box: [-40, -h, 40, 0],
      autoWidth: { h, pad, depth: 0 },
      html:
        `<rect class="bg" x="-40" y="${-h}" width="80" height="${h}" rx="${h / 2}"/>` +
        `<text class="label" x="0" y="${-h / 2}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`,
    };
  },
  /** A 2.5D tactile request / token / message chip that auto-sizes to its text. */
  packet({ text = "", icon = null, h = 28, pad = 12, depth = 3 } = {}) {
    const iconW = icon && ICONS[icon] ? 16 : 0;
    return {
      kind: "hl-packet",
      box: [-44, -(h + depth), 44, 0],
      autoWidth: { h, pad, iconW, depth },
      html:
        `<rect class="side" x="-44" y="${-h}" width="88" height="${h}" rx="${h / 2}"/>` +
        `<rect class="bg" x="-44" y="${-(h + depth)}" width="88" height="${h}" rx="${h / 2}"/>` +
        (iconW ? `<g class="hl-ic pk-ic">${ICONS[icon]}</g>` : "") +
        `<text class="label" x="${iconW / 2}" y="${-(depth + h / 2)}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`,
    };
  },
  /** An upward arrow with a name tag: l, r, i, j, head, top… Anchor = arrow tip. */
  pointer({ text = "" } = {}) {
    return {
      kind: "hl-pointer",
      box: [-16, 0, 16, 34],
      html:
        `<path class="tip" d="M0 0 L7 9 L-7 9 Z"/>` +
        `<rect class="bg" x="-14" y="11" width="28" height="22" rx="6"/>` +
        `<text class="label" x="0" y="22" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`,
    };
  },
  /** A window / range highlight whose width tweens through the `w` prop (px). */
  frame({ h = 76, top = -68, r = 14 } = {}) {
    return {
      kind: "hl-frame",
      box: null,
      html: `<rect class="bg" y="${top}" height="${h}" rx="${r}"/>`,
      draw(g, p) {
        const rect = g.firstElementChild;
        const w = Math.max(0, p.w ?? 0);
        rect.setAttribute("x", r2(-w / 2));
        rect.setAttribute("width", r2(w));
      },
    };
  },
};
