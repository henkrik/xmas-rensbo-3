import { MaterialTileDefinition, TexId } from '../atlasCore';

export const interiorWallMaterial: MaterialTileDefinition = {
  id: TexId.INTERIOR_WALL,
  normalStrength: 1.6,
  evalPixel: (_x, _y, u, v) => {
    const stripe = Math.floor(u * 8) % 2 === 0 ? 1 : 0;
    const motif = Math.sin(u * Math.PI * 16) * Math.cos(v * Math.PI * 10) * 0.5 + 0.5;
    const trim = v < 0.05 || v > 0.95 ? 1 : 0;
    const h = 0.35 + motif * 0.28 + trim * 0.2;
    const base = trim ? (v < 0.018 || v > 0.982 ? 196 : 250) : 236 + stripe * 8 + motif * 10;
    return {
      r: base,
      g: base - 2,
      b: base - 6,
      h,
      rough: 0.52 - motif * 0.14,
      metal: trim ? 0.12 : 0,
      ao: 0.92 + motif * 0.08,
      emissive: 0,
    };
  },
};
