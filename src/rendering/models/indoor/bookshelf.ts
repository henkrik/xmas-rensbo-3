import { TexId } from '../../textures3d';
import { Color4, darkenColor, MeshBuilder, rgb } from '../meshBuilder';

/**
 * Adds a row of 3D books of varied heights, depths, bindings, and gilded spines
 * resting on a shelf surface at `shelfY` between `x0` and `x1`.
 */
function addBookRow(
  mb: MeshBuilder,
  x0: number,
  x1: number,
  shelfY: number,
  frontZ: number,
  maxH: number,
  seed: number,
  palette: readonly Color4[]
): void {
  const gold = rgb(228, 188, 72);
  let cursorX = x0 + 0.5;
  let idx = 0;

  while (cursorX < x1 - 3.2) {
    const hHash = Math.abs(Math.sin(seed * 19.7 + idx * 31.3));
    const tHash = Math.abs(Math.cos(seed * 11.3 + idx * 47.1));
    const thick = 2.0 + tHash * 1.45;
    if (cursorX + thick > x1 - 0.8) break;

    const bookH = maxH * (0.64 + hHash * 0.30);
    const bookD = 4.2 + (idx % 3) * 0.45;
    const color = palette[(seed + idx * 3) % palette.length];
    const bx = cursorX + thick * 0.5;
    const bz = frontZ - bookD * 0.5 - (idx % 2) * 0.35;

    // Occasional slightly tilted book at the end of a cluster
    if (idx === 4 && cursorX + thick + 2.2 < x1 - 0.8) {
      mb.addOrientedBox(bx + 0.55, shelfY + bookH * 0.48, bz, thick, bookH, bookD, 0, -0.22, color, TexId.SOLID, 0.22);
      cursorX += thick + 2.1;
    } else {
      mb.addBox(bx, shelfY, bz, thick, bookH, bookD, color, TexId.SOLID, 0.22);
      // Gilded spine band on every third book
      if (idx % 3 === 0) {
        mb.addBox(bx, shelfY + bookH * 0.72, bz + bookD * 0.5 + 0.04, thick * 0.86, 0.32, 0.14, gold, TexId.METAL_BRUSHED, 0);
      }
      cursorX += thick + 0.24;
    }
    idx++;
  }
}

