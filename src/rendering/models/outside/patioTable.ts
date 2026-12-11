import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addPatioTable3D(mb: MeshBuilder, ts: number): void {
  const px = 8 * ts; // 128
  const pz = 15 * ts; // 240
  const baseY = getTerrainHeight(px, pz, 'level-outside');

  // Warm Nordic weathered cedar & pine palette
  const plankTones: readonly Color4[] = [
    rgb(156, 102, 54),
    rgb(148, 94, 48),
    rgb(162, 108, 58),
    rgb(150, 96, 50),
    rgb(158, 104, 55),
  ];
  const frameWood = rgb(118, 74, 38);
  const frameDark = rgb(98, 60, 30);
  const benchWoodA = rgb(148, 95, 49);
  const benchWoodB = rgb(140, 88, 44);
  const ironDark = rgb(52, 56, 64);
  const brassWarm = rgb(224, 182, 74);
  const snowBright = rgb(244, 249, 255);

  const tableY = baseY + 5.35;

  // 1. Sturdy Angled A-Frame Legs, Bench Cross-Beams & Longitudinal Stretcher
  for (const sideX of [-7.8, 7.8] as const) {
    const lx = px + sideX;
    // Splayed A-frame timber legs (front & back)
    mb.addSegmentCylinder(
      [lx, baseY, pz - 8.0],
      [lx, tableY + 0.1, pz - 4.6],
      0.88,
      0.82,
      6,
      frameWood,
      TexId.WOOD_GRAIN,
      0.26,
      true,
      true
    );
    mb.addSegmentCylinder(
      [lx, baseY, pz + 8.0],
      [lx, tableY + 0.1, pz + 4.6],
      0.88,
      0.82,
      6,
      frameWood,
      TexId.WOOD_GRAIN,
      0.26,
      true,
      true
    );
    // Horizontal bench-support cross-beam spanning both benches
    mb.addBeveledBox(lx, baseY + 1.45, pz, 1.35, 1.15, 23.2, 0.2, frameDark, TexId.WOOD_GRAIN, 0.25);
    // Underside tabletop cleat
    mb.addBox(lx, tableY - 0.85, pz, 1.3, 0.95, 13.4, frameDark, TexId.WOOD_GRAIN, 0.24);
    // Wrought-iron gusset bolts at A-frame cross-beam joints
    for (const bz of [-6.4, 6.4] as const) {
      mb.addBox(lx + (sideX < 0 ? -0.7 : 0.7), baseY + 1.8, pz + bz, 0.25, 0.55, 0.55, ironDark, TexId.METAL_BRUSHED, 0);
    }
  }

  // Central longitudinal stretcher beam + diagonal knee braces
  mb.addBox(px, baseY + 1.55, pz, 16.4, 0.95, 1.1, frameDark, TexId.WOOD_GRAIN, 0.24);
  mb.addSegmentCylinder(
    [px - 2.2, baseY + 2.2, pz],
    [px - 7.4, tableY - 0.3, pz],
    0.48,
    0.48,
    6,
    frameWood,
    TexId.WOOD_GRAIN,
    0.24,
    false,
    false
  );
  mb.addSegmentCylinder(
    [px + 2.2, baseY + 2.2, pz],
    [px + 7.4, tableY - 0.3, pz],
    0.48,
    0.48,
    6,
    frameWood,
    TexId.WOOD_GRAIN,
    0.24,
    false,
    false
  );

  // 2. Tabletop: 5 Individual Chamfered Planks with Crisp Gaps & Carriage Bolts
  const plankZOffsets = [-5.8, -2.9, 0, 2.9, 5.8];
  for (let i = 0; i < plankZOffsets.length; i++) {
    const zOff = plankZOffsets[i];
    mb.addBeveledBox(px, tableY, pz + zOff, 23.2, 1.05, 2.52, 0.24, plankTones[i], TexId.WOOD_GRAIN, 0.26);
    // Recessed iron carriage bolt heads above the two cleats
    for (const bx of [-7.8, 7.8] as const) {
      mb.addBox(px + bx, tableY + 1.02, pz + zOff, 0.38, 0.14, 0.38, ironDark, TexId.METAL_BRUSHED, 0);
    }
  }

  // 3. Paired Nordic Timber Benches (2 Chamfered Planks Each + Gaps)
  for (const benchSign of [-1, 1] as const) {
    const bz = pz + benchSign * 10.4;
    mb.addBeveledBox(px, baseY + 2.55, bz - 1.05, 21.4, 0.95, 1.82, 0.2, benchWoodA, TexId.WOOD_GRAIN, 0.25);
    mb.addBeveledBox(px, baseY + 2.55, bz + 1.05, 21.4, 0.95, 1.82, 0.2, benchWoodB, TexId.WOOD_GRAIN, 0.25);
  }

  // 4. Delicate Sculpted Snow Patches (preserving visible wood planks & gaps)
  const topSurfaceY = tableY + 1.05;
  const tableSnowPatches: ReadonlyArray<[number, number, number, number, number]> = [
    [-8.4, -4.4, 3.2, 0.55, 2.4],
    [-6.2, -5.6, 2.2, 0.45, 1.6],
    [7.8, 4.2, 3.4, 0.58, 2.5],
    [9.4, 2.2, 2.1, 0.42, 1.7],
    [-9.2, 4.8, 2.6, 0.48, 2.0],
    [8.6, -5.0, 2.5, 0.46, 1.9],
  ];
  for (const [dx, dz, rx, ry, rz] of tableSnowPatches) {
    mb.addOrientedEllipsoid(px + dx, topSurfaceY + ry * 0.35, pz + dz, rx, ry, rz, 0.2, 0, 4, 6, snowBright, TexId.SNOW, 0.22);
  }
  // Small snow puffs on bench ends
  for (const [dx, dz] of [
    [-8.2, -10.4],
    [8.0, -10.2],
    [-7.8, 10.5],
    [8.4, 10.3],
  ] as const) {
    mb.addOrientedEllipsoid(px + dx, baseY + 3.65, pz + dz, 2.4, 0.45, 1.6, 0.15, 0, 4, 6, snowBright, TexId.SNOW, 0.22);
  }

  // 5. Festive Centerpiece: Pine Bough Runner, Pinecones, Storm Lantern & Glögg Mug
  const pineGreen = rgb(44, 98, 56);
  const pineLight = rgb(62, 122, 68);
  const berryRed = rgb(216, 36, 44);
  const coneBrown = rgb(104, 64, 34);

  // Layered evergreen pine sprigs along center of table
  mb.addOrientedEllipsoid(px - 2.4, topSurfaceY + 0.32, pz + 0.4, 3.6, 0.42, 1.35, 0.22, 0, 4, 6, pineGreen, TexId.PINE_FOLIAGE, 0.22);
  mb.addOrientedEllipsoid(px + 2.2, topSurfaceY + 0.32, pz - 0.3, 3.4, 0.4, 1.25, -0.28, 0, 4, 6, pineLight, TexId.PINE_FOLIAGE, 0.22);
  mb.addOrientedEllipsoid(px + 0.2, topSurfaceY + 0.36, pz + 1.1, 2.4, 0.38, 1.1, 0.55, 0, 4, 6, pineGreen, TexId.PINE_FOLIAGE, 0.22);

  // 3 sculpted pinecones nestled in the boughs
  for (const [cx, cz, yaw] of [
    [-3.8, 1.1, 0.4],
    [0.8, 1.6, -0.5],
    [3.9, -1.0, 0.8],
  ] as const) {
    mb.addOrientedEllipsoid(px + cx, topSurfaceY + 0.58, pz + cz, 0.72, 0.46, 0.48, yaw, 0.18, 4, 6, coneBrown, TexId.WOOD_GRAIN, 0.22);
  }
  // Festive red holly berries (zero outline for crisp micro-detail)
  for (const [bx, bz] of [
    [-2.4, 1.3],
    [-2.0, 1.55],
    [1.8, 0.9],
    [2.1, 0.65],
    [-0.5, -1.2],
  ] as const) {
    mb.addSphere(px + bx, topSurfaceY + 0.58, pz + bz, 0.22, 0.22, 0.22, 4, 5, berryRed, TexId.SOLID, 0);
  }

  // Nordic wrought-iron storm lantern (slightly off-center)
  const lx = px - 0.8;
  const lz = pz - 0.3;
  // Stepped lantern base
  mb.addCylinder(lx, topSurfaceY, lz, 1.35, 1.18, 0.45, 8, ironDark, TexId.METAL_BRUSHED, 0.24);
  // Warm glowing glass core
  mb.addCylinder(lx, topSurfaceY + 0.45, lz, 0.86, 0.92, 2.2, 8, rgb(255, 206, 108), TexId.EMISSIVE_GLOW, 0);
  // 4 thin wrought-iron corner struts
  for (const [sx, sz] of [
    [-0.95, -0.95],
    [0.95, -0.95],
    [-0.95, 0.95],
    [0.95, 0.95],
  ] as const) {
    mb.addBox(lx + sx, topSurfaceY + 0.4, lz + sz, 0.18, 2.35, 0.18, ironDark, TexId.METAL_BRUSHED, 0);
  }
  // Pitched lantern hood + chimney cap + brass ring
  mb.addCylinder(lx, topSurfaceY + 2.65, lz, 1.38, 0.55, 0.75, 8, ironDark, TexId.METAL_BRUSHED, 0.24);
  mb.addCylinder(lx, topSurfaceY + 3.4, lz, 0.48, 0.36, 0.35, 8, brassWarm, TexId.METAL_BRUSHED, 0.22);
  mb.addTorus(lx, topSurfaceY + 4.1, lz, 0.42, 0.09, 8, 5, 'z', brassWarm, TexId.METAL_BRUSHED, 0.2);

  // Festive red ceramic cocoa / glögg mug
  const mx = px + 3.1;
  const mz = pz + 1.35;
  mb.addCylinder(mx, topSurfaceY, mz, 0.72, 0.78, 1.38, 8, rgb(198, 42, 46), TexId.SOLID, 0.24);
  // Dark hot cocoa surface inside mug
  mb.addCylinder(mx, topSurfaceY + 1.24, mz, 0.64, 0.64, 0.12, 8, rgb(76, 40, 24), TexId.SOLID, 0);
  // Tiny marshmallow floating on cocoa
  mb.addBox(mx + 0.14, topSurfaceY + 1.32, mz - 0.1, 0.26, 0.2, 0.26, snowBright, TexId.SOLID, 0);
  // Curved ceramic mug handle
  mb.addTorus(mx + 0.76, topSurfaceY + 0.72, mz, 0.36, 0.1, 8, 5, 'z', rgb(238, 232, 220), TexId.SOLID, 0.2);
}
