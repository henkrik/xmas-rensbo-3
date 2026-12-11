import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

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

export const velvetFurMaterial: MaterialTileDefinition = {
  id: TexId.VELVET_FUR,
  normalStrength: 2.8,
  evalPixel: (_x, _y, u, v) => {
    // Deep plush fleece tufts & clumping pockets
    const tuft = periodicFbm(u, v, 8, 3, 2311);
    const clump = smoothstep(0.22, 0.82, tuft);
    const warpU = (periodicFbm(u, v, 10, 2, 2323) - 0.5) * 0.08;
    const warpV = (periodicFbm(u, v, 10, 2, 2333) - 0.5) * 0.06;

    // Strong directional combed velvet/fleece strands + fuzzy micro-pile
    const fiberA = anisoNoise(u + warpU, v + warpV, 48, 14, 2341);
    const fiberB = anisoNoise(u - warpU * 0.7, v + warpV * 0.9, 96, 28, 2351);
    const microFuzz = periodicFbm(u, v, 64, 2, 2363);

    const nap = fiberA * 0.45 + fiberB * 0.35 + microFuzz * 0.2;

    // Rich plush tonal contrast: deep velvet valleys (~176) to soft sunlit fiber tips (~244)
    const shade = 176 + clump * 34 + nap * 36;
    const h = 0.14 + clump * 0.38 + nap * 0.44;
    // Ultra-matte plush fleece/velvet roughness (0.84..0.98) to kill any plastic specular
    const rough = 0.98 - nap * 0.1 - clump * 0.04;
    const ao = 0.54 + clump * 0.3 + nap * 0.16;

    return {
      r: Math.min(248, shade),
      g: Math.min(248, shade),
      b: Math.min(248, shade),
      h,
      rough: Math.max(0.84, Math.min(0.98, rough)),
      metal: 0,
      ao: Math.max(0.52, Math.min(1.0, ao)),
      emissive: 0,
    };
  },
};
