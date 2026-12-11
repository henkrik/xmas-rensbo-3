import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const houseSidingMaterial: MaterialTileDefinition = {
  id: TexId.HOUSE_SIDING,
  normalStrength: 3.5,
  evalPixel: (_x, _y, u, v) => {
    const planks = 8;
    const plankIdx = Math.floor(v * planks);
    const py = (v * planks) % 1;

    // Distinct plank-to-plank tonal, warmth, and roughness variation
    const plankTone = (hash2d(plankIdx, 3, 311) - 0.5) * 24;
    const plankWarm = (hash2d(plankIdx, 7, 331) - 0.5) * 7;
    const plankRoughOff = (hash2d(plankIdx, 11, 349) - 0.5) * 0.12;

    // Rich brushed horizontal wood grain + fine fiber streaks
    const uOff = hash2d(plankIdx, 1, 307);
    const grainBroad = periodicFbm(u + uOff, v * 2, 8, 4, 303);
    const grainFine = periodicFbm(u * 2 + uOff, v * 8, 8, 3, 317);
    const brushStroke = periodicFbm(u, v * 4, 4, 2, 337);
    const grain = grainBroad * 0.58 + grainFine * 0.42;

    // Deep clapboard underside bevel & cast shadow
    const tightCrevice = smoothstep(0.0, 0.075, py);
    const lapShadow = smoothstep(0.03, 0.28, py);
    const bevelCatch = smoothstep(0.82, 0.93, py) * (1 - smoothstep(0.93, 1.0, py));
    const bevelDrop = smoothstep(0.91, 1.0, py);

    // Subtle recessed nail dimples along vertical stud lines (u = 0.25, 0.75)
    const studDist = Math.min(Math.abs(((u + 0.25) % 0.5) - 0.25), 0.5) * 2;
    const nailDy = (py - 0.25) / planks;
    const nailR = Math.hypot(studDist * 0.5, nailDy);
    const nailDimple = 1 - smoothstep(0.004, 0.012, nailR);

    // Tactile height field for crisp normal relief
    const h =
      0.04 +
      tightCrevice * 0.22 +
      py * 0.52 +
      (grain - 0.5) * 0.2 +
      bevelCatch * 0.08 -
      bevelDrop * 0.28 -
      nailDimple * 0.11;

    // Warm luminous painted Nordic clapboard albedo
    const base =
      152 +
      tightCrevice * 36 +
      lapShadow * 38 +
      plankTone +
      (grain - 0.5) * 32 +
      (brushStroke - 0.5) * 12 +
      bevelCatch * 14 -
      bevelDrop * 24 -
      nailDimple * 18;

    const rough = Math.max(
      0.34,
      Math.min(0.84, 0.48 + plankRoughOff + (1 - lapShadow) * 0.26 + (0.5 - grainFine) * 0.12 + nailDimple * 0.14)
    );
    const ao = Math.max(0.36, Math.min(1.0, 0.38 + tightCrevice * 0.24 + lapShadow * 0.38 - nailDimple * 0.14));

    return {
      r: base + plankWarm,
      g: base - 2,
      b: base - 6 - plankWarm * 0.5,
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
