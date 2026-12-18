// Card 7: projects — a small full-width heading card, then one half-width
// card per repo (each gets wrapped in a link in the README).

import { cardOpen, cardBg, sq, anim, mkText, wrap } from "../svg.mjs";
import { fontFaceCss } from "../fontkit.mjs";

const DUR = 12;
const LANG_COLORS = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", CSS: "#663399",
  HTML: "#e34c26", Go: "#00ADD8", Rust: "#dea584", Java: "#b07219", "C++": "#f34b7d",
  Shell: "#89e051", Vue: "#41b883", Svelte: "#ff3e00", Ruby: "#701516", Swift: "#F05138",
};

export async function renderHeading({ theme }) {
  const W = 1280, H = 92;
  const texts = [];
  const T = mkText(texts);
  let inner = `<g class="a" ${anim("fade", 0.05, DUR)}>` +
    T(44, 58, "PROJECTS", { size: 26, weight: 700, fill: theme.text }) + "</g>";
  for (let i = 0; i < 14; i++) {
    const lvl = i % 5;
    inner += sq(300 + i * 24, 36, 16, theme.sq[lvl],
      `class="a" ${anim("pop", 0.15 + i * 0.06, DUR)}`);
  }
  const css = await fontFaceCss(texts.join(""));
  return { name: "projects", w: W, h: H,
    svg: cardOpen(W, H, "Projects", css) + cardBg(theme, W, H) + inner + "</svg>" };
}

export async function renderProject({ theme, project, index }) {
  const W = 630, H = 216;
  const texts = [];
  const T = mkText(texts);
  let inner = "";
  const d = (x) => 0.12 + x;

  inner += `<g class="a" ${anim("fade", d(0), DUR)}>` +
    T(34, 52, project.name, { size: 22, weight: 700, fill: theme.text }) + "</g>";
  // deco squares top-right
  for (let i = 0; i < 4; i++) {
    inner += sq(W - 40 - i * 26, 34, 16, theme.sq[(i + index) % 5],
      `class="a" ${anim("pop", d(0.1 + i * 0.07), DUR)}`);
  }
  const lines = wrap(project.description, 56).slice(0, 2);
  lines.forEach((line, i) => {
    inner += `<g class="a" ${anim("fade", d(0.25 + i * 0.12), DUR)}>` +
      T(34, 88 + i * 24, line, { size: 15, fill: theme.sub }) + "</g>";
  });
  const ly = 176;
  inner += `<g class="a" ${anim("fade", d(0.55), DUR)}>` +
    sq(34, ly - 13, 14, LANG_COLORS[project.language] || theme.accent) +
    T(58, ly, project.language, { size: 14, fill: theme.text });
  let tx = 58 + project.language.length * 8.6 + 22;
  for (const tag of project.tags.slice(0, 3)) {
    const w = tag.length * 8.6 + 18;
    inner += `<rect x="${tx}" y="${ly - 19}" width="${w}" height="24" rx="7" fill="none" stroke="${theme.border}" stroke-width="1.5"/>` +
      T(tx + w / 2, ly - 3, tag, { size: 11.5, fill: theme.sub, anchor: "middle" });
    tx += w + 10;
  }
  inner += "</g>";

  const css = await fontFaceCss(texts.join(""));
  return { name: `project-${index + 1}`, w: W, h: H,
    svg: cardOpen(W, H, project.name, css) + cardBg(theme, W, H) + inner + "</svg>" };
}
