import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, darkenColor, lightenColor, rgb } from '../meshBuilder';

const BRASS = rgb(214, 174, 88);
const BRASS_DARK = rgb(168, 130, 58);
const PORCELAIN = rgb(248, 250, 254);
const PORCELAIN_BRIGHT = rgb(253, 254, 255);
const MARBLE = rgb(238, 241, 244);
const SLATE_DARK = rgb(88, 98, 110);
const TILE_LIGHT = rgb(224, 232, 238);
const TILE_AQUA = rgb(124, 192, 218);
const CEDAR = rgb(154, 104, 62);
const OAK = rgb(164, 122, 82);
const TOWEL_CREAM = rgb(244, 240, 230);
const TOWEL_SAGE = rgb(168, 194, 180);

function addGooseneckFaucet(
  mb: MeshBuilder,
  x: number,
  baseY: number,
  z: number,
  dirX: number,
  dirZ: number,
  scale = 1
): void {
  const ol = 0.22;
  // Escutcheon base plate
  mb.addCylinder(x, baseY, z, 0.72 * scale, 0.62 * scale, 0.35 * scale, 10, BRASS, TexId.METAL_BRUSHED, ol);
  // Arched gooseneck segments
  const pts: Array<[number, number, number]> = [
    [x, baseY + 0.3 * scale, z],
    [x, baseY + 2.5 * scale, z],
    [x + dirX * 0.55 * scale, baseY + 3.85 * scale, z + dirZ * 0.55 * scale],
    [x + dirX * 1.65 * scale, baseY + 4.35 * scale, z + dirZ * 1.65 * scale],
    [x + dirX * 2.55 * scale, baseY + 3.85 * scale, z + dirZ * 2.55 * scale],
    [x + dirX * 2.85 * scale, baseY + 2.85 * scale, z + dirZ * 2.85 * scale],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    mb.addSegmentCylinder(pts[i], pts[i + 1], 0.28 * scale, 0.26 * scale, 8, BRASS, TexId.METAL_BRUSHED, ol);
  }
  // Aerator nozzle flare
  const tip = pts[pts.length - 1];
  mb.addCylinder(tip[0], tip[1] - 0.32 * scale, tip[2], 0.42 * scale, 0.28 * scale, 0.36 * scale, 8, BRASS_DARK, TexId.METAL_BRUSHED, ol);
}

function addRolledTowel(
  mb: MeshBuilder,
  x: number,
  y: number,
  z: number,
  len: number,
  radius: number,
  alongZ: boolean,
  color: Color4
): void {
  const half = len * 0.5;
  const p0: [number, number, number] = alongZ ? [x, y, z - half] : [x - half, y, z];
  const p1: [number, number, number] = alongZ ? [x, y, z + half] : [x + half, y, z];
  mb.addSegmentCylinder(p0, p1, radius, radius, 10, color, TexId.FABRIC, 0.22);
  // Subtle inner spiral core on ends
  const inner = darkenColor(color, 0.86);
  const p0i: [number, number, number] = alongZ ? [x, y, z - half - 0.05] : [x - half - 0.05, y, z];
  const p1i: [number, number, number] = alongZ ? [x, y, z + half + 0.05] : [x + half + 0.05, y, z];
  mb.addSegmentCylinder(p0i, p1i, radius * 0.45, radius * 0.45, 6, inner, TexId.FABRIC, 0);
}

