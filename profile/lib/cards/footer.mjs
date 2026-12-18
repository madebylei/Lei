// Card 9: footer, 1280x140 — "git push origin main" types itself out, a bar
// of squares fills up, then "Everything up-to-date".

import { cardOpen, cardBg, sq, anim, mkText } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 1280, H = 140, DUR = 11;

export async function render({ theme }) {
  const texts = [];
  const T = mkText(texts);
  const cmd = "$ git push origin main";
  let inner = "";

  // typed command, char by char (mono font: ~12px advance at 20px size)
  [...cmd].forEach((ch, i) => {
    if (ch === " ") return;
    inner += `<g class="a" ${anim("fade", 0.15 + i * 0.055, DUR)}>` +
      T(44 + i * 12.1, 52, ch, { size: 20, weight: 700, fill: i === 0 ? theme.accent : theme.text }) +
      "</g>";
  });

  // progress bar of squares
  const n = 58, sqs = 12, gap = 8, bx = 44, by = 78;
  const barStart = 0.15 + cmd.length * 0.055 + 0.25;
  for (let i = 0; i < n; i++) {
    const lvl = i === n - 1 ? 4 : 2 + (i % 3);
    inner += sq(bx + i * (sqs + gap), by, sqs, theme.sq[lvl],
      `class="a" ${anim("pop", barStart + i * 0.035, DUR)}`);
  }
  const doneAt = barStart + n * 0.035 + 0.3;
  inner += `<g class="a" ${anim("fade", doneAt, DUR)}>` +
    T(bx, 122, "Everything up-to-date", { size: 15, fill: theme.sub }) +
    sq(bx + 21 * 9.1 + 14, 110, 13, theme.sq[4]) +
    "</g>";

  const css = await fontFaceCss(texts.join(""));
  return { name: "footer", w: W, h: H,
    svg: cardOpen(W, H, "git push origin main", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
