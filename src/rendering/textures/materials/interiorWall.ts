import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const interiorWallMaterial: MaterialTileDefinition = {
  id: TexId.INTERIOR_WALL,
  normalStrength: 1.9,
  evalPixel: (_x, _y, u, v) => {
    // 100% seamless (U & V) warm hand-troweled Hyrule plaster
    // All coordinates use integer linear combinations of (u, v) so periodicity is exact
    const macroWash = periodicFbm(u, v, 4, 3, 1103);
    const trowelDiagA = periodicFbm(u + v, v, 6, 3, 1117);
    const trowelDiagB = periodicFbm(u, v - u, 8, 2, 1123);
    const fineStucco = periodicFbm(u, v, 24, 2, 1129);

    // Layered plaster trowel strokes
    const trowel = trowelDiagA * 0.6 + trowelDiagB * 0.4;
    const tonalVar = (macroWash - 0.5) * 24 + (trowel - 0.5) * 18 + (fineStucco - 0.5) * 10;

    // Warm painterly parchment/cream plaster (never flat white washout)
    const r = 230 + tonalVar;
    const g = 221 + tonalVar * 0.95;
    const b = 205 + tonalVar * 0.88;

    const h = 0.36 + trowel * 0.34 + fineStucco * 0.14;
    const rough = 0.6 + (1 - trowel) * 0.18 + (fineStucco - 0.5) * 0.08;

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0,
      ao: 0.84 + trowel * 0.14,
      emissive: 0,
    };
  },
};
