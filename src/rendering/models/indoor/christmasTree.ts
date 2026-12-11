import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addGrandChristmasTree3D(mb: MeshBuilder, ts: number): void {
  const tx = 3 * ts; // 48
  const tz = 15.5 * ts; // 248
  mb.addShadowDisc(tx, 0, tz, 16, 16, 0.38);
  mb.addCylinder(tx, 0.2, tz, 14.2, 13.5, 0.9, 16, rgb(198, 36, 42), TexId.VELVET_FUR, 0.4);
  mb.addTorus(tx, 0.6, tz, 13.8, 0.6, 16, 8, 'y', rgb(250, 212, 72), TexId.METAL_BRUSHED, 0.3);
  mb.addCylinder(tx, 0.9, tz, 3.0, 2.0, 8, 12, rgb(96, 58, 32), TexId.WOOD_GRAIN, 0.6);
  // 5 lush evergreen bough tiers proportioned gracefully under the y = 32 ceiling
  mb.addCone(tx, 5.0, tz, 13.5, 9.2, 16, rgb(24, 104, 46), TexId.PINE_FOLIAGE, 0.75);
  mb.addCone(tx, 10.0, tz, 11.4, 8.5, 16, rgb(32, 122, 54), TexId.PINE_FOLIAGE, 0.75);
  mb.addCone(tx, 14.6, tz, 9.0, 7.8, 16, rgb(40, 138, 64), TexId.PINE_FOLIAGE, 0.75);
  mb.addCone(tx, 19.0, tz, 6.6, 7.0, 16, rgb(48, 154, 72), TexId.PINE_FOLIAGE, 0.75);
  mb.addCone(tx, 22.8, tz, 4.2, 5.8, 16, rgb(58, 168, 82), TexId.PINE_FOLIAGE, 0.75);

  const ornamentPalette: Color4[] = [
    rgb(255, 76, 72),
    rgb(255, 224, 84),
    rgb(78, 178, 255),
    rgb(248, 108, 226),
    rgb(92, 248, 148),
  ];
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 * 2.5;
    const tNorm = i / 24;
    const rad = 12.0 * (1 - tNorm * 0.70);
    const oy = 6.2 + tNorm * 17.5;
    const isLit = i % 2 === 0;
    mb.addSphere(
      tx + Math.cos(ang) * rad,
      oy,
      tz + Math.sin(ang) * rad,
      isLit ? 1.15 : 1.45,
      isLit ? 1.15 : 1.45,
      isLit ? 1.15 : 1.45,
      8,
      10,
      ornamentPalette[i % ornamentPalette.length],
      isLit ? TexId.EMISSIVE_GLOW : TexId.METAL_BRUSHED,
      isLit ? 0.1 : 0.38
    );
  }

  // Glowing Golden Star Topper + Halo Ring beneath the ceiling (radiates HDR Bloom)
  mb.addSphere(tx, 28.8, tz, 2.6, 2.6, 1.4, 8, 12, rgb(255, 236, 98), TexId.EMISSIVE_GLOW, 0.45);
  mb.addOrientedBox(tx, 28.8, tz, 5.2, 5.2, 1.4, 0, Math.PI * 0.25, rgb(255, 244, 124), TexId.EMISSIVE_GLOW, 0.4);
  mb.addTorus(tx, 28.8, tz, 3.6, 0.4, 14, 6, 'z', rgb(255, 245, 140), TexId.EMISSIVE_GLOW, 0.25);

  // Pile of Festive Presents with 3D Bow Loops under the Tree
  for (const [gx, gz, gw, gh, gc] of [
    [tx - 8.5, tz + 8.0, 6.2, 5.2, rgb(222, 42, 48)],
    [tx + 7.5, tz + 8.2, 5.6, 4.6, rgb(48, 128, 218)],
    [tx - 1.5, tz + 10.2, 5.0, 4.2, rgb(52, 168, 86)],
    [tx + 8.8, tz - 5.5, 5.2, 4.4, rgb(168, 64, 196)],
  ] as const) {
    mb.addBeveledBox(gx, 0.8, gz, gw, gh, gw, 0.5, gc, TexId.GIFT_WRAP, 0.55);
    mb.addTorus(gx, 0.8 + gh + 0.5, gz, 1.3, 0.45, 8, 6, 'x', rgb(255, 218, 72), TexId.SOLID, 0.35);
    mb.addTorus(gx, 0.8 + gh + 0.5, gz, 1.3, 0.45, 8, 6, 'z', rgb(255, 218, 72), TexId.SOLID, 0.35);
  }
}