function addSpaLantern(mb: MeshBuilder, x: number, baseY: number, z: number): void {
  const ol = 0.22;
  // Dark brass base & cap
  mb.addCylinder(x, baseY, z, 1.35, 1.2, 0.45, 8, BRASS_DARK, TexId.METAL_BRUSHED, ol);
  // Frosted glass body with warm candle glow
  mb.addCylinder(x, baseY + 0.45, z, 1.05, 1.05, 2.35, 8, rgb(255, 232, 178, 0.78), TexId.WINDOW_GLOW, 0);
  // Inner pillar candle & flame
  mb.addCylinder(x, baseY + 0.45, z, 0.52, 0.52, 1.35, 8, rgb(250, 244, 230), TexId.SOLID, 0);
  mb.addSphere(x, baseY + 2.0, z, 0.24, 0.42, 0.24, 5, 6, rgb(255, 214, 102), TexId.EMISSIVE_GLOW, 0);
  // Corner struts
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const sx = x + Math.cos(a) * 1.05;
    const sz = z + Math.sin(a) * 1.05;
    mb.addCylinder(sx, baseY + 0.4, sz, 0.12, 0.12, 2.45, 5, BRASS_DARK, TexId.METAL_BRUSHED, 0);
  }
  // Lantern roof & ring handle
  mb.addCylinder(x, baseY + 2.8, z, 1.32, 0.48, 0.75, 8, BRASS_DARK, TexId.METAL_BRUSHED, ol);
  mb.addTorus(x, baseY + 3.8, z, 0.42, 0.1, 8, 5, 'z', BRASS, TexId.METAL_BRUSHED, 0.2);
}

