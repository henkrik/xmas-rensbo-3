import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const roofSlateMaterial: MaterialTileDefinition = {
  id: TexId.ROOF_SLATE,
  normalStrength: 2.7,
  evalPixel: (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const uShift = (u * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const seamX = Math.min(rx, 1 - rx);
    const tileRand = hash2d(col, row, 404);
    const noise = periodicFbm(u, v, 12, 3, 409);

    const isGap = ry < 0.08 || seamX < 0.035;
    const frostLip = smoothstep(0.76, 0.96, ry) * (0.4 + 0.6 * noise);
    const h = isGap ? 0.05 : 0.25 + ry * 0.55 + noise * 0.15 + frostLip * 0.12;
    const base = 185 + (tileRand - 0.5) * 32 + noise * 18;
    const shade = isGap ? 118 : base + frostLip * 55;
    return {
      r: shade,
      g: shade + 5 + frostLip * 8,
      b: shade + 16 + frostLip * 14,
      h,
      rough: isGap ? 0.82 : 0.38 - frostLip * 0.12,
      metal: 0,
      ao: isGap ? 0.45 : 0.78 + ry * 0.22,
      emissive: 0,
    };
  },
};
