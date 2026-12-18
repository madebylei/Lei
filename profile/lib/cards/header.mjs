// Card 1: header, 1280x420.
// Left: photo as a 40x40 grid of rounded squares (levels -> theme ramp).
// Right: a random "contribution graph" grid; the name's pixels light up
// left-to-right, then a soft light sweeps across. Role + location below.

import { cardOpen, cardBg, sq, anim, rng, hashStr, mkText, f, esc } from "../svg.mjs";
import { levelToColor } from "../theme.mjs";
import { pixelCells } from "../pixelfont.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const W = 1280, H = 420, DUR = 14;

export async function render({ theme, cfg, photo }) {
  const texts = [];
  const T = mkText(texts);
  const rand = rng(parseInt(hashStr(cfg.name).slice(0, 8), 16));
  let inner = "";

  // ---- photo grid (left) -------------------------------------------------
  const cell = 10, sqs = 8.6, gx = 44, gy = 10;
  for (let r = 0; r < photo.size; r++) {
    for (let c = 0; c < photo.size; c++) {
      const lvl = photo.levels[r * photo.size + c];
      inner += sq(gx + c * cell, gy + r * cell, sqs, levelToColor(theme, lvl),
        `class="a" ${anim("pop", (c + r) * 0.012, DUR)}`);
    }
  }

  // ---- name grid (right) -------------------------------------------------
  const areaX = 520, areaY = 44, areaW = 716, areaH = 210;
  const name = cfg.name.toUpperCase().slice(0, 8);
  const { cells, cols: nameCols } = pixelCells(name);
  const ncell = Math.min(26, Math.floor((areaW - 40) / Math.max(nameCols, 7)), Math.floor(areaH / 7));
  const gcols = Math.floor(areaW / ncell), grows = Math.floor(areaH / ncell);
  const ox = areaX + Math.floor((areaW - gcols * ncell) / 2);
  const oy = areaY + Math.floor((areaH - grows * ncell) / 2);
  const nx = ox + Math.floor((gcols - nameCols) * ncell / 2);
  const ny = oy + Math.floor((grows - 7) * ncell / 2);
  const lit = new Set(cells.map((c) => `${c.x},${c.y}`));

  // base grid: random contribution-graph shades
  for (let r = 0; r < grows; r++) {
    for (let c = 0; c < gcols; c++) {
      const v = rand();
      const lvl = v < 0.45 ? 0 : v < 0.78 ? 1 : 2;
      inner += sq(ox + c * ncell + 1.5, oy + r * ncell + 1.5, ncell - 3,
        levelToColor(theme, lvl), `class="a" ${anim("pop", 0.35 + (c + r) * 0.006, DUR)}`);
    }
  }
  // lit name squares, left-to-right
  const litDelay = (c) => 1.0 + c * (1.1 / Math.max(nameCols, 1));
  for (const cellInfo of cells) {
    inner += sq(nx + cellInfo.x * ncell + 1, ny + cellInfo.y * ncell + 1, ncell - 2,
      theme.sq[4], `class="a" ${anim("pop", litDelay(cellInfo.x), DUR)}`);
  }
  // soft light sweep across the name once it is built
  const sweepDelay = litDelay(nameCols) + 0.4;
  const sweepW = 120, sweepDist = nameCols * ncell + 240;
  inner += `<defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</linearGradient><clipPath id="nameclip"><rect x="${f(nx)}" y="${f(ny)}" width="${f(nameCols * ncell)}" height="${f(7 * ncell)}"/></clipPath></defs>
<g clip-path="url(#nameclip)"><rect x="${f(nx - sweepW)}" y="${f(ny - 10)}" width="${sweepW}" height="${f(7 * ncell + 20)}" fill="url(#sw)" opacity="0" style="animation:sweep ${DUR}s ease-in-out ${sweepDelay.toFixed(3)}s both infinite"/></g>`;

  // ---- role / location -----------------------------------------------------
  const tx = nx, ty = ny + 7 * ncell + 58;
  inner += `<g class="a" ${anim("fade", 1.6, DUR)}>` +
    T(tx, ty, cfg.role, { size: 22, weight: 700, fill: theme.text }) + "</g>";
  const cursorX = tx + cfg.role.length * 13.3 + 10;
  inner += sq(cursorX, ty - 19, 15, theme.accent, `${anim("blink", 0, 1.6)}`);
  inner += `<g class="a" ${anim("fade", 1.75, DUR)}>` +
    T(tx, ty + 34, cfg.location, { size: 15, fill: theme.sub }) + "</g>";

  const css = `@keyframes sweep{0%{opacity:0;transform:translateX(0)}2%{opacity:1}8%{opacity:0;transform:translateX(${f(sweepDist)}px)}100%{opacity:0;transform:translateX(${f(sweepDist)}px)}}\n` +
    (await fontFaceCss(texts.join("")));
  return { name: "header", w: W, h: H,
    svg: cardOpen(W, H, `${cfg.name} — ${cfg.role}`, css) + cardBg(theme, W, H) + inner + "</svg>" };
}
