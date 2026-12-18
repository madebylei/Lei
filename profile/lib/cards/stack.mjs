// Card 3: stack, 1280 wide — 8 square tiles per row, logo + name,
// flipping in one by one.

import { cardOpen, cardBg, sq, anim, mkText, f, esc } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";
import * as icons from "simple-icons";

const W = 1280, DUR = 12, COLS = 8;

const OVERRIDES = { css3: "css", "node.js": "nodedotjs", "next.js": "nextdotjs", "three.js": "threedotjs" };

function slugify(name) {
  const key = name.toLowerCase().trim();
  if (OVERRIDES[key]) return OVERRIDES[key];
  return key.replace(/\./g, "dot").replace(/[^a-z0-9]/g, "");
}

function iconFor(name) {
  const slug = slugify(name);
  const exportName = "si" + slug[0].toUpperCase() + slug.slice(1);
  const icon = icons[exportName];
  if (icon) return { path: icon.path, hex: "#" + icon.hex };
  return null;
}

// Fallback: a simple line icon (code brackets) when simple-icons has no logo.
function lineIcon(x, y, s, color) {
  const u = s / 24;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(u)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<path d="M8 6 L3 12 L8 18"/><path d="M16 6 L21 12 L16 18"/><path d="M13.5 4 L10.5 20"/>
</g>`;
}

export async function render({ theme, cfg }) {
  const texts = [];
  const T = mkText(texts);
  const items = cfg.stack.slice(0, 16);
  const rows = Math.ceil(items.length / COLS);
  const gap = 13, margin = 40;
  const tw = Math.floor((W - margin * 2 - gap * (COLS - 1)) / COLS);
  const th = 150;
  const top = 92;
  const H = top + rows * th + (rows - 1) * gap + 34;
  let inner = "";

  inner += `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(44, 54, "STACK", { size: 22, weight: 700, fill: theme.text }) +
    T(44, 76, "// the tools i reach for", { size: 13, fill: theme.sub }) + "</g>";
  // little deco squares next to the title
  [4, 3, 2, 1].forEach((lvl, i) => {
    inner += sq(150 + i * 26, 38, 18, theme.sq[lvl], `class="a" ${anim("pop", 0.1 + i * 0.08, DUR)}`);
  });

  items.forEach((name, i) => {
    const col = i % COLS, row = Math.floor(i / COLS);
    const x = margin + col * (tw + gap), y = top + row * (th + gap);
    const delay = 0.3 + i * 0.1;
    const icon = iconFor(name);
    const iconSize = 56;
    const ix = x + (tw - iconSize) / 2, iy = y + 26;
    inner += `<g class="a" ${anim("flip", delay, DUR)}>` +
      `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="14" fill="${theme.sq[0]}" stroke="${theme.border}"/>` +
      (icon
        ? `<g transform="translate(${f(ix)},${f(iy)}) scale(${f(iconSize / 24)})"><path d="${icon.path}" fill="${icon.hex}"/></g>`
        : lineIcon(ix, iy, iconSize, theme.accent)) +
      T(x + tw / 2, y + th - 24, name, { size: 13.5, fill: theme.text, anchor: "middle" }) +
      "</g>";
  });

  const css = await fontFaceCss(texts.join(""));
  return { name: "stack", w: W, h: H,
    svg: cardOpen(W, H, "Stack", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
