import { hash2d, MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const woodFloorMaterial: MaterialTileDefinition = {
  id: TexId.WOOD_FLOOR,
  normalStrength: 1.9,
  evalPixel: (_x, _y, u, v) => {
    const planksY = 8;
    const row = Math.floor(v * planksY);
    const ry = (v * planksY) % 1;
    const uShift = (u * 2 + (row % 2) * 0.5) % 2;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const isSeam = ry < 0.05 || rx < 0.025;
    const toneRnd = hash2d(col, row, 808);
    const woodWave = Math.sin(
      Math.hypot((rx - 0.5) * 1.8, (ry - 0.5) * 4.5) * 16 +
        periodicFbm(u * 2, v * 4, 8, 3, 811) * 4.0
    );

    if (isSeam) {
      return {
        r: 132,
        g: 112,
        b: 92,
        h: 0.06,
        rough: 0.82,
        metal: 0,
        ao: 0.45,
        emissive: 0,
      };
    }

    const h = 0.4 + woodWave * 0.04;
    const base = 224 + (toneRnd - 0.5) * 24 + woodWave * 8;
    return {
      r: base,
      g: base * 0.96,
      b: base * 0.9,
      h,
      rough: 0.24 + Math.abs(woodWave) * 0.08,
      metal: 0,
      ao: 0.92,
      emissive: 0,
    };
  },
};
