// Card 2: about, 1280 wide — a `git log --graph` panel.
// A rail of squares draws itself down the left side; each commit node pops in
// with its hash, message and date. The newest line carries (HEAD -> main).

import { cardOpen, cardBg, sq, anim, hashStr, mkText, f } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 1280, DUR = 12;

export async function render({ theme, cfg }) {
  const texts = [];
  const T = mkText(texts);
  const rows = cfg.about.slice(0, 6);
  const rowH = 52, top = 96, railX = 60;
  const H = top + rows.length * rowH + 34;
  let inner = "";

  inner += `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(44, 52, "$ git log --graph --oneline", { size: 17, fill: theme.sub }) + "</g>";

  // rail squares (branch line drawing down)
  const railTop = 78, railBottom = H - 30;
  const nRail = Math.floor((railBottom - railTop) / 13);
  for (let i = 0; i <= nRail; i++) {
    inner += sq(railX, railTop + i * 13, 9, theme.sq[2],
      `class="a" ${anim("pop", 0.15 + i * 0.045, DUR)}`);
  }

  rows.forEach((row, i) => {
    const cy = top + i * rowH + 8;
    const tNode = 0.15 + (cy - railTop) / 13 * 0.045;
    // commit node
    inner += sq(railX - 4.5, cy - 13, 18, theme.sq[4],
      `class="a" ${anim("pop", tNode, DUR)}`);
    const tRow = tNode + 0.12;
    const hash = hashStr(row.message).slice(0, 7);
    inner += `<g class="a" ${anim("fade", tRow, DUR)}>` +
      T(96, cy - 4, hash, { size: 16, weight: 700, fill: theme.accent }) +
      T(210, cy - 4, row.message, { size: 16, fill: theme.text }) +
      T(1236, cy - 4, row.date, { size: 14, fill: theme.sub, anchor: "end" }) +
      "</g>";
    if (i === 0) {
      inner += `<g class="a" ${anim("fade", tRow + 0.15, DUR)}>` +
        T(210 + row.message.length * 9.7 + 18, cy - 4, "(HEAD -> main)", { size: 15, weight: 700, fill: theme.accent }) +
        "</g>";
    }
  });

  const css = await fontFaceCss(texts.join(""));
  return { name: "about", w: W, h: H,
    svg: cardOpen(W, H, "About — git log", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
