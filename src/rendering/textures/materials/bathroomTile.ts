import { MaterialTileDefinition, smoothstep, TexId } from '../atlasCore';

export const bathroomTileMaterial: MaterialTileDefinition = {
  id: TexId.BATHROOM_TILE,
  normalStrength: 2.2,
  evalPixel: (_x, _y, u, v) => {
    const n = 8;
    const tx = (u * n) % 1;
    const ty = (v * n) % 1;
    const isGrout = tx < 0.07 || ty < 0.07;
    if (isGrout) {
      return {
        r: 178,
        g: 198,
        b: 208,
        h: 0.1,
        rough: 0.75,
        metal: 0,
        ao: 0.62,
        emissive: 0,
      };
    }
    const bx = smoothstep(0.07, 0.16, tx) * (1 - smoothstep(0.9, 1.0, tx));
    const by = smoothstep(0.07, 0.16, ty) * (1 - smoothstep(0.9, 1.0, ty));
    const dome = Math.min(bx, by);
    return {
      r: 234 + dome * 12,
      g: 245 + dome * 8,
      b: 252,
      h: 0.45 + dome * 0.38,
      rough: 0.12 + (1 - dome) * 0.12,
      metal: 0,
      ao: 0.85 + dome * 0.15,
      emissive: 0,
    };
  },
};
