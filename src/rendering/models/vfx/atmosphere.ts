import { ConeOfSight } from '../../../entities/sight';
import { DAMAGED_WIRE_HAZARD, ROOF_CHIMNEY_BOUNDS, TILE_SIZE } from '../../../world/tilemap';
import { getTerrainHeight, MAIN_HOUSE_ROOF_WALK_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

export function addConeOfSight3D(translucentMb: MeshBuilder, cone: ConeOfSight | null | undefined): void {
  if (!cone || cone.sightPolygon.length < 3) return;
  const poly = cone.sightPolygon;
  const ox = poly[0].x;
  const oz = poly[0].y;
  const sweepY = 0.28;
  const rimY = 0.34;
  const rimWidth = 0.72;
  const rayHalfWidth = 0.26;

  // Sleek, subtle, low-alpha golden-amber sweep so floors & furniture remain completely legible underneath
  const beamColor = ConeOfSight.cheatMode ? rgb(88, 232, 144, 0.16) : rgb(255, 208, 88, 0.18);
  const rimColor = ConeOfSight.cheatMode ? rgb(118, 255, 168, 0.62) : rgb(255, 186, 64, 0.64);
  const sideRayColor = ConeOfSight.cheatMode ? rgb(118, 255, 168, 0.42) : rgb(255, 178, 60, 0.44);

  const up: readonly [number, number, number] = [0, 1, 0];

  for (let i = 1; i < poly.length - 1; i++) {
    const p1 = poly[i];
    const p2 = poly[i + 1];

    // Translucent ground sweep fan
    translucentMb.addTriangle(
      [ox, sweepY, oz],
      [p1.x, sweepY, p1.y],
      [p2.x, sweepY, p2.y],
      beamColor,
      TexId.SOLID,
      0,
      up
    );

    // Crisp thin glowing rim arc inset slightly toward the origin
    const d1x = ox - p1.x;
    const d1z = oz - p1.y;
    const l1 = Math.hypot(d1x, d1z) || 1;
    const d2x = ox - p2.x;
    const d2z = oz - p2.y;
    const l2 = Math.hypot(d2x, d2z) || 1;
    const inset1 = Math.min(rimWidth, l1 * 0.25);
    const inset2 = Math.min(rimWidth, l2 * 0.25);
    const p1InX = p1.x + (d1x / l1) * inset1;
    const p1InZ = p1.y + (d1z / l1) * inset1;
    const p2InX = p2.x + (d2x / l2) * inset2;
    const p2InZ = p2.y + (d2z / l2) * inset2;

    translucentMb.addQuad(
      [p1.x, rimY, p1.y],
      [p2.x, rimY, p2.y],
      [p2InX, rimY, p2InZ],
      [p1InX, rimY, p1InZ],
      up,
      rimColor,
      TexId.EMISSIVE_GLOW,
      0
    );
  }

  // Thin glowing side boundary rays from origin to first & last arc vertices
  const addSideRay = (tx: number, tz: number) => {
    const dx = tx - ox;
    const dz = tz - oz;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) return;
    const px = (-dz / len) * rayHalfWidth;
    const pz = (dx / len) * rayHalfWidth;
    translucentMb.addQuad(
      [ox - px, rimY, oz - pz],
      [ox + px, rimY, oz + pz],
      [tx + px, rimY, tz + pz],
      [tx - px, rimY, tz - pz],
      up,
      sideRayColor,
      TexId.EMISSIVE_GLOW,
      0
    );
  };

  const firstPt = poly[1];
  const lastPt = poly[poly.length - 1];
  addSideRay(firstPt.x, firstPt.y);
  addSideRay(lastPt.x, lastPt.y);
}

