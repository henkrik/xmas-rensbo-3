import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';
import { addTuftedCouch3D } from './tuftedCouch';

/**
 * Adds a carved Nordic high-back dining chair with tapered legs, stretchers,
 * cushioned velvet seat, and arched carved backrest.
 */
function addDiningChair3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  facingX: 1 | -1
): void {
  const oak = rgb(126, 74, 38);
  const darkOak = rgb(104, 60, 30);
  const cushion = rgb(172, 42, 46);
  const trim = rgb(146, 86, 44);
  const legOut = 0.22;
  const backX = cx - facingX * 2.1;
  const frontX = cx + facingX * 2.1;

  // 4 tapered legs
  for (const lx of [frontX, backX]) {
    for (const lz of [cz - 2.6, cz + 2.6]) {
      mb.addBox(lx, 0, lz, 0.72, 4.3, 0.72, darkOak, TexId.WOOD_GRAIN, legOut);
    }
  }
  // Lower H-stretcher rails (outline 0 to avoid clutter)
  mb.addBox(cx, 1.4, cz - 2.6, 4.2, 0.45, 0.45, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, 1.4, cz + 2.6, 4.2, 0.45, 0.45, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, 1.4, cz, 0.45, 0.45, 5.2, darkOak, TexId.WOOD_GRAIN, 0);

  // Seat frame & plush velvet seat cushion
  mb.addBeveledBox(cx, 4.1, cz, 5.4, 0.75, 6.4, 0.18, oak, TexId.WOOD_GRAIN, 0.24);
  mb.addBeveledBox(cx + facingX * 0.15, 4.8, cz, 4.5, 0.72, 5.4, 0.28, cushion, TexId.VELVET_FUR, 0.22);

  // High-back outer stiles
  mb.addBox(backX, 4.7, cz - 2.6, 0.78, 6.6, 0.78, darkOak, TexId.WOOD_GRAIN, 0.24);
  mb.addBox(backX, 4.7, cz + 2.6, 0.78, 6.6, 0.78, darkOak, TexId.WOOD_GRAIN, 0.24);
  // Finial caps on stiles
  mb.addSphere(backX, 11.45, cz - 2.6, 0.48, 0.55, 0.48, 4, 6, trim, TexId.WOOD_GRAIN, 0.2);
  mb.addSphere(backX, 11.45, cz + 2.6, 0.48, 0.55, 0.48, 4, 6, trim, TexId.WOOD_GRAIN, 0.2);

  // Carved arched crest rail, middle rail & central splat
  mb.addBeveledBox(backX, 10.1, cz, 0.72, 1.15, 5.6, 0.22, oak, TexId.WOOD_GRAIN, 0.24);
  mb.addBox(backX, 11.15, cz, 0.65, 0.48, 2.8, trim, TexId.WOOD_GRAIN, 0.2);
  mb.addBox(backX, 6.2, cz, 0.55, 0.65, 4.8, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(backX, 6.6, cz, 0.52, 3.6, 1.5, 0.14, trim, TexId.WOOD_GRAIN, 0.2);
}

/**
 * Adds a sculpted 3-branch brass candelabrum with ivory taper candles and warm flames.
 */
function addCandelabrum3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const brass = rgb(236, 194, 72);
  const darkBrass = rgb(196, 152, 48);
  const wax = rgb(252, 246, 232);
  const flame = rgb(255, 214, 84);

  // Tiered circular brass base & turned central stem
  mb.addCylinder(cx, baseY, cz, 2.2, 1.65, 0.55, 10, darkBrass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, baseY + 0.5, cz, 1.3, 0.55, 0.75, 10, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, baseY + 1.2, cz, 0.45, 0.38, 3.4, 8, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(cx, baseY + 2.7, cz, 0.72, 0.62, 0.72, 4, 6, brass, TexId.METAL_BRUSHED, 0.2);

  // 2 sculpted curved side arms along Z
  for (const dir of [-1, 1]) {
    const p0: [number, number, number] = [cx, baseY + 2.8, cz];
    const p1: [number, number, number] = [cx, baseY + 2.35, cz + dir * 2.1];
    const p2: [number, number, number] = [cx, baseY + 3.75, cz + dir * 3.85];
    mb.addSegmentCylinder(p0, p1, 0.26, 0.22, 6, brass, TexId.METAL_BRUSHED, 0.2);
    mb.addSegmentCylinder(p1, p2, 0.22, 0.22, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // 3 bobeche drip cups, ivory candles & glowing flames
  const branches: Array<{ z: number; y: number; h: number }> = [
    { z: cz, y: baseY + 4.5, h: 2.8 },
    { z: cz - 3.85, y: baseY + 3.75, h: 2.3 },
    { z: cz + 3.85, y: baseY + 3.75, h: 2.3 },
  ];
  for (const b of branches) {
    mb.addCylinder(cx, b.y, b.z, 0.55, 0.95, 0.42, 8, darkBrass, TexId.METAL_BRUSHED, 0.22);
    mb.addCylinder(cx, b.y + 0.4, b.z, 0.36, 0.33, b.h, 8, wax, TexId.SOLID, 0.2);
    mb.addSphere(cx, b.y + 0.4 + b.h + 0.55, b.z, 0.36, 0.72, 0.36, 4, 6, flame, TexId.EMISSIVE_GLOW, 0);
  }
}

/**
 * Adds a layered porcelain dinner plate, folded crimson napkin, and brass goblet.
 */
function addPlaceSetting3D(
  mb: MeshBuilder,
  px: number,
  topY: number,
  pz: number,
  side: 1 | -1
): void {
  const porcelain = rgb(248, 250, 254);
  const innerRim = rgb(228, 238, 248);
  const napkin = rgb(176, 38, 42);
  const brass = rgb(238, 198, 78);

  // Layered dinner plate + salad plate
  mb.addCylinder(px, topY, pz, 2.95, 3.25, 0.28, 10, porcelain, TexId.SOLID, 0.22);
  mb.addCylinder(px, topY + 0.26, pz, 1.95, 2.15, 0.22, 8, innerRim, TexId.SOLID, 0.2);

  // Folded crimson napkin beside plate
  mb.addBox(px, topY + 0.02, pz - side * 4.1, 2.8, 0.28, 1.4, napkin, TexId.FABRIC, 0.2);

  // Brass chalice / goblet
  const gx = px - side * 2.4;
  const gz = pz + side * 2.6;
  mb.addCylinder(gx, topY, gz, 0.75, 0.55, 0.22, 7, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addCylinder(gx, topY + 0.2, gz, 0.18, 0.18, 1.05, 6, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addCylinder(gx, topY + 1.2, gz, 0.35, 0.78, 1.05, 7, brass, TexId.METAL_BRUSHED, 0.22);
}

/**
 * Adds a turned Nordic table leg at (lx, 0..topY, lz).
 */
function addTurnedLeg3D(mb: MeshBuilder, lx: number, lz: number, topY: number): void {
  const darkOak = rgb(110, 64, 32);
  const oak = rgb(134, 80, 42);
  mb.addBox(lx, topY - 1.5, lz, 1.7, 1.5, 1.7, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addCylinder(lx, 1.2, lz, 0.72, 0.92, topY - 2.7, 8, oak, TexId.WOOD_GRAIN, 0.22);
  mb.addCylinder(lx, 2.6, lz, 1.05, 1.05, 0.55, 8, darkOak, TexId.WOOD_GRAIN, 0.2);
  mb.addCylinder(lx, 0, lz, 0.95, 0.68, 1.25, 8, darkOak, TexId.WOOD_GRAIN, 0.22);
}

export function addDiningHutchAndTable3D(mb: MeshBuilder, ts: number): void {
  const oak = rgb(138, 86, 44);
  const darkOak = rgb(104, 62, 32);
  const lightOak = rgb(156, 98, 52);
  const brass = rgb(232, 192, 74);
  const porcelain = rgb(246, 249, 254);
  const ceramicBlue = rgb(88, 136, 184);

  // 1. Tall Dining Room China Hutch Cupboard (col 2, rows 6..7 => x: 40, z: 112)
  const hx = 2.5 * ts;
  const hz = 7 * ts;
  const hutchD = 2 * ts;

  // Lower buffet carcass (outlineScale = 0 on large carcass)
  mb.addBox(hx, 0, hz, 14.2, 1.2, hutchD - 0.6, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(hx, 1.2, hz, 14.5, 7.6, hutchD, 0.4, oak, TexId.WOOD_GRAIN, 0);
  // 3 paneled lower doors on +X front face with brass pulls
  for (const dz of [-9.6, 0, 9.6]) {
    mb.addBox(hx + 7.25, 2.0, hz + dz, 0.45, 6.0, 8.2, darkOak, TexId.WOOD_GRAIN, 0);
    mb.addBox(hx + 7.45, 2.6, hz + dz, 0.3, 4.8, 6.8, lightOak, TexId.WOOD_GRAIN, 0);
    mb.addSphere(hx + 7.75, 5.4, hz + dz - 2.4, 0.36, 0.36, 0.36, 4, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }
  // Overhanging buffet countertop
  mb.addBeveledBox(2.48 * ts, 8.8, hz, 15.2, 1.2, hutchD + 0.8, 0.3, darkOak, TexId.WOOD_GRAIN, 0);

  // Upper glass-fronted display cabinet (y = 10.0..24.4)
  const ux = 2.35 * ts;
  const uw = 10.5;
  const ud = hutchD - 1.8;
  // Back wall, side walls, and interior shelves (open front so crockery shows through mullions)
  mb.addBox(ux - uw * 0.5 + 0.6, 10.0, hz, 1.2, 14.4, ud, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(ux, 10.0, hz - ud * 0.5 + 0.6, uw, 14.4, 1.2, oak, TexId.WOOD_GRAIN, 0);
  mb.addBox(ux, 10.0, hz + ud * 0.5 - 0.6, uw, 14.4, 1.2, oak, TexId.WOOD_GRAIN, 0);
  mb.addBox(ux, 14.6, hz, uw - 1.2, 0.7, ud - 2.0, oak, TexId.WOOD_GRAIN, 0);
  mb.addBox(ux, 19.4, hz, uw - 1.2, 0.7, ud - 2.0, oak, TexId.WOOD_GRAIN, 0);

  // Crockery inside the hutch (stacked plates & Nordic ceramic pitchers/bowls)
  for (const dz of [-8.2, 0, 8.2]) {
    // Lower shelf: stacked porcelain plates
    mb.addCylinder(ux + 0.6, 10.0, hz + dz, 2.6, 2.8, 0.45, 8, porcelain, TexId.SOLID, 0);
    mb.addCylinder(ux + 0.6, 10.45, hz + dz, 2.5, 2.7, 0.45, 8, porcelain, TexId.SOLID, 0);
    mb.addCylinder(ux + 0.6, 10.9, hz + dz, 2.3, 2.5, 0.45, 8, ceramicBlue, TexId.SOLID, 0);
    // Middle shelf: bowls & pitchers
    mb.addCylinder(ux + 0.8, 15.3, hz + dz, 1.4, 2.2, 1.8, 8, porcelain, TexId.SOLID, 0);
    mb.addCylinder(ux + 0.8, 20.1, hz + dz, 1.2, 0.9, 2.8, 8, ceramicBlue, TexId.SOLID, 0);
  }

  // Front glass-door mullion frame (+X face of upper hutch)
  const frontX = ux + uw * 0.5 - 0.35;
  for (const mz of [-ud * 0.5 + 1.0, -ud * 0.17, ud * 0.17, ud * 0.5 - 1.0]) {
    mb.addBox(frontX, 10.0, hz + mz, 0.7, 14.4, 0.75, darkOak, TexId.WOOD_GRAIN, 0);
  }
  for (const my of [10.0, 14.6, 19.4, 23.8]) {
    mb.addBox(frontX, my, hz, 0.7, 0.65, ud, darkOak, TexId.WOOD_GRAIN, 0);
  }
  // Carved crown molding cornice
  mb.addBeveledBox(ux, 24.4, hz, uw + 1.8, 1.8, hutchD - 0.2, 0.4, darkOak, TexId.WOOD_GRAIN, 0);

  // 2. Festive Long Dining Table with Turned Legs, Runner, Candelabrum, Plates, Goblets & 6 Chairs
  const tx = 5 * ts; // 80
  const tz = 8 * ts; // 128
  const tableW = 2 * ts - 2; // 30
  const tableD = 4 * ts - 4; // 60
  mb.addShadowDisc(tx, 0, tz, 17, 32, 0.34);

  // 4 turned Nordic legs & lower stretcher rails
  for (const lx of [tx - 11.5, tx + 11.5]) {
    for (const lz of [tz - 25.5, tz + 25.5]) {
      addTurnedLeg3D(mb, lx, lz, 6.0);
    }
  }
  mb.addBox(tx - 11.5, 1.5, tz, 0.85, 0.85, 51, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(tx + 11.5, 1.5, tz, 0.85, 0.85, 51, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(tx, 1.5, tz - 25.5, 23, 0.85, 0.85, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBox(tx, 1.5, tz + 25.5, 23, 0.85, 0.85, darkOak, TexId.WOOD_GRAIN, 0);

  // Apron skirt & beveled planked tabletop (outline = 0 on large carcass)
  mb.addBox(tx, 4.9, tz, tableW - 4.2, 1.2, tableD - 5.2, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(tx - 9.8, 6.0, tz, 9.6, 0.95, tableD, 0.25, lightOak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(tx, 6.0, tz, 9.8, 0.95, tableD, 0.25, oak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(tx + 9.8, 6.0, tz, 9.6, 0.95, tableD, 0.25, lightOak, TexId.WOOD_GRAIN, 0);

  // Draped linen table runner with crimson festive borders & hanging ends
  const linen = rgb(248, 243, 234);
  const crimson = rgb(176, 38, 42);
  mb.addBeveledBox(tx, 6.92, tz, 9.6, 0.26, tableD + 0.4, 0.1, linen, TexId.FABRIC, 0.2);
  mb.addBox(tx - 4.3, 6.96, tz, 0.65, 0.26, tableD + 0.4, crimson, TexId.FABRIC, 0);
  mb.addBox(tx + 4.3, 6.96, tz, 0.65, 0.26, tableD + 0.4, crimson, TexId.FABRIC, 0);
  // Draped runner ends hanging over North & South edges
  for (const dz of [-1, 1]) {
    const ez = tz + dz * (tableD * 0.5 + 0.25);
    mb.addBox(tx, 4.7, ez, 9.4, 2.35, 0.45, linen, TexId.FABRIC, 0.2);
    mb.addBox(tx, 4.5, ez, 9.4, 0.35, 0.5, brass, TexId.METAL_BRUSHED, 0);
  }

  // Sculpted 3-branch brass candelabrum
  addCandelabrum3D(mb, tx, 7.16, tz);

  // 6 Porcelain place settings & High-back chairs flanking the table
  for (const rowOff of [-18, 0, 18]) {
    addPlaceSetting3D(mb, tx - 8.6, 6.95, tz + rowOff, -1);
    addPlaceSetting3D(mb, tx + 8.6, 6.95, tz + rowOff, 1);
    addDiningChair3D(mb, tx - 15.5, tz + rowOff, 1);
    addDiningChair3D(mb, tx + 15.5, tz + rowOff, -1);
  }
}

/**
 * Adds a cozy upholstered Nordic armchair with wooden feet, rolled armrests & accent pillow.
 */
function addUpstairsArmchair3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  facingX: 1 | -1,
  baseColor: readonly [number, number, number, number],
  backColor: readonly [number, number, number, number],
  pillowColor: readonly [number, number, number, number]
): void {
  const darkOak = rgb(104, 62, 32);
  mb.addShadowDisc(cx, 0, cz, 8.5, 8.5, 0.3);

  // 4 short turned wooden feet
  for (const fx of [-5.2, 5.2]) {
    for (const fz of [-5.2, 5.2]) {
      mb.addCylinder(cx + fx, 0, cz + fz, 0.65, 0.85, 1.3, 6, darkOak, TexId.WOOD_GRAIN, 0.2);
    }
  }
  // Base deck & plush seat cushion (outline = 0 on large carcass)
  mb.addBeveledBox(cx, 1.2, cz, 14.2, 2.6, 14.2, 0.5, backColor, TexId.FABRIC, 0);
  mb.addBeveledBox(cx + facingX * 0.8, 3.6, cz, 11.2, 2.4, 10.6, 0.7, baseColor, TexId.VELVET_FUR, 0.22);
  // Armrests on North & South sides
  mb.addBeveledBox(cx, 3.4, cz - 6.0, 13.6, 4.2, 2.6, 0.6, backColor, TexId.FABRIC, 0);
  mb.addBeveledBox(cx, 3.4, cz + 6.0, 13.6, 4.2, 2.6, 0.6, backColor, TexId.FABRIC, 0);
  // High cushioned backrest
  mb.addBeveledBox(cx - facingX * 5.2, 3.6, cz, 4.0, 8.8, 14.2, 0.8, backColor, TexId.VELVET_FUR, 0);
  // Cozy accent throw pillow
  mb.addOrientedBox(cx - facingX * 2.2, 7.2, cz + 1.8, 1.8, 3.8, 4.4, 0, facingX * 0.22, pillowColor, TexId.FABRIC, 0.22);
}

export function addUpstairsLivingSeating3D(mb: MeshBuilder, ts: number): void {
  addTuftedCouch3D(mb, 5.5 * ts, 11.5 * ts, 3 * ts - 2, 15, 'south', rgb(214, 84, 58), rgb(248, 206, 68));
  addUpstairsArmchair3D(
    mb,
    2.5 * ts,
    12.5 * ts,
    1,
    rgb(236, 178, 52),
    rgb(214, 156, 38),
    rgb(184, 52, 48)
  );
  addUpstairsArmchair3D(
    mb,
    7.5 * ts,
    13.5 * ts,
    -1,
    rgb(68, 156, 124),
    rgb(52, 134, 104),
    rgb(246, 206, 86)
  );
}

export function addTableRoomTable3D(mb: MeshBuilder, ts: number): void {
  const cx = 12 * ts;
  const cz = 18 * ts;
  const size = 2 * ts - 2; // 30
  const oak = rgb(148, 92, 48);
  const darkOak = rgb(110, 64, 32);

  mb.addShadowDisc(cx, 0, cz, 16, 16, 0.32);
  for (const lx of [cx - 11.2, cx + 11.2]) {
    for (const lz of [cz - 11.2, cz + 11.2]) {
      addTurnedLeg3D(mb, lx, lz, 6.0);
    }
  }
  mb.addBox(cx, 4.9, cz, size - 4.4, 1.2, size - 4.4, darkOak, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, 6.0, cz, size, 0.95, size, 0.35, oak, TexId.WOOD_GRAIN, 0);
  // Small decorative runner & brass candle centerpiece
  mb.addBox(cx, 6.95, cz, 7.5, 0.22, size - 3.0, rgb(246, 240, 230), TexId.FABRIC, 0.2);
  mb.addCylinder(cx, 7.15, cz, 1.3, 0.85, 0.45, 8, rgb(232, 192, 74), TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, 7.6, cz, 0.45, 0.42, 2.2, 8, rgb(252, 246, 232), TexId.SOLID, 0.2);
  mb.addSphere(cx, 10.25, cz, 0.36, 0.65, 0.36, 4, 6, rgb(255, 214, 84), TexId.EMISSIVE_GLOW, 0);
}
