import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const blueSidingMaterial: MaterialTileDefinition = {
  id: TexId.BLUE_SIDING,
  normalStrength: 3.5,
  evalPixel: (_x, _y, u, v) => {
    const boards = 8;
    const bIdx = Math.floor(u * boards);
    const bx = (u * boards) % 1;

    // Distinct per-board tonal and roughness variation
    const boardTone = (hash2d(bIdx, 2, 733) - 0.5) * 24;
    const boardRoughOff = (hash2d(bIdx, 5, 743) - 0.5) * 0.12;
    const vOff = hash2d(bIdx, 9, 751);

    // Rich vertical brushed wood grain + fine fiber streaks
    const grainBroad = periodicFbm(u * 4, v + vOff, 8, 4, 707);
    const grainFine = periodicFbm(u * 8, v * 2 + vOff, 8, 3, 719);
    const brushStroke = periodicFbm(u * 4, v, 4, 2, 727);
    const grain = grainBroad * 0.58 + grainFine * 0.42;

    // Crisp Nordic vertical board-and-batten profile with deep batten shadow grooves
    const battenW = 0.25;
    const isBatten = bx < battenW;
    const battenLeft = smoothstep(0.0, 0.04, bx);
    const battenRight = 1 - smoothstep(battenW - 0.04, battenW, bx);
    const battenCrown = battenLeft * battenRight;

    // Deep bevel shadow tucked under both sides of each raised batten
    const rightShadow = smoothstep(battenW, battenW + 0.15, bx);
    const leftShadow = 1 - smoothstep(0.87, 1.0, bx);
    const boardShadow = isBatten ? 1 : Math.min(rightShadow, leftShadow);
    const seamCrevice = isBatten
      ? Math.min(smoothstep(0.0, 0.022, bx), 1 - smoothstep(battenW - 0.022, battenW, bx))
      : Math.min(smoothstep(battenW, battenW + 0.045, bx), 1 - smoothstep(0.955, 1.0, bx));

    // Tactile height field
    const h = isBatten
      ? 0.44 + battenCrown * 0.42 + (grain - 0.5) * 0.14
      : 0.08 + seamCrevice * 0.18 + boardShadow * 0.18 + (grain - 0.5) * 0.18;

    // Calmed painterly Nordic slate-blue siding albedo (vertex-color friendly)
    const base = isBatten
      ? 196 + battenCrown * 28 + boardTone * 0.75 + (grain - 0.5) * 26
      : 158 + seamCrevice * 24 + boardShadow * 36 + boardTone + (grain - 0.5) * 30 + (brushStroke - 0.5) * 12;

    const rough = Math.max(
      0.38,
      Math.min(
        0.84,
        (isBatten ? 0.48 - battenCrown * 0.06 : 0.54 + (1 - boardShadow) * 0.22) +
          boardRoughOff +
          (0.5 - grainFine) * 0.12
      )
    );
    const ao = isBatten
      ? 0.68 + battenCrown * 0.32
      : Math.max(0.36, Math.min(1.0, 0.38 + seamCrevice * 0.24 + boardShadow * 0.38));

    return {
      r: base - 10,
      g: base - 2,
      b: base + 6,
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
