import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const emissiveGlowMaterial: MaterialTileDefinition = {
  id: TexId.EMISSIVE_GLOW,
  normalStrength: 1.65,
  evalPixel: (_x, _y, u, v) => {
    // Organic painterly swirl + crystalline lantern glass facets
    const swirl = periodicFbm(u, v, 6, 3, 2011);
    const facet = periodicFbm(u * 2, v * 2, 12, 3, 2027);
    const fine = periodicFbm(u, v, 32, 2, 2039);

    // Soft radial core falloff perturbed by organic swirl
    const rawDist = Math.hypot(u - 0.5, v - 0.5) * 2.0;
    const organicDist = Math.max(0, rawDist + (swirl - 0.5) * 0.32);
    const core = 1.0 - smoothstep(0.05, 1.08, organicDist);

    // Subtle crystalline vein highlights so 3D form & internal energy read clearly
    const vein = smoothstep(0.56, 0.78, Math.abs(facet - 0.5) * 2.0);

    // Warm amber-to-gold gradient (outer rich amber -> luminous honey-gold core)
    // Dialed back off 255 whiteout so 3D shading and bloom stay magical & readable
    const r = 216 + core * 36 + vein * 10 + (fine - 0.5) * 8;
    const g = 148 + core * 78 + vein * 14 + (swirl - 0.5) * 10;
    const b = 74 + core * 96 + vein * 18 + (fine - 0.5) * 8;

    // Controlled emissive curve (0.18 outer rim -> 0.54 luminous core)
    const emissive = 0.18 + core * 0.34 + vein * 0.06 + (swirl - 0.5) * 0.04;

    return {
      r: Math.min(252, r),
      g: Math.min(238, g),
      b: Math.min(196, b),
      h: 0.3 + core * 0.28 + (facet - 0.5) * 0.18 + vein * 0.08 + (fine - 0.5) * 0.05,
      rough: 0.22 + (1 - core) * 0.18 - vein * 0.06 + (fine - 0.5) * 0.06,
      metal: 0,
      ao: 0.84 + core * 0.16,
      emissive: Math.max(0.16, Math.min(0.56, emissive)),
    };
  },
};
