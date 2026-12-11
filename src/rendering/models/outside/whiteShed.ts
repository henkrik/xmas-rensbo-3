import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addIcicleRow3D } from './festiveDecor';

type WallFacing = 'S' | 'N' | 'E' | 'W';

/**
 * Small frosted multi-pane Nordic shed window with white timber casing,
 * 3D mullions, stone sill, timber lintel, and snow cap.
 */
function addShedWindow(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  facing: WallFacing
): void {
  const trimWhite = rgb(246, 248, 252);
  const stoneSill = rgb(146, 152, 162);
  const frostedGlass = rgb(188, 218, 238);
  const snowWhite = rgb(246, 250, 255);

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

  // Recessed frosted glass pane
  placeBox(0, 0.4, 0.25, w - 1.2, h - 0.8, 0.6, frostedGlass, TexId.WINDOW_GLOW);

  // Outer timber casing
  const frameT = 0.95;
  placeBox(-w * 0.5 + frameT * 0.5, 0, 0.65, frameT, h, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(w * 0.5 - frameT * 0.5, 0, 0.65, frameT, h, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h - frameT, 0.65, w, frameT, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, 0, 0.65, w, frameT * 0.85, 1.2, trimWhite, TexId.WOOD_GRAIN);

  // 3D Mullions
  const innerW = w - frameT * 2;
  const innerH = h - frameT * 1.85;
  placeBox(0, frameT * 0.8, 0.72, 0.5, innerH, 0.48, trimWhite, TexId.SOLID);
  placeBox(0, h * 0.52, 0.72, innerW, 0.5, 0.48, trimWhite, TexId.SOLID);

  // Stone sill, timber header lintel & snow cap
  placeBox(0, -0.95, 1.0, w + 2.4, 1.05, 2.0, stoneSill, TexId.STONE_FLOOR);
  placeBox(0, h - 0.1, 0.95, w + 2.6, 1.15, 1.9, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h + 1.0, 1.05, w + 2.2, 0.85, 1.7, snowWhite, TexId.SNOW);
}

/**
 * Pitched slate gable roof for the Nordic white timber shed with flush fascia,
 * angled bargeboards, exposed rafter tails, gable collar tie, and snow drifts.
 */
function addShedGableRoof(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  roofColor: Color4,
  gableColor: Color4,
  trimWhite: Color4
): void {
  const hx = w * 0.5;
  const hz = d * 0.5;
  const topY = baseY + h;
  const snowWhite = rgb(246, 250, 255);
  const snowShade = rgb(232, 240, 250);
  const soffitColor = darkenColor(gableColor, 0.82);

  const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
  const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
  const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
  const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
  const rW: [number, number, number] = [cx - hx, topY, cz];
  const rE: [number, number, number] = [cx + hx, topY, cz];

  const nlen = Math.hypot(h, hz) || 1;
  // South & North slate roof slopes
  mb.addQuad(swL, seL, rE, rW, [0, hz / nlen, h / nlen], roofColor, TexId.ROOF_SLATE, 0, 4, 2);
  mb.addQuad(neL, nwL, rW, rE, [0, hz / nlen, -h / nlen], roofColor, TexId.ROOF_SLATE, 0, 4, 2);
  // West & East gable triangles
  mb.addTriangle(nwL, swL, rW, gableColor, TexId.HOUSE_SIDING, 0, [-1, 0, 0]);
  mb.addTriangle(seL, neL, rE, gableColor, TexId.HOUSE_SIDING, 0, [1, 0, 0]);
  // Under-eave soffit
  mb.addQuad(nwL, neL, seL, swL, [0, -1, 0], soffitColor, TexId.WOOD_GRAIN, 0, 3, 2);

  // Flush fascia boards along South & North eaves
  mb.addBox(cx, baseY - 0.9, cz + hz - 0.45, w + 0.5, 1.3, 0.95, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, baseY - 0.9, cz - hz + 0.45, w + 0.5, 1.3, 0.95, trimWhite, TexId.WOOD_GRAIN, 0);

  // Exposed carved rafter tails under South & North eaves
  const rafterCount = 8;
  for (let i = 0; i < rafterCount; i++) {
    const rx = cx - hx + 5.5 + (i / (rafterCount - 1)) * (w - 11);
    mb.addBox(rx, baseY - 1.3, cz + hz - 1.8, 1.1, 1.2, 3.8, soffitColor, TexId.WOOD_GRAIN, 0);
    mb.addBox(rx, baseY - 1.3, cz - hz + 1.8, 1.1, 1.2, 3.8, soffitColor, TexId.WOOD_GRAIN, 0);
  }

  // Flush angled bargeboards & decorative gable trim on West & East ends
  const slopeLen = Math.hypot(hz, h) + 1.4;
  const slopeAngle = Math.atan2(h, hz);
  for (const side of [-1, 1] as const) {
    const gx = cx + side * (hx - 0.25);
    mb.addOrientedBox(
      gx,
      baseY + h * 0.5,
      cz + hz * 0.5,
      slopeLen,
      1.45,
      1.35,
      Math.PI * 0.5,
      -slopeAngle,
      trimWhite,
      TexId.WOOD_GRAIN,
      0
    );
    mb.addOrientedBox(
      gx,
      baseY + h * 0.5,
      cz - hz * 0.5,
      slopeLen,
      1.45,
      1.35,
      Math.PI * 0.5,
      slopeAngle,
      trimWhite,
      TexId.WOOD_GRAIN,
      0
    );
    // Gable king post & horizontal collar tie
    mb.addBox(gx + side * 0.3, baseY + 0.8, cz, 0.9, h - 1.2, 1.2, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(gx + side * 0.3, baseY + h * 0.4, cz, 0.9, 1.15, d * 0.48, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // Sculpted snow ridge cap & eave snow drifts
  mb.addBeveledBox(cx, topY - 1.2, cz, w + 1.8, 2.1, 4.6, 0.75, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz + hz - 0.35, w + 1.2, 1.3, 2.5, 0.45, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz - hz + 0.35, w + 1.2, 1.3, 2.5, 0.45, snowShade, TexId.SNOW, 0);
  for (let i = 0; i < 3; i++) {
    const sx = cx - hx + 16 + (i / 2) * (w - 32);
    mb.addBeveledBox(sx, baseY + 0.4, cz + hz - 1.8, 16 + (i % 2) * 4, 1.2, 3.4, 0.45, snowWhite, TexId.SNOW, 0);
  }
}

export function addWhiteShed3D(mb: MeshBuilder, ts: number): void {
  const cx = 27.5 * ts; // 440
  const cz = 18 * ts; // 288
  const w = 5 * ts; // 80
  const d = 4 * ts; // 64
  const baseY = getTerrainHeight(cx, cz, 'level-outside');

  const stonePlinth = rgb(114, 118, 126);
  const stoneQuoin = rgb(138, 142, 152);
  const wallWhite = rgb(238, 240, 246);
  const gableWhite = rgb(224, 228, 236);
  const trimWhite = rgb(248, 248, 252);
  const trimShade = rgb(220, 224, 234);
  const slateRoof = rgb(64, 72, 86);
  const barnRed = rgb(206, 40, 40);
  const barnRedDark = rgb(164, 28, 30);
  const darkIron = rgb(44, 46, 54);
  const snowWhite = rgb(246, 250, 255);

  const x0 = cx - w * 0.5;
  const x1 = cx + w * 0.5;
  const z0 = cz - d * 0.5;
  const z1 = cz + d * 0.5;

  // 1. Stone foundation plinth + coping ledge
  mb.addBeveledBox(cx, baseY - 2, cz, w + 2.8, 3.4, d + 2.8, 0.55, stonePlinth, TexId.STONE_FLOOR, 0);
  mb.addBox(cx, baseY + 0.85, cz, w + 1.4, 0.65, d + 1.4, stoneQuoin, TexId.STONE_FLOOR, 0);

  // 2. Main white Nordic timber shed body
  mb.addBox(cx, baseY + 1, cz, w, 18.5, d, wallWhite, TexId.HOUSE_SIDING, 0);

  // 3. Upper cornice frieze & beveled corner trim pilasters
  mb.addBeveledBox(cx, baseY + 18.7, cz, w + 1.8, 1.3, d + 1.8, 0.35, trimWhite, TexId.WOOD_GRAIN, 0);
  for (const [tx, tz] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    mb.addBeveledBox(tx, baseY - 1.2, tz, 4.4, 2.6, 4.4, 0.35, stoneQuoin, TexId.STONE_FLOOR, 0);
    mb.addBeveledBox(tx, baseY + 1.0, tz, 3.8, 1.6, 3.8, 0.3, trimShade, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(tx, baseY + 2.4, tz, 3.2, 16.2, 3.2, 0.35, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(tx, baseY + 18.2, tz, 4.0, 1.5, 4.0, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // 4. Snow-dusted slate gable roof with flush fascia, bargeboards, rafters & icicles
  addShedGableRoof(mb, cx, baseY + 19.5, cz, w + 6, 10.5, d + 6, slateRoof, gableWhite, trimWhite);
  addIcicleRow3D(mb, x0 - 1.5, baseY + 19.3, z1 + 3.0, x1 + 1.5, baseY + 19.3, z1 + 3.0, 9);

  // 5. Double red barn doors with white frame, X cross-bracing, iron strap hinges & latch
  const doorZ = z1 + 0.5;
  // Stone threshold step
  mb.addBeveledBox(cx, baseY - 0.3, z1 + 2.6, 29, 1.8, 4.4, 0.35, stoneQuoin, TexId.STONE_FLOOR, 0);
  // White outer door architrave & snow-capped header lintel
  mb.addBeveledBox(cx, baseY + 1.0, z1 + 0.3, 28.4, 16.8, 1.3, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, baseY + 17.5, z1 + 1.3, 30.2, 1.2, 2.8, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, baseY + 18.6, z1 + 1.4, 30.0, 0.9, 2.6, 0.35, snowWhite, TexId.SNOW, 0);
  // Recessed red barn door leaves (left & right)
  for (const side of [-1, 1] as const) {
    const dx = cx + side * 6.5;
    mb.addBeveledBox(dx, baseY + 1.0, doorZ, 12.6, 15.5, 1.3, 0.3, barnRed, TexId.WOOD_GRAIN, 0);
    // Horizontal top/mid/bottom rails
    mb.addBox(dx, baseY + 15.2, doorZ + 0.55, 11.8, 1.1, 0.45, barnRedDark, TexId.WOOD_GRAIN, 0);
    mb.addBox(dx, baseY + 1.4, doorZ + 0.55, 11.8, 1.1, 0.45, barnRedDark, TexId.WOOD_GRAIN, 0);
  }
  // White center astragal seam & X cross-bracing
  mb.addBox(cx, baseY + 1.0, doorZ + 0.4, 1.2, 15.5, 1.1, trimWhite, TexId.SOLID, 0);
  mb.addOrientedBox(cx - 6.5, baseY + 8.6, doorZ + 0.55, 1.05, 13.6, 0.7, 0, 0.62, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addOrientedBox(cx + 6.5, baseY + 8.6, doorZ + 0.55, 1.05, 13.6, 0.7, 0, -0.62, trimWhite, TexId.WOOD_GRAIN, 0);
  // Wrought-iron strap hinges (2 per door leaf)
  for (const side of [-1, 1] as const) {
    const hx = cx + side * 11.2;
    for (const hy of [baseY + 4.0, baseY + 13.4]) {
      mb.addBox(hx - side * 1.4, hy, doorZ + 0.72, 4.6, 0.9, 0.35, darkIron, TexId.METAL_BRUSHED, 0);
      mb.addCylinder(hx + side * 1.1, hy - 0.5, doorZ + 0.72, 0.42, 0.42, 1.9, 6, darkIron, TexId.METAL_BRUSHED, 0);
    }
  }
  // Iron ring latch & handle at center
  mb.addBox(cx - 1.5, baseY + 8.4, doorZ + 0.75, 0.9, 2.4, 0.35, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addTorus(cx - 1.5, baseY + 8.8, doorZ + 1.1, 0.75, 0.22, 8, 5, 'z', darkIron, TexId.METAL_BRUSHED, 0);

  // Small iron barn gooseneck light above the double doors
  mb.addBox(cx, baseY + 18.0, z1 + 1.8, 0.45, 0.45, 2.2, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addCylinder(cx, baseY + 17.5, z1 + 2.8, 1.5, 0.5, 0.85, 8, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addSphere(cx, baseY + 17.2, z1 + 2.8, 0.65, 0.65, 0.65, 5, 6, rgb(255, 226, 136), TexId.EMISSIVE_GLOW, 0);

  // 6. Small frosted windows on West, East, and North walls
  addShedWindow(mb, x0, baseY + 7.2, cz, 10.5, 7.5, 'W');
  addShedWindow(mb, x1, baseY + 7.2, cz, 10.5, 7.5, 'E');
  addShedWindow(mb, cx, baseY + 7.2, z0, 11.5, 7.5, 'N');
}
