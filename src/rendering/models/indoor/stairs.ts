import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBasementStaircase3D(mb: MeshBuilder, ts: number): void {
  for (let s = 0; s < 12; s++) {
    const sx = 18 * ts + s * 5.2 + 2.6;
    const sh = (s + 1) * 1.95;
    mb.addBeveledBox(sx, 0, 17 * ts, 5.4, sh, 4 * ts - 4, 0.3, rgb(168, 116, 68), TexId.WOOD_GRAIN, 0.5);
    mb.addCylinder(sx, sh, 18.8 * ts, 0.55, 0.45, 6.2, 8, rgb(242, 238, 230), TexId.SOLID, 0.3);
  }
  mb.addOrientedBox(20 * ts, 18.2, 18.8 * ts, 4.1 * ts, 1.3, 1.5, 0, 0.34, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0.5);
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
  mb.addBox(stairX0 + 0.4, -stairWellDepth, (stairZ0 + stairZ1) * 0.5, 0.8, stairWellDepth, stairZ1 - stairZ0, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0.4);
  mb.addBox(stairX1 - 0.4, -stairWellDepth, (stairZ0 + stairZ1) * 0.5, 0.8, stairWellDepth, stairZ1 - stairZ0, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0.4);
  mb.addBox(stairCx, -stairWellDepth, stairZ1 - 0.4, stairW, stairWellDepth, 0.8, rgb(186, 178, 166), TexId.INTERIOR_WALL, 0.4);

  // 12 Descending Wooden Steps + Risers (top at north z = 14*ts, descending southward to z = 18*ts)
  for (let s = 0; s < numSteps; s++) {
    const treadTopY = -(s + 1) * stepDrop;
    const treadCz = stairZ0 + (s + 0.5) * stepD;
    // Cream riser + projecting warm oak stair tread
    mb.addBox(stairCx, -stairWellDepth, treadCz, stairW - 1.2, Math.max(0.5, treadTopY + stairWellDepth - 0.8), stepD + 0.2, rgb(236, 228, 214), TexId.WOOD_GRAIN, 0.35);
    mb.addBeveledBox(stairCx, treadTopY - 1.0, treadCz, stairW - 1.0, 1.0, stepD + 0.6, 0.2, rgb(168, 116, 68), TexId.WOOD_GRAIN, 0.5);
  }

  // Sloped Stairwell Handrails & Newel Posts on West & East edges leading downward
  for (const sideX of [15.2 * ts, 18.8 * ts]) {
    mb.addCylinder(sideX, 0, stairZ0, 0.75, 0.75, 7.6, 8, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0.4);
    mb.addSphere(sideX, 7.8, stairZ0, 0.95, 0.95, 0.95, 6, 8, rgb(134, 82, 44), TexId.WOOD_GRAIN, 0.3);
    for (let p = 1; p <= 5; p++) {
      const pt = p / 5;
      const postZ = stairZ0 + pt * (stairZ1 - stairZ0 - 4);
      const stepY = -pt * numSteps * stepDrop;
      mb.addCylinder(sideX, stepY, postZ, 0.45, 0.45, 7.0, 8, rgb(242, 238, 230), TexId.SOLID, 0.3);
    }
    mb.addOrientedBox(
      sideX,
      7.0 - (numSteps * stepDrop) * 0.5,
      (stairZ0 + stairZ1 - 4) * 0.5,
      3.95 * ts,
      1.0,
      1.2,
      Math.PI * 0.5,
      -0.31,
      rgb(134, 82, 44),
      TexId.WOOD_GRAIN,
      0.45
    );
  }
}
