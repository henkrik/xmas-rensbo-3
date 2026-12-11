import { MaterialTileDefinition, periodicFbm, periodicNoise, smoothstep, TexId } from '../atlasCore';

export const gravelMaterial: MaterialTileDefinition = {
  id: TexId.GRAVEL,
  normalStrength: 0.95,
  evalPixel: (_x, _y, u, v) => {
    const fbmCoarse = periodicFbm(u, v, 8, 3, 202);
    const fbmFine = periodicFbm(u, v, 32, 3, 219);
    const fbmFrost = periodicFbm(u, v, 4, 3, 233);
    const grit = periodicNoise(u * 64, v * 64, 64, 241);
    const h = fbmCoarse * 0.45 + fbmFine * 0.35 + grit * 0.2;
    const frostMask = smoothstep(0.54, 0.78, fbmFrost) * 0.65;
    const stoneShade = 132 + fbmCoarse * 48 + fbmFine * 26 + (grit - 0.5) * 28;
    const r = stoneShade * (1 - frostMask) + 216 * frostMask;
    const g = (stoneShade + 4) * (1 - frostMask) + 226 * frostMask;
    const b = (stoneShade + 14) * (1 - frostMask) + 244 * frostMask;
    return {
      r,
      g,
      b,
      h,
      rough: 0.68 - frostMask * 0.22,
      metal: 0,
      ao: 0.76 + fbmCoarse * 0.24,
      emissive: 0,
    };
  },
};
