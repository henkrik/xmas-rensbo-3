import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const fabricMaterial: MaterialTileDefinition = {
  id: TexId.FABRIC,
  normalStrength: 2.35,
  evalPixel: (_x, _y, u, v) => {
    // Tactile woven linen/wool upholstery: bold warp-weft threads that stay crisp at all distances
    const threads = 32; // 16 px per thread at 512x512 — crisp micro-normal relief
    const gx = u * threads;
    const gy = v * threads;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const fx = gx - ix;
    const fy = gy - iy;

    // 2x2 basket/twill weave alternation
    const warpOver = ((ix + iy) & 1) === 0;

    // Sharp rounded thread cross-section and over/under tuck
    const warpCross = Math.sin(fx * Math.PI);
    const weftCross = Math.sin(fy * Math.PI);
    const warpArch = Math.pow(warpCross, 0.72);
    const weftArch = Math.pow(weftCross, 0.72);

    const threadHeight = warpOver
      ? warpArch * (0.42 + 0.58 * weftArch)
      : weftArch * (0.42 + 0.58 * warpArch);

    // Subtle yarn twist & natural linen slubbing (strictly integer U/V multipliers for seamless wrap)
    const slub = periodicFbm(u, v, 8, 2, 1507);
    const woolFuzz = periodicFbm(u, v, 32, 2, 1523);
    const macroFold = periodicFbm(u, v, 4, 2, 1531);

    // Strong weave contrast so fabric reads unmistakably as tactile woven textile
    const weaveShade = (threadHeight - 0.5) * 62;
    const warpTint = warpOver ? 4 : -4;
    const shade =
      210 +
      weaveShade +
      warpTint +
      (slub - 0.5) * 20 +
      (macroFold - 0.5) * 14 +
      (woolFuzz - 0.5) * 12;

    return {
      r: shade + 3,
      g: shade + 1,
      b: shade - 4,
      h: 0.08 + threadHeight * 0.78 + (macroFold - 0.5) * 0.08 + (woolFuzz - 0.5) * 0.06,
      rough: 0.94 - threadHeight * 0.26 + (woolFuzz - 0.5) * 0.06,
      metal: 0,
      ao: 0.48 + threadHeight * 0.5,
      emissive: 0,
    };
  },
};
