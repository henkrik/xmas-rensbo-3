import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const woodGrainMaterial: MaterialTileDefinition = {
  id: TexId.WOOD_GRAIN,
  normalStrength: 0.9,
  evalPixel: (_x, _y, u, v) => {
    const fbm = periodicFbm(u * 0.5, v * 2.0, 8, 3, 1313);
    const streak = Math.sin((v * 14 + fbm * 2.6) * Math.PI);
    const fine = periodicFbm(u, v * 4, 16, 2, 1321);
    const h = 0.45 + streak * 0.12 + fine * 0.1;
    const val = 224 + streak * 14 + (fine - 0.5) * 18;
    return {
      r: val,
      g: val * 0.95,
      b: val * 0.88,
      h,
      rough: 0.34 + (0.5 - streak * 0.5) * 0.14,
      metal: 0,
      ao: 0.9 + streak * 0.08,
      emissive: 0,
    };
  },
};
