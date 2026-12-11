import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const stoneFloorMaterial: MaterialTileDefinition = {
  id: TexId.STONE_FLOOR,
  normalStrength: 2.5,
  evalPixel: (_x, _y, u, v) => {
    const n = 4;
    const gx = u * n;
    const gy = v * n;
    const col = Math.floor(gx);
    const row = Math.floor(gy);
    const tx = gx - col;
    const ty = gy - row;
    const isGrout = tx < 0.06 || ty < 0.06;
    const marble = periodicFbm(u, v, 8, 4, 909);

    if (isGrout) {
      return {
        r: 136,
        g: 134,
        b: 130,
        h: 0.1,
        rough: 0.88,
        metal: 0,
        ao: 0.52,
        emissive: 0,
      };
    }

    const bx = smoothstep(0.06, 0.14, tx) * (1 - smoothstep(0.92, 1.0, tx));
    const by = smoothstep(0.06, 0.14, ty) * (1 - smoothstep(0.92, 1.0, ty));
    const bevel = Math.min(bx, by);
    const checker = (row + col) % 2 === 0 ? 236 : 218;
    const shade = checker + (marble - 0.5) * 24;
    return {
      r: shade,
      g: shade,
      b: shade + 3,
      h: 0.3 + bevel * 0.42 + marble * 0.15,
      rough: 0.46 + (1 - bevel) * 0.18,
      metal: 0,
      ao: 0.72 + bevel * 0.28,
      emissive: 0,
    };
  },
};
