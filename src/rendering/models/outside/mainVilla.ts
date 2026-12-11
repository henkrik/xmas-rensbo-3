import { ROOF_CHIMNEY_BOUNDS } from '../../../world/tilemap';
import { getTerrainHeight, MAIN_HOUSE_ROOF_WALK_HEIGHT, MAIN_HOUSE_WALL_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';
import { addFairyLightGarland3D, addIcicleRow3D, addWindowWithShutters3D } from './festiveDecor';
import { addRudolphCorpse3D } from './rudolphCorpse';

export function addMainVilla3D(mb: MeshBuilder, ts: number): void {
  const x0 = 4 * ts; // 64
  const x1 = 17 * ts; // 272
  const z0 = 3 * ts; // 48
  const z1 = 10 * ts; // 160
  const cx = (x0 + x1) * 0.5; // 168
  const cz = (z0 + z1) * 0.5; // 104
  const w = x1 - x0; // 208
  const d = z1 - z0; // 112
  const baseY = getTerrainHeight(5 * ts, 9 * ts, 'level-outside');

  // Chiseled granite foundation plinth
  mb.addBeveledBox(cx, baseY - 4, cz, w + 4, 6.2, d + 4, 0.8, rgb(122, 126, 138), TexId.STONE_FLOOR, 0.8);

  // Main two-story cream-gold Swedish wooden facade
  const wallH = MAIN_HOUSE_WALL_HEIGHT; // 34
  mb.addBox(cx, baseY + 2, cz, w, wallH, d, rgb(246, 222, 166), TexId.HOUSE_SIDING, 0.9);

  // Mid-story architectural belt course & cornice trim
  mb.addBox(cx, baseY + 18, cz, w + 1.6, 1.6, d + 1.6, rgb(248, 248, 252), TexId.SOLID, 0.45);
  mb.addBox(cx, baseY + wallH + 0.5, cz, w + 2.0, 1.8, d + 2.0, rgb(248, 248, 252), TexId.SOLID, 0.45);

  // White corner trim pilasters
  for (const [tx, tz] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    mb.addBox(tx, baseY + 2, tz, 4.4, wallH + 0.5, 4.4, rgb(248, 248, 252), TexId.SOLID, 0.55);
  }

  // Pitched slate gable roof with snow ridge & icicles
  const roofBaseY = baseY + 2 + wallH;
  mb.addGableRoof(
    cx,
    roofBaseY,
    cz,
    w + 8,
    16,
    d + 8,
    true,
    rgb(62, 74, 94),
    rgb(238, 212, 152),
    TexId.ROOF_SLATE,
    0.9,
    true
  );

  // High-Fi Red Brick Chimney on the roof at ROOF_CHIMNEY_BOUNDS (x: 120..136, z: 58..76)
  const roofWalkY = baseY + MAIN_HOUSE_ROOF_WALK_HEIGHT;
  const chimX = ROOF_CHIMNEY_BOUNDS.x + ROOF_CHIMNEY_BOUNDS.width * 0.5;
  const chimZ = ROOF_CHIMNEY_BOUNDS.y + ROOF_CHIMNEY_BOUNDS.height * 0.5;
  mb.addBox(chimX, roofWalkY, chimZ, 16, 17, 16, rgb(188, 62, 48), TexId.BRICK_RED, 0.8);
  // Corbeled brick chimney crown
  mb.addBeveledBox(chimX, roofWalkY + 17.0, chimZ, 18.5, 2.8, 18.5, 0.6, rgb(245, 250, 255), TexId.SNOW, 0.55);
  mb.addBox(chimX, roofWalkY + 19.3, chimZ, 11, 1.2, 11, rgb(24, 20, 24), TexId.SOLID, 0);
  // Dual terracotta chimney flue pots
  mb.addCylinder(chimX - 3, roofWalkY + 19.3, chimZ, 2.0, 1.8, 3.2, 10, rgb(164, 68, 44), TexId.SOLID, 0.45);
  mb.addCylinder(chimX + 3, roofWalkY + 19.3, chimZ, 2.0, 1.8, 3.2, 10, rgb(164, 68, 44), TexId.SOLID, 0.45);

  // Dead Rudolph the Red-Nosed Reindeer on the roof next to the chimney with blood pool & knife in chest
  addRudolphCorpse3D(mb);

  // Shuttered Glowing Windows on South wall (cols 5..6 and 14..15, two stories)
  const greenShutter = rgb(44, 108, 68);
  for (const winCol of [5.5, 14.5]) {
    const wx = (winCol + 0.5) * ts;
    addWindowWithShutters3D(mb, wx, baseY + 7.5, z1 + 0.3, 18, 9.5, greenShutter);
    addWindowWithShutters3D(mb, wx, baseY + 21.5, z1 + 0.3, 18, 9.5, greenShutter);
  }

  // Center Veranda / Glass Porch (cols 9..11 => x: 144..192, z: 160)
  mb.addBeveledBox(168, baseY, z1 + 5.5, 50, 4.2, 13, 0.6, rgb(164, 114, 68), TexId.WOOD_FLOOR, 0.65);
  // Porch steps
  mb.addBeveledBox(168, baseY, z1 + 13.5, 22, 2.2, 4.5, 0.4, rgb(148, 152, 162), TexId.STONE_FLOOR, 0.5);
  // Turned classical porch columns & balustrade rails
  for (const colX of [146, 158, 178, 190]) {
    mb.addCylinder(colX, baseY + 4.2, z1 + 10.5, 1.6, 1.3, 20, 12, rgb(248, 248, 252), TexId.SOLID, 0.5);
    mb.addBox(colX, baseY + 4.2, z1 + 10.5, 3.8, 1.8, 3.8, rgb(238, 240, 246), TexId.SOLID, 0.4);
  }
  mb.addBox(152, baseY + 8.5, z1 + 10.5, 12, 1.2, 1.4, rgb(248, 248, 252), TexId.SOLID, 0.4);
  mb.addBox(184, baseY + 8.5, z1 + 10.5, 12, 1.2, 1.4, rgb(248, 248, 252), TexId.SOLID, 0.4);
  mb.addGableRoof(168, baseY + 24, z1 + 5.5, 54, 7.5, 15, false, rgb(62, 74, 94), rgb(246, 222, 166), TexId.ROOF_SLATE, 0.7, false);
  // Main Entrance Double Door (replacing the former center porch window)
  mb.addBox(168, baseY + 4.2, z1 + 0.4, 28, 19.2, 1.4, rgb(248, 248, 252), TexId.SOLID, 0.5);
  mb.addBeveledBox(168 - 6.4, baseY + 4.2, z1 + 0.8, 12.0, 17.8, 1.6, 0.45, rgb(124, 64, 34), TexId.WOOD_GRAIN, 0.6);
  mb.addBeveledBox(168 + 6.4, baseY + 4.2, z1 + 0.8, 12.0, 17.8, 1.6, 0.45, rgb(124, 64, 34), TexId.WOOD_GRAIN, 0.6);
  mb.addBox(168, baseY + 4.2, z1 + 1.0, 0.7, 17.8, 1.7, rgb(52, 28, 16), TexId.SOLID, 0.2);
  // Brass double-door handles
  mb.addSphere(168 - 1.9, baseY + 12.2, z1 + 1.9, 0.7, 1.1, 0.6, 4, 6, rgb(242, 200, 74), TexId.METAL_BRUSHED, 0.3);
  mb.addSphere(168 + 1.9, baseY + 12.2, z1 + 1.9, 0.7, 1.1, 0.6, 4, 6, rgb(242, 200, 74), TexId.METAL_BRUSHED, 0.3);

  // Next-gen festive fairy lights & crystalline icicles along Main Villa eaves & porch
  addFairyLightGarland3D(mb, x0 - 2, baseY + wallH + 1.2, z1 + 4.4, x1 + 2, baseY + wallH + 1.2, z1 + 4.4, 24, 1.4);
  addIcicleRow3D(mb, x0, baseY + wallH + 1.2, z1 + 4.2, x1, baseY + wallH + 1.2, z1 + 4.2, 22);
  addFairyLightGarland3D(mb, 142, baseY + 23.6, z1 + 12.5, 194, baseY + 23.6, z1 + 12.5, 10, 0.9);
  // Porch brass lanterns
  for (const lx of [146, 190]) {
    mb.addCylinder(lx, baseY + 17.6, z1 + 11.4, 1.4, 0.6, 1.2, 8, rgb(212, 168, 62), TexId.METAL_BRUSHED, 0.3);
    mb.addSphere(lx, baseY + 16.4, z1 + 11.4, 1.2, 1.5, 1.2, 6, 8, rgb(255, 224, 120), TexId.EMISSIVE_GLOW, 0);
  }

  // Front Entrance Door at col 13, row 9 (x: 216, z: 160) with Torus Holly Wreath & Lanterns
  const doorX = 13.5 * ts; // 216
  mb.addBox(doorX, baseY + 2, z1 + 0.4, 15, 19.5, 1.4, rgb(248, 248, 252), TexId.SOLID, 0.5);
  mb.addBeveledBox(doorX, baseY + 2, z1 + 0.8, 12.5, 18, 1.6, 0.5, rgb(124, 64, 34), TexId.WOOD_GRAIN, 0.6);
  // 3D Torus Holly Wreath + Red Ribbon Bow on front door
  mb.addTorus(doorX, baseY + 13.5, z1 + 2.0, 2.6, 0.95, 14, 8, 'z', rgb(34, 128, 54), TexId.PINE_FOLIAGE, 0.4);
  mb.addSphere(doorX, baseY + 15.8, z1 + 2.4, 1.1, 0.8, 0.7, 6, 8, rgb(224, 36, 42), TexId.SOLID, 0.3);
  // Brass coach lanterns flanking the front door (HDR Emissive Glow)
  mb.addSphere(doorX - 9.5, baseY + 14.5, z1 + 1.6, 1.3, 1.8, 1.3, 6, 8, rgb(255, 228, 120), TexId.EMISSIVE_GLOW, 0.35);
  mb.addSphere(doorX + 9.5, baseY + 14.5, z1 + 1.6, 1.3, 1.8, 1.3, 6, 8, rgb(255, 228, 120), TexId.EMISSIVE_GLOW, 0.35);
}
