import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

/**
 * Seamless anisotropic value noise with independent integer periods in U and V.
 */
function anisoNoise(u: number, v: number, px: number, py: number, seed: number): number {
  const fx = ((u * px) % px + px) % px;
  const fy = ((v * py) % py + py) % py;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const ix1 = (ix + 1) % px;
  const iy1 = (iy + 1) % py;

  const v00 = hash2d(ix, iy, seed);
  const v10 = hash2d(ix1, iy, seed);
  const v01 = hash2d(ix, iy1, seed);
  const v11 = hash2d(ix1, iy1, seed);

  const vx0 = v00 + (v10 - v00) * sx;
  const vx1 = v01 + (v11 - v01) * sx;
  return vx0 + (vx1 - vx0) * sy;
}

export const metalBrushedMaterial: MaterialTileDefinition = {
  id: TexId.METAL_BRUSHED,
  normalStrength: 2.4,
  evalPixel: (_x, _y, u, v) => {
    // Crisp seamless anisotropic brushed Hyrule steel grain
    const brushCoarse = anisoNoise(u, v, 4, 48, 2121);
    const brushMed = anisoNoise(u, v, 8, 96, 2129);
    const brushFine = anisoNoise(u, v, 16, 192, 2137);
    const brush = brushCoarse * 0.42 + brushMed * 0.36 + brushFine * 0.22;

    // Distinct directional micro-scratches (bright etched grooves + dark edges)
    const scratchField = anisoNoise(u + v * 0.06, v, 6, 144, 2143);
    const scratchCross = anisoNoise(u - v * 0.09, v, 8, 128, 2161);
    const scratch = Math.max(
      smoothstep(0.78, 0.94, scratchField),
      smoothstep(0.84, 0.96, scratchCross) * 0.75
    );

    // Hand-forged patina & chamfer edge wear
    const patina = periodicFbm(u, v, 6, 3, 2153);
    const microWear = periodicFbm(u, v, 24, 2, 2179);
    const edgeDist = Math.min(u, 1 - u, v, 1 - v);
    const chamferPatina = 1 - smoothstep(0.0, 0.075, edgeDist);

    // Grounded brushed steel albedo (184..238) so it reads hand-brushed rather than mirror chrome
    const base =
      212 +
      (brush - 0.5) * 44 +
      scratch * 24 -
      (1 - patina) * 24 -
      chamferPatina * 26 +
      (microWear - 0.5) * 8;

    const h =
      0.5 +
      (brush - 0.5) * 0.22 -
      scratch * 0.14 +
      (patina - 0.5) * 0.06 -
      chamferPatina * 0.12;

    // Higher satin-brushed roughness (0.24..0.54) with crisp contrast in scratches & patina
    const rough =
      0.3 +
      (1 - brush) * 0.14 +
      (1 - patina) * 0.12 +
      chamferPatina * 0.14 -
      scratch * 0.1;

    return {
      r: Math.max(150, Math.min(242, base)),
      g: Math.max(152, Math.min(244, base + 2)),
      b: Math.max(156, Math.min(248, base + 6 - chamferPatina * 8)),
      h,
      rough: Math.max(0.22, Math.min(0.56, rough)),
      metal: Math.max(0.76, 0.92 - chamferPatina * 0.12 - (1 - patina) * 0.06),
      ao: Math.max(0.76, 0.92 + (brush - 0.5) * 0.08 - chamferPatina * 0.16),
      emissive: 0,
    };
  },
};
