import { MaterialTileDefinition, smoothstep, TexId } from '../atlasCore';

export const windowGlowMaterial: MaterialTileDefinition = {
  id: TexId.WINDOW_GLOW,
  normalStrength: 2.2,
  evalPixel: (_x, _y, u, v) => {
    const isFrame = u < 0.07 || u > 0.93 || v < 0.07 || v > 0.93;
    const isMullion = Math.abs(u - 0.5) < 0.032 || Math.abs(v - 0.5) < 0.032;
    if (isFrame || isMullion) {
      return {
        r: 72,
        g: 50,
        b: 36,
        h: 0.78,
        rough: 0.48,
        metal: 0,
        ao: 0.82,
        emissive: 0,
      };
    }
    const dist = Math.hypot(u - 0.5, v - 0.5) / 0.6;
    const warmth = Math.max(0.35, 1 - dist * 0.45);
    const frostCorner = smoothstep(0.6, 1.0, dist) * 0.25;
    return {
      r: 255,
      g: 215 * warmth + 36,
      b: 120 * warmth + frostCorner * 110,
      h: 0.25,
      rough: 0.14,
      metal: 0,
      ao: 1.0,
      emissive: 0.82 * warmth + 0.18,
    };
  },
};
