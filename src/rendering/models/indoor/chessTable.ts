import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addChessTable3D(mb: MeshBuilder, ts: number): void {
  const cx = 9 * ts;
  const cz = 17.5 * ts;
  mb.addShadowDisc(cx, 0, cz, 14, 11, 0.32);
  mb.addCylinder(cx, 0, cz, 5.5, 2.2, 1.6, 12, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0.5);
  mb.addCylinder(cx, 1.6, cz, 2.2, 2.2, 4.4, 12, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0.5);
  mb.addBeveledBox(cx, 5.8, cz, 22, 1.2, 16, 0.4, rgb(134, 82, 44), TexId.WOOD_GRAIN, 0.65);
  mb.addBox(cx, 6.9, cz, 13.5, 0.5, 13.5, rgb(245, 236, 212), TexId.CHESSBOARD, 0.35);
  // Miniature sculpted gold & silver chess pieces
  for (let p = -4; p <= 4; p += 2.6) {
    mb.addCone(cx + p, 7.4, cz - 4.2, 0.85, 2.6, 8, rgb(248, 216, 92), TexId.SOLID, 0.3);
    mb.addCone(cx + p, 7.4, cz + 4.2, 0.85, 2.6, 8, rgb(76, 82, 96), TexId.SOLID, 0.3);
  }
}
