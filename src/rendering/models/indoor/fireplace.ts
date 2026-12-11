import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';

type Vec3 = readonly [number, number, number];

function normalize3(x: number, y: number, z: number): Vec3 {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

/**
 * Adds a sculpted 3D curling flame tongue (3-tier tapered 4-sided teardrop, 24 tris)
 * that curves gently upward and sways along X/Z.
 */
function addSculptedFlame(
  mb: MeshBuilder,
  bx: number,
  by: number,
  bz: number,
  radius: number,
  height: number,
  leanX: number,
  leanZ: number,
  color: Color4
): void {
  const r0 = radius * 0.62;
  const r1 = radius;
  const r2 = radius * 0.48;

  const y0 = by;
  const y1 = by + height * 0.34;
  const y2 = by + height * 0.72;
  const y3 = by + height;

  const cx1 = bx + leanX * 0.25;
  const cz1 = bz + leanZ * 0.25;
  const cx2 = bx + leanX * 0.72;
  const cz2 = bz + leanZ * 0.72;
  const tip: Vec3 = [bx + leanX, y3, bz + leanZ];

  const ring = (cx: number, y: number, cz: number, r: number): Vec3[] => [
    [cx + r, y, cz],
    [cx, y, cz + r],
    [cx - r, y, cz],
    [cx, y, cz - r],
  ];

  const bRing = ring(bx, y0, bz, r0);
  const mRing = ring(cx1, y1, cz1, r1);
  const uRing = ring(cx2, y2, cz2, r2);
  const dirs: Vec3[] = [
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
  ];

  const baseC = darkenColor(color, 0.92);
  const tipC = lightenColor(color, 0.08);

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const nOut = normalize3(dirs[i][0] + dirs[j][0], 0.28, dirs[i][2] + dirs[j][2]);
    mb.addQuad(bRing[i], bRing[j], mRing[j], mRing[i], nOut, baseC, TexId.EMISSIVE_GLOW, 0);
    mb.addQuad(mRing[i], mRing[j], uRing[j], uRing[i], nOut, color, TexId.EMISSIVE_GLOW, 0);
    const nTip = normalize3(dirs[i][0] + dirs[j][0], 0.65, dirs[i][2] + dirs[j][2]);
    mb.addTriangle(uRing[i], uRing[j], tip, tipC, TexId.EMISSIVE_GLOW, 0, nTip);
  }
}

/**
 * Adds a faceted glowing ember chunk or holiday berry (8-tri octahedron).
 */
function addOcta(
  mb: MeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  color: Color4,
  texId: number,
  outlineScale: number
): void {
  const top: Vec3 = [cx, cy + ry, cz];
  const bot: Vec3 = [cx, cy - ry, cz];
  const ring: Vec3[] = [
    [cx + rx, cy, cz],
    [cx, cy, cz + rz],
    [cx - rx, cy, cz],
    [cx, cy, cz - rz],
  ];
  const ringN: Vec3[] = [
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const nTop = normalize3(ringN[i][0] + ringN[j][0], 0.9, ringN[i][2] + ringN[j][2]);
    const nBot = normalize3(ringN[i][0] + ringN[j][0], -0.9, ringN[i][2] + ringN[j][2]);
    mb.addTriangle(top, ring[j], ring[i], lightenColor(color, 0.05), texId, outlineScale, nTop);
    mb.addTriangle(bot, ring[i], ring[j], darkenColor(color, 0.85), texId, outlineScale, nBot);
  }
}

/**
 * Adds a cozy pillar candle in a brass saucer with a sculpted glowing flame.
 */
