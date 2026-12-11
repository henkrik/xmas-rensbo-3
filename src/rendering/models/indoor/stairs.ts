import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

function addTurnedNewelPost(mb: MeshBuilder, x: number, baseY: number, z: number, height: number): void {
  const darkOak = rgb(108, 66, 36);
  const warmOak = rgb(134, 82, 44);
  // Square plinth base
  mb.addBeveledBox(x, baseY, z, 1.9, 1.8, 1.9, 0.16, darkOak, TexId.WOOD_GRAIN, 0);
  // Turned main shaft + decorative collar ring
  mb.addCylinder(x, baseY + 1.8, z, 0.72, 0.64, Math.max(2, height - 2.6), 8, warmOak, TexId.WOOD_GRAIN, 0);
  mb.addCylinder(x, baseY + height - 0.95, z, 0.92, 0.85, 0.55, 8, darkOak, TexId.WOOD_GRAIN, 0);
  // Rounded finial cap
  mb.addSphere(x, baseY + height + 0.1, z, 0.88, 0.88, 0.88, 6, 8, warmOak, TexId.WOOD_GRAIN, 0);
}

export function addBasementStaircase3D(mb: MeshBuilder, ts: number): void {
  const stairW = 4 * ts - 4;
  const stairCz = 17 * ts;
  const railZ = 18.8 * ts;
  const creamRiser = rgb(236, 228, 214);
  const oakTread = rgb(168, 116, 68);
  const nosingOak = rgb(146, 96, 52);

  for (let s = 0; s < 12; s++) {
    const sx = 18 * ts + s * 5.2 + 2.6;
    const sh = (s + 1) * 1.95;
    // Cream-painted wooden riser box beneath the tread
    mb.addBox(sx, 0, stairCz, 5.2, Math.max(0.5, sh - 0.85), stairW - 0.4, creamRiser, TexId.WOOD_GRAIN, 0);
    // Beveled oak stair tread + projecting bullnose nosing along leading West edge
    mb.addBeveledBox(sx, sh - 0.9, stairCz, 5.6, 0.9, stairW, 0.22, oakTread, TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(sx - 2.72, sh - 0.72, stairCz, 0.55, 0.62, stairW, 0.18, nosingOak, TexId.WOOD_GRAIN, 0);

    // Turned newel posts at bottom & top, slender balusters on intermediate treads
    if (s === 0 || s === 11) {
      addTurnedNewelPost(mb, sx, sh, railZ, 6.8);
    } else {
      mb.addCylinder(sx, sh, railZ, 0.36, 0.32, 6.3, 8, rgb(242, 238, 230), TexId.SOLID, 0);
      mb.addCylinder(sx, sh, railZ, 0.5, 0.46, 0.5, 8, rgb(134, 82, 44), TexId.WOOD_GRAIN, 0);
    }
  }
  // Continuous sculpted timber handrail
  mb.addOrientedBox(20 * ts, 18.4, railZ, 4.15 * ts, 1.15, 1.45, 0, 0.34, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0);
}

export function addUpstairsStaircase3D(mb: MeshBuilder, ts: number): void {
  const stairX0 = 15 * ts;
  const stairX1 = 19 * ts;
  const stairCx = (stairX0 + stairX1) * 0.5;
  const stairW = stairX1 - stairX0;
  const stairZ0 = 14 * ts;
  const stairZ1 = 18 * ts;
  const numSteps = 12;
  const stepD = (stairZ1 - stairZ0) / numSteps;
  const stepDrop = 1.65;
  const stairWellDepth = numSteps * stepDrop + 4;

  // Recessed stairwell lining walls descending below y=0 so there is no gap into the void
  mb.addBox(stairX0 + 0.4, -stairWellDepth, (stairZ0 + stairZ1) * 0.5, 0.8, stairWellDepth, stairZ1 - stairZ0, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0);
  mb.addBox(stairX1 - 0.4, -stairWellDepth, (stairZ0 + stairZ1) * 0.5, 0.8, stairWellDepth, stairZ1 - stairZ0, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0);
  mb.addBox(stairCx, -stairWellDepth, stairZ1 - 0.4, stairW, stairWellDepth, 0.8, rgb(186, 178, 166), TexId.INTERIOR_WALL, 0);

  // 12 Descending Wooden Steps + Risers (top at north z = 14*ts, descending southward to z = 18*ts)
  for (let s = 0; s < numSteps; s++) {
    const treadTopY = -(s + 1) * stepDrop;
    const treadCz = stairZ0 + (s + 0.5) * stepD;
    // Cream riser + projecting beveled warm oak stair tread + bullnose nosing
    mb.addBox(stairCx, -stairWellDepth, treadCz, stairW - 1.2, Math.max(0.5, treadTopY + stairWellDepth - 0.85), stepD + 0.15, rgb(236, 228, 214), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(stairCx, treadTopY - 0.95, treadCz, stairW - 1.0, 0.95, stepD + 0.65, 0.22, rgb(168, 116, 68), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(stairCx, treadTopY - 0.72, treadCz + stepD * 0.5 + 0.18, stairW - 1.0, 0.62, 0.55, 0.18, rgb(146, 96, 52), TexId.WOOD_GRAIN, 0);
  }

  // Sloped Stairwell Handrails, Turned Newel Posts & Slender Balusters on West & East edges
  for (const sideX of [15.2 * ts, 18.8 * ts]) {
    addTurnedNewelPost(mb, sideX, 0, stairZ0, 7.6);
    for (let p = 1; p <= 6; p++) {
      const pt = p / 6;
      const postZ = stairZ0 + pt * (stairZ1 - stairZ0 - 4);
      const stepY = -pt * numSteps * stepDrop;
      if (p === 6) {
        addTurnedNewelPost(mb, sideX, stepY, postZ, 7.2);
      } else {
        mb.addCylinder(sideX, stepY, postZ, 0.36, 0.32, 7.0, 8, rgb(242, 238, 230), TexId.SOLID, 0);
        mb.addCylinder(sideX, stepY, postZ, 0.48, 0.44, 0.48, 8, rgb(134, 82, 44), TexId.WOOD_GRAIN, 0);
      }
    }
    mb.addOrientedBox(
      sideX,
      7.1 - (numSteps * stepDrop) * 0.5,
      (stairZ0 + stairZ1 - 4) * 0.5,
      3.95 * ts,
      1.05,
      1.3,
      Math.PI * 0.5,
      -0.31,
      rgb(122, 74, 40),
      TexId.WOOD_GRAIN,
      0
    );
  }
}
