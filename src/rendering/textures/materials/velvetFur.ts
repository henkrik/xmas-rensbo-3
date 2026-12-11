import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const velvetFurMaterial: MaterialTileDefinition = {
  id: TexId.VELVET_FUR,
  normalStrength: 0.45,
  evalPixel: (_x, _y, u, v) => {
    const pile = periodicFbm(u, v, 16, 4, 2323);
    const tuft = periodicFbm(u, v, 6, 3, 2329);
    const shade = 222 + pile * 24 + tuft * 10;
    return {
      r: shade,
      g: shade,
      b: shade,
      h: 0.35 + pile * 0.4 + tuft * 0.25,
      rough: 0.84 - pile * 0.12,
      metal: 0,
      ao: 0.72 + tuft * 0.28,
      emissive: 0,
    };
  },
};