function addMantelCandle(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  radius: number,
  height: number,
  waxColor: Color4
): void {
  const brass = rgb(214, 174, 72);
  // Brass saucer & collar
  mb.addCylinder(cx, baseY, cz, radius * 1.48, radius * 1.25, 0.35, 8, brass, TexId.METAL_BRUSHED, 0.24);
  mb.addCylinder(cx, baseY + 0.32, cz, radius * 1.08, radius * 1.02, 0.28, 8, darkenColor(brass, 0.88), TexId.METAL_BRUSHED, 0.22);
  // Wax pillar
  mb.addCylinder(cx, baseY + 0.55, cz, radius, radius * 0.96, height, 8, waxColor, TexId.SOLID, 0.24);
  // Tiny wick
  mb.addCylinder(cx, baseY + 0.55 + height, cz, 0.08, 0.06, 0.32, 5, rgb(36, 28, 24), TexId.SOLID, 0);
  // Sculpted glowing flame
  addSculptedFlame(mb, cx, baseY + 0.72 + height, cz, radius * 0.52, 1.35, 0.05, 0.04, rgb(255, 206, 84));
  addOcta(mb, cx, baseY + 1.1 + height, cz, radius * 0.26, 0.42, radius * 0.26, rgb(255, 246, 196), TexId.EMISSIVE_GLOW, 0);
}

/**
 * Adds a festive hanging Christmas stocking on the west mantel face.
 */
function addHangingStocking(
  mb: MeshBuilder,
  x: number,
  topY: number,
  z: number,
  bodyColor: Color4,
  cuffColor: Color4
): void {
  // Brass hook
  mb.addBox(x - 0.15, topY + 0.1, z, 0.6, 0.45, 0.45, rgb(216, 178, 76), TexId.METAL_BRUSHED, 0.22);
  // Fluffy cuff
  mb.addBeveledBox(x - 0.35, topY - 1.0, z, 1.15, 1.05, 2.0, 0.22, cuffColor, TexId.VELVET_FUR, 0.24);
  // Leg shaft
  mb.addBeveledBox(x - 0.35, topY - 3.6, z, 0.95, 2.65, 1.65, 0.2, bodyColor, TexId.FABRIC, 0.24);
  // Toe boot jutting gently sideways
  mb.addBeveledBox(x - 0.35, topY - 4.4, z + 0.55, 0.95, 1.25, 2.35, 0.28, darkenColor(bodyColor, 0.94), TexId.FABRIC, 0.24);
  // Heel & toe cream accents
  mb.addSphere(x - 0.35, topY - 3.8, z + 1.65, 0.48, 0.58, 0.48, 4, 6, cuffColor, TexId.VELVET_FUR, 0.22);
}

