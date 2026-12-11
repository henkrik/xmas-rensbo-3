import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBazookaGeometry3D(
  mb: MeshBuilder,
  cx: number,
  shoulderY: number,
  cz: number,
  fx: number,
  fz: number,
  rx: number,
  rz: number,
  yaw: number,
  scale = 1
): void {
  // Preserve exact shoulder-mounted launch tube origin
  const tx = cx + fx * 1.2 * scale + rx * 3.8 * scale;
  const ty = shoulderY + 1.4 * scale;
  const tz = cz + fz * 1.2 * scale + rz * 3.8 * scale;

  // Local right axis orthogonal to (fx, 0, fz) so dropped pickups (rx=0, rz=0) still orient sight/details properly
  const rightX = -fz;
  const rightZ = fx;

  const pt = (f: number, u: number, r = 0): [number, number, number] => {
    const fs = f * scale;
    const us = u * scale;
    const rs = r * scale;
    return [
      tx + fx * fs + rightX * rs,
      ty + us,
      tz + fz * fs + rightZ * rs,
    ];
  };

  // Stylized weathered olive-and-gunmetal rocket launcher palette
  const tubeOlive = rgb(78, 98, 58);
  const tubeOliveDark = rgb(58, 74, 44);
  const gunmetal = rgb(54, 60, 72);
  const steelBright = rgb(124, 134, 150);
  const steelDark = rgb(24, 28, 36);
  const brass = rgb(220, 174, 66);
  const warheadRed = rgb(210, 48, 38);
  const gripWood = rgb(96, 68, 48);
  const lensCyan = rgb(118, 212, 238);

  const majorOutline = 0.26 * scale;
  const medOutline = 0.22 * scale;

  // 1. Weathered olive-and-gunmetal cylindrical rocket launch tube
  mb.addSegmentCylinder(
    pt(-6.6, 0),
    pt(6.6, 0),
    1.12 * scale,
    1.12 * scale,
    10,
    tubeOlive,
    TexId.METAL_BRUSHED,
    majorOutline
  );

  // Mid-tube olive reinforcement sleeve
  mb.addSegmentCylinder(
    pt(-1.8, 0),
    pt(2.6, 0),
    1.18 * scale,
    1.18 * scale,
    10,
    tubeOliveDark,
    TexId.METAL_BRUSHED,
    0
  );

  // Heavy gunmetal barrel clamps / reinforcement bands
  for (const bf of [-4.2, 0.2, 4.4]) {
    mb.addSegmentCylinder(
      pt(bf - 0.32, 0),
      pt(bf + 0.32, 0),
      1.26 * scale,
      1.26 * scale,
      10,
      gunmetal,
      TexId.METAL_BRUSHED,
      medOutline
    );
  }

  // Ergonomic shoulder rest pad underneath
  const [srx, sry, srz] = pt(-1.2, -1.24);
  mb.addOrientedBox(srx, sry, srz, 2.4 * scale, 0.42 * scale, 1.35 * scale, yaw, 0, gunmetal, TexId.SOLID, medOutline);

  // 2. Flared rear venturi exhaust cone & machined steel lip
  mb.addSegmentCylinder(
    pt(-8.45, 0),
    pt(-6.55, 0),
    1.62 * scale,
    1.08 * scale,
    10,
    gunmetal,
    TexId.METAL_BRUSHED,
    majorOutline
  );
  mb.addSegmentCylinder(
    pt(-8.62, 0),
    pt(-8.36, 0),
    1.7 * scale,
    1.68 * scale,
    10,
    steelBright,
    TexId.METAL_BRUSHED,
    medOutline
  );
  // Dark exhaust bore recess
  mb.addSegmentCylinder(
    pt(-8.66, 0),
    pt(-8.54, 0),
    1.28 * scale,
    1.28 * scale,
    8,
    steelDark,
    TexId.SOLID,
    0
  );

  // 3. Front blast shield ring & muzzle collar
  mb.addSegmentCylinder(
    pt(6.35, 0),
    pt(7.45, 0),
    1.34 * scale,
    1.34 * scale,
    10,
    gunmetal,
    TexId.METAL_BRUSHED,
    majorOutline
  );
  // Wide flared front blast-shield disc
  mb.addSegmentCylinder(
    pt(6.62, 0),
    pt(6.98, 0),
    1.88 * scale,
    1.84 * scale,
    10,
    steelBright,
    TexId.METAL_BRUSHED,
    medOutline
  );
  // Dark front bore recess
  mb.addSegmentCylinder(
    pt(7.38, 0),
    pt(7.52, 0),
    0.96 * scale,
    0.96 * scale,
    8,
    steelDark,
    TexId.SOLID,
    0
  );

  // 4. Loaded finned warhead nose peeking from the muzzle
  mb.addSegmentCylinder(
    pt(7.15, 0),
    pt(8.55, 0),
    0.86 * scale,
    0.42 * scale,
    8,
    warheadRed,
    TexId.SOLID,
    medOutline
  );
  // Brass fuse tip at warhead nose
  mb.addSegmentCylinder(
    pt(8.52, 0),
    pt(9.18, 0),
    0.42 * scale,
    0.08 * scale,
    8,
    brass,
    TexId.METAL_BRUSHED,
    medOutline
  );
  // 4 stabilizer fins around the warhead collar
  const [fTopX, fTopY, fTopZ] = pt(7.58, 0.78);
  mb.addOrientedBox(fTopX, fTopY, fTopZ, 0.78 * scale, 0.56 * scale, 0.1 * scale, yaw, 0, steelBright, TexId.METAL_BRUSHED, 0);
  const [fBotX, fBotY, fBotZ] = pt(7.58, -0.78);
  mb.addOrientedBox(fBotX, fBotY, fBotZ, 0.78 * scale, 0.56 * scale, 0.1 * scale, yaw, 0, steelBright, TexId.METAL_BRUSHED, 0);
  for (const side of [-1, 1] as const) {
    const [fsx, fsy, fsz] = pt(7.58, 0, side * 0.78);
    mb.addOrientedBox(fsx, fsy, fsz, 0.78 * scale, 0.1 * scale, 0.56 * scale, yaw, 0, steelBright, TexId.METAL_BRUSHED, 0);
  }

  // 5. Brass-accented optical sight scope (mounted on left side of tube)
  const [sbx, sby, sbz] = pt(2.2, 0.68, -1.05);
  mb.addOrientedBox(sbx, sby, sbz, 1.2 * scale, 0.48 * scale, 0.92 * scale, yaw, 0, gunmetal, TexId.METAL_BRUSHED, 0);
  // Main scope cylinder
  mb.addSegmentCylinder(
    pt(1.15, 1.08, -1.52),
    pt(3.35, 1.08, -1.52),
    0.38 * scale,
    0.42 * scale,
    8,
    gunmetal,
    TexId.METAL_BRUSHED,
    medOutline
  );
  // Brass front objective bell & rear eyepiece
  mb.addSegmentCylinder(
    pt(3.32, 1.08, -1.52),
    pt(3.82, 1.08, -1.52),
    0.44 * scale,
    0.54 * scale,
    8,
    brass,
    TexId.METAL_BRUSHED,
    medOutline
  );
  mb.addSegmentCylinder(
    pt(0.82, 1.08, -1.52),
    pt(1.18, 1.08, -1.52),
    0.48 * scale,
    0.4 * scale,
    8,
    brass,
    TexId.METAL_BRUSHED,
    0
  );
  // Tinted optical glass lens
  mb.addSegmentCylinder(
    pt(3.8, 1.08, -1.52),
    pt(3.86, 1.08, -1.52),
    0.4 * scale,
    0.4 * scale,
    8,
    lensCyan,
    TexId.SOLID,
    0
  );

  // 6. Trigger grip, forward grip & sling mounts
  const [tgx, tgy, tgz] = pt(1.65, -1.88);
  mb.addOrientedBox(tgx, tgy, tgz, 1.05 * scale, 2.05 * scale, 0.78 * scale, yaw, -0.14, gunmetal, TexId.METAL_BRUSHED, medOutline);
  for (const side of [-1, 1] as const) {
    const [wx, wy, wz] = pt(1.65, -1.92, side * 0.4);
    mb.addOrientedBox(wx, wy, wz, 0.88 * scale, 1.65 * scale, 0.12 * scale, yaw, -0.14, gripWood, TexId.SOLID, 0);
  }
  // Trigger guard & brass trigger
  const [gdX, gdY, gdZ] = pt(2.45, -1.48);
  mb.addOrientedBox(gdX, gdY, gdZ, 0.85 * scale, 0.12 * scale, 0.34 * scale, yaw, 0, gunmetal, TexId.METAL_BRUSHED, 0);
  const [trX, trY, trZ] = pt(2.38, -1.24);
  mb.addOrientedBox(trX, trY, trZ, 0.14 * scale, 0.38 * scale, 0.16 * scale, yaw, 0, brass, TexId.METAL_BRUSHED, 0);

  // Forward support grip
  const [fgx, fgy, fgz] = pt(4.45, -1.78);
  mb.addOrientedBox(fgx, fgy, fgz, 0.82 * scale, 1.65 * scale, 0.7 * scale, yaw, 0.12, gunmetal, TexId.METAL_BRUSHED, medOutline);

  // Front & rear sling mount loops underneath barrel clamps
  for (const sf of [-4.2, 4.4]) {
    const [sx, sy, sz] = pt(sf, -1.38);
    mb.addOrientedBox(sx, sy, sz, 0.42 * scale, 0.34 * scale, 0.56 * scale, yaw, 0, steelBright, TexId.METAL_BRUSHED, 0);
  }
}
