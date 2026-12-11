import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const solidMaterial: MaterialTileDefinition = {
  id: TexId.SOLID,
  normalStrength: 0.35,
  evalPixel: (_x, _y, u, v) => {
    const micro = periodicFbm(u, v, 8, 3, 10) * 0.04;
    return {
      r: 255,
      g: 255,
      b: 255,
      h: micro,
      rough: 0.56,
      metal: 0,
      ao: 0.96 + micro * 0.5,
      emissive: 0,
    };
  },
};