export function addExclamationBadge3D(opaqueMb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const ay = baseY + 19;
  const goldRim = rgb(246, 198, 68);
  const crimson = rgb(228, 34, 42);
  const brightHighlight = rgb(255, 232, 136);

  // Twin beveled golden-crimson "!!" alert crests
  for (const dx of [-1.65, 1.65]) {
    const bx = cx + dx;
    // Golden beveled backing collar for the stem
    opaqueMb.addBeveledBox(bx, ay + 2.35, cz, 1.85, 5.4, 1.35, 0.28, goldRim, TexId.SOLID, 0.45);
    // Bold crimson inner exclamation stem
    opaqueMb.addBeveledBox(bx, ay + 2.55, cz, 1.35, 4.9, 1.65, 0.24, crimson, TexId.EMISSIVE_GLOW, 0.35);
    // Warm golden crown cap
    opaqueMb.addBeveledBox(bx, ay + 7.25, cz, 1.45, 0.55, 1.45, 0.16, brightHighlight, TexId.SOLID, 0.2);

    // Golden-ringed crimson dot below
    opaqueMb.addBeveledBox(bx, ay + 0.15, cz, 1.65, 1.65, 1.3, 0.32, goldRim, TexId.SOLID, 0.4);
    opaqueMb.addSphere(bx, ay + 0.98, cz, 0.72, 0.72, 0.88, 5, 6, crimson, TexId.EMISSIVE_GLOW, 0.25);
  }
}

