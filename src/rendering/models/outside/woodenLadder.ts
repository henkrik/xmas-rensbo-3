import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addWoodenLadder3D(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  height: number,
  standingVertical: boolean
): void {
  const wood = rgb(176, 118, 62);
  if (standingVertical) {
    mb.addCylinder(cx - 2.7, baseY, cz, 0.85, 0.8, height, 10, wood, TexId.WOOD_GRAIN, 0.6);
    mb.addCylinder(cx + 2.7, baseY, cz, 0.85, 0.8, height, 10, wood, TexId.WOOD_GRAIN, 0.6);
    const rungs = 8;
    for (let i = 0; i < rungs; i++) {
      const ry = baseY + 3 + (i / (rungs - 1)) * (height - 5);
      mb.addBeveledBox(cx, ry, cz, 6.0, 1.0, 1.1, 0.25, wood, TexId.WOOD_GRAIN, 0.5);
    }
  } else {
    mb.addBeveledBox(cx, baseY + 0.6, cz - 2.6, 24, 1.5, 1.4, 0.3, wood, TexId.WOOD_GRAIN, 0.6);
    mb.addBeveledBox(cx, baseY + 0.6, cz + 2.6, 24, 1.5, 1.4, 0.3, wood, TexId.WOOD_GRAIN, 0.6);
    for (let i = -9; i <= 9; i += 3.6) {
      mb.addBeveledBox(cx + i, baseY + 0.8, cz, 1.2, 1.3, 5.8, 0.25, wood, TexId.WOOD_GRAIN, 0.5);
    }
  }
}
