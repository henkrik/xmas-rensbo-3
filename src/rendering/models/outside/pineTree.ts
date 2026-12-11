import { TexId } from '../../textures3d';
import { Color4, darkenColor, MeshBuilder, rgb } from '../meshBuilder';

interface BoughWhorlSpec {
  y: number;
  count: number;
  length: number;
  droop: number;
  rBase: number;
  rTip: number;
  angleOffset: number;
  color: Color4;
  snowCoverage: number;
}

/**
 * Adds a tapered, subtly crooked bark trunk with flared buttress roots at the base.
 */
function addOrganicTrunk(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  scale: number,
  height: number,
  baseR: number,
  topR: number,
  barkColor: Color4,
  texId: number,
  yawOffset: number,
  rootCount: number,
  crookAmp: number
): { topX: number; topY: number; topZ: number } {
  const s = scale;
  const rootBark = darkenColor(barkColor, 0.84);

  // Flared buttress roots gripping the snow mound
  for (let i = 0; i < rootCount; i++) {
    const ang = yawOffset + (i / rootCount) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.11);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const rootLen = baseR * (1.55 + ((i * 3) % 3) * 0.18);
    mb.addSegmentCylinder(
      [cx + cosA * baseR * 0.35, baseY + 2.1 * s, cz + sinA * baseR * 0.35],
      [cx + cosA * rootLen, baseY - 0.15 * s, cz + sinA * rootLen],
      baseR * 0.44,
      baseR * 0.18,
      5,
      rootBark,
      texId,
      0,
      false,
      false
    );
  }

  // 3-segment subtly crooked tapered trunk
  const y1 = baseY + height * 0.34;
  const y2 = baseY + height * 0.7;
  const y3 = baseY + height;

  const dx1 = Math.cos(yawOffset + 0.5) * crookAmp * s;
  const dz1 = Math.sin(yawOffset + 0.5) * crookAmp * s;
  const dx2 = Math.cos(yawOffset + 2.8) * crookAmp * 0.75 * s;
  const dz2 = Math.sin(yawOffset + 2.8) * crookAmp * 0.75 * s;
  const dx3 = Math.cos(yawOffset + 1.2) * crookAmp * 0.35 * s;
  const dz3 = Math.sin(yawOffset + 1.2) * crookAmp * 0.35 * s;

  const r1 = baseR + (topR - baseR) * 0.38;
  const r2 = baseR + (topR - baseR) * 0.74;

  mb.addSegmentCylinder(
    [cx, baseY - 0.1 * s, cz],
    [cx + dx1, y1, cz + dz1],
    baseR * 1.12,
    r1,
    7,
    barkColor,
    texId,
    0,
    false,
    false
  );
  mb.addSegmentCylinder(
    [cx + dx1, y1 - 0.25 * s, cz + dz1],
    [cx + dx2, y2, cz + dz2],
    r1 * 1.02,
    r2,
    6,
    barkColor,
    texId,
    0,
    false,
    false
  );
  mb.addSegmentCylinder(
    [cx + dx2, y2 - 0.25 * s, cz + dz2],
    [cx + dx3, y3, cz + dz3],
    r2 * 1.02,
    topR,
    5,
    barkColor,
    texId,
    0,
    false,
    true
  );

  return { topX: cx + dx3, topY: y3, topZ: cz + dz3 };
}

/**
 * Adds a natural whorl of asymmetric drooping pine boughs with frosted snow caps on upper surfaces.
 */
function addBoughWhorl(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  scale: number,
  yawOffset: number,
  spec: BoughWhorlSpec,
  snowColor: Color4
): void {
  const s = scale;
  const darkUnder = darkenColor(spec.color, 0.78);

  for (let i = 0; i < spec.count; i++) {
    // Organic angular and length jitter per bough
    const jitter = Math.sin(i * 2.37 + spec.y * 0.41) * 0.16;
    const ang = yawOffset + spec.angleOffset + (i / spec.count) * Math.PI * 2 + jitter;
    const lenMul = 0.88 + ((i * 7 + Math.round(spec.y)) % 5) * 0.06;
    const yJitter = Math.cos(i * 1.9 + spec.y * 0.3) * 0.45 * s;

    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const len = spec.length * lenMul * s;
    const droop = spec.droop * lenMul * s;

    const p0x = cx + cosA * 0.55 * s;
    const p0y = baseY + spec.y * s + yJitter;
    const p0z = cz + sinA * 0.55 * s;

    const p1x = cx + cosA * len;
    const p1y = p0y - droop;
    const p1z = cz + sinA * len;

    const r0 = spec.rBase * s;
    const r1 = spec.rTip * s;

    // Main drooping pine bough frond
    mb.addSegmentCylinder(
      [p0x, p0y, p0z],
      [p1x, p1y, p1z],
      r0,
      r1,
      6,
      i % 2 === 0 ? spec.color : darkUnder,
      TexId.PINE_FOLIAGE,
      0,
      false,
      true
    );

    // Frosted snow cap nestled on the upper surface of the bough
    if (spec.snowCoverage > 0) {
      const snowStartT = 0.14;
      const snowEndT = Math.min(0.96, 0.72 + spec.snowCoverage * 0.24);
      const sx0 = p0x + (p1x - p0x) * snowStartT;
      const sy0 = p0y + (p1y - p0y) * snowStartT + r0 * 0.56;
      const sz0 = p0z + (p1z - p0z) * snowStartT;

      const sx1 = p0x + (p1x - p0x) * snowEndT;
      const sy1 = p0y + (p1y - p0y) * snowEndT + r1 * 0.62 + 0.18 * s;
      const sz1 = p0z + (p1z - p0z) * snowEndT;

      mb.addSegmentCylinder(
        [sx0, sy0, sz0],
        [sx1, sy1, sz1],
        r0 * 0.72 * spec.snowCoverage,
        r1 * 0.65 * spec.snowCoverage,
        5,
        snowColor,
        TexId.SNOW,
        0,
        false,
        true
      );
    }
  }
}

