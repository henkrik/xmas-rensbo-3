import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const blueSidingMaterial: MaterialTileDefinition = {
  id: TexId.BLUE_SIDING,
  normalStrength: 2.4,
  evalPixel: (_x, _y, u, v) => {
    const boards = 8;
    const bx = (u * boards) % 1;
    const bIdx = Math.floor(u * boards);
    const grain = periodicFbm(u * 0.5, v * 2.5 + bIdx * 0.23, 8, 3, 707);
    const isBatten = bx < 0.22;
    const battenProfile = isBatten ? Math.sin((bx / 0.22) * Math.PI) : 0;
    const h = isBatten ? 0.55 + battenProfile * 0.35 : 0.22 + grain * 0.1;
    const shade = isBatten ? 228 + battenProfile * 24 : 216 + grain * 18;
    return {
      r: shade,
      g: shade,
      b: shade,
      h,
      rough: 0.45,
      metal: 0,
      ao: isBatten ? 0.85 + battenProfile * 0.15 : bx < 0.28 || bx > 0.94 ? 0.65 : 0.95,
      emissive: 0,
    };
  },
};