export function addLibraryBookshelfAndWoodRack3D(mb: MeshBuilder, ts: number): void {
  const bx = 10 * ts; // 160
  const bz = 7.55 * ts; // 120.8
  const totalW = 6 * ts; // 96
  const leftX = bx - totalW * 0.5; // 112
  const frontZ = bz + 6.2;

  const oakDark = rgb(82, 48, 24);
  const oakMain = rgb(108, 66, 34);
  const oakLight = rgb(132, 84, 44);
  const oakBack = rgb(62, 36, 18);
  const brass = rgb(216, 176, 74);

  // 1. Carved Oak Bookcase Frame with Recessed Back Panel & Crown Molding (outlineScale = 0)
  // Molded plinth base
  mb.addBeveledBox(bx, 0, bz, totalW + 1.2, 1.6, 13.8, 0.3, oakDark, TexId.WOOD_GRAIN, 0);
  // Recessed dark oak back panel
  mb.addBox(bx, 1.5, bz - 5.1, totalW - 1.2, 26.0, 1.4, oakBack, TexId.WOOD_GRAIN, 0);

  // 4 Vertical fluted pilasters (outer ends + 2 interior bay dividers)
  const bayW = (totalW - 4 * 2.2) / 3;
  const pilasterXs = [
    leftX + 1.1,
    leftX + 2.2 + bayW + 1.1,
    leftX + 4.4 + bayW * 2 + 1.1,
    leftX + totalW - 1.1,
  ];
  for (const px of pilasterXs) {
    mb.addBox(px, 1.5, bz + 0.1, 2.2, 26.0, 12.6, oakMain, TexId.WOOD_GRAIN, 0);
    // Decorative front fluting strip
    mb.addBox(px, 2.2, frontZ + 0.25, 1.1, 24.4, 0.55, oakLight, TexId.WOOD_GRAIN, 0);
  }

  // Lower cabinet wainscot doors along the bottom tier (y = 1.6..5.2)
  for (let b = 0; b < 3; b++) {
    const bayCenterX = leftX + 2.2 + bayW * 0.5 + b * (bayW + 2.2);
    mb.addBox(bayCenterX, 1.6, bz + 0.4, bayW - 0.2, 3.6, 11.4, oakDark, TexId.WOOD_GRAIN, 0);
    // Twin brass cabinet pulls per bay
    mb.addBox(bayCenterX - 1.4, 3.25, frontZ + 0.15, 0.5, 0.5, 0.45, brass, TexId.METAL_BRUSHED, 0.2);
    mb.addBox(bayCenterX + 1.4, 3.25, frontZ + 0.15, 0.5, 0.5, 0.45, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Horizontal oak shelves
  const shelfYs = [5.2, 9.6, 14.0, 18.6, 23.0];
  for (let s = 0; s < shelfYs.length; s++) {
    const sy = shelfYs[s];
    const isWaist = s === 2;
    if (isWaist) {
      mb.addBeveledBox(bx, sy, bz + 0.35, totalW + 1.8, 1.25, 14.2, 0.24, oakLight, TexId.WOOD_GRAIN, 0);
    } else {
      mb.addBox(bx, sy, bz + 0.1, totalW, 0.9, 12.2, oakMain, TexId.WOOD_GRAIN, 0);
    }
  }

  // Brass rolling-ladder rail mounted along the waist ledge
  mb.addSegmentCylinder(
    [leftX + 1.5, 14.65, frontZ + 1.15],
    [leftX + totalW - 1.5, 14.65, frontZ + 1.15],
    0.26,
    0.26,
    6,
    brass,
    TexId.METAL_BRUSHED,
    0.2
  );

  // Stepped carved crown molding at top (y = 27.3..29.1)
  mb.addBeveledBox(bx, 27.3, bz + 0.2, totalW + 1.2, 0.9, 13.4, 0.25, oakMain, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(bx, 28.1, bz + 0.35, totalW + 2.6, 1.0, 14.4, 0.32, oakDark, TexId.WOOD_GRAIN, 0);

  // 2. Stacked 3D Books of Varied Heights/Tilts & Gilded Spines (thin 0.22 outline)
  const bookPalette: Color4[] = [
    rgb(164, 38, 42), // Burgundy
    rgb(38, 92, 56),  // Forest green
    rgb(42, 68, 118), // Navy
    rgb(184, 132, 48), // Ochre
    rgb(92, 52, 34),  // Espresso leather
    rgb(46, 108, 112), // Teal
    rgb(218, 202, 174), // Cream parchment
  ];

  // Populate 3 bays across 4 open shelf levels (leaving center-left mid shelf space for globe & trinkets)
  const openShelfLevels = [
    { y: 6.1, maxH: 3.2 },
    { y: 10.5, maxH: 3.2 },
    { y: 15.25, maxH: 3.1 },
    { y: 19.5, maxH: 3.2 },
    { y: 23.9, maxH: 3.1 },
  ];

  for (let b = 0; b < 3; b++) {
    const x0 = leftX + 2.2 + b * (bayW + 2.2);
    const x1 = x0 + bayW;
    for (let l = 0; l < openShelfLevels.length; l++) {
      const lvl = openShelfLevels[l];
      // Leave room for the antique brass globe on bay 0, shelf 2 (y = 15.25)
      if (b === 0 && l === 2) {
        addBookRow(mb, x0 + 9.5, x1, lvl.y, frontZ - 0.3, lvl.maxH, b * 7 + l * 13, bookPalette);
      } else if (b === 1 && l === 2) {
        // Leave room for scrolls & candle on center bay waist shelf
        addBookRow(mb, x0, x0 + 13.5, lvl.y, frontZ - 0.3, lvl.maxH, b * 7 + l * 13, bookPalette);
      } else {
        addBookRow(mb, x0, x1, lvl.y, frontZ - 0.3, lvl.maxH, b * 7 + l * 13, bookPalette);
      }
    }
  }

  // 3. Library Trinkets: Antique Brass Globe, Rolled Scrolls & Brass Candlestick
  // Antique globe on bay 0 waist shelf (~8.2 * ts = 131.2)
  const gx = leftX + 6.4;
  const gy = 15.25;
  const gz = frontZ - 2.6;
  mb.addCylinder(gx, gy, gz, 1.35, 0.95, 0.45, 8, oakDark, TexId.WOOD_GRAIN, 0.22);
  mb.addCylinder(gx, gy + 0.42, gz, 0.32, 0.28, 0.85, 6, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addTorus(gx, gy + 2.55, gz, 1.85, 0.18, 10, 5, 'z', brass, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(gx, gy + 2.55, gz, 1.55, 1.55, 1.55, 6, 8, rgb(76, 152, 188), TexId.SOLID, 0.24);

  // Rolled parchment scrolls & brass candlestick on center bay waist shelf
  const sx = leftX + 2.2 + bayW + 2.2 + 17.5;
  mb.addSegmentCylinder([sx - 2.2, 15.65, gz + 0.8], [sx + 2.2, 15.65, gz - 0.4], 0.42, 0.42, 6, rgb(242, 228, 196), TexId.SOLID, 0.22);
  mb.addSegmentCylinder([sx - 1.8, 15.65, gz - 0.9], [sx + 2.4, 15.65, gz - 1.6], 0.42, 0.42, 6, rgb(236, 220, 186), TexId.SOLID, 0.22);
  // Crimson ribbon tie on front scroll
  mb.addCylinder(sx, 15.25, gz + 0.2, 0.48, 0.48, 0.35, 6, rgb(198, 34, 42), TexId.VELVET_FUR, 0.2);

  // Small brass candlestick with glowing flame
  const cx = sx + 5.8;
  mb.addCylinder(cx, 15.25, gz, 0.95, 0.72, 0.35, 7, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, 15.55, gz, 0.45, 0.42, 1.85, 7, rgb(248, 236, 206), TexId.SOLID, 0.22);
  mb.addSphere(cx, 17.85, gz, 0.32, 0.55, 0.32, 4, 6, rgb(255, 214, 96), TexId.EMISSIVE_GLOW, 0);

  // 4. Rolling Oak Library Ladder on East End (preserving original clearance at 12.2 * ts)
  const ladX = 12.2 * ts;
  const ladTopZ = frontZ + 1.15;
  const ladBotZ = frontZ + 4.4;
  const ladW = 3.2;
  for (const side of [-1, 1] as const) {
    const railX = ladX + side * (ladW * 0.5);
    mb.addSegmentCylinder([railX, 0.2, ladBotZ], [railX, 15.1, ladTopZ], 0.38, 0.36, 6, oakLight, TexId.WOOD_GRAIN, 0.22);
    // Brass hook gripping the waist rail
    mb.addSphere(railX, 14.85, ladTopZ, 0.42, 0.42, 0.42, 4, 6, brass, TexId.METAL_BRUSHED, 0.22);
  }
  for (let r = 0; r < 6; r++) {
    const t = (r + 0.6) / 6.5;
    const ry = 0.2 + t * 14.4;
    const rz = ladBotZ + t * (ladTopZ - ladBotZ);
    mb.addBox(ladX, ry, rz, ladW + 0.2, 0.38, 0.85, oakMain, TexId.WOOD_GRAIN, 0.22);
  }

  // 5. Detailed Firewood Rack with Split Birch & Oak Logs (col 12, rows 8..9 => x: 192..208, z: 128..160)
  const rx = 12.5 * ts; // 200
  const rz = 9 * ts; // 144
  const rackW = 13.6;
  const rackD = 2 * ts - 1.2; // 30.8
  const rackH = 14.6;
  const ironDark = rgb(44, 46, 52);

  // Wrought-iron firewood rack frame (outlineScale = 0)
  mb.addBox(rx, 0.4, rz, rackW, 0.65, rackD, ironDark, TexId.METAL_BRUSHED, 0);
  for (const sz of [-1, 1] as const) {
    const endZ = rz + sz * (rackD * 0.5 - 0.5);
    mb.addBox(rx - rackW * 0.44, 0, endZ, 0.85, rackH, 0.85, ironDark, TexId.METAL_BRUSHED, 0);
    mb.addBox(rx + rackW * 0.44, 0, endZ, 0.85, rackH, 0.85, ironDark, TexId.METAL_BRUSHED, 0);
    mb.addBox(rx, rackH - 0.6, endZ, rackW, 0.75, 0.85, ironDark, TexId.METAL_BRUSHED, 0);
    mb.addBox(rx, rackH * 0.48, endZ, rackW, 0.55, 0.65, ironDark, TexId.METAL_BRUSHED, 0);
  }

  // Stacked rows of split birch & oak logs running along X (thin 0.22 outline)
  const birchBark = rgb(236, 230, 218);
  const oakBark = rgb(124, 78, 42);

  const rows = 4;
  const colsPerRow = 6;
  for (let row = 0; row < rows; row++) {
    const ly = 2.3 + row * 2.95;
    const count = row % 2 === 0 ? colsPerRow : colsPerRow - 1;
    const startZ = rz - ((count - 1) * 4.5) * 0.5;
    for (let c = 0; c < count; c++) {
      const lz = startZ + c * 4.5 + Math.sin(row * 7 + c * 13) * 0.22;
      const rad = 1.42 + ((row + c) % 3) * 0.14;
      const isBirch = (row + c) % 2 === 0;
      const barkC = isBirch ? birchBark : darkenColor(oakBark, 0.92 + (c % 2) * 0.12);
      const barkTex = isBirch ? TexId.BIRCH_BARK : TexId.WOOD_GRAIN;
      const halfLen = rackW * 0.46;

      mb.addSegmentCylinder([rx - halfLen, ly, lz], [rx + halfLen, ly, lz], rad, rad * 0.96, 6, barkC, barkTex, 0.22);
    }
  }
}