export function addBasementSpaTub3D(mb: MeshBuilder, ts: number): void {
  const sx = 16.0 * ts;
  const sz = 5.65 * ts;
  const outerW = 3.2 * ts;
  const outerD = 16.2;
  const wallT = 2.4;
  const tubH = 5.4;
  const innerW = outerW - wallT * 2;
  const innerD = outerD - wallT * 2;

  // Grounding dark slate plinth under the surround (outlineScale = 0)
  mb.addBox(sx, 0, sz, outerW + 0.8, 0.7, outerD + 0.8, SLATE_DARK, TexId.STONE_FLOOR, 0);

  // 4 tiled surround walls forming a genuine sunken basin (outlineScale = 0)
  const northZ = sz - outerD * 0.5 + wallT * 0.5;
  const southZ = sz + outerD * 0.5 - wallT * 0.5;
  const westX = sx - outerW * 0.5 + wallT * 0.5;
  const eastX = sx + outerW * 0.5 - wallT * 0.5;

  mb.addBox(sx, 0.7, northZ, outerW, tubH - 0.7, wallT, TILE_LIGHT, TexId.BATHROOM_TILE, 0);
  mb.addBox(sx, 0.7, southZ, outerW, tubH - 0.7, wallT, TILE_LIGHT, TexId.BATHROOM_TILE, 0);
  mb.addBox(westX, 0.7, sz, wallT, tubH - 0.7, innerD, TILE_LIGHT, TexId.BATHROOM_TILE, 0);
  mb.addBox(eastX, 0.7, sz, wallT, tubH - 0.7, innerD, TILE_LIGHT, TexId.BATHROOM_TILE, 0);

  // Warm beveled Nordic cedar coping rim around all 4 sides (outlineScale = 0)
  const rimH = 0.85;
  const rimW = wallT + 0.8;
  mb.addBeveledBox(sx, tubH, northZ - 0.15, outerW + 1.0, rimH, rimW, 0.28, CEDAR, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(sx, tubH, southZ + 0.15, outerW + 1.0, rimH, rimW, 0.28, CEDAR, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(westX - 0.15, tubH, sz, rimW, rimH, innerD + 0.4, 0.28, CEDAR, TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(eastX + 0.15, tubH, sz, rimW, rimH, innerD + 0.4, 0.28, CEDAR, TexId.WOOD_GRAIN, 0);

  // Stepped stone & cedar entry ledge along the front (south) center
  const stepZ = sz + outerD * 0.5 + 1.85;
  mb.addBox(sx, 0, stepZ, 1.55 * ts, 2.15, 3.6, SLATE_DARK, TexId.STONE_FLOOR, 0);
  mb.addBeveledBox(sx, 2.15, stepZ, 1.62 * ts, 0.55, 3.9, 0.18, CEDAR, TexId.WOOD_GRAIN, 0);

  // Recessed mosaic-tiled inner basin floor & underwater bench (outlineScale = 0)
  mb.addBox(sx, 0.75, sz, innerW, 0.45, innerD, TILE_AQUA, TexId.BATHROOM_TILE, 0);
  mb.addBox(sx, 1.2, northZ + wallT * 0.5 + 1.4, innerW - 0.4, 1.55, 2.6, lightenColor(TILE_AQUA, 0.08), TexId.BATHROOM_TILE, 0);

  // Shimmering translucent icy-blue water surface + subtle ripple highlights (outlineScale = 0)
  mb.addBox(sx, 4.35, sz, innerW + 0.1, 0.55, innerD + 0.1, rgb(74, 192, 236, 0.86), TexId.ICE_CRYSTAL, 0);
  mb.addBox(sx - 0.35 * ts, 4.92, sz + 0.6, 0.85 * ts, 0.08, 2.2, rgb(186, 238, 255, 0.55), TexId.WINDOW_GLOW, 0);
  mb.addBox(sx + 0.48 * ts, 4.92, sz - 1.1, 0.65 * ts, 0.08, 1.6, rgb(186, 238, 255, 0.5), TexId.WINDOW_GLOW, 0);

  // Arched brass gooseneck waterfall spout & cross handles on north rim
  const faucetZ = northZ;
  addGooseneckFaucet(mb, sx, tubH + rimH, faucetZ, 0, 1, 1.2);
  // Shimmering waterfall stream into the water
  mb.addCylinder(sx, 4.85, faucetZ + 3.42, 0.32, 0.22, 4.3, 8, rgb(156, 228, 252, 0.72), TexId.ICE_CRYSTAL, 0);
  mb.addTorus(sx, 4.92, faucetZ + 3.42, 1.15, 0.16, 10, 5, 'y', rgb(214, 246, 255, 0.7), TexId.WINDOW_GLOW, 0);

  // Hot & cold brass cross handles flanking the spout
  for (const dx of [-3.4, 3.4]) {
    mb.addCylinder(sx + dx, tubH + rimH, faucetZ, 0.52, 0.42, 1.15, 8, BRASS, TexId.METAL_BRUSHED, 0.22);
    mb.addSegmentCylinder(
      [sx + dx - 0.9, tubH + rimH + 1.05, faucetZ],
      [sx + dx + 0.9, tubH + rimH + 1.05, faucetZ],
      0.16,
      0.16,
      6,
      BRASS,
      TexId.METAL_BRUSHED,
      0.2
    );
    mb.addSegmentCylinder(
      [sx + dx, tubH + rimH + 1.05, faucetZ - 0.9],
      [sx + dx, tubH + rimH + 1.05, faucetZ + 0.9],
      0.16,
      0.16,
      6,
      BRASS,
      TexId.METAL_BRUSHED,
      0.2
    );
  }

  // Wooden bath caddy tray spanning across the right-center of the tub
  const trayX = sx + 0.62 * ts;
  const trayY = tubH + rimH;
  mb.addBeveledBox(trayX, trayY, sz, 5.2, 0.55, outerD + 0.6, 0.15, darkenColor(CEDAR, 0.88), TexId.WOOD_GRAIN, 0.22);
  // Spa oil bottle, ceramic cup & folded cloth on the tray
  mb.addCylinder(trayX - 0.9, trayY + 0.55, sz - 2.4, 0.68, 0.62, 2.0, 8, rgb(194, 224, 214), TexId.SOLID, 0.22);
  mb.addCylinder(trayX - 0.9, trayY + 2.55, sz - 2.4, 0.28, 0.28, 0.55, 6, BRASS, TexId.METAL_BRUSHED, 0.2);
  mb.addCylinder(trayX + 1.0, trayY + 0.55, sz + 1.2, 0.72, 0.82, 1.35, 8, PORCELAIN, TexId.SOLID, 0.22);
  mb.addBeveledBox(trayX + 0.2, trayY + 0.55, sz + 4.0, 2.6, 0.55, 2.2, 0.16, TOWEL_CREAM, TexId.FABRIC, 0.22);

  // Stack of rolled fluffy towels on the west coping rim
  const towelX = westX - 0.1;
  const towelY = tubH + rimH;
  addRolledTowel(mb, towelX, towelY + 0.85, sz + 2.8, 4.4, 0.82, true, TOWEL_CREAM);
  addRolledTowel(mb, towelX, towelY + 0.85, sz + 4.7, 4.4, 0.82, true, TOWEL_SAGE);
  addRolledTowel(mb, towelX, towelY + 2.2, sz + 3.75, 4.4, 0.78, true, TOWEL_CREAM);

  // Nordic lanterns on the north-west and north-east coping corners
  addSpaLantern(mb, westX + 0.8, tubH + rimH, northZ);
  addSpaLantern(mb, eastX - 0.8, tubH + rimH, northZ);
}

function addVanityAndMirror(mb: MeshBuilder, vanityX: number, wallX: number, cz: number, depth: number): void {
  const ol = 0.22;
  const cabW = 12.6;
  const cabH = 7.4;

  // Toe-kick base & Nordic oak vanity cabinet (outlineScale = 0 on main carcass)
  mb.addBox(vanityX + 0.4, 0, cz, cabW - 1.2, 1.0, depth - 1.2, darkenColor(OAK, 0.65), TexId.WOOD_GRAIN, 0);
  mb.addBox(vanityX, 1.0, cz, cabW, cabH - 1.0, depth, OAK, TexId.WOOD_GRAIN, 0);

  // Shaker cabinet door panels & brass pulls on the east (+X) front face
  const frontX = vanityX + cabW * 0.5 + 0.12;
  const panelD = depth * 0.42;
  for (const dz of [-depth * 0.24, depth * 0.24]) {
    mb.addBeveledBox(frontX, 1.6, cz + dz, 0.5, cabH - 2.3, panelD, 0.14, lightenColor(OAK, 0.05), TexId.WOOD_GRAIN, 0);
    // Vertical brass pull handle
    mb.addCylinder(frontX + 0.45, 4.2, cz + dz * 0.45, 0.16, 0.16, 1.9, 6, BRASS, TexId.METAL_BRUSHED, ol);
  }

  // Beveled marble countertop & backsplash (outlineScale = 0)
  mb.addBeveledBox(vanityX + 0.2, cabH, cz, cabW + 1.4, 0.9, depth + 1.2, 0.22, MARBLE, TexId.STONE_FLOOR, 0);
  mb.addBox(wallX + 0.4, cabH + 0.9, cz, 0.9, 1.5, depth + 1.0, MARBLE, TexId.STONE_FLOOR, 0);

  // Sculpted ceramic vessel sink basin
  const sinkX = vanityX + 0.9;
  const sinkY = cabH + 0.9;
  mb.addCylinder(sinkX, sinkY, cz, 3.2, 4.1, 1.55, 14, PORCELAIN, TexId.SOLID, ol);
  mb.addTorus(sinkX, sinkY + 1.55, cz, 3.85, 0.42, 14, 7, 'y', PORCELAIN_BRIGHT, TexId.SOLID, ol);
  // Inner basin recess & brass drain
  mb.addCylinder(sinkX, sinkY + 1.2, cz, 3.15, 3.15, 0.22, 12, rgb(224, 232, 240), TexId.SOLID, 0);
  mb.addCylinder(sinkX, sinkY + 1.42, cz, 0.55, 0.55, 0.08, 8, BRASS_DARK, TexId.METAL_BRUSHED, 0);

  // Arched brass faucet & soap bottle + tumbler
  addGooseneckFaucet(mb, vanityX - 2.4, sinkY, cz, 1, 0, 0.92);
  mb.addCylinder(vanityX - 0.5, sinkY, cz - 6.6, 0.72, 0.65, 2.2, 8, rgb(176, 206, 198), TexId.SOLID, ol);
  mb.addCylinder(vanityX - 0.5, sinkY + 2.2, cz - 6.6, 0.22, 0.22, 0.65, 6, BRASS, TexId.METAL_BRUSHED, 0.2);
  mb.addCylinder(vanityX - 0.4, sinkY, cz + 6.4, 0.68, 0.78, 1.5, 8, PORCELAIN, TexId.SOLID, ol);

  // Brass towel bar & draped towel on the south side of vanity
  const barZ = cz + depth * 0.5 + 1.05;
  mb.addSegmentCylinder([vanityX - 3.6, 5.6, barZ], [vanityX + 3.6, 5.6, barZ], 0.2, 0.2, 6, BRASS, TexId.METAL_BRUSHED, ol);
  mb.addBeveledBox(vanityX, 2.4, barZ + 0.15, 5.4, 3.3, 0.75, 0.2, TOWEL_SAGE, TexId.FABRIC, ol);

  // Oval framed mirror mounted on the west wall (outlineScale = 0 on glass)
  const mirrorY = 16.8;
  mb.addOrientedEllipsoid(wallX + 0.35, mirrorY, cz, 0.45, 6.2, 5.2, 0, 0, 8, 14, BRASS_DARK, TexId.METAL_BRUSHED, ol);
  mb.addOrientedEllipsoid(wallX + 0.55, mirrorY, cz, 0.38, 5.5, 4.5, 0, 0, 8, 14, rgb(198, 218, 232), TexId.METAL_BRUSHED, 0);

  // Twin warm brass wall sconces flanking the oval mirror
  for (const dz of [-6.8, 6.8]) {
    mb.addCylinder(wallX + 0.5, mirrorY - 0.2, cz + dz, 0.55, 0.55, 0.4, 8, BRASS, TexId.METAL_BRUSHED, ol);
    mb.addCylinder(wallX + 1.1, mirrorY + 0.2, cz + dz, 0.68, 0.88, 2.2, 8, rgb(255, 236, 168), TexId.EMISSIVE_GLOW, 0.2);
    mb.addCylinder(wallX + 1.1, mirrorY - 0.1, cz + dz, 0.38, 0.48, 0.4, 8, BRASS, TexId.METAL_BRUSHED, 0.2);
  }
}

function addContouredToilet(mb: MeshBuilder, bowlX: number, tankX: number, cz: number): void {
  const ol = 0.22;
  // Tapered porcelain pedestal base & rounded bowl
  mb.addCylinder(bowlX, 0, cz, 3.1, 2.5, 2.0, 12, PORCELAIN, TexId.SOLID, ol);
  mb.addCylinder(bowlX, 2.0, cz, 2.5, 4.1, 3.3, 12, PORCELAIN, TexId.SOLID, ol);
  // Sculpted seat rim & inner bowl shadow
  mb.addTorus(bowlX, 5.45, cz, 3.55, 0.72, 12, 7, 'y', PORCELAIN_BRIGHT, TexId.SOLID, ol);
  mb.addCylinder(bowlX, 4.95, cz, 2.8, 2.8, 0.2, 10, rgb(212, 224, 236), TexId.SOLID, 0);
  // Raised contoured seat lid resting against the tank
  mb.addOrientedBox(bowlX + 2.8, 8.6, cz, 0.65, 5.6, 5.8, 0, -0.16, PORCELAIN_BRIGHT, TexId.SOLID, ol);

  // Porcelain cistern tank & stepped lid + brass flush handle
  mb.addBeveledBox(tankX, 4.6, cz, 4.8, 6.6, 8.8, 0.55, PORCELAIN, TexId.SOLID, ol);
  mb.addBeveledBox(tankX, 11.1, cz, 5.2, 0.75, 9.2, 0.22, PORCELAIN_BRIGHT, TexId.SOLID, ol);
  mb.addSegmentCylinder(
    [tankX - 1.8, 10.1, cz + 4.4],
    [tankX - 1.8, 10.1, cz + 5.5],
    0.18,
    0.15,
    6,
    BRASS,
    TexId.METAL_BRUSHED,
    0.2
  );
}

function addShowerEnclosure(mb: MeshBuilder, cx: number, cz: number, w: number, d: number): void {
  const ol = 0.22;
  const h = 23.5;

  // Tiled shower curb & floor pan (outlineScale = 0)
  mb.addBox(cx, 0, cz, w, 1.1, d, TILE_LIGHT, TexId.BATHROOM_TILE, 0);
  mb.addBox(cx, 1.1, cz, w - 1.8, 0.2, d - 1.8, rgb(198, 212, 222), TexId.BATHROOM_TILE, 0);
  mb.addCylinder(cx, 1.32, cz, 0.75, 0.75, 0.08, 8, BRASS_DARK, TexId.METAL_BRUSHED, 0);

  // Back tiled accent wall (east side) (outlineScale = 0)
  const eastX = cx + w * 0.5 - 0.5;
  mb.addBox(eastX, 1.1, cz, 1.0, h - 1.1, d, TILE_LIGHT, TexId.BATHROOM_TILE, 0);

  // Frameless cool frosted glass partition panels on west & north sides (outlineScale = 0)
  const glass = rgb(192, 224, 240, 0.34);
  mb.addBox(cx - w * 0.5 + 0.35, 1.1, cz, 0.45, h - 1.6, d - 0.6, glass, TexId.SOLID, 0);
  mb.addBox(cx, 1.1, cz - d * 0.5 + 0.35, w - 0.6, h - 1.6, 0.45, glass, TexId.SOLID, 0);

  // Slim brass framing posts & top rail
  mb.addCylinder(cx - w * 0.5 + 0.35, 1.1, cz - d * 0.5 + 0.35, 0.26, 0.26, h - 1.2, 6, BRASS_DARK, TexId.METAL_BRUSHED, ol);
  mb.addCylinder(cx - w * 0.5 + 0.35, 1.1, cz + d * 0.5 - 0.35, 0.26, 0.26, h - 1.2, 6, BRASS_DARK, TexId.METAL_BRUSHED, ol);
  mb.addSegmentCylinder(
    [cx - w * 0.5 + 0.35, h - 0.2, cz - d * 0.5 + 0.35],
    [eastX, h - 0.2, cz - d * 0.5 + 0.35],
    0.22,
    0.22,
    6,
    BRASS_DARK,
    TexId.METAL_BRUSHED,
    ol
  );

  // Brass rainfall showerhead riser pipe, overhead arm, rain head & mixer valve
  const pipeX = eastX - 0.9;
  mb.addCylinder(pipeX, 11.5, cz, 0.24, 0.24, 10.6, 8, BRASS, TexId.METAL_BRUSHED, ol);
  mb.addSegmentCylinder([pipeX, 22.0, cz], [cx + 0.6, 22.0, cz], 0.24, 0.24, 8, BRASS, TexId.METAL_BRUSHED, ol);
  mb.addCylinder(cx + 0.6, 21.1, cz, 2.35, 1.9, 0.55, 12, BRASS, TexId.METAL_BRUSHED, ol);
  mb.addCylinder(pipeX - 0.2, 11.2, cz, 0.85, 0.85, 0.45, 8, BRASS, TexId.METAL_BRUSHED, ol);

  // Folded cream towels on a small brass wall rack outside the shower
  mb.addBeveledBox(cx - w * 0.5 - 0.4, 10.8, cz + 2.2, 1.0, 2.8, 3.6, 0.2, TOWEL_CREAM, TexId.FABRIC, ol);
}

export function addBasementBathroom3D(mb: MeshBuilder, ts: number): void {
  addVanityAndMirror(mb, 19.5 * ts, 19.06 * ts, 10 * ts, 22);
  addContouredToilet(mb, 21.3 * ts, 21.75 * ts, 9.5 * ts);
  addShowerEnclosure(mb, 21.35 * ts, 10.65 * ts, 15.0, 15.0);
}

export function addUpstairsShowerRoom3D(mb: MeshBuilder, ts: number): void {
  addVanityAndMirror(mb, 17.5 * ts, 17.04 * ts, 8 * ts, 21);
  addContouredToilet(mb, 19.5 * ts, 19.95 * ts, 8.5 * ts);
  addShowerEnclosure(mb, 19.45 * ts, 7.35 * ts, 14.5, 14.5);
}
