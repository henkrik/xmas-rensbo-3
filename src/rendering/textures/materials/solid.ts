import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const solidMaterial: MaterialTileDefinition = {
  id: TexId.SOLID,
  normalStrength: 1.35,
  evalPixel: (_x, _y, u, v) => {
    // Broad painterly gesso wash + medium clay stipple + fine hand-crafted tooth
    const wash = periodicFbm(u, v, 4, 3, 10);
    const stipple = periodicFbm(u, v, 16, 3, 17);
    const tooth = periodicFbm(u, v, 48, 2, 29);

    // Subtle directional brushstroke cross-grain
    const strokeA = periodicFbm(u + v * 0.5, v, 8, 2, 41);
    const strokeB = periodicFbm(u, v - u * 0.5, 12, 2, 53);
    const brush = strokeA * 0.6 + strokeB * 0.4;

    // Pulled slightly off clipped 255 white (232..246) for warm artisanal gesso/clay feel
    const base = 239 + (wash - 0.5) * 9 + (brush - 0.5) * 7 + (tooth - 0.5) * 5;
    const warmShift = (wash - 0.5) * 3.5;

    const h = 0.44 + (wash - 0.5) * 0.12 + (brush - 0.5) * 0.1 + (stipple - 0.5) * 0.09 + (tooth - 0.5) * 0.05;
    const rough = 0.62 + (stipple - 0.5) * 0.14 + (brush - 0.5) * 0.08 - (wash - 0.5) * 0.05;
    const ao = 0.94 + (wash - 0.5) * 0.06 + (stipple - 0.5) * 0.05;

    return {
      r: Math.min(248, base + warmShift),
      g: Math.min(248, base + warmShift * 0.35),
      b: Math.min(248, base - warmShift * 0.7),
      h,
      rough: Math.max(0.5, Math.min(0.76, rough)),
      metal: 0,
      ao: Math.max(0.88, Math.min(1.0, ao)),
      emissive: 0,
    };
  },
};
