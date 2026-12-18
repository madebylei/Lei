// Colour themes. The `sq` arrays are the GitHub-graph style steps empty -> full.
// `ramp` extends them to 8 shades (index 0 = empty) for the photo grid.

export const THEMES = {
  light: {
    name: "light",
    card: "#FBF3EC",
    border: "#EAD3CC",
    text: "#1E0B0C",
    sub: "#7A5E5A",
    accent: "#E1141A",
    sq: ["#F1E2DD", "#F7C6BF", "#F08A80", "#E1141A", "#9A0B10"],
  },
  dark: {
    name: "dark",
    card: "#140A0B",
    border: "#2E1A1C",
    text: "#FBF3EC",
    sub: "#A98F8B",
    accent: "#E1141A",
    sq: ["#24100F", "#5A0D12", "#9A1218", "#E1141A", "#FF5A5E"],
  },
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]) {
  const c = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function lerpHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

// 8-step ramp: 0 = empty square, 1..7 = increasing intensity. The per-theme
// `sq` arrays already go empty -> strongest (dark red in light mode, bright
// red in dark mode), so the same level reads correctly in both.
export function ramp(theme) {
  const sq = theme.sq;
  return [sq[0], sq[0], sq[1], lerpHex(sq[1], sq[2], 0.5), sq[2], lerpHex(sq[2], sq[3], 0.5), sq[3], sq[4]];
}

export function levelToColor(theme, level) {
  return ramp(theme)[Math.max(0, Math.min(7, level))];
}
