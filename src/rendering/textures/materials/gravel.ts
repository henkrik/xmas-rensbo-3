import { hash2d, MaterialTileDefinition, periodicFbm, periodicNoise, smoothstep, TexId } from '../atlasCore';

interface PebbleSample {
  f1: number;
  edge: number;
  id: number;
  cellX: number;
  cellY: number;
}

function periodicVoronoi(u: number, v: number, grid: number, seed: number): PebbleSample {
  const gx = u * grid;
  const gy = v * grid;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  let f1 = 10;
  let f2 = 10;
  let bestId = 0;
  let bestCx = 0;
  let bestCy = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ((ix + dx) % grid + grid) % grid;
      const cy = ((iy + dy) % grid + grid) % grid;
      const jx = 0.12 + hash2d(cx, cy, seed) * 0.76;
      const jy = 0.12 + hash2d(cx, cy, seed + 17) * 0.76;
      const rx = dx + jx - fx;
      const ry = dy + jy - fy;
      const angle = hash2d(cx, cy, seed + 31) * Math.PI;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const ex = rx * ca - ry * sa;
      const ey = (rx * sa + ry * ca) * (1.0 + hash2d(cx, cy, seed + 47) * 0.5);
      const d = Math.hypot(ex, ey);

      if (d < f1) {
        f2 = f1;
        f1 = d;
        bestId = hash2d(cx, cy, seed + 61);
        bestCx = cx;
        bestCy = cy;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }

  return { f1, edge: f2 - f1, id: bestId, cellX: bestCx, cellY: bestCy };
}

export const gravelMaterial: MaterialTileDefinition = {
  id: TexId.GRAVEL,
  normalStrength: 2.6,
  evalPixel: (_x, _y, u, v) => {
    // Non-harmonic multi-scale pebbles (7, 15, 27) to break up tiling repeat
    const large = periodicVoronoi(u, v, 7, 201);
    const medium = periodicVoronoi(u + 0.37, v + 0.19, 15, 257);
    const fine = periodicVoronoi(u + 0.61, v + 0.73, 27, 311);

    const microGrit = periodicNoise(u * 64, v * 64, 64, 241);
    const fbmDust = periodicFbm(u, v, 6, 3, 219);
    // Low-frequency macro tonal/moisture patches to break up driveway repetition
    const macroTone = periodicFbm(u, v, 2, 3, 271);
    const macroWarmth = periodicFbm(u + 0.5, v + 0.25, 3, 2, 277);
    const fbmFrost = periodicFbm(u, v, 3, 3, 233);

    const largeBevel = smoothstep(0.02, 0.18, large.edge);
    const hLarge = largeBevel * (0.44 + Math.max(0, 1 - large.f1 * 1.15) * 0.46) * (0.72 + large.id * 0.32);

    const medBevel = smoothstep(0.02, 0.17, medium.edge);
    const hMed = medBevel * (0.38 + Math.max(0, 1 - medium.f1 * 1.12) * 0.38);

    const fineBevel = smoothstep(0.02, 0.18, fine.edge);
    const hFine = fineBevel * (0.28 + Math.max(0, 1 - fine.f1 * 1.1) * 0.28);

    // Pick winning pebble layer
    let dom = large;
    let domBevel = largeBevel;
    let stoneH = hLarge;
    if (hMed > stoneH * 0.94) {
      dom = medium;
      domBevel = medBevel;
      stoneH = hMed;
    }
    if (hFine > stoneH * 0.96) {
      dom = fine;
      domBevel = fineBevel;
      stoneH = hFine;
    }

    const creviceMask = 1 - smoothstep(0.03, 0.22, dom.edge);
    const h = stoneH * 0.82 + microGrit * 0.1 + fbmDust * 0.08;

    // Varied Nordic stone palette: cool slate, charcoal basalt, granite, warm feldspar, quartz
    const toneSel = dom.id;
    const hueVar = hash2d(dom.cellX, dom.cellY, 283);
    let sr: number;
    let sg: number;
    let sb: number;
    if (toneSel < 0.24) {
      const base = 112 + hueVar * 26;
      sr = base - 6;
      sg = base;
      sb = base + 14;
    } else if (toneSel < 0.58) {
      const base = 144 + hueVar * 28;
      sr = base + 4;
      sg = base + 2;
      sb = base - 2;
    } else if (toneSel < 0.85) {
      const base = 160 + hueVar * 26;
      sr = base + 14;
      sg = base + 7;
      sb = base - 6;
    } else {
      const base = 192 + hueVar * 24;
      sr = base;
      sg = base + 2;
      sb = base + 8;
    }

    // Apply low-frequency macro variation (breaks up repeat across large driveways)
    const macroShift = (macroTone - 0.5) * 34;
    const warmShift = (macroWarmth - 0.5) * 16;
    const surfaceGrain = (microGrit - 0.5) * 18 + (domBevel - 0.5) * 14;
    sr += surfaceGrain + macroShift + warmShift;
    sg += surfaceGrain + macroShift + warmShift * 0.4;
    sb += surfaceGrain + macroShift - warmShift * 0.6;

    // Dusty earth/grit nestled deeply in crevices
    const dustR = 114 + fbmDust * 24 + macroShift * 0.5;
    const dustG = 116 + fbmDust * 24 + macroShift * 0.5;
    const dustB = 124 + fbmDust * 24 + macroShift * 0.5;
    const dustBlend = creviceMask * 0.78;
    let r = sr * (1 - dustBlend) + dustR * dustBlend;
    let g = sg * (1 - dustBlend) + dustG * dustBlend;
    let b = sb * (1 - dustBlend) + dustB * dustBlend;

    // Subtle winter frost patches
    const frostMask = smoothstep(0.6, 0.84, fbmFrost) * (0.3 + creviceMask * 0.45);
    r = r * (1 - frostMask) + 214 * frostMask;
    g = g * (1 - frostMask) + 224 * frostMask;
    b = b * (1 - frostMask) + 240 * frostMask;

    const isQuartz = toneSel >= 0.85;
    const stoneRough = isQuartz ? 0.48 : 0.62 + hueVar * 0.16;
    const rough = (stoneRough * (1 - dustBlend) + 0.9 * dustBlend) * (1 - frostMask) + 0.44 * frostMask;

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0,
      ao: 0.34 + domBevel * 0.48 + stoneH * 0.18,
      emissive: 0,
    };
  },
};
