import { hash2d, MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const birchBarkMaterial: MaterialTileDefinition = {
  id: TexId.BIRCH_BARK,
  normalStrength: 2.3,
  evalPixel: (_x, _y, u, v) => {
    const band = Math.floor(v * 24);
    const bv = (v * 24) % 1;
    const col = Math.floor(u * 7);
    const rnd = hash2d(col, band, 1414);
    const noise = periodicFbm(u, v, 12, 3, 1419);
    const isKnot = rnd > 0.74 && bv > 0.22 && bv < 0.78;
    const h = isKnot ? 0.18 : 0.52 + noise * 0.18;
    const val = isKnot ? 88 : 242 - Math.sin(u * Math.PI * 6) * 8 + noise * 10;
    return {
      r: val,
      g: val,
      b: val,
      h,
      rough: isKnot ? 0.86 : 0.64,
      metal: 0,
      ao: isKnot ? 0.58 : 0.95,
      emissive: 0,
    };
  },
};
