import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const iceCrystalMaterial: MaterialTileDefinition = {
  id: TexId.ICE_CRYSTAL,
  normalStrength: 2.2,
  evalPixel: (_x, _y, u, v) => {
    const facet = periodicFbm(u, v, 8, 4, 2222);
    const streak = Math.sin((u * 3 + v * 5) * Math.PI + facet * 4.0) * 0.5 + 0.5;
    return {
      r: 215 + streak * 35,
      g: 238 + streak * 17,
      b: 255,
      h: 0.4 + facet * 0.35 + streak * 0.15,
      rough: 0.08 + (1 - streak) * 0.1,
      metal: 0.06,
      ao: 0.95,
      emissive: 0.06 * streak,
    };
  },
};
