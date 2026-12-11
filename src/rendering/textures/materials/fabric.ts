import { MaterialTileDefinition, TexId } from '../atlasCore';

export const fabricMaterial: MaterialTileDefinition = {
  id: TexId.FABRIC,
  normalStrength: 0.95,
  evalPixel: (x, y, u, v) => {
    const ux = ((u * 4) % 1) - 0.5;
    const vy = ((v * 4) % 1) - 0.5;
    const d = (Math.abs(ux) + Math.abs(vy)) * 2;
    const puff = Math.cos(Math.min(1, d) * Math.PI * 0.5);
    const weave = (x + y) % 4 === 0 ? -0.04 : 0.02;
    const shade = 218 + puff * 28 + weave * 80;
    return {
      r: shade,
      g: shade,
      b: shade,
      h: 0.25 + puff * 0.55 + weave,
      rough: 0.82 - puff * 0.1,
      metal: 0,
      ao: 0.62 + puff * 0.38,
      emissive: 0,
    };
  },
};
