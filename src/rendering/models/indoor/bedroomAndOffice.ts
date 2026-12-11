import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBedroomBed3D(mb: MeshBuilder, ts: number): void {
  const bx = 27 * ts;
  const bz = 7 * ts;
  mb.addShadowDisc(bx, 0, bz, 17, 17, 0.34);
  mb.addBeveledBox(bx, 0, bz, 2 * ts - 2, 4.8, 2 * ts - 2, 0.6, rgb(128, 78, 38), TexId.WOOD_GRAIN, 0.7);
  mb.addBeveledBox(bx, 4.8, bz - ts + 2.5, 2 * ts - 2, 8.4, 3.2, 0.6, rgb(112, 66, 32), TexId.WOOD_GRAIN, 0.65);
  mb.addBeveledBox(bx, 4.6, bz, 2 * ts - 4, 2.0, 2 * ts - 4, 0.6, rgb(248, 248, 252), TexId.FABRIC, 0.45);
  mb.addBeveledBox(bx, 5.2, bz + 2.5, 2 * ts - 3.5, 2.2, 2 * ts - 9, 0.7, rgb(198, 48, 56), TexId.FABRIC, 0.55);
  mb.addSphere(bx - 6.5, 7.2, bz - 8.5, 5.2, 1.8, 3.2, 8, 10, rgb(252, 252, 255), TexId.FABRIC, 0.45);
  mb.addSphere(bx + 6.5, 7.2, bz - 8.5, 5.2, 1.8, 3.2, 8, 10, rgb(252, 252, 255), TexId.FABRIC, 0.45);
}

export function addOfficeDesk3D(mb: MeshBuilder, ts: number): void {
  const ox = 21.5 * ts;
  const oz = 16.5 * ts;
  mb.addShadowDisc(ox, 0, oz, 22, 16, 0.32);
  mb.addBeveledBox(ox, 0, oz, 3 * ts - 4, 6.8, 2 * ts - 2, 0.6, rgb(142, 90, 48), TexId.WOOD_GRAIN, 0.7);
  mb.addCylinder(ox, 6.8, oz - 4, 2.6, 0.8, 2.2, 10, rgb(52, 58, 70), TexId.SOLID, 0.4);
  mb.addBeveledBox(ox, 8.6, oz - 4, 14, 7.5, 1.8, 0.35, rgb(36, 40, 50), TexId.WINDOW_GLOW, 0.55);
  mb.addBeveledBox(ox, 6.8, oz + 3, 9, 0.6, 3.6, 0.2, rgb(48, 54, 66), TexId.SOLID, 0.35);
  mb.addCylinder(ox, 0, oz + 14, 4.2, 1.0, 4.2, 10, rgb(44, 48, 58), TexId.SOLID, 0.45);
  mb.addBeveledBox(ox, 4.0, oz + 14, 8.5, 1.6, 8.5, 0.5, rgb(58, 66, 82), TexId.FABRIC, 0.55);
  mb.addBeveledBox(ox, 5.4, oz + 17.5, 8.0, 6.5, 2.0, 0.5, rgb(52, 60, 76), TexId.FABRIC, 0.55);
}
