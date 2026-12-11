import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const woodFloorMaterial: MaterialTileDefinition = {
  id: TexId.WOOD_FLOOR,
  normalStrength: 2.1,
  evalPixel: (_x, _y, u, v) => {
    const planksY = 6;
    const row = Math.floor(v * planksY);
    const ry = (v * planksY) % 1;

    // Staggered wide oak planks (2 planks per row with varied per-row offset)
    const rowOffset = (row * 0.37 + hash2d(row, 3, 801) * 0.26) % 1;
    const uScaled = u * 2 + rowOffset;
    const col = Math.floor(uScaled) % 2;
    const rx = uScaled - Math.floor(uScaled);

    // Distance to plank edges for crisp beveled seams
    const edgeY = Math.min(ry, 1 - ry);
    const edgeX = Math.min(rx, 1 - rx);
    const seamY = 0.022;
    const seamX = 0.011;
    const bevelY = smoothstep(seamY, seamY + 0.045, edgeY);
    const bevelX = smoothstep(seamX, seamX + 0.022, edgeX);
    const bevel = Math.min(bevelX, bevelY);

    // Per-plank identity
    const plankSeed = col + row * 7;
    const toneRnd = hash2d(col, row, 808);
    const warmRnd = hash2d(col, row, 819);
    const polishRnd = hash2d(col, row, 827);

    // Recessed dark seam groove
    if (edgeY < seamY || edgeX < seamX) {
      const dust = periodicFbm(u * 4, v * 4, 8, 2, 833);
      return {
        r: 96 + dust * 22,
        g: 78 + dust * 18,
        b: 62 + dust * 14,
        h: 0.04 + dust * 0.03,
        rough: 0.84,
        metal: 0,
        ao: 0.38,
        emissive: 0,
      };
    }

    // Elongated oak grain with cathedral arches and subtle fbm warp
    const warp = periodicFbm(u * 2 + plankSeed * 0.13, v * 6, 8, 3, 811 + (plankSeed % 5));
    const fineFiber = periodicFbm(u * 3, v * 24, 12, 2, 841);
    const archCenterX = 0.3 + hash2d(col, row, 853) * 0.4;
    const archCenterY = 0.25 + hash2d(col, row, 863) * 0.5;
    const ringDist = Math.hypot((rx - archCenterX) * 1.35, (ry - archCenterY) * 4.8);
    const grainWave = Math.sin(ringDist * 18 + warp * 5.2);
    const grain = grainWave * 0.5 + 0.5;
    const pore = smoothstep(0.0, 0.28, grain);

    // Hand-crafted wooden dowel pegs near each butt joint
    const pegY1 = 0.24;
    const pegY2 = 0.76;
    const pegDistL = Math.min(
      Math.hypot((rx - 0.055) * 2.0, (ry - pegY1) * 1.0),
      Math.hypot((rx - 0.055) * 2.0, (ry - pegY2) * 1.0)
    );
    const pegDistR = Math.min(
      Math.hypot((rx - 0.945) * 2.0, (ry - pegY1) * 1.0),
      Math.hypot((rx - 0.945) * 2.0, (ry - pegY2) * 1.0)
    );
    const pegDist = Math.min(pegDistL, pegDistR);
    const isPeg = pegDist < 0.052;
    const pegRim = smoothstep(0.036, 0.052, pegDist);

    // Painterly warm oak base (kept bright enough to multiply cleanly with vertex colors)
    const plankShift = (toneRnd - 0.5) * 28;
    const grainShade = (grain - 0.5) * 22 + (fineFiber - 0.5) * 14;
    const bevelShade = 0.84 + bevel * 0.16;

    let r = (224 + plankShift + grainShade + (warmRnd - 0.5) * 10) * bevelShade;
    let g = (208 + plankShift * 0.94 + grainShade * 0.92) * bevelShade;
    let b = (186 + plankShift * 0.84 + grainShade * 0.82 - (warmRnd - 0.5) * 8) * bevelShade;
    let h = 0.22 + bevel * 0.44 + grain * 0.055 + fineFiber * 0.025;
    let rough = 0.22 + (1 - pore) * 0.11 + (1 - bevel) * 0.22 + polishRnd * 0.08;
    let ao = 0.62 + bevel * 0.34 - (1 - pore) * 0.04;

    if (isPeg) {
      const pegTone = 0.62 + (1 - pegRim) * 0.16;
      r *= pegTone;
      g *= pegTone * 0.95;
      b *= pegTone * 0.9;
      h = 0.56 - pegRim * 0.14;
      rough = 0.48 + pegRim * 0.2;
      ao = 0.72 - pegRim * 0.16;
    }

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
