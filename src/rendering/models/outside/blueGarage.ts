import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addIcicleRow3D } from './festiveDecor';

type WallFacing = 'S' | 'N' | 'E' | 'W';

/**
 * Small multi-pane garage window with white timber casing, 3D mullions,
 * stone sill, timber lintel, and snow cap.
 */
function addGarageWindow(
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
  const glowGlass = rgb(210, 232, 248);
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

  placeBox(0, 0.4, 0.25, w - 1.2, h - 0.8, 0.6, glowGlass, TexId.WINDOW_GLOW);

  const frameT = 0.95;
  placeBox(-w * 0.5 + frameT * 0.5, 0, 0.65, frameT, h, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(w * 0.5 - frameT * 0.5, 0, 0.65, frameT, h, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h - frameT, 0.65, w, frameT, 1.2, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, 0, 0.65, w, frameT * 0.85, 1.2, trimWhite, TexId.WOOD_GRAIN);

  const innerW = w - frameT * 2;
  const innerH = h - frameT * 1.85;
  placeBox(0, frameT * 0.8, 0.72, 0.5, innerH, 0.48, trimWhite, TexId.SOLID);
  placeBox(0, h * 0.52, 0.72, innerW, 0.5, 0.48, trimWhite, TexId.SOLID);

  placeBox(0, -0.95, 1.0, w + 2.4, 1.05, 2.0, stoneSill, TexId.STONE_FLOOR);
  placeBox(0, h - 0.1, 0.95, w + 2.6, 1.15, 1.9, trimWhite, TexId.WOOD_GRAIN);
  placeBox(0, h + 1.0, 1.05, w + 2.2, 0.85, 1.7, snowWhite, TexId.SNOW);
}

/**
 * Wall-mounted brass/iron garage coach lantern.
 */
function addGarageLantern(mb: MeshBuilder, x: number, y: number, z: number, mountWallZ: number): void {
  const darkIron = rgb(44, 48, 56);
  const glow = rgb(255, 228, 134);

  const dz = z - mountWallZ;
  mb.addBox(x, y + 0.85, mountWallZ + dz * 0.5, 0.45, 0.45, Math.abs(dz) + 0.25, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addBox(x, y + 0.4, mountWallZ + 0.15, 1.0, 1.8, 0.35, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addCylinder(x, y + 1.1, z, 1.15, 0.38, 0.9, 6, darkIron, TexId.METAL_BRUSHED, 0);
  mb.addSphere(x, y + 0.15, z, 0.9, 1.15, 0.9, 5, 6, glow, TexId.EMISSIVE_GLOW, 0);
  mb.addCylinder(x, y - 1.15, z, 0.45, 0.85, 0.45, 6, darkIron, TexId.METAL_BRUSHED, 0);
}

/**
 * Pitched slate gable roof for the Nordic blue garage with flush fascia,
 * angled bargeboards, carved rafter tails, gable timber trusswork, and snow cap.
 */
function addGarageGableRoof(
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
  const soffitColor = darkenColor(gableColor, 0.72);

  const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
  const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
  const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
  const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
  const rW: [number, number, number] = [cx - hx, topY, cz];
  const rE: [number, number, number] = [cx + hx, topY, cz];

  const nlen = Math.hypot(h, hz) || 1;
  mb.addQuad(swL, seL, rE, rW, [0, hz / nlen, h / nlen], roofColor, TexId.ROOF_SLATE, 0, 5, 2.5);
  mb.addQuad(neL, nwL, rW, rE, [0, hz / nlen, -h / nlen], roofColor, TexId.ROOF_SLATE, 0, 5, 2.5);
  mb.addTriangle(nwL, swL, rW, gableColor, TexId.BLUE_SIDING, 0, [-1, 0, 0]);
  mb.addTriangle(seL, neL, rE, gableColor, TexId.BLUE_SIDING, 0, [1, 0, 0]);
  mb.addQuad(nwL, neL, seL, swL, [0, -1, 0], soffitColor, TexId.WOOD_GRAIN, 0, 3, 2);

  // Flush fascia boards
  mb.addBox(cx, baseY - 0.95, cz + hz - 0.45, w + 0.5, 1.35, 1.0, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, baseY - 0.95, cz - hz + 0.45, w + 0.5, 1.35, 1.0, trimWhite, TexId.WOOD_GRAIN, 0);

  // Exposed carved rafter tails
  const rafterCount = 9;
  for (let i = 0; i < rafterCount; i++) {
    const rx = cx - hx + 6 + (i / (rafterCount - 1)) * (w - 12);
    mb.addBox(rx, baseY - 1.35, cz + hz - 1.9, 1.15, 1.25, 4.0, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(rx, baseY - 1.35, cz - hz + 1.9, 1.15, 1.25, 4.0, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // Flush angled bargeboards & gable trusswork
  const slopeLen = Math.hypot(hz, h) + 1.5;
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
      trimWhite,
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
      trimWhite,
      TexId.WOOD_GRAIN,
      0
    );
    mb.addBox(gx + side * 0.35, baseY + 0.9, cz, 0.95, h - 1.3, 1.25, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBox(gx + side * 0.35, baseY + h * 0.4, cz, 0.95, 1.2, d * 0.5, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // Sculpted snow ridge cap & eave snow drifts
  mb.addBeveledBox(cx, topY - 1.3, cz, w + 2.0, 2.2, 5.0, 0.8, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz + hz - 0.35, w + 1.4, 1.35, 2.7, 0.45, snowWhite, TexId.SNOW, 0);
  mb.addBeveledBox(cx, baseY - 0.25, cz - hz + 0.35, w + 1.4, 1.35, 2.7, 0.45, snowShade, TexId.SNOW, 0);
  for (let i = 0; i < 4; i++) {
    const sx = cx - hx + 16 + (i / 3) * (w - 32);
    mb.addBeveledBox(sx, baseY + 0.45, cz + hz - 1.9, 16 + (i % 2) * 4, 1.25, 3.6, 0.45, snowWhite, TexId.SNOW, 0);
  }
}

/**
 * Recessed sectional overhead roll-up garage door with outer jambs, metal tracks,
 * 4 horizontal beveled panels, top row of 4 frosted windows, and handle.
 */
function addSectionalGarageDoor(mb: MeshBuilder, dx: number, baseY: number, wallZ: number): void {
  const doorW = 32;
  const doorH = 15.5;
  const trimWhite = rgb(246, 248, 252);
  const panelWhite = rgb(232, 238, 246);
  const seamDark = rgb(134, 144, 160);
  const trackMetal = rgb(72, 78, 88);
  const glassFrost = rgb(196, 224, 244);
  const snowWhite = rgb(246, 250, 255);

  // Outer white architrave jambs & snow-capped header lintel
  mb.addBox(dx - doorW * 0.5 - 0.9, baseY + 1.0, wallZ + 0.55, 1.8, doorH + 0.8, 1.4, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBox(dx + doorW * 0.5 + 0.9, baseY + 1.0, wallZ + 0.55, 1.8, doorH + 0.8, 1.4, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(dx, baseY + 1.0 + doorH, wallZ + 0.9, doorW + 4.2, 1.4, 2.2, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(dx, baseY + 2.3 + doorH, wallZ + 1.0, doorW + 4.0, 0.9, 2.0, 0.35, snowWhite, TexId.SNOW, 0);

  // Vertical side metal tracks / weatherstrips
  mb.addBox(dx - doorW * 0.5 + 0.3, baseY + 1.0, wallZ + 0.65, 0.6, doorH, 0.85, trackMetal, TexId.METAL_BRUSHED, 0);
  mb.addBox(dx + doorW * 0.5 - 0.3, baseY + 1.0, wallZ + 0.65, 0.6, doorH, 0.85, trackMetal, TexId.METAL_BRUSHED, 0);

  // Recessed door backing & bottom rubber weather seal
  mb.addBox(dx, baseY + 1.0, wallZ + 0.35, doorW - 0.6, doorH, 0.8, seamDark, TexId.SOLID, 0);
  mb.addBox(dx, baseY + 1.0, wallZ + 0.65, doorW - 0.8, 0.65, 0.9, rgb(36, 40, 46), TexId.SOLID, 0);

  // 4 horizontal sectional panels
  const panelCount = 4;
  const panelH = (doorH - 0.8) / panelCount;
  for (let p = 0; p < panelCount; p++) {
    const py = baseY + 1.65 + p * panelH;
    mb.addBeveledBox(dx, py, wallZ + 0.65, doorW - 1.4, panelH - 0.35, 0.85, 0.2, panelWhite, TexId.HOUSE_SIDING, 0);
    if (p < panelCount - 1) {
      // Raised embossed rectangles on lower 3 panels
      for (const side of [-1, 1] as const) {
        mb.addBeveledBox(
          dx + side * 7.2,
          py + 0.45,
          wallZ + 1.02,
          11.4,
          panelH - 1.25,
          0.32,
          0.12,
          lightenColor(panelWhite, 0.03),
          TexId.SOLID,
          0
        );
      }
    } else {
      // Top section: 4 recessed frosted garage windows
      for (let wIdx = 0; wIdx < 4; wIdx++) {
        const wx = dx - 10.5 + wIdx * 7.0;
        mb.addBox(wx, py + 0.55, wallZ + 0.98, 5.2, panelH - 1.35, 0.35, trackMetal, TexId.SOLID, 0);
        mb.addBox(wx, py + 0.72, wallZ + 1.08, 4.4, panelH - 1.7, 0.25, glassFrost, TexId.WINDOW_GLOW, 0);
      }
    }
  }

  // Center brushed-metal lift handle on 2nd panel
  mb.addBox(dx, baseY + 6.2, wallZ + 1.2, 3.6, 0.65, 0.55, trackMetal, TexId.METAL_BRUSHED, 0);
}

export function addBlueGarageAndWallbox3D(mb: MeshBuilder, ts: number): void {
  const cx = 5 * ts; // 80
  const cz = 23.5 * ts; // 376
  const w = 6 * ts; // 96
  const d = 5 * ts; // 80
  const baseY = getTerrainHeight(cx, cz, 'level-outside');

  const stonePlinth = rgb(118, 122, 130);
  const stoneQuoin = rgb(142, 146, 156);
  const blueWall = rgb(64, 122, 196);
  const blueGable = rgb(58, 108, 176);
  const trimWhite = rgb(246, 248, 252);
  const trimShade = rgb(218, 224, 236);
  const slateRoof = rgb(54, 64, 82);
  const snowWhite = rgb(246, 250, 255);
  const darkMetal = rgb(38, 44, 54);
  const brass = rgb(224, 182, 68);

  const x0 = cx - w * 0.5; // 32
  const x1 = cx + w * 0.5; // 128
  const z0 = cz - d * 0.5; // 336
  const z1 = cz + d * 0.5; // 416

  // 1. Stone foundation plinth + coping
  mb.addBeveledBox(cx, baseY - 2, cz, w + 2.8, 3.4, d + 2.8, 0.55, stonePlinth, TexId.STONE_FLOOR, 0);
  mb.addBox(cx, baseY + 0.85, cz, w + 1.4, 0.65, d + 1.4, stoneQuoin, TexId.STONE_FLOOR, 0);

  // 2. Crisp Nordic slate-blue clapboard walls
  mb.addBox(cx, baseY + 1, cz, w, 20.5, d, blueWall, TexId.BLUE_SIDING, 0);

  // 3. Upper cornice frieze & beveled white corner pilasters
  mb.addBeveledBox(cx, baseY + 20.6, cz, w + 2.0, 1.4, d + 2.0, 0.35, trimWhite, TexId.WOOD_GRAIN, 0);
  for (const [tx, tz] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ]) {
    mb.addBeveledBox(tx, baseY - 1.2, tz, 4.8, 2.6, 4.8, 0.35, stoneQuoin, TexId.STONE_FLOOR, 0);
    mb.addBeveledBox(tx, baseY + 1.0, tz, 4.2, 1.7, 4.2, 0.3, trimShade, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(tx, baseY + 2.5, tz, 3.5, 18.0, 3.5, 0.4, trimWhite, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(tx, baseY + 20.1, tz, 4.4, 1.6, 4.4, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  }

  // 4. Pitched slate gable roof with flush rafters, bargeboards, snow cap & icicles
  addGarageGableRoof(mb, cx, baseY + 21.5, cz, w + 6, 11.5, d + 6, slateRoof, blueGable, trimWhite);
  addIcicleRow3D(mb, x0 - 1.5, baseY + 21.3, z1 + 3.0, x1 + 1.5, baseY + 21.3, z1 + 3.0, 11);

  // 5. Dual recessed sectional roll-up garage doors on South wall
  addSectionalGarageDoor(mb, cx - 20, baseY, z1);
  addSectionalGarageDoor(mb, cx + 20, baseY, z1);
  // Coach lanterns flanking & between the garage doors
  for (const lx of [cx - 41, cx, cx + 41]) {
    addGarageLantern(mb, lx, baseY + 13.8, z1 + 1.8, z1);
  }

  // 6. Side service door on East wall (south of the EV Wallbox, z = 392)
  const svcZ = cz + 16;
  mb.addBeveledBox(x1 + 2.2, baseY - 0.3, svcZ, 4.2, 1.8, 12.6, 0.35, stoneQuoin, TexId.STONE_FLOOR, 0);
  mb.addBeveledBox(x1 + 0.35, baseY + 1.0, svcZ, 1.3, 16.5, 11.8, 0.3, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(x1 + 0.65, baseY + 1.0, svcZ, 1.3, 15.2, 9.6, 0.3, rgb(228, 234, 244), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(x1 + 1.15, baseY + 9.4, svcZ, 0.4, 5.0, 6.4, 0.15, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(x1 + 1.15, baseY + 2.8, svcZ, 0.4, 4.8, 6.4, 0.15, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addSphere(x1 + 1.55, baseY + 8.6, svcZ + 3.2, 0.45, 0.45, 0.45, 5, 6, brass, TexId.METAL_BRUSHED, 0);
  // Snow-capped timber canopy over side service door
  mb.addBeveledBox(x1 + 1.9, baseY + 17.5, svcZ, 3.8, 1.1, 13.6, 0.25, trimWhite, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(x1 + 2.0, baseY + 18.5, svcZ, 4.0, 0.9, 13.8, 0.35, snowWhite, TexId.SNOW, 0);

  // 7. Windows on West and North walls for 360° turnaround detail
  addGarageWindow(mb, x0, baseY + 8.2, cz - 14, 12, 8.0, 'W');
  addGarageWindow(mb, x0, baseY + 8.2, cz + 14, 12, 8.0, 'W');
  addGarageWindow(mb, cx - 20, baseY + 8.2, z0, 12, 8.0, 'N');
  addGarageWindow(mb, cx + 20, baseY + 8.2, z0, 12, 8.0, 'N');

  // 8. High-Fi EV Wallbox mounted on East wall at exact col 7, row 22 (x: 128, z: 358)
  const wbY = getTerrainHeight(128, 358, 'level-outside');
  // Mounting backplate & weatherproof snow-dusted mini hood
  mb.addBox(128.25, wbY + 6.9, 358, 0.6, 8.4, 6.6, rgb(58, 64, 76), TexId.METAL_BRUSHED, 0);
  mb.addBeveledBox(129.6, wbY + 15.2, 358, 4.2, 0.85, 7.2, 0.2, darkMetal, TexId.METAL_BRUSHED, 0);
  mb.addBeveledBox(129.6, wbY + 16.0, 358, 4.0, 0.7, 7.0, 0.25, snowWhite, TexId.SNOW, 0);
  // Main brushed-metal beveled charger housing
  mb.addBeveledBox(129, wbY + 7.5, 358, 3.4, 7.2, 5.6, 0.5, darkMetal, TexId.METAL_BRUSHED, 0);
  // Matte-black recessed front fascia panel
  mb.addBox(130.65, wbY + 8.2, 358, 0.45, 5.8, 4.4, rgb(22, 26, 32), TexId.SOLID, 0);
  // Glowing green LED status ring on Wallbox
  mb.addTorus(130.9, wbY + 11.5, 358, 1.2, 0.35, 10, 6, 'x', rgb(64, 248, 136), TexId.EMISSIVE_GLOW, 0);
  // Small glowing charge-bar indicator below ring
  mb.addBox(130.9, wbY + 9.1, 358, 0.3, 0.45, 2.2, rgb(76, 224, 255), TexId.EMISSIVE_GLOW, 0);
  // Plug holster dock on south side of wallbox + coiled charging cable
  mb.addBeveledBox(129.4, wbY + 9.2, 361.4, 2.2, 2.6, 1.4, 0.25, rgb(52, 58, 68), TexId.METAL_BRUSHED, 0);
  mb.addCylinder(130.2, wbY + 9.8, 361.5, 0.6, 0.5, 1.4, 8, rgb(28, 32, 38), TexId.SOLID, 0);
  // Coiled black EV cable hanging neatly beneath holster
  const cableBlack = rgb(24, 26, 32);
  mb.addTorus(129.4, wbY + 6.4, 361.2, 1.65, 0.28, 12, 6, 'x', cableBlack, TexId.SOLID, 0);
  mb.addTorus(129.8, wbY + 6.3, 361.2, 1.65, 0.28, 12, 6, 'x', cableBlack, TexId.SOLID, 0);
  // Conduit pipe running down to foundation
  mb.addCylinder(128.5, wbY + 1.0, 358, 0.35, 0.35, 6.6, 6, rgb(66, 72, 84), TexId.METAL_BRUSHED, 0);
}
