import { MaterialTileDefinition, TexId } from '../atlasCore';

export const pineFoliageMaterial: MaterialTileDefinition = {
  id: TexId.PINE_FOLIAGE,
  normalStrength: 2.6,
  evalPixel: (_x, _y, u, v) => {
    const rows = 5;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const ox = (u * 4 + (row % 2) * 0.5) % 1;
    const dx = (ox - 0.5) * 2;
    const scallop = 0.78 - dx * dx * 0.36;
    const needle = Math.sin(Math.atan2(ry, dx) * 22) * 0.5 + 0.5;
    const isUnderShadow = ry > scallop && ry < scallop + 0.12;
    const isSnowTip = ry > scallop - 0.16 && ry <= scallop;
    const h = isUnderShadow ? 0.1 : 0.35 + (1 - ry) * 0.4 + needle * 0.14 + (isSnowTip ? 0.12 : 0);
    const shade = isUnderShadow ? 148 : isSnowTip ? 250 : 216 + needle * 22;
    return {
      r: shade,
      g: shade,
      b: shade + (isSnowTip ? 5 : 0),
      h,
      rough: isSnowTip ? 0.42 : 0.68,
      metal: 0,
      ao: isUnderShadow ? 0.42 : 0.85 + needle * 0.15,
      emissive: 0,
    };
  },
};
