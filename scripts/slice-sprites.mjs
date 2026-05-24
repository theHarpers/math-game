#!/usr/bin/env node
// slice-sprites.mjs
// Slices a sprite sheet with asymmetric layout: 3 sprites top row, 4 bottom row.
// Uses alpha channel scanning to find natural boundaries between sprites.
//
// Usage: node scripts/slice-sprites.mjs <input.png> <outputPrefix>
// Example: node scripts/slice-sprites.mjs upload/dog/sheet.png dog-

import sharp from "sharp";
import { writeFileSync } from "node:fs";
import path from "node:path";

const input = process.argv[2];
const prefix = process.argv[3];
if (!input || !prefix) {
  console.error("Usage: node scripts/slice-sprites.mjs <input.png> <outputPrefix>");
  process.exit(1);
}

// Pose names: top row (3), bottom row (4)
const TOP_POSES = ["sit", "walk", "run"];
const BOTTOM_POSES = ["happy", "eat", "hungry", "sleep"];

const img = sharp(input);
const meta = await img.metadata();
const { width, height } = meta;
console.log(`Image: ${width}x${height}`);

const hasAlpha = meta.channels === 4;

// For images without alpha, treat near-white pixels as transparent.
const THRESHOLD = hasAlpha ? 10 : 240; // alpha threshold or brightness threshold

let buf;
if (hasAlpha) {
  buf = await img.ensureAlpha().raw().toBuffer();
} else {
  // RGB only: treat near-white as transparent
  buf = await img.raw().toBuffer();
}

function isTransparent(x, y) {
  const i = (y * width + x) * (hasAlpha ? 4 : 3);
  if (hasAlpha) {
    return buf[i + 3] <= THRESHOLD;
  }
  // No alpha: near-white = transparent
  const r = buf[i], g = buf[i + 1], b = buf[i + 2];
  return r >= THRESHOLD && g >= THRESHOLD && b >= THRESHOLD;
}

function alpha(x, y) {
  return isTransparent(x, y) ? 0 : 255;
}

// 1) Find row bands by scanning for rows that contain at least one opaque pixel.
function findRowBands() {
  const rowHasPixel = [];
  for (let y = 0; y < height; y++) {
    let has = false;
    for (let x = 0; x < width; x++) {
      if (alpha(x, y) > 10) { has = true; break; }
    }
    rowHasPixel.push(has);
  }
  // Group consecutive rows with pixels into bands.
  const bands = [];
  let inBand = false, start = 0;
  for (let y = 0; y <= height; y++) {
    if (y < height && rowHasPixel[y]) {
      if (!inBand) { start = y; inBand = true; }
    } else if (inBand) {
      bands.push({ top: start, bottom: y - 1 });
      inBand = false;
    }
  }
  return bands;
}

// 2) Within a row band, find sprite column regions by scanning for
//    fully-transparent columns that form gaps between sprites.
function findSpritesInBand(band) {
  const colHasPixel = [];
  for (let x = 0; x < width; x++) {
    let has = false;
    for (let y = band.top; y <= band.bottom; y++) {
      if (alpha(x, y) > 10) { has = true; break; }
    }
    colHasPixel.push(has);
  }
  // Group consecutive columns with pixels into sprite regions.
  const regions = [];
  let inRegion = false, start = 0;
  for (let x = 0; x <= width; x++) {
    if (x < width && colHasPixel[x]) {
      if (!inRegion) { start = x; inRegion = true; }
    } else if (inRegion) {
      regions.push({ left: start, right: x - 1 });
      inRegion = false;
    }
  }
  return regions;
}

// 3) Trim a sprite region to its tight bounding box.
function tightBounds(region, band) {
  let minX = region.right, maxX = region.left;
  let minY = band.bottom, maxY = band.top;
  for (let y = band.top; y <= band.bottom; y++) {
    for (let x = region.left; x <= region.right; x++) {
      if (alpha(x, y) > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// Run
const bands = findRowBands();
console.log(`Found ${bands.length} row bands`);

if (bands.length < 2) {
  console.error("Expected 2 row bands (top + bottom), got:", bands.length);
  process.exit(1);
}

const topRegions = findSpritesInBand(bands[0]);
const bottomRegions = findSpritesInBand(bands[1]);
console.log(`Top row: ${topRegions.length} sprites, Bottom row: ${bottomRegions.length} sprites`);

const all = [
  ...topRegions.map((r, i) => ({ region: r, band: bands[0], name: TOP_POSES[i] || `top${i}` })),
  ...bottomRegions.map((r, i) => ({ region: r, band: bands[1], name: BOTTOM_POSES[i] || `bot${i}` })),
];

const outDir = path.dirname(prefix) || ".";
const outBase = path.basename(prefix);

for (const { region, band, name } of all) {
  const bounds = tightBounds(region, band);
  const outFile = path.join(outDir, `${outBase}${name}.png`);
  let sprite = sharp(input)
    .extract({ left: bounds.x, top: bounds.y, width: bounds.w, height: bounds.h });
  if (!hasAlpha) {
    // Remove white background → transparent PNG
    const sprBuf = await sprite.ensureAlpha().raw().toBuffer();
    const w = bounds.w, h = bounds.h;
    for (let i = 0; i < w * h; i++) {
      const r = sprBuf[i * 4], g = sprBuf[i * 4 + 1], b = sprBuf[i * 4 + 2];
      if (r >= THRESHOLD && g >= THRESHOLD && b >= THRESHOLD) {
        sprBuf[i * 4 + 3] = 0; // make transparent
      }
    }
    sprite = sharp(sprBuf, { raw: { width: w, height: h, channels: 4 } });
  }
  await sprite.png().toFile(outFile);
  console.log(`  ${outFile}  (${bounds.w}x${bounds.h} from ${bounds.x},${bounds.y})`);
}
console.log("Done!");
