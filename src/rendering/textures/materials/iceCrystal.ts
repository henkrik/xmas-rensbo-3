import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

interface FacetSample {
  edge: number;
  slope: number;
  cellId: number;
}

function periodicCrystalFacets(u: number, v: number, grid: number, seed: number): FacetSample {
  const gx = u * grid;
  const gy = v * grid;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  let f1 = 10;
  let f2 = 10;
  let bestRx = 0;
  let bestRy = 0;
  let bestCx = 0;
  let bestCy = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ((ix + dx) % grid + grid) % grid;
      const cy = ((iy + dy) % grid + grid) % grid;
      const jx = 0.14 + hash2d(cx, cy, seed) * 0.72;
      const jy = 0.14 + hash2d(cx, cy, seed + 19) * 0.72;
      const rx = fx - (dx + jx);
      const ry = fy - (dy + jy);
      const d = Math.hypot(rx, ry);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        bestRx = rx;
        bestRy = ry;
        bestCx = cx;
        bestCy = cy;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }

  // Steep per-facet planar tilt for sharp glacial crystal reflections
  const tiltAngle = hash2d(bestCx, bestCy, seed + 37) * Math.PI * 2;
  const tiltAmp = 0.55 + hash2d(bestCx, bestCy, seed + 53) * 0.65;
  const slope = (bestRx * Math.cos(tiltAngle) + bestRy * Math.sin(tiltAngle)) * tiltAmp;
  const cellId = hash2d(bestCx, bestCy, seed + 71);

  return { edge: f2 - f1, slope, cellId };
}

export const iceCrystalMaterial: MaterialTileDefinition = {
  id: TexId.ICE_CRYSTAL,
  normalStrength: 3.6,
  evalPixel: (_x, _y, u, v) => {
    const major = periodicCrystalFacets(u, v, 5, 2203);
    const minor = periodicCrystalFacets(u + 0.23, v + 0.41, 12, 2239);

    // Deep internal fracture veins & subsurface glacial depth
    const fbmDepth = periodicFbm(u, v, 5, 4, 2267);
    const fbmCrack = periodicFbm(u, v, 8, 3, 2281);
    const internalVein = 1 - smoothstep(0.0, 0.052, Math.abs(fbmCrack - 0.5));
    const facetSeam = 1 - smoothstep(0.0, 0.075, major.edge);
    const minorSeam = 1 - smoothstep(0.0, 0.055, minor.edge);
    const fracture = Math.min(1, facetSeam * 0.9 + internalVein * 0.75 + minorSeam * 0.35);

    // Crisp frosty micro-crystalline rims along facet edges
    const frostRim = (1 - smoothstep(0.015, 0.14, major.edge)) * (0.5 + fbmDepth * 0.5);

    // Sharp faceted height field with crisp bevel steps
    const h =
      0.5 +
      major.slope * 0.44 +
      minor.slope * 0.18 +
      (fbmDepth - 0.5) * 0.1 -
      facetSeam * 0.24 +
      frostRim * 0.08;

    // Deep glacial teal-blue interior (not milky cyan!) -> bright icy fracture rims
    const facetTone = major.cellId * 0.6 + fbmDepth * 0.4;
    let r = 82 + facetTone * 62;
    let g = 158 + facetTone * 54;
    let b = 206 + facetTone * 38;

    // Deepen teal inside internal crack shadows, brighten right on fracture edges & frosty rims
    const deepTeal = internalVein * (1 - facetSeam) * 0.45;
    r *= 1 - deepTeal * 0.4;
    g *= 1 - deepTeal * 0.15;

    const rimBoost = Math.min(1, facetSeam * 0.78 + frostRim * 0.52 + internalVein * 0.42);
    r = r * (1 - rimBoost) + 236 * rimBoost;
    g = g * (1 - rimBoost) + 248 * rimBoost;
    b = b * (1 - rimBoost) + 255 * rimBoost;

    // High specular contrast: mirror-smooth facets (0.04-0.10) vs frosty rims (0.45-0.55)
    const glint = smoothstep(0.45, 0.9, major.slope + 0.5);
    const rough = Math.max(0.04, 0.05 + (1 - glint) * 0.06 + frostRim * 0.42 + internalVein * 0.16);

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0.12 * (1 - frostRim * 0.7),
      ao: 0.88 + glint * 0.12 - facetSeam * 0.18,
      emissive: 0.02 + fracture * 0.07 + glint * 0.04,
    };
  },
};
