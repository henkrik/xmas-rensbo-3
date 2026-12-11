import { ROOF_CHIMNEY_BOUNDS } from '../../../world/tilemap';
import { getTerrainHeight, MAIN_HOUSE_ROOF_WALK_HEIGHT, MAIN_HOUSE_WALL_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addFairyLightGarland3D, addIcicleRow3D } from './festiveDecor';
import { addRudolphCorpse3D } from './rudolphCorpse';

type WallFacing = 'S' | 'N' | 'E' | 'W';

/**
 * Recessed multi-pane Nordic/Hyrule window with beveled stone sill, timber lintel,
 * 3D mullions, louvered shutters, and snow cap. All geometry uses outlineScale = 0.
 */
function addVillaWindow(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  facing: WallFacing,
  shutterColor: Color4
): void {
  const trimWhite = rgb(246, 246, 250);
  const stoneSill = rgb(162, 168, 178);
  const glowColor = rgb(255, 232, 146);
  const snowColor = rgb(246, 250, 255);
  const shutterDark = darkenColor(shutterColor, 0.78);

  const isZWall = facing === 'S' || facing === 'N';
  const dir = facing === 'S' || facing === 'E' ? 1 : -1;

  // Helper to place a box in wall-local coordinates:
  // u = horizontal along wall, v = vertical from baseY, out = outward from wall surface
  const placeBox = (
    u: number,
    v: number,
    out: number,
    bw: number,
    bh: number,
    bd: number,
    col: Color4,
    tex: number
  ) => {
    if (isZWall) {
      mb.addBox(cx + u, baseY + v, cz + dir * out, bw, bh, bd, col, tex, 0);
    } else {
      mb.addBox(cx + dir * out, baseY + v, cz + u, bd, bh, bw, col, tex, 0);
    }
  };

  // Recessed glowing glass pane
  placeBox(0, 0.4, 0.25, w - 1.2, h - 0.8, 0.7, glowColor, TexId.WINDOW_GLOW);

  // Outer timber casing (left, right, top, bottom)
  const frameT = 1.1;
  placeBox(-w * 0.5 + frameT * 0.5, 0, 0.65, frameT, h, 1.3, trimWhite, TexId.WOOD_GRAIN);
  placeBox(w * 0.5 - frameT * 0.5, 0, 0.65, frameT, h, 1.3, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h - frameT, 0.65, w, frameT, 1.3, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, 0, 0.65, w, frameT * 0.85, 1.3, trimWhite, TexId.WOOD_GRAIN);

  // 3D Mullions (1 vertical, 1 horizontal crossbar)
  const innerW = w - frameT * 2;
  const innerH = h - frameT * 1.85;
  placeBox(0, frameT * 0.8, 0.72, 0.6, innerH, 0.55, trimWhite, TexId.SOLID);
  placeBox(0, h * 0.52, 0.72, innerW, 0.6, 0.55, trimWhite, TexId.SOLID);

  // Stone sill, timber header lintel & snow cap
  placeBox(0, -1.1, 1.1, w + 3.0, 1.25, 2.5, stoneSill, TexId.STONE_FLOOR);
  placeBox(0, h - 0.1, 1.05, w + 3.2, 1.4, 2.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h + 1.25, 1.15, w + 2.8, 1.0, 2.0, snowColor, TexId.SNOW);

  // Flanking louvered shutters
  const sw = Math.max(2.8, w * 0.24);
  for (const side of [-1, 1] as const) {
    const su = side * (w * 0.5 + sw * 0.55);
    placeBox(su, 0.1, 0.75, sw, h - 0.2, 1.1, shutterColor, TexId.WOOD_GRAIN);
    // Horizontal louver accent bars
    placeBox(su, h * 0.32, 1.18, sw * 0.72, 0.55, 0.45, shutterDark, TexId.WOOD_GRAIN);
    placeBox(su, h * 0.66, 1.18, sw * 0.72, 0.55, 0.45, shutterDark, TexId.WOOD_GRAIN);
  }
}

/**
 * Wall-mounted or hanging brass coach lantern with warm emissive core.
 */
