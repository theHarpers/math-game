#!/usr/bin/env node
import sharp from "sharp";
import path from "node:path";

const input = process.argv[2];
const prefix = process.argv[3];
const topPoses = (process.argv[4] || "walk,sit,rest,eat").split(",");
const botPoses = (process.argv[5] || "run,happy,sprint,beg").split(",");

const img = sharp(input);
const meta = await img.metadata();
const { width, height } = meta;
const hasAlpha = meta.channels === 4;
console.log(`Image: ${width}x${height}, channels: ${meta.channels}, alpha: ${hasAlpha}`);

const THR = hasAlpha ? 10 : 240;
let buf;
if (hasAlpha) { buf = await img.ensureAlpha().raw().toBuffer(); }
else { buf = await img.raw().toBuffer(); }

function isTransparent(x, y) {
  const i = (y * width + x) * (hasAlpha ? 4 : 3);
  if (hasAlpha) return buf[i + 3] <= THR;
  return buf[i] >= THR && buf[i + 1] >= THR && buf[i + 2] >= THR;
}

function findBands() {
  const has = Array.from({ length: height }, (_, y) => {
    for (let x = 0; x < width; x++) if (!isTransparent(x, y)) return true;
    return false;
  });
  const bands = []; let s = -1;
  for (let y = 0; y <= height; y++) {
    if (y < height && has[y]) { if (s < 0) s = y; }
    else if (s >= 0) { bands.push({ top: s, bot: y - 1 }); s = -1; }
  }
  return bands;
}

function findCols(band) {
  const has = Array.from({ length: width }, (_, x) => {
    for (let y = band.top; y <= band.bot; y++) if (!isTransparent(x, y)) return true;
    return false;
  });
  const cols = []; let s = -1;
  for (let x = 0; x <= width; x++) {
    if (x < width && has[x]) { if (s < 0) s = x; }
    else if (s >= 0) { cols.push({ left: s, right: x - 1 }); s = -1; }
  }
  return cols;
}

function tight(r, b) {
  let mx = r.right, Mx = r.left, my = b.bot, My = b.top;
  for (let y = b.top; y <= b.bot; y++)
    for (let x = r.left; x <= r.right; x++)
      if (!isTransparent(x, y)) {
        if (x < mx) mx = x; if (x > Mx) Mx = x;
        if (y < my) my = y; if (y > My) My = y;
      }
  return { x: mx, y: my, w: Mx - mx + 1, h: My - my + 1 };
}

const bands = findBands();
console.log(`Bands: ${bands.length}`);
if (bands.length < 2) { console.error("Expected 2 row bands"); process.exit(1); }

const topR = findCols(bands[0]), botR = findCols(bands[1]);
console.log(`Top row: ${topR.length}, Bottom row: ${botR.length}`);

const all = [
  ...topR.map((r, i) => ({ r, b: bands[0], n: topPoses[i] || `top${i}` })),
  ...botR.map((r, i) => ({ r, b: bands[1], n: botPoses[i] || `bot${i}` })),
];

for (const { r, b, n } of all) {
  const t = tight(r, b);
  const outFile = prefix + n + ".png";
  let sprite = sharp(input).extract({ left: t.x, top: t.y, width: t.w, height: t.h });
  if (!hasAlpha) {
    const sb = await sprite.ensureAlpha().raw().toBuffer();
    for (let i = 0; i < t.w * t.h; i++) {
      if (sb[i * 4] >= THR && sb[i * 4 + 1] >= THR && sb[i * 4 + 2] >= THR) sb[i * 4 + 3] = 0;
    }
    sprite = sharp(sb, { raw: { width: t.w, height: t.h, channels: 4 } });
  }
  await sprite.png().toFile(outFile);
  console.log(`  ${n}.png  ${t.w}x${t.h}`);
}
console.log("Done!");
