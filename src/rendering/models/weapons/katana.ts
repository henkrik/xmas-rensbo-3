import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addKatanaGeometry3D(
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
  pitch: number,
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

  // Stylized Switch 2 katana palette: deep indigo tsuka-ito, ivory rayskin, ornate bronze/gold fittings, shinogi steel
  const wrapIndigo = rgb(30, 34, 52);
  const wrapHighlight = rgb(52, 58, 84);
  const rayskinIvory = rgb(232, 224, 206);
  const bronzeDark = rgb(164, 118, 42);
  const goldBright = rgb(236, 192, 72);
  const darkRecess = rgb(22, 24, 34);
  const bladeSpine = rgb(146, 160, 180);
  const bladeFlat = rgb(212, 224, 238);
  const bladeEdge = rgb(248, 252, 255);

  const majorOutline = 0.24 * scale;
  const medOutline = 0.21 * scale;

  // 1. Kashira (ornate bronze/gold pommel cap)
  mb.addSegmentCylinder(
    pt(-3.42, 0),
    pt(-3.04, 0),
    0.42 * scale,
    0.46 * scale,
    8,
    bronzeDark,
    TexId.METAL_BRUSHED,
    medOutline
  );
  mb.addSegmentCylinder(
    pt(-3.1, 0),
    pt(-2.96, 0),
    0.49 * scale,
    0.49 * scale,
    8,
    goldBright,
    TexId.METAL_BRUSHED,
    0
  );

  // 2. Tsuka (wrapped hilt with diamond-textured tsuka-ito & ivory rayskin peek-through)
  const [tkx, tky, tkz] = pt(-1.32, 0);
  mb.addOrientedBox(
    tkx,
    tky,
    tkz,
    3.32 * scale,
    0.84 * scale,
    0.66 * scale,
    yaw,
    pitch,
    wrapIndigo,
    TexId.SOLID,
    majorOutline
  );

  // Diamond-textured tsuka-ito wrap ribs + ivory rayskin diamond inlays on both sides
  const wrapOffsets = [-2.55, -2.02, -1.49, -0.96, -0.43];
  for (const wf of wrapOffsets) {
    // Raised wrap band around hilt
    const [bx, by, bz] = pt(wf, 0);
    mb.addOrientedBox(
      bx,
      by,
      bz,
      0.24 * scale,
      0.9 * scale,
      0.72 * scale,
      yaw,
      pitch,
      wrapHighlight,
      TexId.SOLID,
      0
    );
    // Ivory samegawa (rayskin) diamond peeking between wrap folds on left & right
    for (const side of [-1, 1] as const) {
      const [dx, dy, dz] = pt(wf + 0.26, 0, side * 0.34);
      mb.addOrientedBox(
        dx,
        dy,
        dz,
        0.22 * scale,
        0.28 * scale,
        0.06 * scale,
        yaw,
        pitch,
        rayskinIvory,
        TexId.SOLID,
        0
      );
    }
  }

  // Fuchi (ornate gold/bronze collar joining hilt to tsuba)
  mb.addSegmentCylinder(
    pt(0.24, 0),
    pt(0.56, 0),
    0.5 * scale,
    0.54 * scale,
    8,
    goldBright,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // 3. Tsuba (ornate circular/octagonal bronze & gold handguard)
  mb.addSegmentCylinder(
    pt(0.56, 0),
    pt(0.84, 0),
    1.12 * scale,
    1.12 * scale,
    10,
    bronzeDark,
    TexId.METAL_BRUSHED,
    majorOutline
  );
  // Raised gold outer rim on tsuba
  mb.addSegmentCylinder(
    pt(0.62, 0),
    pt(0.78, 0),
    1.22 * scale,
    1.22 * scale,
    10,
    goldBright,
    TexId.METAL_BRUSHED,
    0
  );
  // Decorative dark sukashi cutouts on tsuba face (top & bottom)
  for (const uOff of [-0.62, 0.62]) {
    const [sx, sy, sz] = pt(0.7, uOff);
    mb.addOrientedBox(
      sx,
      sy,
      sz,
      0.32 * scale,
      0.26 * scale,
      0.38 * scale,
      yaw,
      pitch,
      darkRecess,
      TexId.SOLID,
      0
    );
  }

  // Habaki (tapered gold blade collar gripping the base of the blade)
  const [hbx, hby, hbz] = pt(1.16, 0.04);
  mb.addOrientedBox(
    hbx,
    hby,
    hbz,
    0.66 * scale,
    1.04 * scale,
    0.44 * scale,
    yaw,
    pitch,
    goldBright,
    TexId.METAL_BRUSHED,
    medOutline
  );

  // 4. Graceful subtly curved shinogi-zukuri steel blade + gleaming bevel spine & kissaki tip
  // Cross-section along blade:
  //   muneL / muneR: narrow top spine
  //   shinL / shinR: widest ridge line (shinogi)
  //   ha: razor-thin gleaming cutting edge along bottom
  interface BladeStation {
    f: number;
    uCenter: number;
    halfH: number;
    spineW: number;
    ridgeW: number;
  }

  const stations: BladeStation[] = [
    { f: 1.44, uCenter: 0.04, halfH: 0.48, spineW: 0.14, ridgeW: 0.19 },
    { f: 3.7, uCenter: 0.07, halfH: 0.46, spineW: 0.13, ridgeW: 0.18 },
    { f: 6.1, uCenter: 0.14, halfH: 0.44, spineW: 0.12, ridgeW: 0.17 },
    { f: 8.5, uCenter: 0.25, halfH: 0.41, spineW: 0.11, ridgeW: 0.16 },
    { f: 10.9, uCenter: 0.4, halfH: 0.38, spineW: 0.1, ridgeW: 0.14 },
    { f: 13.0, uCenter: 0.56, halfH: 0.34, spineW: 0.09, ridgeW: 0.12 },
  ];

  const stationPts = (s: BladeStation) => {
    const topU = s.uCenter + s.halfH;
    const ridgeU = s.uCenter + s.halfH * 0.28;
    const edgeU = s.uCenter - s.halfH;
    return {
      muneL: pt(s.f, topU, -s.spineW),
      muneR: pt(s.f, topU, s.spineW),
      shinL: pt(s.f, ridgeU, -s.ridgeW),
      shinR: pt(s.f, ridgeU, s.ridgeW),
      ha: pt(s.f, edgeU, 0),
    };
  };

  const computeNormal = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    c: readonly [number, number, number]
  ): [number, number, number] => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  };

  for (let i = 0; i < stations.length - 1; i++) {
    const a = stationPts(stations[i]);
    const b = stationPts(stations[i + 1]);

    // Top spine (mune) — brushed darker steel
    mb.addQuad(
      a.muneL,
      b.muneL,
      b.muneR,
      a.muneR,
      computeNormal(a.muneL, b.muneL, b.muneR),
      bladeSpine,
      TexId.METAL_BRUSHED,
      medOutline
    );

    // Upper-right flat (shinogi-ji)
    mb.addQuad(
      a.muneR,
      b.muneR,
      b.shinR,
      a.shinR,
      computeNormal(a.muneR, b.muneR, b.shinR),
      bladeFlat,
      TexId.METAL_BRUSHED,
      medOutline
    );
    // Lower-right bevel (ha / cutting edge) — gleaming bright steel
    mb.addQuad(
      a.shinR,
      b.shinR,
      b.ha,
      a.ha,
      computeNormal(a.shinR, b.shinR, b.ha),
      bladeEdge,
      TexId.METAL_BRUSHED,
      medOutline
    );

    // Upper-left flat (shinogi-ji)
    mb.addQuad(
      a.shinL,
      b.shinL,
      b.muneL,
      a.muneL,
      computeNormal(a.shinL, b.shinL, b.muneL),
      bladeFlat,
      TexId.METAL_BRUSHED,
      medOutline
    );
    // Lower-left bevel (ha / cutting edge) — gleaming bright steel
    mb.addQuad(
      a.ha,
      b.ha,
      b.shinL,
      a.shinL,
      computeNormal(a.ha, b.ha, b.shinL),
      bladeEdge,
      TexId.METAL_BRUSHED,
      medOutline
    );
  }

  // Tapered Kissaki point converging cleanly to a razor tip
  const last = stationPts(stations[stations.length - 1]);
  const tip = pt(14.75, 0.88, 0);

  mb.addTriangle(last.muneL, tip, last.muneR, bladeSpine, TexId.METAL_BRUSHED, medOutline);
  mb.addTriangle(last.muneR, tip, last.shinR, bladeFlat, TexId.METAL_BRUSHED, medOutline);
  mb.addTriangle(last.shinR, tip, last.ha, bladeEdge, TexId.METAL_BRUSHED, medOutline);
  mb.addTriangle(last.shinL, tip, last.muneL, bladeFlat, TexId.METAL_BRUSHED, medOutline);
  mb.addTriangle(last.ha, tip, last.shinL, bladeEdge, TexId.METAL_BRUSHED, medOutline);
}
