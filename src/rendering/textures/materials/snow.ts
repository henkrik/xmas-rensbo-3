import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const snowMaterial: MaterialTileDefinition = {
  id: TexId.SNOW,
  normalStrength: 0.6,
  evalPixel: (x, y, u, v) => {
    const drift =
      Math.sin(u * Math.PI * 2 + Math.sin(v * Math.PI * 2) * 0.85) * 0.25 +
      periodicFbm(u, v, 4, 4, 101) * 0.55;
    const fine = periodicFbm(u, v, 16, 2, 107) * 0.2;
    const h = drift + fine;
    const grain = hash2d(x, y, 109) > 0.985 ? 10 : 0;
    const shadowTint = smoothstep(0.25, 0.72, h);
    return {
      r: 226 + shadowTint * 29 + grain,
      g: 236 + shadowTint * 19 + grain,
      b: 252 + shadowTint * 3,
      h,
      rough: 0.38 + (1 - shadowTint) * 0.14,
      metal: 0,
      ao: 0.88 + shadowTint * 0.12,
      emissive: 0,
    };
  },
};
