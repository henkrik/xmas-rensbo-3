import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

/**
 * Adds a snow-dusted Nordic pine tree on the exterior terrace.
 */
function addTerracePine3D(mb: MeshBuilder, cx: number, baseY: number, cz: number, scale: number): void {
  const trunk = rgb(98, 60, 34);
  const pineDark = rgb(30, 78, 48);
  const pineMid = rgb(38, 92, 56);
  const snow = rgb(238, 246, 255);

  mb.addCylinder(cx, baseY, cz, 1.4 * scale, 1.0 * scale, 4.2 * scale, 7, trunk, TexId.WOOD_GRAIN, 0.2);
  mb.addCone(cx, baseY + 3.0 * scale, cz, 7.4 * scale, 10.5 * scale, 8, pineDark, TexId.PINE_FOLIAGE, 0.22);
  mb.addCone(cx, baseY + 9.2 * scale, cz, 5.8 * scale, 9.2 * scale, 8, pineMid, TexId.PINE_FOLIAGE, 0.22);
  mb.addCone(cx, baseY + 14.8 * scale, cz, 3.8 * scale, 7.6 * scale, 8, pineDark, TexId.PINE_FOLIAGE, 0.22);
  mb.addCone(cx, baseY + 19.6 * scale, cz, 1.9 * scale, 3.4 * scale, 7, snow, TexId.SNOW, 0);
}

/**
 * Adds a copper stovetop kettle with curved spout, lid, and arched handle.
 */
