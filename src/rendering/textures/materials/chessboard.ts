import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const chessboardMaterial: MaterialTileDefinition = {
  id: TexId.CHESSBOARD,
  normalStrength: 1.6,
  evalPixel: (_x, _y, u, v) => {
    // Rich walnut & brass-inlay border trim around the 8x8 playing field
    const border = 0.055;
    const distEdge = Math.min(Math.min(u, 1 - u), Math.min(v, 1 - v));

    if (distEdge < border) {
      // Brass marquetry pinstripe along the inner edge of the border
      const isBrass = distEdge > border - 0.01 && distEdge < border - 0.002;
      if (isBrass) {
        return {
          r: 226,
          g: 186,
          b: 92,
          h: 0.54,
          rough: 0.22,
          metal: 0.85,
          ao: 0.94,
          emissive: 0,
        };
      }
      const outerBevel = smoothstep(0, 0.018, distEdge);
      const grain = periodicFbm(u * 4, v * 12, 8, 2, 1801);
      return {
        r: (74 + grain * 24) * (0.78 + outerBevel * 0.22),
        g: (44 + grain * 16) * (0.78 + outerBevel * 0.22),
        b: (26 + grain * 10) * (0.78 + outerBevel * 0.22),
        h: 0.42 + outerBevel * 0.22,
        rough: 0.24 + (1 - grain) * 0.08,
        metal: 0,
        ao: 0.78 + outerBevel * 0.2,
        emissive: 0,
      };
    }

    // Inner 8x8 inlaid maple/ivory & polished walnut squares
    const bu = (u - border) / (1 - border * 2);
    const bv = (v - border) / (1 - border * 2);
    const cx = Math.min(7, Math.floor(bu * 8));
    const cy = Math.min(7, Math.floor(bv * 8));
    const tx = (bu * 8) % 1;
    const ty = (bv * 8) % 1;
    const isLight = (cx + cy) % 2 === 0;

    // Subtle marquetry bevel at square edges
    const edgeDist = Math.min(Math.min(tx, 1 - tx), Math.min(ty, 1 - ty));
    const bevel = smoothstep(0.014, 0.065, edgeDist);
    const isSeam = edgeDist < 0.014;

    // Authentic marquetry wood grain oriented per square
    const sqRnd = hash2d(cx, cy, 1811);
    const grainU = isLight ? bu * 2 : bv * 2;
    const grainV = isLight ? bv * 10 : bu * 10;
    const woodNoise = periodicFbm(grainU + sqRnd, grainV, 8, 2, 1823);
    const grainWave = Math.sin((grainV * 2.4 + woodNoise * 3.5) * Math.PI) * 0.5 + 0.5;

    if (isSeam) {
      return {
        r: 58,
        g: 38,
        b: 24,
        h: 0.3,
        rough: 0.55,
        metal: 0,
        ao: 0.64,
        emissive: 0,
      };
    }

    if (isLight) {
      // Warm inlaid maple / ivory wood
      const shade = (sqRnd - 0.5) * 10 + (grainWave - 0.5) * 14;
      const bMul = 0.92 + bevel * 0.08;
      return {
        r: (238 + shade) * bMul,
        g: (222 + shade * 0.92) * bMul,
        b: (190 + shade * 0.82) * bMul,
        h: 0.44 + bevel * 0.1 + grainWave * 0.02,
        rough: 0.17 + (1 - bevel) * 0.1 + grainWave * 0.04,
        metal: 0,
        ao: 0.84 + bevel * 0.14,
        emissive: 0,
      };
    }

    // Polished dark walnut wood
    const shade = (sqRnd - 0.5) * 10 + (grainWave - 0.5) * 16;
    const bMul = 0.9 + bevel * 0.1;
    return {
      r: (92 + shade) * bMul,
      g: (56 + shade * 0.78) * bMul,
      b: (34 + shade * 0.62) * bMul,
      h: 0.43 + bevel * 0.1 + grainWave * 0.02,
      rough: 0.16 + (1 - bevel) * 0.1 + grainWave * 0.04,
      metal: 0,
      ao: 0.84 + bevel * 0.14,
      emissive: 0,
    };
  },
};
