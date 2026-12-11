import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addFairyLightGarland3D, addIcicleRow3D } from './festiveDecor';

type WallFacing = 'S' | 'N' | 'E' | 'W';

/**
 * Recessed multi-pane glowing cottage window with timber casing, 3D mullions,
 * stone sill, timber lintel, snow cap, and optional louvered shutters.
 */
function addCottageWindow(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  facing: WallFacing,
  shutterColor: Color4,
  withShutters: boolean
): void {
  const trimWhite = rgb(244, 242, 238);
  const stoneSill = rgb(148, 152, 162);
  const glowColor = rgb(255, 228, 138);
  const snowColor = rgb(246, 250, 255);
  const shutterDark = darkenColor(shutterColor, 0.76);

  const isZWall = facing === 'S' || facing === 'N';
  const dir = facing === 'S' || facing === 'E' ? 1 : -1;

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

  // Recessed warm glowing glass pane
  placeBox(0, 0.4, 0.25, w - 1.2, h - 0.8, 0.65, glowColor, TexId.WINDOW_GLOW);

  // Outer timber casing
  const frameT = 1.0;
  placeBox(-w * 0.5 + frameT * 0.5, 0, 0.65, frameT, h, 1.25, trimWhite, TexId.WOOD_GRAIN);
  placeBox(w * 0.5 - frameT * 0.5, 0, 0.65, frameT, h, 1.25, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h - frameT, 0.65, w, frameT, 1.25, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, 0, 0.65, w, frameT * 0.85, 1.25, trimWhite, TexId.WOOD_GRAIN);

  // 3D Mullions
  const innerW = w - frameT * 2;
  const innerH = h - frameT * 1.85;
  placeBox(0, frameT * 0.8, 0.72, 0.55, innerH, 0.5, trimWhite, TexId.SOLID);
  placeBox(0, h * 0.52, 0.72, innerW, 0.55, 0.5, trimWhite, TexId.SOLID);

  // Stone sill, timber header lintel & snow cap
  placeBox(0, -1.0, 1.05, w + 2.6, 1.15, 2.2, stoneSill, TexId.STONE_FLOOR);
  placeBox(0, h - 0.1, 1.0, w + 2.8, 1.25, 2.0, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h + 1.1, 1.1, w + 2.4, 0.9, 1.8, snowColor, TexId.SNOW);

  if (withShutters) {
    const sw = Math.max(2.4, w * 0.24);
    for (const side of [-1, 1] as const) {
      const su = side * (w * 0.5 + sw * 0.55);
      placeBox(su, 0.1, 0.72, sw, h - 0.2, 1.0, shutterColor, TexId.WOOD_GRAIN);
      placeBox(su, h * 0.32, 1.12, sw * 0.72, 0.5, 0.4, shutterDark, TexId.WOOD_GRAIN);
      placeBox(su, h * 0.66, 1.12, sw * 0.72, 0.5, 0.4, shutterDark, TexId.WOOD_GRAIN);
    }
  }
}

/**
 * Wall-mounted brass cottage lantern with warm emissive core.
 */
