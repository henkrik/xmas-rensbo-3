import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const windowGlowMaterial: MaterialTileDefinition = {
  id: TexId.WINDOW_GLOW,
  normalStrength: 2.6,
  evalPixel: (_x, _y, u, v) => {
    const edgeDist = Math.min(u, 1 - u, v, 1 - v);
    const mullionX = Math.abs(u - 0.5);
    const mullionY = Math.abs(v - 0.5);

    const frameOuter = 0.078;
    const frameBevel = 0.102;
    const mullionHalf = 0.026;
    const mullionBevel = 0.036;

    const isFrame = edgeDist < frameBevel;
    const isMullion = mullionX < mullionBevel || mullionY < mullionBevel;

    if (isFrame || isMullion) {
      // Rich carved timber outer frame & leaded bronze/wood mullions
      const grain = periodicFbm(u * 2, v * 8, 8, 3, 1601);
      const micro = periodicFbm(u, v, 24, 2, 1607);

      if (isFrame) {
        const bevelT = smoothstep(frameBevel, frameOuter, edgeDist);
        const chamferRidge = Math.sin(bevelT * Math.PI) * 0.08;
        const innerCrevice = smoothstep(frameOuter, frameBevel, edgeDist);
        const woodShade = 0.82 + grain * 0.28 + (micro - 0.5) * 0.1;

        return {
          r: (74 * woodShade) * (1 - innerCrevice * 0.25),
          g: (51 * woodShade) * (1 - innerCrevice * 0.25),
          b: (35 * woodShade) * (1 - innerCrevice * 0.22),
          h: 0.72 + bevelT * 0.18 + chamferRidge + grain * 0.04,
          rough: 0.44 + (1 - grain) * 0.16,
          metal: 0.04,
          ao: 0.88 - innerCrevice * 0.28 + grain * 0.06,
          emissive: 0,
        };
      }

      // Mullion crossbars with raised leaded center ridge
      const mDist = Math.min(mullionX, mullionY);
      const mProfile = smoothstep(mullionBevel, mullionHalf * 0.4, mDist);
      const leadSheen = 0.85 + micro * 0.22;

      return {
        r: 58 * leadSheen,
        g: 45 * leadSheen,
        b: 38 * leadSheen,
        h: 0.62 + mProfile * 0.2,
        rough: 0.36 + (1 - mProfile) * 0.14,
        metal: 0.32,
        ao: 0.74 + mProfile * 0.18,
        emissive: 0,
      };
    }

    // Per-pane coordinates in [-1, 1] for individual glass pane bevels and corner frost
    const paneU = u < 0.5 ? (u - 0.29) / 0.19 : (u - 0.71) / 0.19;
    const paneV = v < 0.5 ? (v - 0.29) / 0.19 : (v - 0.71) / 0.19;
    const paneEdge = Math.max(Math.abs(paneU), Math.abs(paneV));
    const paneCorner = Math.hypot(paneU, paneV) * 0.72;

    // Subtle hand-blown wavy glass distortion
    const glassWave = periodicFbm(u, v, 6, 3, 1613);
    const frostNoise = periodicFbm(u, v, 16, 4, 1621);
    const frostSparkle = periodicFbm(u, v, 40, 2, 1637);

    // Warm golden amber hearth glow (strongest in lower-center, cozy falloff toward edges)
    const hearthDist = Math.hypot((u - 0.5) * 1.15, (v - 0.62) * 1.05);
    const hearthWarmth = Math.max(0.28, 1.0 - hearthDist * 0.78);
    const glowPulse = hearthWarmth * (0.9 + glassWave * 0.18);

    // Frosty corner condensation creeping inward from pane edges and corners
    const frostMask = smoothstep(0.58, 1.08, paneCorner + (frostNoise - 0.5) * 0.42);
    const edgeFrost = smoothstep(0.76, 1.02, paneEdge + (frostNoise - 0.5) * 0.25) * 0.65;
    const frost = Math.min(1, Math.max(frostMask, edgeFrost));

    // Warm amber hearth color
    const warmR = 255;
    const warmG = 168 + glowPulse * 72;
    const warmB = 64 + glowPulse * 78;

    // Cool icy-white frost color
    const frostR = 218 + frostSparkle * 34;
    const frostG = 232 + frostSparkle * 22;
    const frostB = 248 + frostSparkle * 7;

    const r = warmR * (1 - frost * 0.42) + frostR * (frost * 0.42);
    const g = warmG * (1 - frost * 0.45) + frostG * (frost * 0.45);
    const b = warmB * (1 - frost * 0.62) + frostB * (frost * 0.62);

    // Crevice darkening right next to frame/mullions
    const paneCrevice = smoothstep(0.84, 1.0, paneEdge);
    const ao = 1.0 - paneCrevice * 0.24;

    return {
      r: r * (1 - paneCrevice * 0.18),
      g: g * (1 - paneCrevice * 0.2),
      b: b * (1 - paneCrevice * 0.16),
      h: 0.24 + (glassWave - 0.5) * 0.06 + frost * (0.06 + frostSparkle * 0.05),
      rough: 0.12 + frost * 0.44 + (1 - glassWave) * 0.04,
      metal: 0,
      ao,
      emissive: Math.max(0.22, (0.52 + glowPulse * 0.38) * (1 - frost * 0.48) * (1 - paneCrevice * 0.35)),
    };
  },
};
