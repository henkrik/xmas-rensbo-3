import { MaterialTileDefinition, TexId } from '../atlasCore';

export const giftWrapMaterial: MaterialTileDefinition = {
  id: TexId.GIFT_WRAP,
  normalStrength: 2.0,
  evalPixel: (_x, _y, u, v) => {
    const dx = Math.abs(u - 0.5);
    const dy = Math.abs(v - 0.5);
    const isRibbon = dx < 0.086 || dy < 0.086;
    if (isRibbon) {
      const isEdge = Math.abs(dx - 0.078) < 0.008 || Math.abs(dy - 0.078) < 0.008;
      return {
        r: 255,
        g: isEdge ? 198 : 232,
        b: isEdge ? 46 : 104,
        h: 0.72,
        rough: 0.2,
        metal: 0.85,
        ao: 0.98,
        emissive: 0,
      };
    }
    const wave = Math.sin((u + v) * Math.PI * 10);
    const stripe = wave > 0 ? 250 : 220;
    return {
      r: stripe,
      g: stripe,
      b: stripe,
      h: 0.35 + wave * 0.05,
      rough: 0.32,
      metal: 0.12,
      ao: 0.96,
      emissive: 0,
    };
  },
};
