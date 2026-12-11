import { MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const giftWrapMaterial: MaterialTileDefinition = {
  id: TexId.GIFT_WRAP,
  normalStrength: 2.2,
  evalPixel: (_x, _y, u, v) => {
    const dx = Math.abs(u - 0.5);
    const dy = Math.abs(v - 0.5);
    const ribbonHalf = 0.088;
    const isRibbonX = dx < ribbonHalf;
    const isRibbonY = dy < ribbonHalf;

    if (isRibbonX || isRibbonY) {
      // Determine distance from ribbon edge for crowned silk profile & gold trim piping
      const distFromCenter = isRibbonX && isRibbonY ? Math.min(dx, dy) : isRibbonX ? dx : dy;
      const edgeT = distFromCenter / ribbonHalf;
      const crown = Math.cos(edgeT * Math.PI * 0.5);

      // Fine silk weave along ribbon direction
      const weave = isRibbonX
        ? periodicFbm(u * 4, v * 16, 16, 2, 1901)
        : periodicFbm(u * 16, v * 4, 16, 2, 1903);

      // Crisp metallic gold piping near ribbon edges
      const isPiping = edgeT > 0.78 && edgeT < 0.94;
      const isKnot = dx < 0.095 && dy < 0.095;
      const knotFold = isKnot ? Math.cos(Math.hypot(dx, dy) * 28) * 0.05 : 0;

      const sheen = 0.9 + crown * 0.14 + (weave - 0.5) * 0.08 + knotFold;
      const r = isPiping ? 255 : 248 * sheen;
      const g = isPiping ? 218 : 212 * sheen;
      const b = isPiping ? 96 : 92 * sheen;

      return {
        r: Math.min(255, r),
        g: Math.min(255, g),
        b: Math.min(255, b),
        h: 0.66 + crown * 0.14 + (isPiping ? 0.05 : 0) + knotFold * 0.4 + (weave - 0.5) * 0.02,
        rough: isPiping ? 0.18 : 0.26 + (1 - crown) * 0.1,
        metal: isPiping ? 0.88 : 0.62,
        ao: 0.94 + crown * 0.06,
        emissive: 0,
      };
    }

    // Soft drop-shadow AO right beside the ribbon so it sits physically on top of the paper
    const nearRibbon = Math.min(dx - ribbonHalf, dy - ribbonHalf);
    const ribbonShadow = 1 - smoothstep(0, 0.028, nearRibbon);

    // Fine tactile handmade wrapping paper fiber
    const fiber = periodicFbm(u, v, 32, 3, 1911);
    const subtleMottle = periodicFbm(u, v, 8, 2, 1917);

    // Elegant embossed diagonal diamond lattice + delicate star/fleur motif
    const diagA = Math.abs(Math.sin((u + v) * Math.PI * 6));
    const diagB = Math.abs(Math.sin((u - v) * Math.PI * 6));
    const latticeLine = smoothstep(0.14, 0.03, Math.min(diagA, diagB));

    // Small embossed diamond medallion at lattice intersections
    const cellU = ((u * 6) % 1 + 1) % 1 - 0.5;
    const cellV = ((v * 6) % 1 + 1) % 1 - 0.5;
    const diamondDist = Math.abs(cellU) + Math.abs(cellV);
    const medallion = smoothstep(0.18, 0.09, diamondDist) * (1 - smoothstep(0.08, 0.04, diamondDist) * 0.35);

    const emboss = Math.max(latticeLine * 0.75, medallion);

    // Keep paper albedo high-value & refined (236..255) so vertex colors tint richly without harsh dark stripes
    const paperBase = 240 + (subtleMottle - 0.5) * 8 + (fiber - 0.5) * 6 + emboss * 14;
    const shadowMul = 1 - ribbonShadow * 0.16;

    return {
      r: Math.min(255, paperBase * shadowMul),
      g: Math.min(255, (paperBase - emboss * 1.5) * shadowMul),
      b: Math.min(255, (paperBase - emboss * 6) * shadowMul),
      h: 0.34 + (fiber - 0.5) * 0.03 + emboss * 0.12 - ribbonShadow * 0.04,
      rough: 0.44 - emboss * 0.2 + (fiber - 0.5) * 0.06,
      metal: 0.04 + emboss * 0.24,
      ao: (0.95 + (fiber - 0.5) * 0.04) * (1 - ribbonShadow * 0.24),
      emissive: 0,
    };
  },
};
