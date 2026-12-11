import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

interface SprayHit {
  height: number;
  needle: number;
  tipFactor: number;
  stemShadow: number;
  variation: number;
}

function evalNeedleLayer(
  u: number,
  v: number,
  gridX: number,
  gridY: number,
  seed: number,
  heightBias: number
): SprayHit {
  const gx = u * gridX;
  const gy = v * gridY;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  let bestH = 0;
  let bestNeedle = 0;
  let bestTip = 0;
  let bestStem = 0;
  let bestVar = 0.5;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ((ix + dx) % gridX + gridX) % gridX;
      const cy = ((iy + dy) % gridY + gridY) % gridY;

      const ox = 0.18 + hash2d(cx, cy, seed) * 0.64;
      const oy = 0.15 + hash2d(cx, cy, seed + 13) * 0.55;
      const rx = fx - (dx + ox);
      const ry = fy - (dy + oy);

      // Fan needles primarily downward & outward like organic pine boughs
      const dirBias = (hash2d(cx, cy, seed + 29) - 0.5) * 0.55;
      const lx = rx - ry * dirBias * 0.25;
      const ly = ry * 0.85;
      const dist = Math.hypot(lx, ly);
      const angle = Math.atan2(ly, lx);

      // Feathered angular needle strands radiating from the bough center
      const needleFreq = 16 + Math.floor(hash2d(cx, cy, seed + 41) * 10);
      const phase = hash2d(cx, cy, seed + 53) * Math.PI * 2;
      const strandA = Math.sin(angle * needleFreq + phase) * 0.5 + 0.5;
      const strandB = Math.sin(angle * (needleFreq * 1.7) - phase * 1.3) * 0.5 + 0.5;
      const needleStrand = strandA * 0.65 + strandB * 0.35;

      // Organic feathered silhouette radius
      const baseRadius = 0.68 + hash2d(cx, cy, seed + 67) * 0.24;
      const maxR = baseRadius * (0.76 + needleStrand * 0.34);

      if (dist < maxR) {
        const normR = dist / maxR;
        const feather = 1 - smoothstep(0.68, 1.0, normR);
        // Slightly higher toward the outer-middle needle tufts, tucked at the stem
        const tuftProfile = Math.sin(normR * Math.PI * 0.85) * 0.55 + (1 - normR) * 0.45;
        const cellH =
          (heightBias + hash2d(cx, cy, seed + 79) * 0.22) * feather * (0.55 + tuftProfile * 0.45) +
          needleStrand * 0.14 * feather;

        if (cellH > bestH) {
          bestH = cellH;
          bestNeedle = needleStrand;
          bestTip = smoothstep(0.58, 0.94, normR) * smoothstep(0.35, 0.85, needleStrand);
          bestStem = 1 - smoothstep(0.08, 0.42, normR);
          bestVar = hash2d(cx, cy, seed + 97);
        }
      }
    }
  }

  return {
    height: bestH,
    needle: bestNeedle,
    tipFactor: bestTip,
    stemShadow: bestStem,
    variation: bestVar,
  };
}

export const pineFoliageMaterial: MaterialTileDefinition = {
  id: TexId.PINE_FOLIAGE,
  normalStrength: 2.75,
  evalPixel: (_x, _y, u, v) => {
    // Three overlapping organic pine spray layers for lush depth & needle AO
    const back = evalNeedleLayer(u, v, 5, 5, 1201, 0.46);
    const mid = evalNeedleLayer(u + 0.31, v + 0.17, 7, 7, 1237, 0.66);
    const front = evalNeedleLayer(u + 0.63, v + 0.51, 9, 9, 1279, 0.82);

    const fineNoise = periodicFbm(u, v, 24, 2, 1291);
    const frostCluster = periodicFbm(u, v, 4, 3, 1297);

    // Pick top visible spray, keeping depth gap for natural under-bough AO
    let top = back;
    let secondH = 0;
    if (mid.height > top.height) {
      secondH = top.height;
      top = mid;
    } else {
      secondH = mid.height;
    }
    if (front.height > top.height) {
      secondH = top.height;
      top = front;
    } else if (front.height > secondH) {
      secondH = front.height;
    }

    const h = Math.min(1, top.height + fineNoise * 0.08);
    const underShadow = smoothstep(0.18, 0.68, top.height);
    const creviceAO = 0.38 + underShadow * 0.44 + top.needle * 0.14 - top.stemShadow * 0.16;
    const ao = Math.max(0.32, Math.min(1, creviceAO + (top.height - secondH) * 0.12));

    // Soft frosted needle tips (painterly snow dusting without rigid bands)
    const frostMask = smoothstep(0.38, 0.78, top.tipFactor * (0.65 + frostCluster * 0.7));

    // Bright, nuanced neutral-to-warm-light base so green vertex colors stay lush
    const baseShade = 152 + underShadow * 54 + top.needle * 24 + (top.variation - 0.5) * 18;
    const stemDarken = top.stemShadow * 28;
    const nr = baseShade - stemDarken;
    const ng = baseShade + 6 - stemDarken * 0.85;
    const nb = baseShade - 4 - stemDarken * 0.6;

    const r = nr * (1 - frostMask) + 236 * frostMask;
    const g = ng * (1 - frostMask) + 242 * frostMask;
    const b = nb * (1 - frostMask) + 250 * frostMask;

    return {
      r,
      g,
      b,
      h,
      rough: 0.72 - top.needle * 0.08 - frostMask * 0.28,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
