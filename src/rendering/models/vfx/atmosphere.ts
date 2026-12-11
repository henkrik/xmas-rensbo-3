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
  const y = 0.42;
  const beamColor = ConeOfSight.cheatMode ? rgb(82, 224, 128, 0.48) : rgb(255, 232, 68, 0.62);
  const edgeColor = ConeOfSight.cheatMode ? rgb(82, 245, 140, 0.85) : rgb(255, 152, 48, 0.90);

  for (let i = 1; i < poly.length - 1; i++) {
    const p1 = poly[i];
    const p2 = poly[i + 1];
    translucentMb.addTriangle([ox, y, oz], [p1.x, y, p1.y], [p2.x, y, p2.y], beamColor, TexId.SOLID, 0, [0, 1, 0]);
    translucentMb.addQuad([p1.x, y, p1.y], [p2.x, y, p2.y], [p2.x, y + 2.0, p2.y], [p1.x, y + 2.0, p1.y], [0, 1, 0], edgeColor, TexId.SOLID, 0);
  }

  const firstPt = poly[1];
  const lastPt = poly[poly.length - 1];
  translucentMb.addQuad([ox, y, oz], [firstPt.x, y, firstPt.y], [firstPt.x, y + 2.0, firstPt.y], [ox, y + 2.0, oz], [0, 1, 0], edgeColor, TexId.SOLID, 0);
  translucentMb.addQuad([lastPt.x, y, lastPt.y], [ox, y, oz], [ox, y + 2.0, oz], [lastPt.x, y + 2.0, lastPt.y], [0, 1, 0], edgeColor, TexId.SOLID, 0);
}

export function addExclamationBadge3D(opaqueMb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const ay = baseY + 19;
  opaqueMb.addBeveledBox(cx - 1.5, ay + 2.5, cz, 1.6, 5.2, 1.6, 0.3, rgb(255, 42, 42), TexId.SOLID, 0.55);
  opaqueMb.addSphere(cx - 1.5, ay + 0.8, cz, 0.95, 0.95, 0.95, 6, 8, rgb(255, 42, 42), TexId.SOLID, 0.45);
  opaqueMb.addBeveledBox(cx + 1.5, ay + 2.5, cz, 1.6, 5.2, 1.6, 0.3, rgb(255, 42, 42), TexId.SOLID, 0.55);
  opaqueMb.addSphere(cx + 1.5, ay + 0.8, cz, 0.95, 0.95, 0.95, 6, 8, rgb(255, 42, 42), TexId.SOLID, 0.45);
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
    translucent.addSphere(sx, sy, sz, r, r * 0.85, r, 8, 10, rgb(228, 236, 248, (1 - phase) * 0.52), TexId.SOLID, 0);
  }

  const sparkX = DAMAGED_WIRE_HAZARD.x + DAMAGED_WIRE_HAZARD.width * 0.5;
  const sparkZ = DAMAGED_WIRE_HAZARD.y + DAMAGED_WIRE_HAZARD.height * 0.5;
  const sparkBaseY = getTerrainHeight(sparkX, sparkZ, 'level-outside') + 1.5;
  for (let i = 0; i < 4; i++) {
    const ang = t * 15 + i * 1.6;
    translucent.addOrientedBox(
      sparkX + Math.cos(ang) * 2.2,
      sparkBaseY + 1.2 + Math.abs(Math.sin(ang * 1.7)) * 2.8,
      sparkZ + Math.sin(ang) * 2.2,
      4.2,
      0.55,
      0.55,
      ang,
      0.6,
      rgb(120, 238, 255, 0.95),
      TexId.EMISSIVE_GLOW,
      0.3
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
  for (let i = 0; i < 36; i++) {
    const mx = px + (((i * 67) % 140) - 70) + Math.sin(t * 0.8 + i) * 3;
    const mz = pz + (((i * 53) % 140) - 70) + Math.cos(t * 0.7 + i) * 3;
    const my = 2 + ((t * 2.4 + i * 3.1) % 24);
    translucent.addSphere(mx, my, mz, 0.14, 0.14, 0.14, 4, 4, rgb(255, 228, 152, 0.58), TexId.SOLID, 0);
  }
}
