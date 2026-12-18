// Card 8: link buttons — four small cards, logo + label. Each is wrapped in
// an <a> in the README since SVGs loaded as images can't contain links.

import { cardOpen, cardBg, anim, mkText, f } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";
import * as icons from "simple-icons";

const W = 300, H = 96, DUR = 12;

const OVERRIDES = { mail: null, email: null };

function iconFor(name) {
  const key = name.toLowerCase().trim();
  if (key in OVERRIDES) return null;
  const slug = key.replace(/\./g, "dot").replace(/[^a-z0-9]/g, "");
  const icon = icons["si" + slug[0].toUpperCase() + slug.slice(1)];
  return icon ? { path: icon.path, hex: "#" + icon.hex } : null;
}

function mailIcon(x, y, s, color) {
  const u = s / 24;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(u)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7 L12 13.5 L21 7"/>
</g>`;
}

export async function render({ theme, link, index }) {
  const texts = [];
  const T = mkText(texts);
  const icon = iconFor(link.icon || link.label);
  const is = 34, ix = 26, iy = (H - is) / 2;
  let inner = `<g class="a" ${anim("flip", 0.1 + index * 0.08, DUR)}>` +
    (icon
      ? `<g transform="translate(${f(ix)},${f(iy)}) scale(${f(is / 24)})"><path d="${icon.path}" fill="${theme.text}"/></g>`
      : mailIcon(ix, iy, is, theme.accent)) +
    T(ix + is + 18, H / 2 + 7, link.label, { size: 18, weight: 700, fill: theme.text }) +
    "</g>";

  const css = await fontFaceCss(texts.join(""));
  return { name: `link-${link.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, w: W, h: H,
    svg: cardOpen(W, H, link.label, css) + cardBg(theme, W, H) + inner + "</svg>" };
}
