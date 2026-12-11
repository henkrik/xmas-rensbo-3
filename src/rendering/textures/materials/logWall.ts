import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const logWallMaterial: MaterialTileDefinition = {
  id: TexId.LOG_WALL,
  normalStrength: 3.6,
  evalPixel: (_x, _y, u, v) => {
    const logs = 6;
    const logIdx = Math.floor(v * logs);
    const ly = (v * logs) % 1;

    // Per-log tonal and warmth variation
    const logTone = (hash2d(logIdx, 1, 503) - 0.5) * 20;
    const logWarm = (hash2d(logIdx, 4, 509) - 0.5) * 8;

    // Soft feathered chinking mortar groove between stacked logs
    const chinkWidth = 0.095;
    const distFromEdge = Math.min(ly, 1 - ly);
    const chinkMask = 1 - smoothstep(chinkWidth - 0.025, chinkWidth + 0.025, distFromEdge);

    // Cylindrical log cross-section with hand-hewn adze facets
    const cy = Math.max(-1, Math.min(1, (ly - 0.5) / (0.5 - chinkWidth * 0.85)));
    const cylRaw = Math.sqrt(Math.max(0, 1 - cy * cy));
    const hewnNoise = periodicFbm(u, v * 3, 6, 2, 523);
    const cyl = cylRaw * 0.86 + smoothstep(0.15, 0.85, cylRaw) * 0.14 + (hewnNoise - 0.5) * 0.05;

    // Two organic wood knots per log (seamlessly wrapped in u)
    let knotInfluence = 0;
    let knotCore = 0;
    for (let k = 0; k < 2; k++) {
      const knotU = (hash2d(logIdx, 7 + k * 5, 541) + k * 0.48) % 1;
      const knotV = 0.26 + hash2d(logIdx, 9 + k * 5, 547) * 0.48;
      let du = Math.abs(u - knotU);
      if (du > 0.5) du = 1 - du;
      const dv = (ly - knotV) * 0.38;
      const knotDist = Math.hypot(du * 1.25, dv);
      knotInfluence = Math.max(knotInfluence, 1 - smoothstep(0.018, 0.125, knotDist));
      knotCore = Math.max(knotCore, 1 - smoothstep(0.014, 0.052, knotDist));
    }

    // Longitudinal timber grain warped around knots + organic bark/seasoning splits
    const grainWarp = periodicFbm(u, v * 3, 8, 4, 505) * 3.6 + knotInfluence * 3.0;
    const rings = Math.sin((ly * 5.5 + grainWarp) * Math.PI * 2);
    const fineFibers = periodicFbm(u * 2, v * 6, 12, 3, 557);
    const splitField = periodicFbm(u, v * 12, 8, 3, 563);
    const barkSplit = smoothstep(0.72, 0.86, splitField) * (1 - chinkMask);

    const edgeLip = smoothstep(chinkWidth - 0.01, chinkWidth + 0.07, distFromEdge);
    const logH =
      0.16 +
      edgeLip * 0.16 +
      cyl * 0.58 +
      rings * 0.045 +
      (fineFibers - 0.5) * 0.08 -
      barkSplit * 0.14 -
      knotCore * 0.09;

    const logCol =
      168 +
      edgeLip * 22 +
      cyl * 46 +
      logTone +
      rings * 11 +
      (fineFibers - 0.5) * 18 -
      knotCore * 44 -
      barkSplit * 30;

    const logRough = Math.max(
      0.44,
      Math.min(0.88, 0.64 - cyl * 0.14 + (0.5 - fineFibers) * 0.12 + knotCore * 0.14 + barkSplit * 0.2)
    );
    const logAo = Math.max(0.46, Math.min(1.0, 0.5 + edgeLip * 0.22 + cyl * 0.28 - barkSplit * 0.24 - knotCore * 0.12));

    // Soft chinking mortar blend
    const mortarGrain = periodicFbm(u * 2, v * 4, 16, 3, 521);
    const chinkCenter = 1 - Math.abs(distFromEdge / chinkWidth - 0.5) * 2;
    const creaseShadow = smoothstep(0.0, 0.7, Math.max(0, chinkCenter));
    const mVal = 170 + creaseShadow * 38 + (mortarGrain - 0.5) * 24;
    const mH = 0.06 + creaseShadow * 0.1 + mortarGrain * 0.07;
    const mAo = 0.38 + creaseShadow * 0.26;

    const r = (logCol + logWarm) * (1 - chinkMask) + (mVal + 4) * chinkMask;
    const g = logCol * 0.94 * (1 - chinkMask) + mVal * chinkMask;
    const b = (logCol * 0.84 - logWarm * 0.4) * (1 - chinkMask) + (mVal - 8) * chinkMask;
    const h = logH * (1 - chinkMask) + mH * chinkMask;
    const rough = logRough * (1 - chinkMask) + 0.9 * chinkMask;
    const ao = logAo * (1 - chinkMask) + mAo * chinkMask;

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