function addCoachLantern(
  mb: MeshBuilder,
  x: number,
  y: number,
  z: number,
  mountWallZ?: number
): void {
  const brass = rgb(212, 168, 62);
  const darkIron = rgb(44, 46, 52);
  const glow = rgb(255, 226, 124);

  if (mountWallZ !== undefined) {
    const dz = z - mountWallZ;
    mb.addBox(x, y + 1.1, mountWallZ + dz * 0.5, 0.55, 0.55, Math.abs(dz) + 0.3, darkIron, TexId.METAL_BRUSHED, 0);
    mb.addBox(x, y + 0.5, mountWallZ + 0.15, 1.2, 2.2, 0.4, darkIron, TexId.METAL_BRUSHED, 0);
  }
  // Top cap
  mb.addCylinder(x, y + 1.35, z, 1.45, 0.45, 1.15, 6, brass, TexId.METAL_BRUSHED, 0);
  // Warm glowing glass body
  mb.addSphere(x, y + 0.15, z, 1.15, 1.45, 1.15, 5, 6, glow, TexId.EMISSIVE_GLOW, 0);
  // Bottom brass cup
  mb.addCylinder(x, y - 1.5, z, 0.55, 1.1, 0.6, 6, brass, TexId.METAL_BRUSHED, 0);
}

/**
 * Pitched slate gable roof with zero-outline discipline, carved fascia/bargeboards,
 * exposed rafter tails, timber gable trusswork, and organic snow drifts.
 */
