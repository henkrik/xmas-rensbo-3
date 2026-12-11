import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBasementFireplace3D(mb: MeshBuilder, ts: number): void {
  const fx = 12 * ts;
  const fz = 12 * ts;
  mb.addBeveledBox(fx, 0, fz, 2 * ts + 1.5, 2.0, 2 * ts + 2.5, 0.4, rgb(118, 122, 132), TexId.STONE_FLOOR, 0.55);
  // Lower brick firebox tier (unstretched 1:1 brick tier)
  mb.addBox(fx, 2.0, fz, 2 * ts, 14.2, 2 * ts, rgb(186, 62, 48), TexId.BRICK_RED, 0.7);
  // Carved oak mantelpiece shelf + holiday pine garland, glowing berries & candles
  mb.addBeveledBox(fx, 16.2, fz, 2 * ts + 4, 2.2, 2 * ts + 4, 0.5, rgb(108, 68, 38), TexId.WOOD_GRAIN, 0.6);
  mb.addTorus(11 * ts - 0.5, 15.8, fz, 6.5, 1.2, 12, 8, 'x', rgb(36, 124, 54), TexId.PINE_FOLIAGE, 0.4);
  for (let g = -2; g <= 2; g++) {
    mb.addSphere(11 * ts - 1.5, 15.6 - Math.abs(g) * 0.6, fz + g * 2.8, 0.48, 0.48, 0.48, 5, 6, g % 2 === 0 ? rgb(255, 86, 76) : rgb(255, 220, 104), TexId.EMISSIVE_GLOW, 0);
  }
  mb.addCylinder(11 * ts + 1, 18.4, fz - 10, 0.8, 0.8, 3.2, 8, rgb(248, 214, 92), TexId.SOLID, 0.3);
  mb.addCylinder(11 * ts + 1, 18.4, fz + 10, 0.8, 0.8, 3.2, 8, rgb(248, 214, 92), TexId.SOLID, 0.3);
  // Upper tapered brick chimney breast reaching the ceiling (unstretched 1:1 brick tier)
  mb.addBox(fx + 2, 18.4, fz, 2 * ts - 4, 11.8, 2 * ts - 4, rgb(186, 62, 48), TexId.BRICK_RED, 0.65);
  // Framed gilded overmantel mirror on west chimney face
  mb.addBox(11 * ts + 1.2, 20.6, fz, 1.8, 7.2, 14, rgb(212, 174, 72), TexId.METAL_BRUSHED, 0.35);
  mb.addBox(11 * ts + 0.9, 21.4, fz, 1.6, 5.6, 11.2, rgb(196, 224, 242), TexId.ICE_CRYSTAL, 0.25);
  // Top stone crown corbel flush with y = 32 ceiling
  mb.addBeveledBox(fx + 2, 30.2, fz, 2 * ts - 2, 1.8, 2 * ts - 2, 0.35, rgb(118, 122, 132), TexId.STONE_FLOOR, 0.45);
  // Dark firebox & glowing HDR ember logs + mantel candle flames
  mb.addBox(11 * ts - 0.4, 2.0, fz, 1.6, 10.5, 17, rgb(24, 18, 18), TexId.SOLID, 0);
  mb.addSphere(11.3 * ts, 2.8, fz, 2.5, 1.4, 6.5, 6, 10, rgb(255, 102, 28), TexId.EMISSIVE_GLOW, 0.3);
  mb.addSphere(11 * ts + 1, 22.0, fz - 10, 0.5, 0.9, 0.5, 5, 6, rgb(255, 220, 96), TexId.EMISSIVE_GLOW, 0);
  mb.addSphere(11 * ts + 1, 22.0, fz + 10, 0.5, 0.9, 0.5, 5, 6, rgb(255, 220, 96), TexId.EMISSIVE_GLOW, 0);
}