export function addPineTree3D(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  variant: number,
  scale = 1.0,
  festiveLights = false
): void {
  const s = scale;
  // Deterministic per-position yaw offset (0 at studio origin)
  const yawOffset = (cx * 0.073 + cz * 0.119) % (Math.PI * 2);

  // Grounding snow mound at base of trunk
  mb.addSphere(cx, baseY + 0.35 * s, cz, 4.3 * s, 1.35 * s, 4.3 * s, 4, 8, rgb(242, 248, 255), TexId.SNOW, 0);

  if (variant === 0) {
    // Variant 0: Hero Norway spruce with root flare, organic trunk, and 5 layered snow-laden bough whorls
    const trunkTop = addOrganicTrunk(
      mb,
      cx,
      baseY,
      cz,
      s,
      23.5 * s,
      2.2 * s,
      0.3 * s,
      rgb(92, 58, 33),
      TexId.WOOD_GRAIN,
      yawOffset,
      4,
      0.45
    );

    // Dark inner foliage core for deep interior shadow volume (no hollow gaps between boughs)
    mb.addCone(cx, baseY + 5.2 * s, cz, 5.2 * s, 9.0 * s, 6, rgb(18, 62, 34), TexId.PINE_FOLIAGE, 0);
    mb.addCone(cx, baseY + 11.2 * s, cz, 4.0 * s, 8.2 * s, 6, rgb(22, 74, 40), TexId.PINE_FOLIAGE, 0);
    mb.addCone(cx, baseY + 17.0 * s, cz, 2.6 * s, 7.0 * s, 6, rgb(32, 96, 52), TexId.PINE_FOLIAGE, 0);

    const snowCol = rgb(244, 249, 255);
    const whorls: BoughWhorlSpec[] = [
      { y: 7.4, count: 6, length: 9.2, droop: 2.8, rBase: 2.45, rTip: 0.42, angleOffset: 0.0, color: rgb(26, 86, 46), snowCoverage: 0.88 },
      { y: 11.8, count: 5, length: 7.6, droop: 2.3, rBase: 2.15, rTip: 0.38, angleOffset: 0.58, color: rgb(32, 102, 54), snowCoverage: 0.92 },
      { y: 15.8, count: 5, length: 5.9, droop: 1.85, rBase: 1.8, rTip: 0.32, angleOffset: 1.15, color: rgb(40, 118, 64), snowCoverage: 0.96 },
      { y: 19.5, count: 4, length: 4.1, droop: 1.35, rBase: 1.4, rTip: 0.26, angleOffset: 0.35, color: rgb(50, 134, 74), snowCoverage: 1.0 },
      { y: 22.4, count: 3, length: 2.5, droop: 0.85, rBase: 1.0, rTip: 0.2, angleOffset: 0.95, color: rgb(58, 144, 82), snowCoverage: 1.0 },
    ];

    for (const w of whorls) {
      addBoughWhorl(mb, cx, baseY, cz, s, yawOffset, w, snowCol);
    }

    // Sculpted spruce crown spire & snow cap
    mb.addCone(trunkTop.topX, baseY + 22.8 * s, trunkTop.topZ, 2.3 * s, 4.6 * s, 7, rgb(52, 138, 78), TexId.PINE_FOLIAGE, 0);
    mb.addCone(trunkTop.topX, baseY + 24.1 * s, trunkTop.topZ, 1.75 * s, 3.6 * s, 7, rgb(246, 250, 255), TexId.SNOW, 0);

    if (festiveLights) {
      const bulbCols: Color4[] = [
        rgb(255, 224, 112),
        rgb(255, 92, 76),
        rgb(92, 242, 148),
        rgb(112, 206, 255),
      ];
      for (let i = 0; i < 8; i++) {
        const ang = yawOffset + (i / 8) * Math.PI * 2 + 0.3;
        const hT = (i % 4) * 0.22;
        const r = (7.4 - hT * 4.5) * s;
        const by = baseY + (7.5 + hT * 13.5) * s;
        mb.addSphere(
          cx + Math.cos(ang) * r,
          by,
          cz + Math.sin(ang) * r,
          0.52 * s,
          0.52 * s,
          0.52 * s,
          4,
          6,
          bulbCols[i % bulbCols.length],
          TexId.EMISSIVE_GLOW,
          0
        );
      }
    }
  } else if (variant === 1) {
    // Variant 1: Twin sister alpine pines
    addPineTree3D(mb, cx - 3.4 * s, baseY, cz + 1.5 * s, 0, 0.74 * s, festiveLights);
    addPineTree3D(mb, cx + 3.2 * s, baseY, cz - 1.2 * s, 2, 0.88 * s, false);
  } else if (variant === 2) {
    // Variant 2: Frosty blue-teal conical spruce
    const trunkTop = addOrganicTrunk(
      mb,
      cx,
      baseY,
      cz,
      s,
      21.5 * s,
      1.9 * s,
      0.26 * s,
      rgb(84, 52, 30),
      TexId.WOOD_GRAIN,
      yawOffset + 0.8,
      3,
      0.35
    );

    mb.addCone(cx, baseY + 4.8 * s, cz, 4.4 * s, 9.5 * s, 6, rgb(22, 74, 54), TexId.PINE_FOLIAGE, 0);
    mb.addCone(cx, baseY + 11.5 * s, cz, 3.2 * s, 8.8 * s, 6, rgb(32, 96, 70), TexId.PINE_FOLIAGE, 0);

    const snowCol = rgb(242, 249, 255);
    const whorls: BoughWhorlSpec[] = [
      { y: 6.6, count: 5, length: 7.8, droop: 2.5, rBase: 2.15, rTip: 0.36, angleOffset: 0.2, color: rgb(30, 96, 70), snowCoverage: 0.9 },
      { y: 11.4, count: 5, length: 6.2, droop: 2.1, rBase: 1.85, rTip: 0.32, angleOffset: 0.82, color: rgb(42, 118, 88), snowCoverage: 0.95 },
      { y: 16.0, count: 4, length: 4.5, droop: 1.5, rBase: 1.45, rTip: 0.26, angleOffset: 0.15, color: rgb(54, 138, 104), snowCoverage: 1.0 },
      { y: 19.8, count: 3, length: 2.8, droop: 0.95, rBase: 1.05, rTip: 0.2, angleOffset: 0.9, color: rgb(64, 150, 114), snowCoverage: 1.0 },
    ];

    for (const w of whorls) {
      addBoughWhorl(mb, cx, baseY, cz, s, yawOffset + 0.8, w, snowCol);
    }

    mb.addCone(trunkTop.topX, baseY + 20.6 * s, trunkTop.topZ, 2.2 * s, 4.8 * s, 7, rgb(58, 142, 108), TexId.PINE_FOLIAGE, 0);
    mb.addCone(trunkTop.topX, baseY + 21.9 * s, trunkTop.topZ, 1.7 * s, 3.8 * s, 7, rgb(244, 250, 255), TexId.SNOW, 0);
  } else if (variant === 3) {
    // Variant 3: Sculpted Nordic Scots pine (curved reddish bark trunk + multi-lobe canopy)
    const trunkTop = addOrganicTrunk(
      mb,
      cx,
      baseY,
      cz,
      s,
      19.0 * s,
      2.2 * s,
      1.05 * s,
      rgb(138, 72, 38),
      TexId.WOOD_GRAIN,
      yawOffset + 0.4,
      4,
      1.15
    );

    // Sculpted upper structural limbs branching into the crown
    const limbBark = rgb(156, 84, 44);
    const limb1: [number, number, number] = [cx - 2.6 * s, baseY + 18.2 * s, cz + 0.9 * s];
    const limb2: [number, number, number] = [cx + 2.8 * s, baseY + 20.0 * s, cz - 1.0 * s];
    const limb3: [number, number, number] = [cx + 0.2 * s, baseY + 21.8 * s, cz + 1.2 * s];

    mb.addSegmentCylinder([trunkTop.topX, baseY + 14.2 * s, trunkTop.topZ], limb1, 0.95 * s, 0.45 * s, 6, limbBark, TexId.WOOD_GRAIN, 0, false, false);
    mb.addSegmentCylinder([trunkTop.topX, baseY + 15.8 * s, trunkTop.topZ], limb2, 0.88 * s, 0.42 * s, 6, limbBark, TexId.WOOD_GRAIN, 0, false, false);
    mb.addSegmentCylinder([trunkTop.topX, baseY + 17.6 * s, trunkTop.topZ], limb3, 0.72 * s, 0.35 * s, 5, limbBark, TexId.WOOD_GRAIN, 0, false, false);

    // Multi-lobe Scots pine foliage pads + snow caps
    mb.addOrientedEllipsoid(limb1[0], limb1[1] + 0.4 * s, limb1[2], 6.2 * s, 3.3 * s, 5.4 * s, yawOffset + 0.3, -0.08, 4, 7, rgb(32, 96, 50), TexId.PINE_FOLIAGE, 0);
    mb.addOrientedEllipsoid(limb2[0], limb2[1] + 0.5 * s, limb2[2], 5.8 * s, 3.1 * s, 5.2 * s, yawOffset - 0.5, 0.06, 4, 7, rgb(44, 114, 62), TexId.PINE_FOLIAGE, 0);
    mb.addOrientedEllipsoid(limb3[0], limb3[1] + 0.3 * s, limb3[2], 5.0 * s, 2.7 * s, 4.8 * s, yawOffset + 1.1, -0.04, 4, 7, rgb(52, 126, 70), TexId.PINE_FOLIAGE, 0);

    // Snow pillows resting on upper canopy lobes
    mb.addOrientedEllipsoid(limb1[0], limb1[1] + 2.4 * s, limb1[2], 5.1 * s, 1.55 * s, 4.4 * s, yawOffset + 0.3, -0.08, 4, 7, rgb(244, 249, 255), TexId.SNOW, 0);
    mb.addOrientedEllipsoid(limb2[0], limb2[1] + 2.4 * s, limb2[2], 4.8 * s, 1.5 * s, 4.2 * s, yawOffset - 0.5, 0.06, 4, 7, rgb(246, 250, 255), TexId.SNOW, 0);
    mb.addOrientedEllipsoid(limb3[0], limb3[1] + 2.1 * s, limb3[2], 4.2 * s, 1.35 * s, 3.9 * s, yawOffset + 1.1, -0.04, 4, 7, rgb(248, 252, 255), TexId.SNOW, 0);
  } else {
    // Variant 4: High-Fi Winter Silver Birch with multi-limbed crown & snow pillows
    const trunkTop = addOrganicTrunk(
      mb,
      cx,
      baseY,
      cz,
      s,
      16.8 * s,
      1.85 * s,
      0.85 * s,
      rgb(244, 242, 238),
      TexId.BIRCH_BARK,
      yawOffset + 1.2,
      3,
      0.75
    );

    const limbBark = rgb(238, 235, 230);
    const l1: [number, number, number] = [cx - 2.8 * s, baseY + 17.2 * s, cz + 0.8 * s];
    const l2: [number, number, number] = [cx + 2.7 * s, baseY + 18.0 * s, cz - 0.7 * s];
    const l3: [number, number, number] = [cx + 0.2 * s, baseY + 19.6 * s, cz + 0.5 * s];

    mb.addSegmentCylinder([trunkTop.topX, baseY + 10.8 * s, trunkTop.topZ], l1, 0.75 * s, 0.32 * s, 6, limbBark, TexId.BIRCH_BARK, 0, false, false);
    mb.addSegmentCylinder([trunkTop.topX, baseY + 11.6 * s, trunkTop.topZ], l2, 0.72 * s, 0.3 * s, 6, limbBark, TexId.BIRCH_BARK, 0, false, false);
    mb.addSegmentCylinder([trunkTop.topX, baseY + 14.0 * s, trunkTop.topZ], l3, 0.65 * s, 0.26 * s, 5, limbBark, TexId.BIRCH_BARK, 0, false, false);

    mb.addOrientedEllipsoid(l1[0], l1[1], l1[2], 4.4 * s, 3.0 * s, 4.0 * s, yawOffset + 0.2, 0.08, 4, 7, rgb(232, 242, 252), TexId.SNOW, 0);
    mb.addOrientedEllipsoid(l2[0], l2[1], l2[2], 4.2 * s, 2.8 * s, 3.8 * s, yawOffset - 0.4, -0.06, 4, 7, rgb(236, 245, 255), TexId.SNOW, 0);
    mb.addOrientedEllipsoid(l3[0], l3[1], l3[2], 4.8 * s, 3.1 * s, 4.4 * s, yawOffset + 0.8, 0.04, 4, 7, rgb(246, 250, 255), TexId.SNOW, 0);
  }
}
