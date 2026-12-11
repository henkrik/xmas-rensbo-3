import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const roofSlateMaterial: MaterialTileDefinition = {
  id: TexId.ROOF_SLATE,
  normalStrength: 3.8,
  evalPixel: (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;

    // Organic hand-chiseled edge wobble (seamless periodic)
    const wobble = (periodicFbm(u, v, 16, 2, 401) - 0.5) * 0.05;
    const vWob = (v + wobble * 0.12 + 1) % 1;
    const uWob = (u + wobble * 0.08 + 1) % 1;

    const row = Math.floor(vWob * rows);
    const ry = (vWob * rows) % 1;
    const uShift = (uWob * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;

    // Scalloped / chiseled Hyrule shingle bottom contour
    const dxCenter = (rx - 0.5) * 2;
    const scallopDrop = 0.11 * (dxCenter * dxCenter);
    const effRy = ry - scallopDrop;

    const seamX = Math.min(rx, 1 - rx);
    const tileRand = hash2d(col, row, 404);
    const tileTint = (hash2d(col, row, 419) - 0.5) * 18;
    const tileRoughOff = (hash2d(col, row, 431) - 0.5) * 0.1;

    // Layered slate cleavage grain
    const cleavage = periodicFbm(u, v * 2, 12, 4, 409);
    const microGrain = periodicFbm(u * 2, v * 2, 16, 3, 421);
    const mossNoise = periodicFbm(u, v, 8, 3, 433);

    const isBottomGap = effRy < 0.085;
    const isSideGap = seamX < 0.04;
    const isGap = isBottomGap || isSideGap;

    // Crisp beveled & overlapping shingle edges
    const bevelX = smoothstep(0.04, 0.12, seamX);
    const bevelBottom = smoothstep(0.085, 0.22, effRy);
    const bevelTop = 1 - smoothstep(0.9, 1.0, ry);
    const bevel = Math.min(bevelX, bevelBottom);

    // Subtle winter frost dust along lower lip & mossy patina in shaded upper pockets
    const frostLip = smoothstep(0.7, 0.94, ry) * smoothstep(0.32, 0.76, cleavage);
    const mossPatch =
      smoothstep(0.56, 0.82, mossNoise) * (1 - smoothstep(0.2, 0.58, ry)) * smoothstep(0.35, 0.72, tileRand);

    const h = isGap
      ? 0.03 + microGrain * 0.04
      : 0.2 + bevel * 0.28 + ry * 0.38 + (cleavage - 0.5) * 0.16 + (microGrain - 0.5) * 0.07 + frostLip * 0.06;

    // Matte-satin slate albedo (no blown-out glare)
    const base = 178 + (tileRand - 0.5) * 38 + (cleavage - 0.5) * 26 + (microGrain - 0.5) * 12;
    const shade = isGap ? 116 + microGrain * 12 : base + frostLip * 26 - (1 - bevelTop) * 18;

    const r = shade + tileTint * 0.45 - mossPatch * 18 + frostLip * 6;
    const g = shade + 3 + mossPatch * 14 + frostLip * 8;
    const b = shade + 12 - tileTint * 0.35 - mossPatch * 14 + frostLip * 12;

    // Raised matte roughness to eliminate moonlight white glare patches on the roof
    const rough = isGap
      ? 0.92
      : Math.max(0.56, Math.min(0.88, 0.68 + tileRoughOff + (1 - bevel) * 0.14 - frostLip * 0.06 + mossPatch * 0.16));
    const ao = isGap ? 0.32 : Math.max(0.46, Math.min(1.0, 0.56 + bevel * 0.24 + ry * 0.2));

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
