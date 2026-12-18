// Turns the profile photo into a 40x40 grid of intensity levels.
// level 0 = "empty" (plain background), 1..7 = increasing darkness of the
// source pixel. Themes map level 7 to their strongest square colour, so the
// face reads correctly in both light and dark mode.

import sharp from "sharp";

export async function photoLevels(path, size = 40) {
  const img = sharp(path);
  const meta = await img.metadata();
  const w = meta.width, h = meta.height;
  // Portrait-ish crop around the head (upper-centre of the frame); sharp's
  // attention strategy refines it, then normalise() spreads the tones so
  // quantisation lands on all 7 levels. A slight blur removes freckle noise.
  const { data } = await img
    .extract({
      left: Math.round(w * 0.17),
      top: Math.round(h * 0.32),
      width: Math.round(w * 0.66),
      height: Math.round(w * 0.66),
    })
    .resize(120, 120, { fit: "cover", position: sharp.strategy.attention })
    .greyscale()
    .normalise()
    .clahe({ width: 20, height: 20, maxSlope: 4 })
    .blur(1.2)
    .resize(size, size)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const levels = [];
  for (let i = 0; i < size * size; i++) {
    const lum = data[i]; // 0 black .. 255 white
    if (lum >= 200) {
      levels.push(0); // plain background -> empty square
    } else {
      // invert: darker pixel -> higher level
      const lvl = 1 + Math.round(((200 - lum) / 200) * 6);
      levels.push(Math.min(7, Math.max(1, lvl)));
    }
  }
  return { size, levels };
}
