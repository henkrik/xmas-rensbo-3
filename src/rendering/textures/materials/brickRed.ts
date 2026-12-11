import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const brickRedMaterial: MaterialTileDefinition = {
  id: TexId.BRICK_RED,
  normalStrength: 2.9,
  evalPixel: (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const uShift = (u * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const isMortar = ry < 0.12 || rx < 0.06;
    const grain = periodicFbm(u, v, 16, 3, 606);

    if (isMortar) {
      return {
        r: 204 + grain * 18,
        g: 198 + grain * 18,
        b: 188 + grain * 16,
        h: 0.12 + grain * 0.08,
        rough: 0.9,
        metal: 0,
        ao: 0.58,
        emissive: 0,
      };
    }

    const bx = smoothstep(0.06, 0.14, rx) * (1 - smoothstep(0.92, 1.0, rx));
    const by = smoothstep(0.12, 0.22, ry) * (1 - smoothstep(0.9, 1.0, ry));
    const bevel = Math.min(bx, by);
    const rnd = hash2d(col, row, 613);
    const h = 0.32 + bevel * 0.45 + grain * 0.14;
    const shade = 192 + rnd * 46 + grain * 18;
    return {
      r: shade,
      g: shade * 0.82,
      b: shade * 0.76,
      h,
      rough: 0.72 + (1 - bevel) * 0.14,
      metal: 0,
      ao: 0.72 + bevel * 0.28,
      emissive: 0,
    };
  },
};