function addCottageLantern(mb: MeshBuilder, x: number, y: number, z: number, mountWallZ: number): void {
  const brass = rgb(212, 168, 62);
  const darkIron = rgb(44, 46, 52);
  const glow = rgb(255, 226, 124);

  const dz = z - mountWallZ;
  mb.addBox(x, y + 0.9, mountWallZ + dz * 0.5, 0.45, 0.45, Math.abs(dz) + 0.3, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addBox(x, y + 0.4, mountWallZ + 0.15, 1.0, 1.9, 0.35, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addCylinder(x, y + 1.15, z, 1.2, 0.38, 0.95, 6, brass, TexId.METAL_BRUSHED, 0);
  mb.addSphere(x, y + 0.15, z, 0.95, 1.2, 0.95, 5, 6, glow, TexId.EMISSIVE_GLOW, 0);
  mb.addCylinder(x, y - 1.25, z, 0.48, 0.92, 0.5, 6, brass, TexId.METAL_BRUSHED, 0);
}

/**
 * Pitched slate gable roof for Nordic log cottages with flush bargeboards,
 * carved rafter tails, gable king post & collar tie, and sculpted snow drifts.
 */
function addCottageGableRoof(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  roofColor: Color4,
  gableColor: Color4,
  timberColor: Color4
): void {
  const hx = w * 0.5;
  const hz = d * 0.5;
  const topY = baseY + h;
  const snowWhite = rgb(246, 250, 255);
  const snowShade = rgb(232, 240, 250);
  const soffitColor = darkenColor(timberColor, 0.72);
  const fasciaColor = darkenColor(timberColor, 0.85);

  const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
  const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
  const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
  const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
  const rW: [number, number, number] = [cx - hx, topY, cz];
  const rE: [number, number, number] = [cx + hx, topY, cz];

  const nlen = Math.hypot(h, hz) || 1;
  // South & North slate roof slopes
  mb.addQuad(swL, seL, rE, rW, [0, hz / nlen, h / nlen], roofColor, TexId.ROOF_SLATE, 0, 3, 2);
  mb.addQuad(neL, nwL, rW, rE, [0, hz / nlen, -h / nlen], roofColor, TexId.ROOF_SLATE, 0, 3, 2);
  // West & East gable triangles
  mb.addTriangle(nwL, swL, rW, gableColor, TexId.LOG_WALL, 0, [-1, 0, 0]);
  mb.addTriangle(seL, neL, rE, gableColor, TexId.LOG_WALL, 0, [1, 0, 0]);
  // Under-eave soffit
  mb.addQuad(nwL, neL, seL, swL, [0, -1, 0], soffitColor, TexId.WOOD_GRAIN, 0, 2, 2);

  // Eave fascia boards
  mb.addBox(cx, baseY - 0.9, cz + hz - 0.45, w + 0.5, 1.3, 0.95, fasciaColor, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, baseY - 0.9, cz - hz + 0.45, w + 0.5, 1.3, 0.95, fasciaColor, TexId.WOOD_GRAIN, 0);

  // Exposed carved rafter tails along South & North eaves
  const rafterCount = 7;
  for (let i = 0; i < rafterCount; i++) {
    const rx = cx - hx + 5.5 + (i / (rafterCount - 1)) * (w - 11);
    mb.addBox(rx, baseY - 1.35, cz + hz - 1.9, 1.15, 1.25, 4.0, timberColor, TexId.WOOD_GRAIN, 0);
    mb.addBox(rx, baseY - 1.35, cz - hz + 1.9, 1.15, 1.25, 4.0, timberColor, TexId.WOOD_GRAIN, 0);
  }

  // Flush angled bargeboards & gable timber trusswork on West & East ends
  const slopeLen = Math.hypot(hz, h) + 1.4;
  const slopeAngle = Math.atan2(h, hz);
  for (const side of [-1, 1] as const) {
    const gx = cx + side * (hx - 0.25);
    mb.addOrientedBox(
      gx,
      baseY + h * 0.5,
      cz + hz * 0.5,
      slopeLen,
      1.5,
      1.4,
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
      1.5,
      1.4,
      Math.PI * 0.5,
      slopeAngle,
      fasciaColor,
      TexId.WOOD_GRAIN,
      0
    );
    // Decorative gable king post & collar tie
    mb.addBox(gx + side * 0.35, baseY + 0.8, cz, 0.95, h - 1.2, 1.3, timberColor, TexId.WOOD_GRAIN, 0);
    mb.addBox(gx + side * 0.35, baseY + h * 0.38, cz, 0.95, 1.3, d * 0.52, timberColor, TexId.WOOD_GRAIN, 0);
    // Carved ridge finial
    mb.addCylinder(gx + side * 0.45, topY - 1.2, cz, 0.75, 0.22, 4.0, 6, fasciaColor, TexId.WOOD_GRAIN, 0);
  }

  // Sculpted snow ridge cap & eave snow drifts
  mb.addBeveledBox(cx, topY - 1.3, cz, w + 1.8, 2.2, 4.8, 0.8, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz + hz - 0.35, w + 1.2, 1.35, 2.6, 0.45, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz - hz + 0.35, w + 1.2, 1.35, 2.6, 0.45, snowShade, TexId.SNOW, 0);
  for (let i = 0; i < 3; i++) {
    const sx = cx - hx + 14 + (i / 2) * (w - 28);
    mb.addBeveledBox(sx, baseY + 0.45, cz + hz - 1.9, 15 + (i % 2) * 4, 1.25, 3.6, 0.45, snowWhite, TexId.SNOW, 0);
  }
}

export function addGuestCottages3D(mb: MeshBuilder, ts: number): void {
  const stonePlinth = rgb(118, 122, 132);
  const stoneQuoin = rgb(142, 146, 156);
  const slateRoof = rgb(58, 68, 86);
  const snowWhite = rgb(246, 250, 255);
  const doorOak = rgb(112, 62, 32);
  const trimCream = rgb(244, 240, 232);
  const brass = rgb(228, 184, 66);

  for (const [stugaCol, wallColor, gableColor, shutterColor] of [
    [21, rgb(172, 106, 58), rgb(156, 94, 48), rgb(186, 44, 42)],
    [27, rgb(164, 98, 52), rgb(148, 88, 44), rgb(46, 108, 68)],
  ] as const) {
    const cx = stugaCol * ts;
    const cz = 7 * ts;
    const w = 4 * ts; // 64
    const d = 4 * ts; // 64
    const baseY = getTerrainHeight(cx, cz, 'level-outside');
    const darkTimber = darkenColor(gableColor, 0.72);
    const logEndColor = lightenColor(wallColor, 0.08);

    // 1. Beveled granite foundation plinth + water-table coping
    mb.addBeveledBox(cx, baseY - 3, cz, w + 3.6, 4.4, d + 3.6, 0.65, stonePlinth, TexId.STONE_FLOOR, 0);
    mb.addBox(cx, baseY + 0.9, cz, w + 1.8, 0.7, d + 1.8, stoneQuoin, TexId.STONE_FLOOR, 0);

    // 2. Main warm Nordic log body
    mb.addBox(cx, baseY + 1, cz, w, 20, d, wallColor, TexId.LOG_WALL, 0);

    // 3. Authentic Swedish protruding notched log corners ("knuttimring")
    // Alternating beveled log-end notches stacked vertically at all 4 corners
    for (const [kx, kz] of [
      [cx - w * 0.5, cz - d * 0.5],
      [cx + w * 0.5, cz - d * 0.5],
      [cx - w * 0.5, cz + d * 0.5],
      [cx + w * 0.5, cz + d * 0.5],
    ]) {
      // Corner stone foundation block
      mb.addBeveledBox(kx, baseY - 1.5, kz, 5.8, 2.8, 5.8, 0.4, stoneQuoin, TexId.STONE_FLOOR, 0);
      // 5 alternating protruding notched log courses
      for (let tier = 0; tier < 5; tier++) {
        const ty = baseY + 1.4 + tier * 3.9;
        const alongX = tier % 2 === 0;
        mb.addBeveledBox(
          kx,
          ty,
          kz,
          alongX ? 6.4 : 4.6,
          3.4,
          alongX ? 4.6 : 6.4,
          0.45,
          alongX ? gableColor : logEndColor,
          TexId.LOG_WALL,
          0
        );
      }
    }

    // 4. Pitched slate gable roof with flush bargeboards, rafters & snow drifts
    addCottageGableRoof(mb, cx, baseY + 21, cz, w + 7, 12, d + 7, slateRoof, gableColor, darkTimber);
    addFairyLightGarland3D(mb, cx - w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.6, cx + w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.6, 10, 1.0);
    addIcicleRow3D(mb, cx - w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.4, cx + w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.4, 8);

    // 5. Detailed stuga brick chimney with roof flashing, corbeled neck, snow crown & flue pot
    const chimX = cx + 12;
    const chimZ = cz - 8;
    mb.addBeveledBox(chimX, baseY + 25.4, chimZ, 8.4, 1.4, 8.4, 0.35, rgb(52, 56, 66), TexId.METAL_BRUSHED, 0);
    mb.addBox(chimX, baseY + 26, chimZ, 7, 9, 7, rgb(182, 60, 46), TexId.BRICK_RED, 0);
    mb.addBeveledBox(chimX, baseY + 33.4, chimZ, 7.8, 1.2, 7.8, 0.3, rgb(158, 48, 36), TexId.BRICK_RED, 0);
    mb.addBeveledBox(chimX, baseY + 34.5, chimZ, 8.6, 1.8, 8.6, 0.45, snowWhite, TexId.SNOW, 0);
    mb.addCylinder(chimX, baseY + 36.1, chimZ, 1.4, 1.15, 2.2, 8, rgb(164, 68, 44), TexId.BRICK_RED, 0);

    // 6. Paneled wooden entrance door, stone stoop, door hood & brass lantern (South wall, cx - 11)
    const frontZ = cz + d * 0.5;
    const doorX = cx - 11;
    // Stone stoop step + side cheek blocks
    mb.addBeveledBox(doorX, baseY - 0.2, frontZ + 3.5, 13.4, 2.2, 5.6, 0.4, stoneQuoin, TexId.STONE_FLOOR, 0);
    mb.addBeveledBox(doorX, baseY - 1.0, frontZ + 5.6, 14.6, 1.2, 2.2, 0.3, stonePlinth, TexId.STONE_FLOOR, 0);
    // Door architrave frame
    mb.addBeveledBox(doorX, baseY + 1.0, frontZ + 0.35, 12.6, 16.8, 1.3, 0.3, trimCream, TexId.WOOD_GRAIN, 0);
    // Main oak door leaf
    mb.addBeveledBox(doorX, baseY + 1.0, frontZ + 0.65, 10.5, 15.5, 1.4, 0.35, doorOak, TexId.WOOD_GRAIN, 0);
    // Raised upper & lower door panels + brass knob
    mb.addBeveledBox(doorX, baseY + 9.4, frontZ + 1.25, 7.0, 5.2, 0.45, 0.18, lightenColor(doorOak, 0.05), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(doorX, baseY + 2.6, frontZ + 1.25, 7.0, 5.0, 0.45, 0.18, lightenColor(doorOak, 0.05), TexId.WOOD_GRAIN, 0);
    mb.addSphere(doorX + 3.6, baseY + 8.6, frontZ + 1.65, 0.5, 0.5, 0.5, 5, 6, brass, TexId.METAL_BRUSHED, 0);
    // Snow-capped timber door hood with corbel brackets
    mb.addBeveledBox(doorX, baseY + 17.8, frontZ + 2.2, 14.8, 1.2, 4.4, 0.3, darkTimber, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(doorX, baseY + 18.9, frontZ + 2.3, 15.0, 1.0, 4.6, 0.4, snowWhite, TexId.SNOW, 0);
    for (const side of [-1, 1] as const) {
      mb.addBox(doorX + side * 6.2, baseY + 15.8, frontZ + 1.8, 1.1, 2.1, 3.0, darkTimber, TexId.WOOD_GRAIN, 0);
    }
    // Wall-mounted brass coach lantern beside door
    addCottageLantern(mb, doorX - 7.8, baseY + 12.2, frontZ + 1.9, frontZ);

    // 7. Recessed multi-pane glowing windows (South shuttered + West, East, North for 360° craft)
    addCottageWindow(mb, cx + 11, baseY + 7, frontZ, 12, 8.5, 'S', shutterColor, true);
    addCottageWindow(mb, cx, baseY + 7, cz - d * 0.5, 12, 8.5, 'N', shutterColor, false);
    addCottageWindow(mb, cx - w * 0.5, baseY + 7, cz, 11, 8.0, 'W', shutterColor, false);
    addCottageWindow(mb, cx + w * 0.5, baseY + 7, cz, 11, 8.0, 'E', shutterColor, false);
  }
}
