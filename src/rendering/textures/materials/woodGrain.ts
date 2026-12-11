import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const woodGrainMaterial: MaterialTileDefinition = {
  id: TexId.WOOD_GRAIN,
  normalStrength: 1.05,
  evalPixel: (_x, _y, u, v) => {
    // Organic growth-ring warp (grain runs along u, rings undulate across v)
    const warpLow = periodicFbm(u, v, 3, 3, 1301);
    const warpMed = periodicFbm(u, v * 2, 6, 3, 1313);
    const ringCoord = v * 10 + warpLow * 2.1 + (warpMed - 0.5) * 0.9;

    // Smooth asymmetric earlywood/latewood ring profile (painterly, not harsh stripes)
    const ringWave = Math.sin(ringCoord * Math.PI * 2) * 0.5 + 0.5;
    const latewood = Math.pow(ringWave, 1.85);
    const ringEdge = smoothstep(0.62, 0.92, ringWave) * (1 - smoothstep(0.92, 1.0, ringWave));

    // Fine elongated wood fiber micro-relief along u
    const fiberFine = periodicFbm(u, v * 10, 16, 3, 1327);
    const poreStreaks = periodicFbm(u * 2, v * 24, 16, 2, 1341);
    const poreDip = smoothstep(0.68, 0.92, poreStreaks);

    // Subtle warm heartwood tonal variation
    const heartwood = periodicFbm(u, v, 2, 2, 1361);

    const h =
      0.5 +
      latewood * 0.14 +
      ringEdge * 0.05 +
      (fiberFine - 0.5) * 0.12 -
      poreDip * 0.09;

    // Warm painterly oak/pine palette calibrated for vertex color multiplication
    const earlyR = 238 + (heartwood - 0.5) * 12;
    const earlyG = 222 + (heartwood - 0.5) * 11;
    const earlyB = 196 + (heartwood - 0.5) * 10;

    const lateR = 198 + (heartwood - 0.5) * 10;
    const lateG = 176 + (heartwood - 0.5) * 9;
    const lateB = 146 + (heartwood - 0.5) * 8;

    const grainMix = latewood * 0.78 + ringEdge * 0.22;
    const fiberShift = (fiberFine - 0.5) * 14 - poreDip * 14;

    const r = earlyR * (1 - grainMix) + lateR * grainMix + fiberShift;
    const g = earlyG * (1 - grainMix) + lateG * grainMix + fiberShift * 0.92;
    const b = earlyB * (1 - grainMix) + lateB * grainMix + fiberShift * 0.82;

    // Satin varnish roughness: smoother on dense latewood, slightly more matte in open pores
    const rough = 0.3 + (1 - latewood) * 0.12 + poreDip * 0.12 + (1 - fiberFine) * 0.04;

    return {
      r,
      g,
      b,
      h,
      rough,
      metal: 0,
      ao: 0.96 - latewood * 0.07 - poreDip * 0.1,
      emissive: 0,
    };
  },
};
