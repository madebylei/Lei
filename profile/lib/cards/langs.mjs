// Card 5: languages, 630x340 — a 10x10 grid where each square is 1%,
// filling in square by square, legend on the right.

import { cardOpen, cardBg, sq, anim, mkText } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 630, H = 340, DUR = 11;
const N = 10, CELL = 25, SQ = 20;

export async function render({ theme, data }) {
  const texts = [];
  const T = mkText(texts);
  const gx = 46, gy = 68;
  let inner = "";

  inner += `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(gx - 4, 46, "LANGUAGES", { size: 20, weight: 700, fill: theme.text }) + "</g>";

  // assign each of the 100 squares to a language by cumulative percent
  const langs = data.languages;
  const bounds = [];
  let acc = 0;
  for (const l of langs) { bounds.push({ l, from: acc }); acc += l.pct; }
  const langAt = (i) => {
    for (let k = bounds.length - 1; k >= 0; k--) if (i >= bounds[k].from) return bounds[k].l;
    return null;
  };

  for (let i = 0; i < N * N; i++) {
    const r = Math.floor(i / N), c = i % N;
    const l = i < acc ? langAt(i) : null;
    const fill = l ? l.color : theme.sq[0];
    inner += sq(gx + c * CELL, gy + r * CELL, SQ, fill,
      `class="a" ${anim("pop", 0.2 + i * 0.02, DUR)}`);
  }

  // legend
  const lx = 340;
  if (langs.length === 0) {
    inner += `<g class="a" ${anim("fade", 0.7, DUR)}>` +
      T(lx, 100, "no public code yet", { size: 15, fill: theme.sub }) +
      T(lx, 126, "ship something and", { size: 12.5, fill: theme.sub }) +
      T(lx, 144, "this grid fills in", { size: 12.5, fill: theme.sub }) +
      "</g>";
  }
  langs.forEach((l, i) => {
    const y = 92 + i * 42;
    inner += `<g class="a" ${anim("fade", 0.7 + i * 0.14, DUR)}>` +
      sq(lx, y - 14, 15, l.color) +
      T(lx + 26, y, l.name, { size: 15, fill: theme.text }) +
      T(lx + 26, y + 20, `${l.pct}%`, { size: 12.5, fill: theme.sub }) +
      "</g>";
  });

  if (data.sample) inner += sampleBadge(theme, W, H, DUR);
  const css = await fontFaceCss(texts.join(""));
  return { name: "languages", w: W, h: H,
    svg: cardOpen(W, H, "Languages", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