export function addOutsideAtmosphereAndLights3D(
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  px: number,
  py: number,
  pz: number,
  t: number
): void {
  const houseGroundY = getTerrainHeight(5 * TILE_SIZE, 9 * TILE_SIZE, 'level-outside');
  const chimTopY = houseGroundY + MAIN_HOUSE_ROOF_WALK_HEIGHT + 21;
  const chimX = ROOF_CHIMNEY_BOUNDS.x + ROOF_CHIMNEY_BOUNDS.width * 0.5;
  const chimZ = ROOF_CHIMNEY_BOUNDS.y + ROOF_CHIMNEY_BOUNDS.height * 0.5;
  for (let i = 0; i < 5; i++) {
    const phase = (t * 0.42 + i * 0.2) % 1;
    const sx = chimX + Math.sin(t * 1.8 + i * 2) * 3.8 * phase;
    const sz = chimZ - phase * 6;
    const sy = chimTopY + phase * 24;
    const r = 2.2 + phase * 3.6;
    translucent.addSphere(sx, sy, sz, r, r * 0.85, r, 6, 8, rgb(228, 236, 248, (1 - phase) * 0.48), TexId.SOLID, 0);
  }

  // Crackling cyan EV / damaged-wire electric arcs
  const sparkX = DAMAGED_WIRE_HAZARD.x + DAMAGED_WIRE_HAZARD.width * 0.5;
  const sparkZ = DAMAGED_WIRE_HAZARD.y + DAMAGED_WIRE_HAZARD.height * 0.5;
  const sparkBaseY = getTerrainHeight(sparkX, sparkZ, 'level-outside') + 1.5;
  for (let i = 0; i < 4; i++) {
    const ang = t * 15 + i * 1.6;
    const sx = sparkX + Math.cos(ang) * 2.2;
    const sy = sparkBaseY + 1.2 + Math.abs(Math.sin(ang * 1.7)) * 2.8;
    const sz = sparkZ + Math.sin(ang) * 2.2;
    // Outer electric cyan arc
    translucent.addOrientedBox(
      sx,
      sy,
      sz,
      4.4,
      0.58,
      0.58,
      ang,
      0.55,
      rgb(88, 228, 255, 0.85),
      TexId.EMISSIVE_GLOW,
      0
    );
    // Hot white-cyan core filament
    translucent.addOrientedBox(
      sx,
      sy + 0.15,
      sz,
      2.6,
      0.26,
      0.26,
      ang + 0.25,
      -0.45,
      rgb(225, 252, 255, 0.95),
      TexId.EMISSIVE_GLOW,
      0
    );
  }
  pointLights.push({
    x: sparkX,
    y: sparkBaseY + 3,
    z: sparkZ,
    r: 0.25,
    g: 0.88,
    b: 1.0,
    radius: 58,
    intensity: 0.95 + Math.sin(t * 24) * 0.4,
  });
  pointLights.push({
    x: 168,
    y: houseGroundY + 18,
    z: 170,
    r: 1.0,
    g: 0.72,
    b: 0.34,
    radius: 108,
    intensity: 1.15,
  });
  pointLights.push({
    x: 216,
    y: houseGroundY + 15,
    z: 166,
    r: 1.0,
    g: 0.68,
    b: 0.3,
    radius: 85,
    intensity: 0.9,
  });
  pointLights.push({
    x: 96,
    y: houseGroundY + 12,
    z: 164,
    r: 1.0,
    g: 0.74,
    b: 0.36,
    radius: 78,
    intensity: 0.75,
  });
  pointLights.push({
    x: 240,
    y: houseGroundY + 12,
    z: 164,
    r: 1.0,
    g: 0.74,
    b: 0.36,
    radius: 78,
    intensity: 0.75,
  });
  pointLights.push({
    x: 21 * TILE_SIZE,
    y: getTerrainHeight(21 * TILE_SIZE, 9 * TILE_SIZE, 'level-outside') + 12,
    z: 9.2 * TILE_SIZE,
    r: 1.0,
    g: 0.7,
    b: 0.32,
    radius: 82,
    intensity: 0.85,
  });
  pointLights.push({
    x: 27 * TILE_SIZE,
    y: getTerrainHeight(27 * TILE_SIZE, 9 * TILE_SIZE, 'level-outside') + 12,
    z: 9.2 * TILE_SIZE,
    r: 1.0,
    g: 0.7,
    b: 0.32,
    radius: 82,
    intensity: 0.85,
  });
  pointLights.push({
    x: 18.5 * TILE_SIZE - 26,
    y: getTerrainHeight(18.5 * TILE_SIZE, 22 * TILE_SIZE, 'level-outside') + 6,
    z: 22 * TILE_SIZE,
    r: 0.85,
    g: 0.94,
    b: 1.0,
    radius: 68,
    intensity: 0.78,
  });

  for (let i = 0; i < 64; i++) {
    const seedX = ((i * 73) % 180) - 90;
    const seedZ = ((i * 47) % 180) - 90;
    const speed = 11 + (i % 4) * 2.5;
    const fall = (t * speed + i * 9.3) % 52;
    const fx = px + seedX + Math.sin(t * 1.4 + i) * 5.5;
    const fz = pz + seedZ + Math.cos(t * 1.2 + i) * 5.5;
    const fy = py + 44 - fall;
    const r = 0.22 + (i % 3) * 0.08;
    translucent.addSphere(fx, fy, fz, r, r, r, 4, 5, rgb(235, 245, 255, 0.78), TexId.SOLID, 0);
  }
}

export function addIndoorDustMotes3D(
  translucent: MeshBuilder,
  px: number,
  pz: number,
  t: number
): void {
  // Soft, gentle floating warm-gold dust motes with breathing opacity
  for (let i = 0; i < 28; i++) {
    const drift = t * (0.45 + (i % 3) * 0.14) + i * 1.37;
    const mx = px + (((i * 67) % 140) - 70) + Math.sin(drift) * 3.4;
    const mz = pz + (((i * 53) % 140) - 70) + Math.cos(drift * 0.85) * 3.4;
    const my = 2.5 + ((t * 1.6 + i * 3.1) % 23);
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 2.1);
    const alpha = 0.2 + pulse * 0.22;
    const r = 0.12 + (i % 3) * 0.04;
    const moteColor = i % 2 === 0 ? rgb(255, 236, 178, alpha) : rgb(255, 218, 132, alpha);
    translucent.addSphere(mx, my, mz, r, r, r, 3, 4, moteColor, TexId.EMISSIVE_GLOW, 0);
  }
}
