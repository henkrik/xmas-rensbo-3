import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addFlamethrowerGeometry3D(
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
  _rx: number,
  _rz: number,
  yaw: number,
  gunPitch: number,
  scale = 1
): void {
  // Right axis = Forward (dir) x Up (upG)
  const rightX = dirY * upGZ - dirZ * upGY;
  const rightY = dirZ * upGX - dirX * upGZ;
  const rightZ = dirX * upGY - dirY * upGX;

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

  // Stylized industrial brass-and-crimson flamethrower palette
  const barrelDark = rgb(46, 52, 62);
  const gunmetal = rgb(72, 80, 94);
  const steelBright = rgb(126, 136, 154);
  const steelDark = rgb(24, 28, 36);
  const tankCrimson = rgb(206, 44, 38);
  const tankHighlight = rgb(232, 74, 58);
  const brass = rgb(222, 174, 64);
  const brassDark = rgb(166, 120, 40);
  const hoseCopper = rgb(172, 114, 68);
  const gripRubber = rgb(54, 48, 46);
  const dialCream = rgb(242, 236, 218);
  const flameOuter = rgb(255, 136, 30);
  const flameCore = rgb(255, 232, 132);

  const majorOutline = 0.26 * scale;
  const medOutline = 0.22 * scale;

  // 1. Main receiver housing & top carry-handle / sight rail
  const [rcx, rcy, rcz] = pt(0.95, 1.25);
  mb.addOrientedBox(
    rcx,
    rcy,
    rcz,
    4.2 * scale,
    1.45 * scale,
    1.38 * scale,
    yaw,
    gunPitch,
    barrelDark,
    TexId.METAL_BRUSHED,
    majorOutline
  );

  // Chamfered top receiver plate
  const [tcx, tcy, tcz] = pt(0.95, 2.04);
  mb.addOrientedBox(
    tcx,
    tcy,
    tcz,
    3.9 * scale,
    0.24 * scale,
    1.04 * scale,
    yaw,
    gunPitch,
    gunmetal,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // Top industrial carry handle bar + stanchions
  const [chx, chy, chz] = pt(0.85, 2.66);
  mb.addOrientedBox(
    chx,
    chy,
    chz,
    2.7 * scale,
    0.24 * scale,
    0.34 * scale,
    yaw,
    gunPitch,
    gunmetal,
    TexId.METAL_BRUSHED,
    medOutline
  );
  for (const sf of [-0.25, 1.95]) {
    const [sx, sy, sz] = pt(sf, 2.34);
    mb.addOrientedBox(
      sx,
      sy,
      sz,
      0.34 * scale,
      0.52 * scale,
      0.32 * scale,
      yaw,
      gunPitch,
      steelBright,
      TexId.METAL_BRUSHED,
      0
    );
  }

  // 2. Fluted cylindrical barrel shroud & brass cooling collars
  mb.addSegmentCylinder(
    pt(3.0, 1.25),
    pt(6.25, 1.25),
    0.72 * scale,
    0.66 * scale,
    8,
    gunmetal,
    TexId.METAL_BRUSHED,
    majorOutline
  );

  // 4 dark cooling vent flutes around the barrel shroud
  const [vtTopX, vtTopY, vtTopZ] = pt(4.62, 1.94);
  mb.addOrientedBox(vtTopX, vtTopY, vtTopZ, 2.3 * scale, 0.08 * scale, 0.22 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  const [vtBotX, vtBotY, vtBotZ] = pt(4.62, 0.56);
  mb.addOrientedBox(vtBotX, vtBotY, vtBotZ, 2.3 * scale, 0.08 * scale, 0.22 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  for (const side of [-1, 1] as const) {
    const [vsx, vsy, vsz] = pt(4.62, 1.25, side * 0.69);
    mb.addOrientedBox(vsx, vsy, vsz, 2.3 * scale, 0.22 * scale, 0.08 * scale, yaw, gunPitch, steelDark, TexId.SOLID, 0);
  }

  // Brass regulator & heat-sink rings along shroud
  for (const bf of [3.2, 4.55, 5.85]) {
    mb.addSegmentCylinder(
      pt(bf - 0.18, 1.25),
      pt(bf + 0.18, 1.25),
      0.84 * scale,
      0.84 * scale,
      8,
      brass,
      TexId.METAL_BRUSHED,
      medOutline
    );
  }

  // 3. Twin pressurized crimson fuel tanks with rounded caps, brass straps & pressure gauge
  for (const side of [-1, 1] as const) {
    const rTank = side * 0.78;
    // Main crimson tank cylinder
    mb.addSegmentCylinder(
      pt(-0.45, -0.58, rTank),
      pt(3.15, -0.58, rTank),
      0.72 * scale,
      0.72 * scale,
      8,
      tankCrimson,
      TexId.SOLID,
      majorOutline
    );
    // Rounded front & rear tank dome caps
    mb.addSegmentCylinder(
      pt(3.15, -0.58, rTank),
      pt(3.55, -0.58, rTank),
      0.72 * scale,
      0.34 * scale,
      8,
      tankHighlight,
      TexId.SOLID,
      medOutline
    );
    mb.addSegmentCylinder(
      pt(-0.82, -0.58, rTank),
      pt(-0.45, -0.58, rTank),
      0.36 * scale,
      0.72 * scale,
      8,
      tankCrimson,
      TexId.SOLID,
      medOutline
    );
    // Brass mounting straps
    for (const sf of [0.35, 2.35]) {
      mb.addSegmentCylinder(
        pt(sf - 0.16, -0.58, rTank),
        pt(sf + 0.16, -0.58, rTank),
        0.79 * scale,
        0.79 * scale,
        8,
        brass,
        TexId.METAL_BRUSHED,
        0
      );
    }
  }

  // Central brass manifold bridge between twin tanks & receiver
  const [mnx, mny, mnz] = pt(1.35, 0.25);
  mb.addOrientedBox(
    mnx,
    mny,
    mnz,
    2.6 * scale,
    0.58 * scale,
    1.4 * scale,
    yaw,
    gunPitch,
    brassDark,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // Pressure gauge on left side of manifold
  mb.addSegmentCylinder(
    pt(0.6, 0.36, -0.7),
    pt(0.6, 0.36, -1.04),
    0.42 * scale,
    0.42 * scale,
    8,
    brass,
    TexId.METAL_BRUSHED,
    0
  );
  mb.addSegmentCylinder(
    pt(0.6, 0.36, -1.02),
    pt(0.6, 0.36, -1.08),
    0.32 * scale,
    0.32 * scale,
    8,
    dialCream,
    TexId.SOLID,
    0
  );
  const [ndx, ndy, ndz] = pt(0.66, 0.42, -1.1);
  mb.addOrientedBox(ndx, ndy, ndz, 0.22 * scale, 0.06 * scale, 0.04 * scale, yaw, gunPitch, tankCrimson, TexId.SOLID, 0);

  // 4. Coiled braided fuel hose from right tank rear up into receiver
  const hosePts: Array<[number, number, number]> = [
    pt(-0.68, -0.45, 0.84),
    pt(-1.38, -0.15, 0.98),
    pt(-1.55, 0.58, 0.88),
    pt(-1.12, 1.18, 0.68),
  ];
  for (let i = 0; i < hosePts.length - 1; i++) {
    mb.addSegmentCylinder(
      hosePts[i],
      hosePts[i + 1],
      0.18 * scale,
      0.18 * scale,
      6,
      hoseCopper,
      TexId.METAL_BRUSHED,
      0
    );
  }
  // Brass hose ferrule connectors
  mb.addSegmentCylinder(pt(-0.82, -0.42, 0.82), pt(-0.56, -0.48, 0.84), 0.24 * scale, 0.24 * scale, 6, brass, TexId.METAL_BRUSHED, 0);
  mb.addSegmentCylinder(pt(-1.2, 1.18, 0.68), pt(-0.92, 1.22, 0.66), 0.24 * scale, 0.24 * scale, 6, brass, TexId.METAL_BRUSHED, 0);

  // 5. Ergonomic rear & forward handles + trigger guard
  const [rgx, rgy, rgz] = pt(-0.35, -0.45);
  mb.addOrientedBox(
    rgx,
    rgy,
    rgz,
    0.96 * scale,
    2.15 * scale,
    0.72 * scale,
    yaw,
    gunPitch - 0.16,
    gripRubber,
    TexId.SOLID,
    medOutline
  );
  // Trigger guard & brass trigger
  const [tgx, tgy, tgz] = pt(0.42, 0.12);
  mb.addOrientedBox(tgx, tgy, tgz, 0.88 * scale, 0.12 * scale, 0.34 * scale, yaw, gunPitch, barrelDark, TexId.METAL_BRUSHED, 0);
  const [trx, tryY, trz] = pt(0.35, 0.38);
  mb.addOrientedBox(trx, tryY, trz, 0.16 * scale, 0.42 * scale, 0.16 * scale, yaw, gunPitch, brass, TexId.METAL_BRUSHED, 0);

  // Forward support grip
  const [fgx, fgy, fgz] = pt(4.1, 0.02);
  mb.addOrientedBox(
    fgx,
    fgy,
    fgz,
    0.76 * scale,
    1.42 * scale,
    0.66 * scale,
    yaw,
    gunPitch + 0.12,
    gripRubber,
    TexId.SOLID,
    medOutline
  );

  // 6. Pilot igniter nozzle bell, underslung pilot tube & warm pilot flame tip
  mb.addSegmentCylinder(
    pt(6.22, 1.25),
    pt(7.65, 1.25),
    0.58 * scale,
    0.82 * scale,
    8,
    barrelDark,
    TexId.METAL_BRUSHED,
    majorOutline
  );
  // Dark bore recess at muzzle
  mb.addSegmentCylinder(
    pt(7.62, 1.25),
    pt(7.72, 1.25),
    0.58 * scale,
    0.58 * scale,
    8,
    steelDark,
    TexId.SOLID,
    0
  );
  // Underslung brass pilot-light igniter tube
  mb.addSegmentCylinder(
    pt(5.85, 0.52),
    pt(7.75, 0.56),
    0.12 * scale,
    0.12 * scale,
    6,
    brass,
    TexId.METAL_BRUSHED,
    0
  );
  mb.addSegmentCylinder(
    pt(7.75, 0.56),
    pt(8.22, 0.96),
    0.12 * scale,
    0.1 * scale,
    6,
    brass,
    TexId.METAL_BRUSHED,
    0
  );

  // Warm pilot flame tip (outer amber teardrop + bright golden-white inner core)
  const [flx, fly, flz] = pt(8.48, 1.38);
  mb.addOrientedEllipsoid(
    flx,
    fly,
    flz,
    0.58 * scale,
    0.72 * scale,
    0.46 * scale,
    yaw,
    gunPitch,
    5,
    7,
    flameOuter,
    TexId.EMISSIVE_GLOW,
    0
  );
  const [fcx, fcy, fcz] = pt(8.42, 1.28);
  mb.addOrientedEllipsoid(
    fcx,
    fcy,
    fcz,
    0.32 * scale,
    0.42 * scale,
    0.26 * scale,
    yaw,
    gunPitch,
    4,
    6,
    flameCore,
    TexId.EMISSIVE_GLOW,
    0
  );
}
