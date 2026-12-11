import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const houseSidingMaterial: MaterialTileDefinition = {
  id: TexId.HOUSE_SIDING,
  normalStrength: 2.4,
  evalPixel: (_x, _y, u, v) => {
    const planks = 8;
    const py = (v * planks) % 1;
    const plankIdx = Math.floor(v * planks);
    const grain = periodicFbm(u * 2.5 + plankIdx * 0.17, v * 0.5, 8, 3, 303);
    const lapShadow = smoothstep(0.0, 0.14, py);
    const bevelEdge = smoothstep(0.92, 1.0, py);
    const h = py * 0.68 + grain * 0.12 - bevelEdge * 0.2;
    const val = 205 + lapShadow * 36 + grain * 14 - bevelEdge * 22;
    return {
      r: val,
      g: val,
      b: val - 2,
      h,
      rough: 0.44 + (1 - lapShadow) * 0.16,
      metal: 0,
      ao: 0.68 + lapShadow * 0.32,
      emissive: 0,
    };
  },
};
