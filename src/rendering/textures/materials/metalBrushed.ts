import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const metalBrushedMaterial: MaterialTileDefinition = {
  id: TexId.METAL_BRUSHED,
  normalStrength: 1.3,
  evalPixel: (_x, _y, u, v) => {
    const brush = periodicFbm(u * 0.4, v * 4.0, 16, 3, 2121);
    const sheen = 228 + (brush - 0.5) * 32;
    return {
      r: sheen,
      g: sheen,
      b: sheen + 4,
      h: 0.5 + brush * 0.12,
      rough: 0.2 + brush * 0.12,
      metal: 0.9,
      ao: 0.92 + brush * 0.08,
      emissive: 0,
    };
  },
};
