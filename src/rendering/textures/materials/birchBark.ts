import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

function evalLenticels(
  u: number,
  v: number,
  cols: number,
  rows: number,
  seed: number,
  density: number,
  thickScale: number
): number {
  const gx = u * cols;
  const gy = v * rows;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  let maxMark = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ((ix + dx) % cols + cols) % cols;
      const cy = ((iy + dy) % rows + rows) % rows;
      const chance = hash2d(cx, cy, seed);
      if (chance < 1 - density) continue;

      const ox = 0.15 + hash2d(cx, cy, seed + 11) * 0.7;
      const oy = 0.2 + hash2d(cx, cy, seed + 23) * 0.6;
      const rx = fx - (dx + ox);
      const ry = fy - (dy + oy);

      // Bold tapered horizontal birch lenticel dash
      const halfLen = 0.26 + hash2d(cx, cy, seed + 37) * 0.42;
      const halfThick = (0.14 + hash2d(cx, cy, seed + 53) * 0.18) * thickScale;
      const nx = rx / halfLen;
      const ny = ry / halfThick;
      const taper = Math.max(0.18, 1 - nx * nx * 0.78);
      const dist = Math.hypot(nx, ny / taper);
      const mark = 1 - smoothstep(0.42, 0.96, dist);
      if (mark > maxMark) {
        maxMark = mark;
      }
    }
  }
  return maxMark;
}

export const birchBarkMaterial: MaterialTileDefinition = {
  id: TexId.BIRCH_BARK,
  normalStrength: 2.5,
  evalPixel: (_x, _y, u, v) => {
    // Horizontal papery bark grain
    const paperCoarse = periodicFbm(u, v * 3, 6, 3, 1409);
    const paperFine = periodicFbm(u, v * 12, 12, 2, 1423);

    // Distinct peeling papery layers along warped horizontal seams
    const seamWarp = (periodicFbm(u, v, 4, 3, 1433) - 0.5) * 0.24;
    const stripCoord = (v * 5 + seamWarp + 5) % 1;
    const peelShadow = smoothstep(0.0, 0.055, stripCoord) * (1 - smoothstep(0.055, 0.14, stripCoord));
    const peelLip = smoothstep(0.06, 0.13, stripCoord) * (1 - smoothstep(0.13, 0.24, stripCoord));
    const innerBarkMask = smoothstep(0.015, 0.065, stripCoord) * (1 - smoothstep(0.07, 0.125, stripCoord));

    // Unmistakable multi-scale dark charcoal/brown horizontal lenticel dashes + occasional knots
    const lenticelBold = evalLenticels(u, v, 4, 20, 1447, 0.72, 1.25);
    const lenticelFine = evalLenticels(u + 0.37, v + 0.19, 8, 36, 1471, 0.65, 1.0);
    const knotMark = evalLenticels(u + 0.13, v + 0.61, 3, 8, 1493, 0.22, 1.9);
    const lenticel = Math.min(1, Math.max(lenticelBold, lenticelFine * 0.85, knotMark));

    // Visible subtle moss / lichen tint clustered near peeling seams & knots
    const lichenNoise = periodicFbm(u, v, 6, 3, 1487);
    const lichenMask =
      smoothstep(0.48, 0.72, lichenNoise) * (0.35 + peelShadow * 0.65 + knotMark * 0.4) * (1 - lenticel * 0.5);

    // Pull base off pure white: warm papery cream (~212-232)
    const baseR = 220 + (paperCoarse - 0.5) * 20 + (paperFine - 0.5) * 10 + peelLip * 10;
    const baseG = 215 + (paperCoarse - 0.5) * 19 + (paperFine - 0.5) * 9 + peelLip * 9;
    const baseB = 204 + (paperCoarse - 0.5) * 18 + (paperFine - 0.5) * 8 + peelLip * 7;

    // Warm cinnamon-tan inner bark peeking at peel seams
    let r = baseR * (1 - innerBarkMask * 0.8) + 148 * (innerBarkMask * 0.8);
    let g = baseG * (1 - innerBarkMask * 0.8) + 112 * (innerBarkMask * 0.8);
    let b = baseB * (1 - innerBarkMask * 0.8) + 84 * (innerBarkMask * 0.8);

    // Blend sage-green lichen near seams
    const lichenBlend = Math.min(0.68, lichenMask * 0.65);
    r = r * (1 - lichenBlend) + 138 * lichenBlend;
    g = g * (1 - lichenBlend) + 162 * lichenBlend;
    b = b * (1 - lichenBlend) + 122 * lichenBlend;

    // Blend unmistakable dark charcoal-brown lenticel dashes
    const darkR = 46 + paperFine * 18;
    const darkG = 40 + paperFine * 16;
    const darkB = 38 + paperFine * 14;
    r = r * (1 - lenticel) + darkR * lenticel;
    g = g * (1 - lenticel) + darkG * lenticel;
    b = b * (1 - lenticel) + darkB * lenticel;

    // Shadow right under the peeling lip
    const shadowMul = 1 - peelShadow * 0.26;
    r *= shadowMul;
    g *= shadowMul;
    b *= shadowMul;

    const h =
      0.56 +
      (paperCoarse - 0.5) * 0.14 +
      (paperFine - 0.5) * 0.06 +
      peelLip * 0.18 -
      peelShadow * 0.24 -
      lenticel * 0.34;

    return {
      r,
      g,
      b,
      h,
      rough: 0.62 + (1 - paperCoarse) * 0.14 + lenticel * 0.24 + lichenBlend * 0.16,
      metal: 0,
      ao: Math.max(0.36, 0.96 - lenticel * 0.44 - peelShadow * 0.32),
      emissive: 0,
    };
  },
};
