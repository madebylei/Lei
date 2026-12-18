// Small SVG helpers shared by every card.

export const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const f = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function rect(x, y, w, h, attrs = "") {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${attrs}/>`;
}

// A rounded "contribution graph" square.
export function sq(x, y, size, fill, extra = "") {
  const rx = Math.max(1.5, size * 0.22);
  return rect(x, y, size, size, `rx="${f(rx)}" fill="${fill}" ${extra}`);
}

// Positive animation-delay + fill-mode both: the element shows the 0% keyframe
// (hidden) until its own loop starts, then loops forever phase-shifted.
export function anim(kf, delay, dur, ease = "cubic-bezier(.2,.7,.3,1)") {
  return `style="animation:${kf} ${dur}s ${ease} ${delay.toFixed(3)}s both infinite"`;
}

// Keyframe blocks reused by cards. Percentages assume the card loop duration
// is passed in by the caller's style; the shape is: build -> hold -> clear.
export const KEYFRAMES = `
@keyframes pop{0%{opacity:0;transform:scale(.3)}4%{opacity:1;transform:scale(1.18)}7%{opacity:1;transform:scale(1)}86%{opacity:1;transform:scale(1)}93%{opacity:0;transform:scale(.4)}100%{opacity:0;transform:scale(.3)}}
@keyframes fade{0%{opacity:0}5%{opacity:1}86%{opacity:1}94%{opacity:0}100%{opacity:0}}
@keyframes drop{0%{opacity:0;transform:translateY(-26px)}4%{opacity:1;transform:translateY(2px)}6%{transform:translateY(0)}86%{opacity:1}94%{opacity:0;transform:translateY(8px)}100%{opacity:0;transform:translateY(-26px)}}
@keyframes flip{0%{opacity:0;transform:rotateX(88deg)}5%{opacity:1;transform:rotateX(-12deg)}8%{opacity:1;transform:rotateX(0)}86%{opacity:1;transform:rotateX(0)}94%{opacity:0;transform:rotateX(70deg)}100%{opacity:0;transform:rotateX(88deg)}}
@keyframes growY{0%{transform:scaleY(0)}7%{transform:scaleY(1)}86%{opacity:1;transform:scaleY(1)}94%{opacity:0}100%{transform:scaleY(0);opacity:0}}
@keyframes blink{0%,45%{opacity:1}50%,90%{opacity:0}95%,100%{opacity:1}}
`;

export const ANIM_CSS = `
.a{transform-box:fill-box;transform-origin:center}
.gy{transform-box:fill-box;transform-origin:top}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

export function cardOpen(w, h, label, extraStyle = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>${KEYFRAMES}${ANIM_CSS}${extraStyle}</style>
`;
}

export function cardBg(theme, w, h) {
  return rect(0.5, 0.5, w - 1, h - 1, `rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"`);
}

// Tiny "Sample data" label in the bottom-right corner of cards that use it.
export function sampleBadge(theme, w, h, dur = 12) {
  const s = 9;
  const y = h - 26;
  const label = "Sample data";
  const tw = label.length * 7.3 + s + 16;
  const x = w - tw - 18;
  return `<g class="a" ${anim("fade", 0.4, dur)} opacity="0.9">
${sq(x, y, s, theme.accent)}
<text x="${f(x + s + 8)}" y="${f(y + s - 1)}" font-family="JBM" font-size="11" fill="${theme.sub}">${label}</text>
</g>`;
}

// Deterministic PRNG (mulberry32) so "random" layouts are stable between renders.
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Text helper: registers every string into `reg` so the caller can subset the
// embedded font to exactly the glyphs used on the card.
export function mkText(reg) {
  return (x, y, str, o = {}) => {
    reg.push(String(str));
    const { size = 14, weight = 400, fill = "#000", anchor = "start", extra = "" } = o;
    return `<text x="${f(x)}" y="${f(y)}" font-family="JBM" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(str)}</text>`;
  };
}

// Greedy word wrap.
export function wrap(str, max) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (t.length > max && cur) { lines.push(cur); cur = w; }
    else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function hashStr(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