export function addBasementFireplace3D(mb: MeshBuilder, ts: number): void {
  const fx = 12 * ts; // 192
  const fz = 12 * ts; // 192
  const westFaceX = 11 * ts; // 176 (front of fireplace)

  const stoneBase = rgb(118, 122, 132);
  const stoneLight = rgb(138, 142, 152);
  const stoneDark = rgb(94, 98, 108);
  const brickMain = rgb(174, 64, 48);
  const brickWarm = rgb(190, 76, 54);
  const brickDark = rgb(142, 50, 38);
  const sootBrick = rgb(44, 34, 32);
  const oakRich = rgb(108, 66, 36);
  const oakDark = rgb(78, 46, 24);
  const oakLight = rgb(128, 82, 46);
  const ironDark = rgb(44, 46, 52);
  const brass = rgb(216, 176, 74);

  // 1. Stepped Stone Hearth Slab & Front Flagstone Apron (outlineScale = 0)
  mb.addBeveledBox(fx - 0.4, 0, fz, 2 * ts + 2.4, 1.15, 2 * ts + 3.2, 0.32, stoneDark, TexId.STONE_FLOOR, 0);
  mb.addBeveledBox(fx - 0.2, 1.1, fz, 2 * ts + 1.4, 0.95, 2 * ts + 2.2, 0.28, stoneBase, TexId.STONE_FLOOR, 0);
  // Front hearth apron flagstones along west edge
  for (let i = -2; i <= 2; i++) {
    const flagC = i % 2 === 0 ? stoneLight : stoneBase;
    mb.addBeveledBox(westFaceX - 1.55, 0.05, fz + i * 6.2, 3.6, 1.85, 5.8, 0.22, flagC, TexId.STONE_FLOOR, 0);
  }

  // 2. Layered Brick Firebox with Recessed 3D Hearth Cavity (outlineScale = 0)
  // Back brick mass (east half of firebox)
  mb.addBox(fx + 3.6, 2.0, fz, 2 * ts - 7.2, 14.2, 2 * ts, brickMain, TexId.BRICK_RED, 0);
  // North & South brick piers framing the recessed firebox opening
  const pierD = 7.4;
  mb.addBox(westFaceX + 3.6, 2.0, fz - (ts - pierD * 0.5), 7.2, 14.2, pierD, brickMain, TexId.BRICK_RED, 0);
  mb.addBox(westFaceX + 3.6, 2.0, fz + (ts - pierD * 0.5), 7.2, 14.2, pierD, brickMain, TexId.BRICK_RED, 0);
  // Upper brick lintel above firebox opening (y = 12.6..16.2)
  mb.addBox(westFaceX + 3.6, 12.6, fz, 7.2, 3.6, 2 * ts - pierD * 2 + 0.4, brickMain, TexId.BRICK_RED, 0);

  // Inner soot-darkened firebrick lining (back wall, side cheeks, hearth floor)
  mb.addBox(westFaceX + 6.9, 2.0, fz, 0.9, 10.6, 17.4, sootBrick, TexId.BRICK_RED, 0);
  mb.addBox(westFaceX + 3.8, 2.0, fz - 8.4, 6.6, 10.6, 0.7, darkenColor(sootBrick, 0.85), TexId.BRICK_RED, 0);
  mb.addBox(westFaceX + 3.8, 2.0, fz + 8.4, 6.6, 10.6, 0.7, darkenColor(sootBrick, 0.85), TexId.BRICK_RED, 0);
  mb.addBox(westFaceX + 3.8, 1.95, fz, 6.8, 0.35, 17.2, rgb(52, 42, 40), TexId.STONE_FLOOR, 0);

  // Protruding brick header voussoirs across firebox arch & corner quoins
  for (let v = -3; v <= 3; v++) {
    const archLift = (1 - Math.abs(v) / 3.5) * 0.45;
    const vColor = v % 2 === 0 ? brickWarm : brickDark;
    mb.addBeveledBox(westFaceX - 0.25, 12.2 + archLift, fz + v * 2.45, 1.0, 1.55, 2.15, 0.16, vColor, TexId.BRICK_RED, 0);
  }
  for (let q = 0; q < 4; q++) {
    const qy = 2.6 + q * 3.1;
    const qColor = q % 2 === 0 ? brickWarm : brickDark;
    mb.addBeveledBox(westFaceX - 0.15, qy, fz - ts + 1.3, 1.1, 2.1, 2.8, 0.15, qColor, TexId.BRICK_RED, 0);
    mb.addBeveledBox(westFaceX - 0.15, qy, fz + ts - 1.3, 1.1, 2.1, 2.8, 0.15, qColor, TexId.BRICK_RED, 0);
  }

  // 3. Wrought-Iron Grate & Brass-Finial Andirons inside Firebox
  const fireX = westFaceX + 4.2; // tucked deeper inside the recessed firebox cavity
  // Iron grate basket
  mb.addBox(fireX, 2.7, fz, 4.4, 0.32, 11.4, ironDark, TexId.METAL_BRUSHED, 0.22);
  for (let b = -2; b <= 2; b++) {
    mb.addBox(fireX - 2.15, 2.2, fz + b * 2.4, 0.35, 1.65, 0.38, ironDark, TexId.METAL_BRUSHED, 0.22);
  }
  // Pair of hearth andirons (fire dogs) with brass spherical finials
  for (const side of [-1, 1] as const) {
    const az = fz + side * 6.4;
    mb.addBox(fireX - 2.1, 2.15, az, 0.7, 0.55, 1.4, ironDark, TexId.METAL_BRUSHED, 0.22);
    mb.addCylinder(fireX - 2.2, 2.4, az, 0.38, 0.28, 2.8, 6, ironDark, TexId.METAL_BRUSHED, 0.22);
    mb.addSphere(fireX - 2.2, 5.45, az, 0.58, 0.62, 0.58, 5, 6, brass, TexId.METAL_BRUSHED, 0.24);
  }

  // 4. Glowing Ember Bed, Charred Oak Logs & Multi-Layered Sculpted Curling Flames
  // Glowing ember bed mound
  mb.addSphere(fireX + 0.2, 2.65, fz, 2.4, 0.95, 5.6, 5, 8, rgb(255, 84, 22), TexId.EMISSIVE_GLOW, 0);
  // Scattered hot glowing coal chunks
  const coals: Array<[number, number, number, number]> = [
    [fireX - 0.9, 2.6, fz - 3.4, 0.65],
    [fireX - 1.1, 2.55, fz - 1.2, 0.72],
    [fireX - 0.8, 2.65, fz + 1.4, 0.68],
    [fireX - 1.0, 2.55, fz + 3.6, 0.62],
    [fireX + 0.6, 2.8, fz - 2.2, 0.78],
    [fireX + 0.5, 2.85, fz + 0.3, 0.82],
    [fireX + 0.7, 2.75, fz + 2.5, 0.72],
  ];
  for (let i = 0; i < coals.length; i++) {
    const [cx, cy, cz, cr] = coals[i];
    const coalC = i % 2 === 0 ? rgb(255, 118, 26) : rgb(255, 68, 16);
    addOcta(mb, cx, cy, cz, cr, cr * 0.65, cr * 0.9, coalC, TexId.EMISSIVE_GLOW, 0);
  }

  // Sculpted charred oak logs crisscrossed on the grate
  const charBark = rgb(48, 30, 22);
  const charDark = rgb(34, 22, 18);
  mb.addSegmentCylinder([fireX - 0.4, 3.2, fz - 4.8], [fireX + 0.8, 3.4, fz + 4.4], 0.92, 0.86, 7, charBark, TexId.WOOD_GRAIN, 0.22);
  mb.addSegmentCylinder([fireX + 0.9, 3.3, fz - 4.2], [fireX - 0.3, 3.5, fz + 4.8], 0.88, 0.82, 7, charDark, TexId.WOOD_GRAIN, 0.22);
  mb.addSegmentCylinder([fireX - 0.7, 3.7, fz - 3.6], [fireX + 0.4, 5.1, fz + 1.8], 0.78, 0.7, 7, charBark, TexId.WOOD_GRAIN, 0.22);
  mb.addSegmentCylinder([fireX + 0.5, 3.8, fz + 3.8], [fireX - 0.5, 5.3, fz - 1.4], 0.74, 0.68, 7, charDark, TexId.WOOD_GRAIN, 0.22);

  // Multi-layered sculpted curling flames tucked inside the firebox over the logs
  const flameOuter = rgb(242, 78, 20);
  const flameMid = rgb(252, 146, 32);
  const flameCore = rgb(255, 208, 92);

  // Central hero flame (organic curled tongues, tucked inside firebox)
  addSculptedFlame(mb, fireX + 0.1, 3.6, fz, 1.35, 4.4, 0.25, 0.35, flameOuter);
  addSculptedFlame(mb, fireX - 0.05, 3.8, fz + 0.1, 0.9, 3.2, 0.18, 0.22, flameMid);
  addSculptedFlame(mb, fireX - 0.1, 4.0, fz + 0.05, 0.5, 2.0, 0.12, 0.12, flameCore);

  // Flanking secondary curling tongues
  addSculptedFlame(mb, fireX + 0.25, 3.5, fz - 2.3, 0.95, 3.3, 0.2, -0.35, flameOuter);
  addSculptedFlame(mb, fireX + 0.1, 3.7, fz - 2.2, 0.6, 2.3, 0.12, -0.22, flameMid);
  addSculptedFlame(mb, fireX + 0.25, 3.5, fz + 2.2, 1.0, 3.5, 0.2, 0.38, flameOuter);
  addSculptedFlame(mb, fireX + 0.1, 3.7, fz + 2.1, 0.62, 2.4, 0.12, 0.24, flameMid);

  // 5. Carved Timber Mantel Shelf & Stepped Corbel Brackets (outlineScale = 0)
  // Under-mantel trim rail
  mb.addBeveledBox(fx - 0.4, 15.5, fz, 2 * ts + 2.6, 0.85, 2 * ts + 2.8, 0.2, oakDark, TexId.WOOD_GRAIN, 0);
  // Main carved mantelpiece beam
  mb.addBeveledBox(fx - 0.5, 16.3, fz, 2 * ts + 4.2, 1.45, 2 * ts + 4.2, 0.35, oakRich, TexId.WOOD_GRAIN, 0);
  // Top stepped overhanging shelf cap
  mb.addBeveledBox(fx - 0.6, 17.65, fz, 2 * ts + 4.8, 0.75, 2 * ts + 4.8, 0.25, oakLight, TexId.WOOD_GRAIN, 0);
  // Carved center frieze medallion on west mantel face
  mb.addBeveledBox(westFaceX - 2.65, 16.45, fz, 0.65, 1.15, 6.2, 0.18, oakLight, TexId.WOOD_GRAIN, 0);

  // Pair of sculpted stepped timber corbels supporting the west mantel overhang
  for (const side of [-1, 1] as const) {
    const cz = fz + side * 12.2;
    mb.addBeveledBox(westFaceX - 1.3, 14.3, cz, 2.6, 1.3, 2.6, 0.22, oakRich, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(westFaceX - 0.85, 13.0, cz, 1.75, 1.35, 2.2, 0.2, oakDark, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(westFaceX - 0.5, 11.8, cz, 1.1, 1.25, 1.8, 0.18, oakRich, TexId.WOOD_GRAIN, 0);
  }

  // 6. Festive Pine Garland, Berries, Stockings & Pillar Candles on Mantel
  const pineDeep = rgb(22, 82, 38);
  const pineBright = rgb(36, 114, 52);
  const garlandX = westFaceX - 2.85;
  // Draped evergreen swag across the front of the mantel (outlineScale = 0 on foliage)
  const swagPts: Vec3[] = [];
  const swagSegs = 10;
  for (let i = 0; i <= swagSegs; i++) {
    const u = i / swagSegs;
    const z = fz - 13.5 + u * 27.0;
    const sag = Math.sin(u * Math.PI) * 1.65;
    swagPts.push([garlandX, 16.5 - sag, z]);
  }
  for (let i = 0; i < swagSegs; i++) {
    mb.addSegmentCylinder(swagPts[i], swagPts[i + 1], 0.78, 0.78, 6, i % 2 === 0 ? pineDeep : pineBright, TexId.PINE_FOLIAGE, 0, true, true);
    if (i % 2 === 1) {
      const p = swagPts[i];
      // Crimson holly berries & warm fairy light bulbs along garland
      addOcta(mb, p[0] - 0.65, p[1] - 0.15, p[2], 0.42, 0.42, 0.42, rgb(224, 38, 44), TexId.SOLID, 0.22);
      addOcta(mb, p[0] - 0.55, p[1] + 0.35, p[2] + 0.65, 0.32, 0.38, 0.32, rgb(255, 224, 112), TexId.EMISSIVE_GLOW, 0);
    }
  }
  // Center velvet bow on the garland
  mb.addBeveledBox(garlandX - 0.7, 14.55, fz, 0.65, 0.95, 1.1, 0.15, rgb(198, 28, 38), TexId.VELVET_FUR, 0.24);
  mb.addOrientedBox(garlandX - 0.75, 14.9, fz - 1.15, 0.55, 0.85, 1.6, 0, 0.22, rgb(216, 36, 46), TexId.VELVET_FUR, 0.24);
  mb.addOrientedBox(garlandX - 0.75, 14.9, fz + 1.15, 0.55, 0.85, 1.6, 0, -0.22, rgb(216, 36, 46), TexId.VELVET_FUR, 0.24);

  // Two cozy Christmas stockings hanging from the mantel
  addHangingStocking(mb, westFaceX - 2.2, 15.4, fz - 8.2, rgb(198, 32, 42), rgb(246, 240, 228));
  addHangingStocking(mb, westFaceX - 2.2, 15.4, fz + 8.2, rgb(34, 124, 62), rgb(246, 240, 228));

  // Staggered wax pillar candles on both ends of the mantelpiece
  addMantelCandle(mb, westFaceX - 0.2, 18.4, fz - 11.4, 0.85, 3.3, rgb(248, 236, 206));
  addMantelCandle(mb, westFaceX - 1.2, 18.4, fz - 9.2, 0.68, 2.2, rgb(232, 74, 62));
  addMantelCandle(mb, westFaceX - 0.2, 18.4, fz + 11.4, 0.85, 3.3, rgb(248, 236, 206));
  addMantelCandle(mb, westFaceX - 1.2, 18.4, fz + 9.2, 0.68, 2.2, rgb(232, 74, 62));

  // 7. Upper Tapered Brick Chimney Breast & Top Stone Crown (outlineScale = 0)
  mb.addBox(fx + 2, 18.4, fz, 2 * ts - 4, 11.8, 2 * ts - 4, brickMain, TexId.BRICK_RED, 0);
  // Subtle brick shoulder transition
  mb.addBeveledBox(fx + 1.4, 18.35, fz, 2 * ts - 2.8, 0.9, 2 * ts - 2.8, 0.25, brickDark, TexId.BRICK_RED, 0);
  // Top stone crown corbel flush with y = 32 ceiling
  mb.addBeveledBox(fx + 2, 30.2, fz, 2 * ts - 2, 1.8, 2 * ts - 2, 0.35, stoneBase, TexId.STONE_FLOOR, 0);

  // 8. Ornate Gilded Overmantel Mirror & Festive Evergreen Wreath (thin 0.24–0.28 outline)
  const mirrorX = westFaceX + 1.5;
  // Outer carved gold frame
  mb.addBeveledBox(mirrorX, 20.3, fz, 1.4, 8.0, 15.0, 0.32, brass, TexId.METAL_BRUSHED, 0.26);
  // Inner recessed dark-gold bevel
  mb.addBox(mirrorX - 0.35, 21.0, fz, 0.95, 6.6, 13.4, darkenColor(brass, 0.78), TexId.METAL_BRUSHED, 0.22);
  // Calm silver-slate reflective mirror pane
  mb.addBox(mirrorX - 0.55, 21.35, fz, 0.7, 5.9, 12.2, rgb(166, 178, 192), TexId.METAL_BRUSHED, 0.22);
  // Decorative gold corner rosettes
  for (const sy of [20.8, 27.8]) {
    for (const sz of [fz - 6.9, fz + 6.9]) {
      mb.addSphere(mirrorX - 0.65, sy, sz, 0.45, 0.55, 0.55, 4, 6, lightenColor(brass, 0.08), TexId.METAL_BRUSHED, 0.22);
    }
  }
  // Small festive evergreen wreath centered at top of the gilded mirror
  mb.addTorus(mirrorX - 0.9, 27.6, fz, 1.85, 0.55, 10, 6, 'x', pineBright, TexId.PINE_FOLIAGE, 0);
  mb.addBeveledBox(mirrorX - 1.35, 25.4, fz, 0.45, 0.85, 1.15, 0.14, rgb(210, 34, 42), TexId.VELVET_FUR, 0.24);
  for (let b = 0; b < 4; b++) {
    const ang = (b / 4) * Math.PI * 2 + 0.4;
    addOcta(
      mb,
      mirrorX - 1.35,
      27.6 + Math.sin(ang) * 1.85,
      fz + Math.cos(ang) * 1.85,
      0.28,
      0.28,
      0.28,
      rgb(228, 38, 46),
      TexId.SOLID,
      0.22
    );
  }
}
