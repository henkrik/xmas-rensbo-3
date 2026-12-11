import { MaterialTileDefinition, TexId } from '../atlasCore';

export const emissiveGlowMaterial: MaterialTileDefinition = {
  id: TexId.EMISSIVE_GLOW,
  normalStrength: 0.4,
  evalPixel: (_x, _y, u, v) => {
    const dist = Math.hypot(u - 0.5, v - 0.5) * 1.4;
    const core = Math.max(0.4, 1 - dist * 0.35);
    return {
      r: 255,
      g: 255,
      b: 255,
      h: core * 0.5,
      rough: 0.18,
      metal: 0,
      ao: 1.0,
      emissive: 0.88 + core * 0.12,
    };
  },
};