function addCopperKettle3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const copper = rgb(216, 122, 68);
  const darkCopper = rgb(168, 86, 44);
  const brass = rgb(234, 194, 74);

  mb.addCylinder(cx, baseY, cz, 2.0, 2.1, 0.35, 8, darkCopper, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(cx, baseY + 1.55, cz, 2.25, 1.65, 2.25, 6, 8, copper, TexId.METAL_BRUSHED, 0.24);
  mb.addCylinder(cx, baseY + 2.9, cz, 1.15, 0.95, 0.38, 8, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addSphere(cx, baseY + 3.45, cz, 0.36, 0.32, 0.36, 4, 6, darkCopper, TexId.METAL_BRUSHED, 0.2);

  // Curved spout facing -X
  mb.addSegmentCylinder(
    [cx - 1.7, baseY + 1.4, cz],
    [cx - 3.2, baseY + 2.75, cz],
    0.45,
    0.26,
    6,
    copper,
    TexId.METAL_BRUSHED,
    0.22
  );
  // Arched handle over top
  mb.addSegmentCylinder(
    [cx, baseY + 2.6, cz - 1.5],
    [cx, baseY + 4.35, cz - 0.9],
    0.18,
    0.18,
    5,
    darkCopper,
    TexId.METAL_BRUSHED,
    0.2
  );
  mb.addSegmentCylinder(
    [cx, baseY + 4.35, cz - 0.9],
    [cx, baseY + 4.35, cz + 0.9],
    0.22,
    0.22,
    5,
    darkCopper,
    TexId.METAL_BRUSHED,
    0.2
  );
  mb.addSegmentCylinder(
    [cx, baseY + 4.35, cz + 0.9],
    [cx, baseY + 2.6, cz + 1.5],
    0.18,
    0.18,
    5,
    darkCopper,
    TexId.METAL_BRUSHED,
    0.2
  );
}

/**
 * Adds a copper stockpot with brass side handles and lid.
 */
function addCopperPot3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const copper = rgb(208, 114, 62);
  const brass = rgb(232, 192, 74);

  mb.addCylinder(cx, baseY, cz, 2.0, 2.05, 2.4, 9, copper, TexId.METAL_BRUSHED, 0.24);
  mb.addCylinder(cx, baseY + 2.38, cz, 2.12, 1.65, 0.42, 9, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(cx, baseY + 2.95, cz, 0.36, 0.3, 0.36, 4, 6, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addBox(cx, baseY + 1.75, cz - 2.2, 0.4, 0.32, 0.75, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addBox(cx, baseY + 1.75, cz + 2.2, 0.4, 0.32, 0.75, brass, TexId.METAL_BRUSHED, 0.2);
}

export function addKitchenFurnitureAndTerrace3D(mb: MeshBuilder, ts: number): void {
  const creamCab = rgb(236, 232, 224);
  const creamPanel = rgb(222, 216, 206);
  const cabPlinth = rgb(198, 192, 182);
  const butcherBlock = rgb(172, 118, 68);
  const butcherDark = rgb(154, 102, 56);
  const stoneCounter = rgb(188, 194, 202);
  const castIron = rgb(40, 44, 52);
  const brass = rgb(232, 192, 74);
  const steel = rgb(186, 196, 210);
  const timber = rgb(124, 78, 44);
  const snow = rgb(228, 240, 252);

  // 1. Snowy Moonlit Exterior Terrace outside Kitchen North Windows (cols 7..16, rows 1..3)
  for (let c = 7; c <= 16; c++) {
    mb.addQuad(
      [c * ts, -1, 3.8 * ts],
      [(c + 1) * ts, -1, 3.8 * ts],
      [(c + 1) * ts, -1, 1.2 * ts],
      [c * ts, -1, 1.2 * ts],
      [0, 1, 0],
      snow,
      TexId.SNOW,
      0
    );
  }
  // Nordic timber terrace railing with snow cap along the north edge
  const railZ = 1.35 * ts;
  mb.addBox(12 * ts, 3.4, railZ, 9.6 * ts, 0.75, 1.1, timber, TexId.WOOD_GRAIN, 0);
  mb.addBox(12 * ts, 1.4, railZ, 9.6 * ts, 0.55, 0.75, timber, TexId.WOOD_GRAIN, 0);
  mb.addBox(12 * ts, 4.12, railZ, 9.6 * ts, 0.52, 1.25, rgb(244, 249, 255), TexId.SNOW, 0);
  for (let p = 7.4; p <= 16.6; p += 2.3) {
    mb.addBox(p * ts, -1, railZ, 1.1, 4.8, 1.1, timber, TexId.WOOD_GRAIN, 0);
  }
  // Cozy wooden terrace bench & warm brass lantern
  mb.addBox(11.4 * ts, 1.6, 2.25 * ts, 18, 0.9, 5.4, timber, TexId.WOOD_GRAIN, 0);
  mb.addBox(11.4 * ts - 7.0, -1, 2.25 * ts, 1.4, 2.6, 4.6, timber, TexId.WOOD_GRAIN, 0);
  mb.addBox(11.4 * ts + 7.0, -1, 2.25 * ts, 1.4, 2.6, 4.6, timber, TexId.WOOD_GRAIN, 0);
  mb.addCylinder(11.4 * ts + 6.5, 2.5, 2.25 * ts, 0.9, 0.85, 2.0, 7, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(11.4 * ts + 6.5, 3.5, 2.25 * ts, 0.55, 0.65, 0.55, 4, 6, rgb(255, 214, 88), TexId.EMISSIVE_GLOW, 0);

  // 2 layered snow-dusted pine trees
  addTerracePine3D(mb, 8.2 * ts, -1, 1.8 * ts, 1.0);
  addTerracePine3D(mb, 14.5 * ts, -1, 1.8 * ts, 1.08);

  // 2. Center Kitchen Island (cols 10..11, rows 6..7 => ix: 176, iz: 112)
  const ix = 11 * ts;
  const iz = 7 * ts;
  const islandW = 2 * ts - 2; // 30
  mb.addShadowDisc(ix, 0, iz, 17, 17, 0.32);

  // Plinth & cream paneled cabinetry carcass (outlineScale = 0 on large cabinets)
  mb.addBox(ix, 0, iz, islandW - 1.4, 1.1, islandW - 1.4, cabPlinth, TexId.SOLID, 0);
  mb.addBeveledBox(ix, 1.1, iz, islandW, 6.8, islandW, 0.35, creamCab, TexId.WOOD_GRAIN, 0);
  // Paneled doors & brass pulls on all 4 sides
  for (const off of [-6.8, 6.8]) {
    // North & South faces
    for (const s of [-1, 1]) {
      const fz = iz + s * (islandW * 0.5);
      mb.addBox(ix + off, 2.0, fz, 11.4, 5.0, 0.35, creamPanel, TexId.WOOD_GRAIN, 0);
      mb.addBox(ix + off - (off > 0 ? 4.2 : -4.2), 5.2, fz + s * 0.3, 0.45, 1.5, 0.4, brass, TexId.METAL_BRUSHED, 0.2);
    }
    // East & West faces
    for (const s of [-1, 1]) {
      const fx = ix + s * (islandW * 0.5);
      mb.addBox(fx, 2.0, iz + off, 0.35, 5.0, 11.4, creamPanel, TexId.WOOD_GRAIN, 0);
      mb.addBox(fx + s * 0.3, 5.2, iz + off - (off > 0 ? 4.2 : -4.2), 0.4, 1.5, 0.45, brass, TexId.METAL_BRUSHED, 0.2);
    }
  }
  // Thick overhanging butcher-block countertop
  mb.addBeveledBox(ix, 7.8, iz, 2 * ts + 1, 1.6, 2 * ts + 1, 0.4, butcherBlock, TexId.WOOD_GRAIN, 0);
  mb.addBox(ix, 9.35, iz - 6, 2 * ts - 1, 0.12, 4.5, butcherDark, TexId.WOOD_GRAIN, 0);
  mb.addBox(ix, 9.35, iz + 6, 2 * ts - 1, 0.12, 4.5, butcherDark, TexId.WOOD_GRAIN, 0);

  // Island props: ceramic fruit bowl, wooden cutting board + knife, copper saucepan
  mb.addCylinder(ix + 1.5, 9.4, iz - 2.0, 2.8, 4.3, 1.8, 10, rgb(248, 250, 255), TexId.SOLID, 0.24);
  mb.addSphere(ix + 0.3, 11.1, iz - 2.2, 1.45, 1.35, 1.45, 5, 7, rgb(216, 44, 42), TexId.SOLID, 0.22);
  mb.addSphere(ix + 2.7, 11.1, iz - 1.3, 1.35, 1.35, 1.35, 5, 7, rgb(244, 148, 38), TexId.SOLID, 0.22);
  mb.addSphere(ix + 1.6, 11.2, iz - 3.3, 1.25, 1.2, 1.25, 5, 7, rgb(142, 188, 62), TexId.SOLID, 0.22);

  // Cutting board & chef's knife
  mb.addBeveledBox(ix - 7.5, 9.4, iz + 5.5, 8.2, 0.55, 5.6, 0.15, rgb(194, 142, 86), TexId.WOOD_GRAIN, 0.22);
  mb.addBox(ix - 6.8, 9.95, iz + 5.2, 4.4, 0.15, 1.1, steel, TexId.METAL_BRUSHED, 0.2);
  mb.addBox(ix - 9.8, 9.95, iz + 5.2, 2.0, 0.32, 0.65, castIron, TexId.SOLID, 0.2);

  // Copper pot on island corner
  addCopperPot3D(mb, ix + 8.0, 9.4, iz + 6.5);

  // 3. East Wall Cabinetry, Cast-Iron Stove/Oven & Farmhouse Sink (col 15, rows 5..8)
  const cx = 15.5 * ts;
  const counterD = 4 * ts - 2; // 62
  // Base cabinetry carcass (outline = 0)
  mb.addBox(cx, 0, 7 * ts, 13.8, 1.1, counterD - 1.0, cabPlinth, TexId.SOLID, 0);
  mb.addBeveledBox(cx, 1.1, 7 * ts, 14.5, 7.2, counterD, 0.35, creamCab, TexId.WOOD_GRAIN, 0);
  // Stone countertop
  mb.addBeveledBox(cx - 0.15, 8.1, 7 * ts, 15.0, 0.85, counterD + 0.6, 0.25, stoneCounter, TexId.STONE_FLOOR, 0);

  // Paneled cabinet doors flanking stove & sink on -X front face
  for (const dz of [4.85 * ts, 7.1 * ts, 8.75 * ts]) {
    mb.addBox(cx - 7.25, 2.0, dz, 0.38, 5.4, 8.5, creamPanel, TexId.WOOD_GRAIN, 0);
    mb.addBox(cx - 7.55, 5.4, dz, 0.38, 1.5, 0.42, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Cast-iron Stove & Oven at z = 6 * ts
  const sz = 6 * ts;
  mb.addBox(cx - 0.3, 1.1, sz, 14.2, 7.2, 18.2, castIron, TexId.METAL_BRUSHED, 0);
  mb.addBox(cx - 7.45, 2.1, sz, 0.45, 4.6, 15.0, rgb(28, 32, 38), TexId.METAL_BRUSHED, 0);
  mb.addBox(cx - 7.75, 6.2, sz, 0.42, 0.42, 12.0, brass, TexId.METAL_BRUSHED, 0.22);
  // 4 brass stove control knobs
  for (const kz of [-5.4, -1.8, 1.8, 5.4]) {
    mb.addCylinder(cx - 7.55, 7.35, sz + kz, 0.42, 0.42, 0.4, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }
  // Cooktop plate & 4 burners (2 glowing warm)
  mb.addBox(cx, 8.85, sz, 11.8, 0.35, 17.8, castIron, TexId.METAL_BRUSHED, 0);
  const burners: Array<{ x: number; z: number; hot: boolean }> = [
    { x: cx - 2.4, z: sz - 4.4, hot: true },
    { x: cx - 2.4, z: sz + 4.4, hot: true },
    { x: cx + 2.6, z: sz - 4.4, hot: false },
    { x: cx + 2.6, z: sz + 4.4, hot: false },
  ];
  for (const b of burners) {
    mb.addTorus(b.x, 9.2, b.z, 2.0, 0.28, 8, 5, 'y', rgb(28, 30, 36), TexId.METAL_BRUSHED, 0.2);
    if (b.hot) {
      mb.addCylinder(b.x, 9.15, b.z, 1.4, 1.4, 0.14, 8, rgb(236, 72, 42), TexId.EMISSIVE_GLOW, 0);
    }
  }
  // Copper kettle & stockpot on the stove
  addCopperKettle3D(mb, cx - 2.4, 9.25, sz - 4.4);
  addCopperPot3D(mb, cx + 2.4, 9.25, sz + 4.4);

  // Farmhouse Apron-Front Sink & Gooseneck Brass Faucet at z = 8 * ts
  const sinkZ = 8 * ts;
  mb.addBeveledBox(cx - 6.8, 4.4, sinkZ, 2.2, 4.5, 14.2, 0.25, rgb(246, 248, 252), TexId.SOLID, 0);
  mb.addBox(cx - 0.6, 8.85, sinkZ, 10.2, 0.2, 13.0, rgb(206, 216, 226), TexId.SOLID, 0);
  mb.addCylinder(cx - 0.6, 9.0, sinkZ, 0.75, 0.75, 0.1, 7, castIron, TexId.METAL_BRUSHED, 0);
  // Gooseneck brass faucet
  const fx = cx + 4.6;
  mb.addCylinder(fx, 8.9, sinkZ, 0.65, 0.55, 0.4, 7, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addSegmentCylinder([fx, 9.2, sinkZ], [fx, 12.6, sinkZ], 0.34, 0.32, 6, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSegmentCylinder([fx, 12.6, sinkZ], [fx - 1.6, 13.6, sinkZ], 0.32, 0.3, 6, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSegmentCylinder([fx - 1.6, 13.6, sinkZ], [fx - 3.2, 12.4, sinkZ], 0.3, 0.26, 6, brass, TexId.METAL_BRUSHED, 0.22);
  // 2 faucet cross handles
  for (const hz of [-2.0, 2.0]) {
    mb.addCylinder(fx, 8.9, sinkZ + hz, 0.4, 0.32, 0.9, 6, brass, TexId.METAL_BRUSHED, 0.2);
    mb.addBox(fx, 9.75, sinkZ + hz, 1.3, 0.24, 0.26, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Tile Backsplash, Sculpted Range Hood & Upper Wall Cabinets (outline = 0)
  mb.addBox(15.92 * ts, 8.9, 7 * ts, 1.4, 9.3, counterD, rgb(228, 240, 246), TexId.BATHROOM_TILE, 0);
  // Tapered range hood over stove
  mb.addBeveledBox(cx, 18.2, sz, 13.2, 2.2, 18.6, 0.35, steel, TexId.METAL_BRUSHED, 0);
  mb.addBox(cx - 0.1, 18.2, sz, 13.5, 0.45, 19.0, brass, TexId.METAL_BRUSHED, 0);
  mb.addBeveledBox(cx + 1.2, 20.3, sz, 9.6, 2.0, 13.6, 0.35, steel, TexId.METAL_BRUSHED, 0);
  mb.addBox(cx + 2.2, 22.2, sz, 6.8, 9.8, 8.4, rgb(172, 182, 198), TexId.METAL_BRUSHED, 0);
  // Upper wall cabinets over sink
  mb.addBeveledBox(15.65 * ts, 18.2, sinkZ, 10.5, 10.8, 2 * ts - 2, 0.35, rgb(164, 112, 66), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(15.62 * ts, 28.9, sinkZ, 11.4, 1.1, 2 * ts - 1.2, 0.3, rgb(134, 86, 48), TexId.WOOD_GRAIN, 0);
  for (const uz of [-6.8, 6.8]) {
    mb.addBox(15.65 * ts - 5.25, 19.2, sinkZ + uz, 0.38, 8.6, 11.4, rgb(146, 96, 54), TexId.WOOD_GRAIN, 0);
    mb.addBox(15.65 * ts - 5.55, 20.6, sinkZ + uz - (uz > 0 ? 4.2 : -4.2), 0.38, 1.6, 0.4, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // 4. Kitchen Altar / Candlelit Shrine (cols 10..11, row 10 => x: 176, z: 168)
  const ax = 11 * ts;
  const az = 10.5 * ts;
  mb.addBeveledBox(ax, 0, az, 2 * ts - 2, 9.4, 14, 0.45, rgb(142, 42, 46), TexId.WOOD_GRAIN, 0);
  mb.addBox(ax, 1.8, az - 7.05, 24, 5.8, 0.38, rgb(118, 32, 36), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(ax, 9.35, az - 0.8, 18, 2.0, 7.6, 0.35, rgb(242, 198, 72), TexId.METAL_BRUSHED, 0.22);
  for (const cxOff of [-0.6 * ts, 0.6 * ts]) {
    mb.addCylinder(ax + cxOff, 9.4, az + 0.1 * ts, 1.2, 0.75, 0.55, 8, brass, TexId.METAL_BRUSHED, 0.22);
    mb.addCylinder(ax + cxOff, 9.95, az + 0.1 * ts, 0.65, 0.6, 3.6, 8, rgb(252, 244, 214), TexId.SOLID, 0.2);
    mb.addSphere(ax + cxOff, 14.1, az + 0.1 * ts, 0.45, 0.85, 0.45, 4, 6, rgb(255, 216, 86), TexId.EMISSIVE_GLOW, 0);
  }
}
