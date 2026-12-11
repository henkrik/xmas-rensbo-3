import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const snowMaterial: MaterialTileDefinition = {
  id: TexId.SNOW,
  normalStrength: 1.6,
  evalPixel: (x, y, u, v) => {
    // Domain-warped wind-sculpted snowdrifts & pronounced sastrugi ripples
    const warpU = periodicFbm(u, v, 2, 3, 101) * 0.22;
    const warpV = periodicFbm(u, v, 2, 3, 103) * 0.22;
    const broadDrift = periodicFbm(u + warpU, v + warpV, 3, 4, 107);

    // Sculpted wind waves with sharper crests and soft troughs
    const ripplePhaseA = (u * 2 + v + warpU * 2.4) * Math.PI * 2;
    const ripplePhaseB = (u * 4 - v * 2 + warpV * 1.8) * Math.PI * 2;
    const windWave =
      Math.pow(Math.sin(ripplePhaseA) * 0.5 + 0.5, 1.55) * 0.36 +
      (Math.sin(ripplePhaseB) * 0.5 + 0.5) * 0.1;

    // Fine powdery snow micro-undulation
    const powder = periodicFbm(u, v, 24, 3, 113);
    const h = broadDrift * 0.44 + windWave + powder * 0.14;

    // Crisp micro-crystalline snow sparkles (1-2px glints)
    const glintFine = hash2d(x, y, 127);
    const glintMed = hash2d(x >> 1, y >> 1, 131);
    const isSparkle = glintFine > 0.986 || (glintMed > 0.99 && glintFine > 0.65);
    const sparkle = isSparkle ? 1 : 0;

    // Pull off clipped white: cool sky-blue/lavender troughs -> crisp snow crests (~215-242)
    const crest = smoothstep(0.24, 0.78, h);
    const trough = 1 - crest;
    const lavenderVar = 0.6 + 0.4 * periodicFbm(u, v, 3, 2, 137);

    const r = 188 + crest * 48 - trough * lavenderVar * 10 + sparkle * 14;
    const g = 204 + crest * 36 - trough * lavenderVar * 8 + sparkle * 12;
    const b = 232 + crest * 12 + sparkle * 8;

    return {
      r,
      g,
      b,
      h: h + sparkle * 0.04,
      rough: isSparkle ? 0.06 : 0.4 + trough * 0.24 + (powder - 0.5) * 0.1,
      metal: 0,
      ao: 0.76 + crest * 0.24,
      emissive: 0,
    };
  },
};
