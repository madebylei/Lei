// Card 4: stats, 630x340 — towers of stacked blocks dropping in, number on
// top. Log scale so small counts still show.

import { cardOpen, cardBg, sq, anim, mkText, sampleBadge } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 630, H = 340, DUR = 11;
const MAXB = 6, BS = 32, GAP = 6;

export async function render({ theme, data }) {
  const texts = [];
  const T = mkText(texts);
  const items = [
    ["commits", data.totals.commits],
    ["PRs", data.totals.prs],
    ["issues", data.totals.issues],
    ["stars", data.totals.stars],
    ["repos", data.totals.repos],
  ];
  const max = Math.max(...items.map(([, v]) => v), 1);
  const margin = 46, base = 266;
  const colW = (W - margin * 2) / items.length;
  let inner = "";

  inner += `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(margin - 6, 46, "STATS", { size: 20, weight: 700, fill: theme.text }) + "</g>";
  // baseline made of squares
  const nBase = Math.floor((W - margin * 2) / 22);
  for (let i = 0; i <= nBase; i++) {
    inner += sq(margin + i * 22, base + 22, 9, theme.sq[1],
      `class="a" ${anim("pop", 0.1 + i * 0.02, DUR)}`);
  }

  items.forEach(([label, v], i) => {
    const cx = margin + i * colW + (colW - BS) / 2;
    const n = Math.max(1, Math.round((Math.log(1 + v) / Math.log(1 + max)) * MAXB));
    for (let b = 0; b < n; b++) {
      const y = base - (b + 1) * (BS + GAP) + GAP;
      const lvl = 1 + Math.round((b / Math.max(n - 1, 1)) * 3);
      inner += sq(cx, y, BS, theme.sq[lvl],
        `class="a" ${anim("drop", 0.25 + i * 0.16 + b * 0.09, DUR)}`);
    }
    const topY = base - n * (BS + GAP) + GAP;
    inner += `<g class="a" ${anim("fade", 0.25 + i * 0.16 + n * 0.09 + 0.1, DUR)}>` +
      T(cx + BS / 2, topY - 12, v.toLocaleString("en-US"), { size: 19, weight: 700, fill: theme.text, anchor: "middle" }) +
      "</g>";
    inner += `<g class="a" ${anim("fade", 0.4 + i * 0.1, DUR)}>` +
      T(cx + BS / 2, base + 56, label, { size: 13, fill: theme.sub, anchor: "middle" }) +
      "</g>";
  });

  if (data.sample) inner += sampleBadge(theme, W, H, DUR);
  const css = await fontFaceCss(texts.join(""));
  return { name: "stats", w: W, h: H,
    svg: cardOpen(W, H, "GitHub stats", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
