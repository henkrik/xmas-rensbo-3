import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addUziGeometry3D(
  mb: MeshBuilder,
  hx: number,
  hy: number,
  hz: number,
  dirX: number,
  dirY: number,
  dirZ: number,
  upGX: number,
  upGY: number,
  upGZ: number,
  yaw: number,
  gunPitch: number,
  scale = 1,
  alpha = 1
): void {
  // Right axis = Forward (dir) x Up (upG)
  const rightX = dirY * upGZ - dirZ * upGY;
  const rightY = dirZ * upGX - dirX * upGZ;
  const rightZ = dirX * upGY - dirY * upGX;

  // Local-to-world point helper in weapon (forward, up, right) coordinates
  const pt = (f: number, u: number, r = 0): [number, number, number] => {
    const fs = f * scale;
    const us = u * scale;
    const rs = r * scale;
    return [
      hx + dirX * fs + upGX * us + rightX * rs,
      hy + dirY * fs + upGY * us + rightY * rs,
      hz + dirZ * fs + upGZ * us + rightZ * rs,
    ];
  };

  // Stylized Switch 2 gunmetal, matte parkerized steel & warm bakelite palette
  const gunmetal = rgb(70, 78, 94, alpha);
  const parkerized = rgb(48, 54, 66, alpha);
  const steelBright = rgb(116, 126, 144, alpha);
  const steelDark = rgb(26, 30, 38, alpha);
  const polymerWarm = rgb(82, 60, 46, alpha);
  const polymerLight = rgb(108, 82, 64, alpha);
  const brassAccent = rgb(198, 160, 88, alpha);

  const majorOutline = 0.25 * scale;
  const medOutline = 0.22 * scale;

  // 1. Stamped-steel upper receiver + chamfered top cover + longitudinal fluting
  const [urx, ury, urz] = pt(1.1, 1.44);
  mb.addOrientedBox(
    urx,
    ury,
    urz,
    4.7 * scale,
    1.12 * scale,
    1.12 * scale,
    yaw,
    gunPitch,
    gunmetal,
    TexId.METAL_BRUSHED,
    majorOutline
  );

  // Chamfered top cover plate (catches rim & specular light)
  const [tcx, tcy, tcz] = pt(1.05, 2.08);
  mb.addOrientedBox(
    tcx,
    tcy,
    tcz,
    4.45 * scale,
    0.26 * scale,
    0.86 * scale,
    yaw,
    gunPitch,
    steelBright,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // Stamped-steel longitudinal fluting ribs on left & right sides
  for (const side of [-1, 1] as const) {
    const [rx, ry, rz] = pt(1.0, 1.5, side * 0.57);
    mb.addOrientedBox(
      rx,
      ry,
      rz,
      3.8 * scale,
      0.22 * scale,
      0.1 * scale,
      yaw,
      gunPitch,
      steelBright,
      TexId.METAL_BRUSHED,
      0
    );
  }

  // Ejection port recess & bright machined bolt face (right side)
  const [epx, epy, epz] = pt(1.25, 1.66, 0.58);
  mb.addOrientedBox(
    epx,
    epy,
    epz,
    1.15 * scale,
    0.42 * scale,
    0.06 * scale,
    yaw,
    gunPitch,
    steelDark,
    TexId.SOLID,
    0
  );
  const [btx, bty, btz] = pt(1.2, 1.66, 0.59);
  mb.addOrientedBox(
    btx,
    bty,
    btz,
    0.78 * scale,
    0.28 * scale,
    0.08 * scale,
    yaw,
    gunPitch,
    steelBright,
    TexId.METAL_BRUSHED,
    0
  );

  // Top charging handle slot & cylindrical charging knob
  const [chx, chy, chz] = pt(0.9, 2.25);
  mb.addOrientedBox(
    chx,
    chy,
    chz,
    2.1 * scale,
    0.14 * scale,
    0.34 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    0
  );
  mb.addSegmentCylinder(
    pt(1.15, 2.28),
    pt(1.15, 2.58),
    0.22 * scale,
    0.28 * scale,
    8,
    steelBright,
    TexId.METAL_BRUSHED,
    0
  );

  // 2. Lower receiver housing & warm bakelite ribbed forend handguard
  const [lrx, lry, lrz] = pt(0.85, 0.72);
  mb.addOrientedBox(
    lrx,
    lry,
    lrz,
    3.7 * scale,
    0.52 * scale,
    0.96 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    medOutline
  );

  const [fgx, fgy, fgz] = pt(2.25, 0.86);
  mb.addOrientedBox(
    fgx,
    fgy,
    fgz,
    1.85 * scale,
    0.62 * scale,
    1.18 * scale,
    yaw,
    gunPitch,
    polymerWarm,
    TexId.SOLID,
    medOutline
  );

  for (const fOff of [1.72, 2.25, 2.78]) {
    const [gx, gy, gz] = pt(fOff, 0.84);
    mb.addOrientedBox(
      gx,
      gy,
      gz,
      0.16 * scale,
      0.66 * scale,
      1.24 * scale,
      yaw,
      gunPitch,
      polymerLight,
      TexId.SOLID,
      0
    );
  }

  // 3. Barrel nut, perforated barrel shroud, inner barrel & muzzle brake
  mb.addSegmentCylinder(
    pt(3.42, 1.44),
    pt(3.84, 1.44),
    0.46 * scale,
    0.46 * scale,
    8,
    steelBright,
    TexId.METAL_BRUSHED,
    medOutline
  );

  mb.addSegmentCylinder(
    pt(3.82, 1.44),
    pt(5.04, 1.44),
    0.36 * scale,
    0.36 * scale,
    8,
    gunmetal,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // Perforated shroud cooling vent slots (4 sides)
  const [vtTopX, vtTopY, vtTopZ] = pt(4.42, 1.80);
  mb.addOrientedBox(vtTopX, vtTopY, vtTopZ, 0.86 * scale, 0.06 * scale, 0.14 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  const [vtBotX, vtBotY, vtBotZ] = pt(4.42, 1.08);
  mb.addOrientedBox(vtBotX, vtBotY, vtBotZ, 0.86 * scale, 0.06 * scale, 0.14 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  for (const side of [-1, 1] as const) {
    const [vsx, vsy, vsz] = pt(4.42, 1.44, side * 0.36);
    mb.addOrientedBox(vsx, vsy, vsz, 0.86 * scale, 0.14 * scale, 0.06 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  }

  // Exposed barrel & flared muzzle brake
  mb.addSegmentCylinder(
    pt(5.02, 1.44),
    pt(5.62, 1.44),
    0.22 * scale,
    0.22 * scale,
    8,
    parkerized,
    TexId.METAL_BRUSHED,
    medOutline
  );
  mb.addSegmentCylinder(
    pt(5.54, 1.44),
    pt(6.0, 1.44),
    0.3 * scale,
    0.28 * scale,
    8,
    steelBright,
    TexId.METAL_BRUSHED,
    medOutline
  );
  // Dark bore recess at muzzle tip
  mb.addSegmentCylinder(
    pt(5.98, 1.44),
    pt(6.04, 1.44),
    0.16 * scale,
    0.16 * scale,
    6,
    steelDark,
    TexId.SOLID,
    0
  );

  // 4. Front & rear iron sights with protective guards (outline 0 for crispness)
  const [fsbx, fsby, fsbz] = pt(3.12, 2.28);
  mb.addOrientedBox(fsbx, fsby, fsbz, 0.48 * scale, 0.26 * scale, 0.62 * scale, yaw, gunPitch, parkerized, TexId.METAL_BRUSHED, 0);
  for (const side of [-1, 1] as const) {
    const [fex, fey, fez] = pt(3.12, 2.54, side * 0.26);
    mb.addOrientedBox(fex, fey, fez, 0.36 * scale, 0.36 * scale, 0.1 * scale, yaw, gunPitch, gunmetal, TexId.METAL_BRUSHED, 0);
  }
  const [fpx, fpy, fpz] = pt(3.12, 2.52);
  mb.addOrientedBox(fpx, fpy, fpz, 0.12 * scale, 0.32 * scale, 0.12 * scale, yaw, gunPitch, brassAccent, TexId.SOLID, 0);

  const [rsbx, rsby, rsbz] = pt(-0.85, 2.28);
  mb.addOrientedBox(rsbx, rsby, rsbz, 0.56 * scale, 0.26 * scale, 0.68 * scale, yaw, gunPitch, parkerized, TexId.METAL_BRUSHED, 0);
  for (const side of [-1, 1] as const) {
    const [rex, rey, rez] = pt(-0.85, 2.54, side * 0.28);
    mb.addOrientedBox(rex, rey, rez, 0.4 * scale, 0.36 * scale, 0.1 * scale, yaw, gunPitch, gunmetal, TexId.METAL_BRUSHED, 0);
  }
  const [rax, ray, raz] = pt(-0.85, 2.48);
  mb.addOrientedBox(rax, ray, raz, 0.12 * scale, 0.22 * scale, 0.36 * scale, yaw, gunPitch, steelBright, TexId.METAL_BRUSHED, 0);

  // 5. Ergonomic textured pistol grip, trigger guard, trigger & brass selector
  const [gpx, gpy, gpz] = pt(0.2, -0.48);
  mb.addOrientedBox(
    gpx,
    gpy,
    gpz,
    1.05 * scale,
    2.15 * scale,
    0.76 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    majorOutline
  );

  // Warm bakelite side grip scales
  for (const side of [-1, 1] as const) {
    const [scx, scy, scz] = pt(0.2, -0.52, side * 0.4);
    mb.addOrientedBox(
      scx,
      scy,
      scz,
      0.92 * scale,
      1.85 * scale,
      0.14 * scale,
      yaw,
      gunPitch,
      polymerWarm,
      TexId.SOLID,
      0
    );
  }

  // Grip backstrap / palm swell
  const [bsx, bsy, bsz] = pt(-0.34, -0.55);
  mb.addOrientedBox(bsx, bsy, bsz, 0.22 * scale, 1.65 * scale, 0.68 * scale, yaw, gunPitch, polymerLight, TexId.SOLID, 0);

  // Trigger guard & trigger
  const [tgx, tgy, tgz] = pt(1.18, -0.02);
  mb.addOrientedBox(tgx, tgy, tgz, 1.05 * scale, 0.14 * scale, 0.36 * scale, yaw, gunPitch, parkerized, TexId.METAL_BRUSHED, 0);
  const [tfx, tfy, tfz] = pt(1.68, 0.28);
  mb.addOrientedBox(tfx, tfy, tfz, 0.14 * scale, 0.68 * scale, 0.36 * scale, yaw, gunPitch, parkerized, TexId.METAL_BRUSHED, 0);
  const [trx, tryY, trz] = pt(1.05, 0.28);
  mb.addOrientedBox(trx, tryY, trz, 0.16 * scale, 0.44 * scale, 0.18 * scale, yaw, gunPitch, steelBright, TexId.METAL_BRUSHED, 0);

  // Brass fire-selector switch (left side)
  const [slx, sly, slz] = pt(0.45, 0.64, -0.52);
  mb.addOrientedBox(slx, sly, slz, 0.32 * scale, 0.16 * scale, 0.12 * scale, yaw, gunPitch, brassAccent, TexId.SOLID, 0);

  // 6. Ribbed protruding box magazine with flared baseplate
  const [mgx, mgy, mgz] = pt(0.2, -2.25);
  mb.addOrientedBox(
    mgx,
    mgy,
    mgz,
    0.82 * scale,
    1.65 * scale,
    0.62 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    medOutline
  );

  for (const side of [-1, 1] as const) {
    const [mrx, mry, mrz] = pt(0.2, -2.22, side * 0.32);
    mb.addOrientedBox(mrx, mry, mrz, 0.22 * scale, 1.45 * scale, 0.08 * scale, yaw, gunPitch, steelBright, TexId.METAL_BRUSHED, 0);
  }

  const [mbx, mby, mbz] = pt(0.2, -3.12);
  mb.addOrientedBox(
    mbx,
    mby,
    mbz,
    0.96 * scale,
    0.22 * scale,
    0.76 * scale,
    yaw,
    gunPitch,
    gunmetal,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // 7. Compact folded wire/steel stock at rear of receiver
  const [shx, shy, shz] = pt(-1.32, 1.24);
  mb.addOrientedBox(
    shx,
    shy,
    shz,
    0.38 * scale,
    1.22 * scale,
    1.08 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    medOutline
  );

  for (const side of [-1, 1] as const) {
    mb.addSegmentCylinder(
      pt(-1.35, 1.56, side * 0.38),
      pt(-2.06, 1.48, side * 0.34),
      0.1 * scale,
      0.1 * scale,
      6,
      steelBright,
      TexId.METAL_BRUSHED,
      0
    );
  }

  mb.addSegmentCylinder(
    pt(-1.35, 0.86, 0),
    pt(-2.06, 0.74, 0),
    0.1 * scale,
    0.1 * scale,
    6,
    parkerized,
    TexId.METAL_BRUSHED,
    0
  );

  const [bpx, bpy, bpz] = pt(-2.12, 1.16);
  mb.addOrientedBox(
    bpx,
    bpy,
    bpz,
    0.24 * scale,
    1.15 * scale,
    0.92 * scale,
    yaw,
    gunPitch,
    parkerized,
    TexId.METAL_BRUSHED,
    medOutline
  );
}
