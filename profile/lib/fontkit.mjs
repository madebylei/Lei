// JetBrains Mono, subset per card to only the glyphs that card renders,
// embedded as base64 woff2 inside each SVG.

import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import subsetFont from "subset-font";

const require = createRequire(import.meta.url);
const pkgDir = require.resolve("@expo-google-fonts/jetbrains-mono/package.json").replace(/\/package\.json$/, "");

let regularBuf, boldBuf;
const cache = new Map();

async function load() {
  if (!regularBuf) {
    regularBuf = await readFile(`${pkgDir}/400Regular/JetBrainsMono_400Regular.ttf`);
    boldBuf = await readFile(`${pkgDir}/700Bold/JetBrainsMono_700Bold.ttf`);
  }
}

// Returns a <style>-ready string with @font-face rules covering exactly the
// characters the card uses (plus space and ASCII fallback punctuation).
export async function fontFaceCss(text) {
  await load();
  const chars = [...new Set((" " + text).split(""))].join("");
  const parts = [];
  for (const [buf, weight] of [[regularBuf, 400], [boldBuf, 700]]) {
    const key = `${weight}:${chars}`;
    if (!cache.has(key)) {
      const subset = await subsetFont(buf, chars, { targetFormat: "woff2" });
      cache.set(key, Buffer.from(subset).toString("base64"));
    }
    parts.push(
      `@font-face{font-family:'JBM';font-style:normal;font-weight:${weight};` +
        `src:url(data:font/woff2;base64,${cache.get(key)}) format('woff2')}`
    );
  }
  return parts.join("\n");
}
