// Renders every card twice (light + dark) into profile/cards/ and writes
// README.md at the repo root.

import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { THEMES } from "./lib/theme.mjs";
import { photoLevels } from "./lib/photo.mjs";
import { loadData } from "./lib/data.mjs";

import * as header from "./lib/cards/header.mjs";
import * as about from "./lib/cards/about.mjs";
import * as stack from "./lib/cards/stack.mjs";
import * as stats from "./lib/cards/stats.mjs";
import * as langs from "./lib/cards/langs.mjs";
import * as streak from "./lib/cards/streak.mjs";
import * as projects from "./lib/cards/projects.mjs";
import * as links from "./lib/cards/links.mjs";
import * as footer from "./lib/cards/footer.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.dirname(root);
const cardsDir = path.join(root, "cards");

const cfg = JSON.parse(await readFile(path.join(root, "config.json"), "utf8"));
const photo = await photoLevels(path.join(repo, cfg.photo));
const data = await loadData(cfg.username, path.join(root, "data", "github.json"));
if (data.sample) console.log("No fetched data - rendering with sample data (cards are labelled).");

const written = [];
async function emit(card, themeName) {
  const file = path.join(cardsDir, `${card.name}-${themeName}.svg`);
  await writeFile(file, card.svg);
  written.push(`${card.name}-${themeName}.svg`);
}

await mkdir(cardsDir, { recursive: true });
for (const themeName of ["light", "dark"]) {
  const theme = THEMES[themeName];
  const ctx = { theme, cfg, photo, data };
  await emit(await header.render(ctx), themeName);
  await emit(await about.render(ctx), themeName);
  await emit(await stack.render(ctx), themeName);
  await emit(await stats.render(ctx), themeName);
  await emit(await langs.render(ctx), themeName);
  await emit(await streak.render(ctx), themeName);
  await emit(await projects.renderHeading(ctx), themeName);
  for (let i = 0; i < cfg.projects.length; i++) {
    await emit(await projects.renderProject({ ...ctx, project: cfg.projects[i], index: i }), themeName);
  }
  for (let i = 0; i < cfg.links.length; i++) {
    await emit(await links.render({ ...ctx, link: cfg.links[i], index: i }), themeName);
  }
  await emit(await footer.render(ctx), themeName);
}

// ---- README.md ------------------------------------------------------------
const C = "profile/cards";
const pic = (name, alt, width) =>
  `<picture>\n` +
  `  <source media="(prefers-color-scheme: dark)" srcset="${C}/${name}-dark.svg">\n` +
  `  <source media="(prefers-color-scheme: light)" srcset="${C}/${name}-light.svg">\n` +
  `  <img src="${C}/${name}-light.svg" width="${width}" alt="${alt}">\n` +
  `</picture>`;

let md = `<div align="center">\n\n`;
md += pic("header", `${cfg.name} — ${cfg.role}`, "100%") + "\n\n";
md += pic("about", "About me, as a git log", "100%") + "\n\n";
md += pic("stack", "My stack", "100%") + "\n\n";
md += pic("stats", "GitHub stats", "49%") + "\n" + pic("languages", "Languages", "49%") + "\n\n";
md += pic("streak", "Contribution streak", "100%") + "\n\n";
md += pic("projects", "Projects", "100%") + "\n\n";
cfg.projects.forEach((p, i) => {
  md += `<a href="${p.url}">${pic(`project-${i + 1}`, p.name, "49%")}</a>\n`;
});
md += "\n";
cfg.links.forEach((l) => {
  const fname = `link-${l.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  md += `<a href="${l.url}">${pic(fname, l.label, "23%")}</a>\n`;
});
md += "\n" + pic("footer", "git push origin main", "100%") + "\n\n</div>\n";

await writeFile(path.join(repo, "README.md"), md);
console.log(`Wrote ${written.length} SVGs to profile/cards/ and README.md`);
