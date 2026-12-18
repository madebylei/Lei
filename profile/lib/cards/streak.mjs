// Card 6: streak, 1280 wide — the full-year contribution graph; the squares
// of the longest streak then light up one day at a time. Right side: totals,
// current streak and longest streak with dates.

import { cardOpen, cardBg, sq, anim, mkText, sampleBadge } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 1280, H = 296, DUR = 13;
const CELL = 13, SQ = 10;

function lvl(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

const fmt = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};

export async function render({ theme, data }) {
  const texts = [];
  const T = mkText(texts);
  const gx = 46, gy = 74;
  const ncols = Math.ceil(data.days.length / 7);
  let inner = "";

  inner += `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(gx - 4, 46, "CONTRIBUTIONS", { size: 20, weight: 700, fill: theme.text }) + "</g>";

  const idxInStreak = new Map();
  if (data.streaks.longest.start) {
    let k = 0, inR = false;
    for (const d of data.days) {
      if (d.date === data.streaks.longest.start) inR = true;
      if (inR) idxInStreak.set(d.date, k++);
      if (d.date === data.streaks.longest.end) break;
    }
  }

  const buildEnd = 0.2 + ncols * 0.028 + 0.2;
  for (let i = 0; i < data.days.length; i++) {
    const c = Math.floor(i / 7), r = i % 7;
    const d = data.days[i];
    inner += sq(gx + c * CELL, gy + r * CELL, SQ, theme.sq[lvl(d.count)],
      `class="a" ${anim("pop", 0.2 + c * 0.028 + r * 0.004, DUR)}`);
    if (idxInStreak.has(d.date)) {
      inner += sq(gx + c * CELL - 1, gy + r * CELL - 1, SQ + 2, theme.sq[4],
        `class="a" ${anim("pop", buildEnd + idxInStreak.get(d.date) * 0.13, DUR)}`);
    }
  }

  inner += `<g class="a" ${anim("fade", buildEnd + 0.4, DUR)}>` +
    T(gx, gy + 7 * CELL + 20, "longest streak, one square per day", { size: 12.5, fill: theme.sub }) + "</g>";

  // ---- right column -------------------------------------------------------
  const rx = 800;
  const rows = [
    { n: data.totalContributions.toLocaleString("en-US"), label: "TOTAL CONTRIBUTIONS", dates: "last 365 days" },
    { n: `${data.streaks.current.days} days`, label: "CURRENT STREAK",
      dates: data.streaks.current.days ? `${fmt(data.streaks.current.start)} — ${fmt(data.streaks.current.end)}` : "no active streak" },
    { n: `${data.streaks.longest.days} days`, label: "LONGEST STREAK",
      dates: `${fmt(data.streaks.longest.start)} — ${fmt(data.streaks.longest.end)}` },
  ];
  rows.forEach((row, i) => {
    const y = 96 + i * 66;
    inner += `<g class="a" ${anim("fade", buildEnd + 0.3 + i * 0.18, DUR)}>` +
      sq(rx - 34, y - 22, 16, theme.sq[4 - i]) +
      T(rx, y, row.n, { size: 28, weight: 700, fill: theme.text }) +
      T(rx + 210, y, row.label, { size: 13, fill: theme.sub }) +
      T(rx, y + 24, row.dates, { size: 12.5, fill: theme.sub }) +
      "</g>";
  });

  if (data.sample) inner += sampleBadge(theme, W, H, DUR);
  const css = await fontFaceCss(texts.join(""));
  return { name: "streak", w: W, h: H,
    svg: cardOpen(W, H, "Contribution streak", css) + cardBg(theme, W, H) + inner + "</svg>" };
}