function addVillaGableRoof(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  ridgeAlongX: boolean,
  roofColor: Color4,
  gableColor: Color4,
  timberColor: Color4,
  withRafters: boolean
): void {
  const hx = w * 0.5;
  const hz = d * 0.5;
  const topY = baseY + h;
  const snowWhite = rgb(246, 250, 255);
  const snowShade = rgb(232, 240, 250);
  const soffitColor = darkenColor(timberColor, 0.72);
  const fasciaColor = rgb(246, 246, 250);

  if (ridgeAlongX) {
    const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
    const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
    const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
    const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
    const rW: [number, number, number] = [cx - hx, topY, cz];
    const rE: [number, number, number] = [cx + hx, topY, cz];

    const nlen = Math.hypot(h, hz) || 1;
    // South & North slate roof slopes with tiled UVs
    mb.addQuad(swL, seL, rE, rW, [0, hz / nlen, h / nlen], roofColor, TexId.ROOF_SLATE, 0, 6, 3);
    mb.addQuad(neL, nwL, rW, rE, [0, hz / nlen, -h / nlen], roofColor, TexId.ROOF_SLATE, 0, 6, 3);
    // West & East gable wall triangles
    mb.addTriangle(nwL, swL, rW, gableColor, TexId.HOUSE_SIDING, 0, [-1, 0, 0]);
    mb.addTriangle(seL, neL, rE, gableColor, TexId.HOUSE_SIDING, 0, [1, 0, 0]);
    // Under-eave soffit plane
    mb.addQuad(nwL, neL, seL, swL, [0, -1, 0], soffitColor, TexId.WOOD_GRAIN, 0, 4, 2);

    // Fascia boards along South & North eaves
    mb.addBox(cx, baseY - 1.1, cz + hz - 0.5, w + 0.6, 1.5, 1.1, fasciaColor, TexId.WOOD_GRAIN, 0);
    mb.addBox(cx, baseY - 1.1, cz - hz + 0.5, w + 0.6, 1.5, 1.1, fasciaColor, TexId.WOOD_GRAIN, 0);

    // Exposed carved rafter tails under South & North eaves
    if (withRafters) {
      const rafterCount = 13;
      for (let i = 0; i < rafterCount; i++) {
        const rx = cx - hx + 7 + (i / (rafterCount - 1)) * (w - 14);
        mb.addBox(rx, baseY - 1.5, cz + hz - 2.2, 1.3, 1.4, 4.6, timberColor, TexId.WOOD_GRAIN, 0);
        mb.addBox(rx, baseY - 1.5, cz - hz + 2.2, 1.3, 1.4, 4.6, timberColor, TexId.WOOD_GRAIN, 0);
      }
    }

    // Angled bargeboards (vergeboards) & decorative gable trusswork on West & East ends
    const slopeLen = Math.hypot(hz, h) + 1.6;
    const slopeAngle = Math.atan2(h, hz);
    for (const side of [-1, 1] as const) {
      const gx = cx + side * (hx - 0.3);
      // South & North bargeboards along the gable rake (flush with roof slope)
      mb.addOrientedBox(
        gx,
        baseY + h * 0.5,
        cz + hz * 0.5,
        slopeLen,
        1.7,
        1.6,
        Math.PI * 0.5,
        -slopeAngle,
        fasciaColor,
        TexId.WOOD_GRAIN,
        0
      );
      mb.addOrientedBox(
        gx,
        baseY + h * 0.5,
        cz - hz * 0.5,
        slopeLen,
        1.7,
        1.6,
        Math.PI * 0.5,
        slopeAngle,
        fasciaColor,
        TexId.WOOD_GRAIN,
        0
      );
      // Decorative gable timber king post & collar tie
      mb.addBox(gx + side * 0.4, baseY + 1.0, cz, 1.1, h - 1.5, 1.5, timberColor, TexId.WOOD_GRAIN, 0);
      mb.addBox(gx + side * 0.4, baseY + h * 0.38, cz, 1.1, 1.5, d * 0.56, timberColor, TexId.WOOD_GRAIN, 0);
      // Carved ridge finial spire at gable peak
      mb.addCylinder(gx + side * 0.6, topY - 1.5, cz, 0.9, 0.25, 5.2, 6, fasciaColor, TexId.WOOD_GRAIN, 0);
      mb.addSphere(gx + side * 0.6, topY + 3.8, cz, 0.75, 0.75, 0.75, 5, 6, fasciaColor, TexId.SOLID, 0);
    }

    // Sculpted snow ridge cap
    mb.addBeveledBox(cx, topY - 1.4, cz, w + 2.2, 2.5, 5.4, 0.9, snowWhite, TexId.SNOW, 0);
    // Undulating snow drifts along South & North eaves
    mb.addBeveledBox(cx, baseY - 0.3, cz + hz - 0.4, w + 1.4, 1.5, 3.0, 0.55, snowWhite, TexId.SNOW, 0);
    mb.addBeveledBox(cx, baseY - 0.3, cz - hz + 0.4, w + 1.4, 1.5, 3.0, 0.55, snowShade, TexId.SNOW, 0);
    // Organic snow pillow drifts along the South eave
    for (let i = 0; i < 6; i++) {
      const sx = cx - hx + 18 + (i / 5) * (w - 36);
      const sw = 18 + (i % 3) * 5;
      mb.addBeveledBox(sx, baseY + 0.5, cz + hz - 2.2, sw, 1.4, 4.2, 0.55, snowWhite, TexId.SNOW, 0);
    }
  } else {
    const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
    const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
    const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
    const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
    const rN: [number, number, number] = [cx, topY, cz - hz];
    const rS: [number, number, number] = [cx, topY, cz + hz];

    const nlen = Math.hypot(h, hx) || 1;
    mb.addQuad(nwL, swL, rS, rN, [-h / nlen, hx / nlen, 0], roofColor, TexId.ROOF_SLATE, 0, 2, 2);
    mb.addQuad(seL, neL, rN, rS, [h / nlen, hx / nlen, 0], roofColor, TexId.ROOF_SLATE, 0, 2, 2);
    mb.addTriangle(swL, seL, rS, gableColor, TexId.HOUSE_SIDING, 0, [0, 0, 1]);
    mb.addTriangle(neL, nwL, rN, gableColor, TexId.HOUSE_SIDING, 0, [0, 0, -1]);
    mb.addQuad(nwL, neL, seL, swL, [0, -1, 0], soffitColor, TexId.WOOD_GRAIN, 0, 2, 1);

    // Front portico bargeboards
    const slopeLen = Math.hypot(hx, h) + 1.2;
    const slopeAngle = Math.atan2(h, hx);
    mb.addOrientedBox(
      cx - hx * 0.5,
      baseY + h * 0.5,
      cz + hz + 0.2,
      slopeLen,
      1.3,
      1.3,
      0,
      slopeAngle,
      fasciaColor,
      TexId.WOOD_GRAIN,
      0
    );
    mb.addOrientedBox(
      cx + hx * 0.5,
      baseY + h * 0.5,
      cz + hz + 0.2,
      slopeLen,
      1.3,
      1.3,
      0,
      -slopeAngle,
      fasciaColor,
      TexId.WOOD_GRAIN,
      0
    );
    // Portico snow ridge & eave strips
    mb.addBeveledBox(cx, topY - 1.2, cz, 4.6, 2.0, d + 1.8, 0.7, snowWhite, TexId.SNOW, 0);
    mb.addBeveledBox(cx - hx + 0.4, baseY - 0.2, cz, 2.2, 1.2, d + 1.0, 0.4, snowWhite, TexId.SNOW, 0);
    mb.addBeveledBox(cx + hx - 0.4, baseY - 0.2, cz, 2.2, 1.2, d + 1.0, 0.4, snowWhite, TexId.SNOW, 0);
  }
}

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

  // Palette — Nordic/Hyrule timber-and-slate villa
  const stonePlinth = rgb(124, 128, 140);
  const stoneQuoin = rgb(146, 150, 162);
  const creamSiding = rgb(246, 222, 166);
  const gableCream = rgb(238, 212, 152);
  const trimWhite = rgb(248, 248, 252);
  const trimShade = rgb(228, 232, 240);
  const warmTimber = rgb(128, 82, 46);
  const darkTimber = rgb(86, 52, 28);
  const slateRoof = rgb(62, 74, 94);
  const greenShutter = rgb(44, 108, 68);
  const oakDoor = rgb(124, 64, 34);
  const brass = rgb(232, 188, 68);
  const snowWhite = rgb(246, 250, 255);

  // 1. Chiseled granite foundation plinth + water-table coping ledge
  mb.addBeveledBox(cx, baseY - 4, cz, w + 4.8, 6.2, d + 4.8, 0.85, stonePlinth, TexId.STONE_FLOOR, 0);
  mb.addBox(cx, baseY + 1.6, cz, w + 2.4, 0.9, d + 2.4, stoneQuoin, TexId.STONE_FLOOR, 0);

  // 2. Main two-story cream-gold Swedish wooden facade
  const wallH = MAIN_HOUSE_WALL_HEIGHT; // 34
  mb.addBox(cx, baseY + 2, cz, w, wallH, d, creamSiding, TexId.HOUSE_SIDING, 0);

  // 3. Mid-story architectural belt course & upper cornice frieze
  mb.addBeveledBox(cx, baseY + 17.8, cz, w + 2.2, 1.8, d + 2.2, 0.45, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, baseY + 17.1, cz, w + 1.4, 0.8, d + 1.4, warmTimber, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, baseY + wallH + 0.2, cz, w + 2.8, 2.0, d + 2.8, 0.5, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, baseY + wallH - 0.5, cz, w + 1.8, 0.9, d + 1.8, trimShade, TexId.WOOD_GRAIN, 0);

  // 4. Sculpted beveled corner pilasters with bases, capitals, and stone quoins
  for (const [tx, tz] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    // Stone corner quoin block at plinth
    mb.addBeveledBox(tx, baseY - 2.0, tz, 6.0, 4.4, 6.0, 0.5, stoneQuoin, TexId.STONE_FLOOR, 0);
    // Pilaster base
    mb.addBeveledBox(tx, baseY + 2.0, tz, 5.4, 2.2, 5.4, 0.4, trimShade, TexId.WOOD_GRAIN, 0);
    // Main beveled pilaster shaft
    mb.addBeveledBox(tx, baseY + 4.0, tz, 4.6, wallH - 3.6, 4.6, 0.5, trimWhite, TexId.WOOD_GRAIN, 0);
    // Pilaster capital
    mb.addBeveledBox(tx, baseY + wallH - 0.8, tz, 5.6, 2.2, 5.6, 0.4, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // Intermediate vertical timber pilasters framing bays on South & North walls
  for (const bx of [x0 + 58, x1 - 58]) {
    mb.addBox(bx, baseY + 2.0, z1 + 0.4, 2.4, wallH, 1.4, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(bx, baseY + 2.0, z0 - 0.4, 2.4, wallH, 1.4, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // 5. Pitched slate gable roof with carved eaves, rafters, bargeboards, and snow drifts
  const roofBaseY = baseY + 2 + wallH;
  addVillaGableRoof(mb, cx, roofBaseY, cz, w + 8, 16, d + 8, true, slateRoof, gableCream, warmTimber, true);

  // 6. Detailed Red Brick Chimney at ROOF_CHIMNEY_BOUNDS (x: 120..136, z: 58..76)
  const roofWalkY = baseY + MAIN_HOUSE_ROOF_WALK_HEIGHT;
  const chimX = ROOF_CHIMNEY_BOUNDS.x + ROOF_CHIMNEY_BOUNDS.width * 0.5;
  const chimZ = ROOF_CHIMNEY_BOUNDS.y + ROOF_CHIMNEY_BOUNDS.height * 0.5;
  // Dark metal roof flashing collar
  mb.addBeveledBox(chimX, roofWalkY - 1.2, chimZ, 18.2, 2.0, 18.2, 0.5, rgb(52, 56, 66), TexId.METAL_BRUSHED, 0);
  // Main brick shaft
  mb.addBox(chimX, roofWalkY, chimZ, 16, 17, 16, rgb(188, 62, 48), TexId.BRICK_RED, 0);
  // Corbeled brick necking band
  mb.addBeveledBox(chimX, roofWalkY + 14.8, chimZ, 17.4, 1.8, 17.4, 0.4, rgb(164, 52, 40), TexId.BRICK_RED, 0);
  // Snow-capped stone chimney crown
  mb.addBeveledBox(chimX, roofWalkY + 16.6, chimZ, 19.2, 2.8, 19.2, 0.65, snowWhite, TexId.SNOW, 0);
  // Dark recessed flue top
  mb.addBox(chimX, roofWalkY + 19.1, chimZ, 11.4, 1.0, 11.4, rgb(24, 20, 24), TexId.SOLID, 0);
  // Dual terracotta chimney flue pots with collared rims
  for (const fx of [chimX - 3.0, chimX + 3.0]) {
    mb.addCylinder(fx, roofWalkY + 19.1, chimZ, 2.1, 1.75, 3.4, 10, rgb(168, 70, 44), TexId.BRICK_RED, 0);
    mb.addCylinder(fx, roofWalkY + 22.1, chimZ, 2.25, 2.25, 0.7, 10, rgb(186, 84, 54), TexId.BRICK_RED, 0);
  }

  // Dead Rudolph the Red-Nosed Reindeer on the roof next to the chimney
  addRudolphCorpse3D(mb);

  // 7. Recessed Multi-Pane Shuttered Windows
  // South wall (exact cols 5.5 and 14.5, two stories)
  for (const winCol of [5.5, 14.5]) {
    const wx = (winCol + 0.5) * ts;
    addVillaWindow(mb, wx, baseY + 7.5, z1, 18, 9.5, 'S', greenShutter);
    addVillaWindow(mb, wx, baseY + 21.5, z1, 18, 9.5, 'S', greenShutter);
  }
  // North wall (2 windows per floor for complete 360-degree turnaround)
  for (const wx of [x0 + 48, x1 - 48]) {
    addVillaWindow(mb, wx, baseY + 7.5, z0, 18, 9.5, 'N', greenShutter);
    addVillaWindow(mb, wx, baseY + 21.5, z0, 18, 9.5, 'N', greenShutter);
  }
  // West & East walls (2 windows per floor)
  for (const wz of [cz - 26, cz + 26]) {
    addVillaWindow(mb, x0, baseY + 7.5, wz, 16, 9.5, 'W', greenShutter);
    addVillaWindow(mb, x0, baseY + 21.5, wz, 16, 9.5, 'W', greenShutter);
    addVillaWindow(mb, x1, baseY + 7.5, wz, 16, 9.5, 'E', greenShutter);
    addVillaWindow(mb, x1, baseY + 21.5, wz, 16, 9.5, 'E', greenShutter);
  }

  // 8. Ornate Recessed Center Veranda / Front Porch Portico (x: 144..192, z: 160)
  // Stone foundation under porch
  mb.addBeveledBox(168, baseY - 2.6, z1 + 5.5, 51, 3.0, 13.6, 0.5, stonePlinth, TexId.STONE_FLOOR, 0);
  // Warm timber porch deck
  mb.addBeveledBox(168, baseY + 0.2, z1 + 5.5, 50, 4.0, 13, 0.55, rgb(164, 114, 68), TexId.WOOD_FLOOR, 0);
  // Two-tier beveled granite porch steps & cheek walls
  mb.addBeveledBox(168, baseY - 0.6, z1 + 13.5, 22, 2.8, 4.8, 0.4, stoneQuoin, TexId.STONE_FLOOR, 0);
  mb.addBeveledBox(168, baseY - 1.4, z1 + 16.4, 24, 1.8, 3.2, 0.35, stonePlinth, TexId.STONE_FLOOR, 0);
  for (const sx of [168 - 11.8, 168 + 11.8]) {
    mb.addBeveledBox(sx, baseY - 1.0, z1 + 14.5, 2.2, 3.8, 6.2, 0.35, stonePlinth, TexId.STONE_FLOOR, 0);
  }

  // Classical porch columns with stepped bases, astragal collars, and capitals
  for (const colX of [146, 158, 178, 190]) {
    mb.addBox(colX, baseY + 4.2, z1 + 10.5, 4.2, 1.8, 4.2, trimShade, TexId.WOOD_GRAIN, 0);
    mb.addCylinder(colX, baseY + 5.9, z1 + 10.5, 1.65, 1.35, 16.6, 10, trimWhite, TexId.SOLID, 0);
    mb.addCylinder(colX, baseY + 21.8, z1 + 10.5, 1.7, 1.7, 0.65, 10, trimShade, TexId.SOLID, 0);
    mb.addBox(colX, baseY + 22.4, z1 + 10.5, 4.2, 1.7, 4.2, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // Porch balustrade rails & square balusters (front left, front right, and side returns)
  for (const railCx of [152, 184]) {
    mb.addBox(railCx, baseY + 8.6, z1 + 10.5, 11.6, 1.1, 1.6, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(railCx, baseY + 4.7, z1 + 10.5, 11.6, 0.8, 1.2, trimShade, TexId.WOOD_GRAIN, 0);
    for (let b = -2; b <= 2; b++) {
      mb.addBox(railCx + b * 2.1, baseY + 5.3, z1 + 10.5, 0.65, 3.4, 0.65, trimWhite, TexId.SOLID, 0);
    }
  }
  for (const sideX of [146, 190]) {
    mb.addBox(sideX, baseY + 8.6, z1 + 5.4, 1.5, 1.1, 9.6, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(sideX, baseY + 4.7, z1 + 5.4, 1.2, 0.8, 9.6, trimShade, TexId.WOOD_GRAIN, 0);
    for (let b = -2; b <= 2; b++) {
      mb.addBox(sideX, baseY + 5.3, z1 + 5.4 + b * 1.8, 0.65, 3.4, 0.65, trimWhite, TexId.SOLID, 0);
    }
  }

  // Porch entablature frieze beam & pitched slate portico pediment roof
  mb.addBeveledBox(168, baseY + 23.0, z1 + 10.5, 50, 1.5, 2.2, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  addVillaGableRoof(mb, 168, baseY + 24, z1 + 5.5, 54, 7.5, 15, false, slateRoof, creamSiding, warmTimber, false);
  // Decorative circular timber medallion in portico pediment
  mb.addCylinder(168, baseY + 26.8, z1 + 13.0, 2.2, 2.2, 0.6, 10, warmTimber, TexId.WOOD_GRAIN, 0);

  // Main Entrance Double Door (center porch, x = 168)
  mb.addBeveledBox(168, baseY + 4.2, z1 + 0.5, 29.0, 19.6, 1.6, 0.35, trimWhite, TexId.WOOD_GRAIN, 0);
  // Transom window glow strip above double doors
  mb.addBox(168, baseY + 20.4, z1 + 0.85, 24.4, 2.2, 0.8, rgb(255, 232, 146), TexId.WINDOW_GLOW, 0);
  // Left & Right paneled oak door leaves
  for (const side of [-1, 1] as const) {
    const dx = 168 + side * 6.4;
    mb.addBeveledBox(dx, baseY + 4.2, z1 + 0.9, 12.0, 15.8, 1.5, 0.4, oakDoor, TexId.WOOD_GRAIN, 0);
    // Raised upper & lower door panels
    mb.addBeveledBox(dx, baseY + 12.6, z1 + 1.55, 8.0, 5.4, 0.55, 0.2, lightenColor(oakDoor, 0.05), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(dx, baseY + 5.8, z1 + 1.55, 8.0, 5.0, 0.55, 0.2, lightenColor(oakDoor, 0.05), TexId.WOOD_GRAIN, 0);
    // Brass kickplate
    mb.addBox(dx, baseY + 4.3, z1 + 1.65, 10.4, 1.1, 0.25, brass, TexId.METAL_BRUSHED, 0);
  }
  // Center astragal seam
  mb.addBox(168, baseY + 4.2, z1 + 1.1, 0.7, 15.8, 1.6, darkTimber, TexId.SOLID, 0);
  // Brass double-door handles
  mb.addSphere(168 - 1.9, baseY + 11.8, z1 + 2.0, 0.65, 1.05, 0.55, 5, 6, brass, TexId.METAL_BRUSHED, 0);
  mb.addSphere(168 + 1.9, baseY + 11.8, z1 + 2.0, 0.65, 1.05, 0.55, 5, 6, brass, TexId.METAL_BRUSHED, 0);

  // Hanging brass porch lanterns
  for (const lx of [146, 190]) {
    addCoachLantern(mb, lx, baseY + 16.4, z1 + 11.6);
  }

  // 9. Festive Fairy Lights & Crystalline Icicles along Main Villa eaves & porch
  addFairyLightGarland3D(mb, x0 - 2, baseY + wallH + 1.2, z1 + 4.4, x1 + 2, baseY + wallH + 1.2, z1 + 4.4, 16, 1.4);
  addIcicleRow3D(mb, x0, baseY + wallH + 1.2, z1 + 4.2, x1, baseY + wallH + 1.2, z1 + 4.2, 16);
  addFairyLightGarland3D(mb, 142, baseY + 23.6, z1 + 12.5, 194, baseY + 23.6, z1 + 12.5, 8, 0.9);

  // 10. Front Entrance Door at col 13, row 9 (x: 216, z: 160) with Canopy, Wreath & Coach Lanterns
  const doorX = 13.5 * ts; // 216
  // Stone stoop step
  mb.addBeveledBox(doorX, baseY - 0.6, z1 + 2.8, 17.5, 2.6, 5.2, 0.4, stoneQuoin, TexId.STONE_FLOOR, 0);
  // Molded white architrave & oak door
  mb.addBeveledBox(doorX, baseY + 2.0, z1 + 0.45, 15.6, 19.8, 1.5, 0.35, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(doorX, baseY + 2.0, z1 + 0.85, 12.5, 18.0, 1.5, 0.45, oakDoor, TexId.WOOD_GRAIN, 0);
  // Raised oak door panels & brass knob
  mb.addBeveledBox(doorX, baseY + 11.4, z1 + 1.5, 8.6, 6.2, 0.5, 0.2, lightenColor(oakDoor, 0.05), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(doorX, baseY + 3.8, z1 + 1.5, 8.6, 5.8, 0.5, 0.2, lightenColor(oakDoor, 0.05), TexId.WOOD_GRAIN, 0);
  mb.addSphere(doorX + 4.6, baseY + 10.4, z1 + 2.0, 0.6, 0.6, 0.6, 5, 6, brass, TexId.METAL_BRUSHED, 0);
  // Protective snow-capped timber door hood with corbel brackets
  mb.addBeveledBox(doorX, baseY + 21.8, z1 + 2.4, 18.0, 1.5, 5.2, 0.35, warmTimber, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(doorX, baseY + 23.2, z1 + 2.5, 18.2, 1.2, 5.4, 0.45, snowWhite, TexId.SNOW, 0);
  for (const side of [-1, 1] as const) {
    mb.addBox(doorX + side * 7.6, baseY + 19.6, z1 + 2.0, 1.3, 2.4, 3.6, warmTimber, TexId.WOOD_GRAIN, 0);
  }
  // 3D Torus Holly Wreath + Red Ribbon Bow + Berry Accents on front door
  mb.addTorus(doorX, baseY + 13.8, z1 + 2.05, 2.6, 0.95, 12, 6, 'z', rgb(34, 128, 54), TexId.PINE_FOLIAGE, 0);
  mb.addSphere(doorX, baseY + 16.2, z1 + 2.55, 1.15, 0.85, 0.7, 5, 6, rgb(224, 36, 42), TexId.SOLID, 0);
  for (const ang of [0.4, 2.2, 3.8, 5.4]) {
    mb.addSphere(
      doorX + Math.cos(ang) * 2.5,
      baseY + 13.8 + Math.sin(ang) * 2.5,
      z1 + 2.75,
      0.38,
      0.38,
      0.38,
      4,
      5,
      rgb(228, 34, 42),
      TexId.SOLID,
      0
    );
  }
  // Wall-mounted brass coach lanterns flanking the front door
  addCoachLantern(mb, doorX - 9.5, baseY + 14.5, z1 + 2.2, z1);
  addCoachLantern(mb, doorX + 9.5, baseY + 14.5, z1 + 2.2, z1);
}
