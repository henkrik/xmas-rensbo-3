import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addPineTree3D(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  variant: number,
  scale = 1.0,
  festiveLights = false
): void {
  // Snow mound at base of trunk
  mb.addSphere(cx, baseY + 0.4, cz, 4.4 * scale, 1.5 * scale, 4.4 * scale, 5, 8, rgb(242, 248, 255), TexId.SNOW, 0.35);

  if (variant === 0) {
    // Variant 0: Lush 4-tier Norway spruce with snow pillows on boughs
    mb.addCylinder(cx, baseY, cz, 2.5 * scale, 1.5 * scale, 9.5 * scale, 8, rgb(92, 58, 33), TexId.WOOD_GRAIN, 0.6);
    mb.addCone(cx, baseY + 4.5 * scale, cz, 9.4 * scale, 9.5 * scale, 10, rgb(26, 88, 48), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 9.8 * scale, cz, 7.8 * scale, 9.0 * scale, 10, rgb(34, 108, 58), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 15.0 * scale, cz, 6.0 * scale, 8.2 * scale, 9, rgb(44, 126, 68), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 19.8 * scale, cz, 4.2 * scale, 7.2 * scale, 9, rgb(56, 142, 80), TexId.PINE_FOLIAGE, 0.7);
    // Fluffy snow crown & subtle mid-tier snow patches
    mb.addCone(cx, baseY + 23.0 * scale, cz, 2.8 * scale, 4.8 * scale, 8, rgb(246, 250, 255), TexId.SNOW, 0.55);
    if (festiveLights) {
      const bulbCols: Color4[] = [
        rgb(255, 224, 112),
        rgb(255, 92, 76),
        rgb(92, 242, 148),
        rgb(112, 206, 255),
      ];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.3;
        const hT = (i % 4) * 0.22;
        const r = (7.4 - hT * 4.5) * scale;
        const by = baseY + (7.5 + hT * 13.5) * scale;
        mb.addSphere(cx + Math.cos(ang) * r, by, cz + Math.sin(ang) * r, 0.52 * scale, 0.52 * scale, 0.52 * scale, 5, 6, bulbCols[i % bulbCols.length], TexId.EMISSIVE_GLOW, 0);
      }
    }
  } else if (variant === 1) {
    // Variant 1: Twin sister alpine pines
    addPineTree3D(mb, cx - 3.4 * scale, baseY, cz + 1.5 * scale, 0, 0.74 * scale, festiveLights);
    addPineTree3D(mb, cx + 3.2 * scale, baseY, cz - 1.2 * scale, 2, 0.88 * scale, false);
  } else if (variant === 2) {
    // Variant 2: Frosty blue-teal conical spruce
    mb.addCylinder(cx, baseY, cz, 2.1 * scale, 1.3 * scale, 7.5 * scale, 8, rgb(84, 52, 30), TexId.WOOD_GRAIN, 0.6);
    mb.addCone(cx, baseY + 3.8 * scale, cz, 8.0 * scale, 11.5 * scale, 10, rgb(32, 102, 74), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 9.8 * scale, cz, 6.2 * scale, 10.5 * scale, 10, rgb(46, 124, 92), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 15.5 * scale, cz, 4.4 * scale, 9.0 * scale, 9, rgb(60, 144, 108), TexId.PINE_FOLIAGE, 0.7);
    mb.addCone(cx, baseY + 20.2 * scale, cz, 2.8 * scale, 5.2 * scale, 8, rgb(244, 250, 255), TexId.SNOW, 0.55);
  } else if (variant === 3) {
    // Variant 3: Sculpted Nordic Scots pine (curved reddish bark trunk + multi-lobe canopy)
    mb.addCylinder(cx, baseY, cz, 2.3 * scale, 1.8 * scale, 9 * scale, 8, rgb(132, 70, 38), TexId.WOOD_GRAIN, 0.65);
    mb.addOrientedBox(cx + 0.6 * scale, baseY + 13.5 * scale, cz, 2.8 * scale, 11 * scale, 2.8 * scale, 0.2, 0.14, rgb(156, 84, 44), TexId.WOOD_GRAIN, 0.6);
    mb.addSphere(cx - 2.4 * scale, baseY + 18.5 * scale, cz + 0.8 * scale, 6.4 * scale, 3.8 * scale, 6.4 * scale, 6, 9, rgb(34, 98, 52), TexId.PINE_FOLIAGE, 0.7);
    mb.addSphere(cx + 2.8 * scale, baseY + 20.5 * scale, cz - 1.0 * scale, 6.0 * scale, 3.6 * scale, 6.0 * scale, 6, 9, rgb(46, 118, 64), TexId.PINE_FOLIAGE, 0.7);
    mb.addSphere(cx + 0.2 * scale, baseY + 22.8 * scale, cz, 5.6 * scale, 2.5 * scale, 5.6 * scale, 6, 9, rgb(246, 250, 255), TexId.SNOW, 0.55);
  } else {
    // Variant 4: High-Fi Winter Silver Birch with multi-limbed crown & snow pillows
    mb.addCylinder(cx, baseY, cz, 1.9 * scale, 1.2 * scale, 16 * scale, 8, rgb(244, 242, 238), TexId.BIRCH_BARK, 0.65);
    mb.addOrientedBox(cx - 2.6 * scale, baseY + 13.5 * scale, cz + 0.6 * scale, 1.1 * scale, 7.5 * scale, 1.1 * scale, 0.3, 0.52, rgb(238, 235, 230), TexId.BIRCH_BARK, 0.5);
    mb.addOrientedBox(cx + 2.6 * scale, baseY + 14.2 * scale, cz - 0.6 * scale, 1.1 * scale, 7.0 * scale, 1.1 * scale, -0.4, -0.48, rgb(238, 235, 230), TexId.BIRCH_BARK, 0.5);
    mb.addSphere(cx - 2.2 * scale, baseY + 17.2 * scale, cz + 0.6 * scale, 4.4 * scale, 3.2 * scale, 4.4 * scale, 6, 9, rgb(232, 242, 252), TexId.SNOW, 0.6);
    mb.addSphere(cx + 2.2 * scale, baseY + 18.0 * scale, cz - 0.6 * scale, 4.2 * scale, 3.0 * scale, 4.2 * scale, 6, 9, rgb(236, 245, 255), TexId.SNOW, 0.6);
    mb.addSphere(cx, baseY + 19.6 * scale, cz, 4.8 * scale, 3.4 * scale, 4.8 * scale, 6, 9, rgb(246, 250, 255), TexId.SNOW, 0.6);
  }
}
