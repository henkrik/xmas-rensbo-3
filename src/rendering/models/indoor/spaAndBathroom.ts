import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBasementSpaTub3D(mb: MeshBuilder, ts: number): void {
  const sx = 16.0 * ts;
  const sz = 5.65 * ts;
  // Porcelain outer tub shell & rolled rim
  mb.addBeveledBox(sx, 0, sz, 3.1 * ts, 5.4, 15.0, 0.75, rgb(244, 248, 252), TexId.SOLID, 0.7);
  mb.addBeveledBox(sx, 5.0, sz, 3.25 * ts, 0.8, 16.4, 0.35, rgb(252, 254, 255), TexId.SOLID, 0.45);
  // Water filling the bathtub
  mb.addBox(sx, 4.45, sz, 2.75 * ts, 0.6, 12.2, rgb(56, 174, 232), TexId.WINDOW_GLOW, 0.25);
  // Chrome faucet & handles centered against the north wall rim
  mb.addCylinder(sx, 5.4, sz - 7.1, 0.55, 0.55, 2.2, 8, rgb(210, 218, 228), TexId.SOLID, 0.3);
  mb.addBox(sx, 7.2, sz - 6.2, 0.75, 0.65, 2.1, rgb(210, 218, 228), TexId.SOLID, 0.25);
}

export function addBasementBathroom3D(mb: MeshBuilder, ts: number): void {
  mb.addBeveledBox(19.5 * ts, 0, 10 * ts, 13.5, 7.8, 23, 0.6, rgb(242, 246, 252), TexId.SOLID, 0.65);
  mb.addTorus(19.6 * ts, 8.0, 10 * ts, 3.8, 0.9, 12, 8, 'y', rgb(252, 254, 255), TexId.SOLID, 0.4);
  mb.addCylinder(19.2 * ts, 8.0, 10 * ts, 0.5, 0.5, 2.6, 8, rgb(210, 220, 232), TexId.SOLID, 0.3);
  // Wall mirror & sconce bar mounted cleanly on the 2-tile-high West bathroom wall
  mb.addBeveledBox(19.06 * ts, 11.2, 10 * ts, 1.4, 11.2, 17, 0.3, rgb(112, 72, 40), TexId.WOOD_GRAIN, 0.4);
  mb.addBox(19.10 * ts, 12.2, 10 * ts, 1.4, 9.2, 14.5, rgb(206, 232, 248), TexId.WINDOW_GLOW, 0.25);
  mb.addBox(19.12 * ts, 23.4, 10 * ts, 2.0, 1.4, 12, rgb(255, 236, 152), TexId.SOLID, 0.3);
  // Sculpted Porcelain Toilet (col 21, row 9)
  mb.addBeveledBox(21.75 * ts, 4.5, 9.5 * ts, 5.2, 6.8, 9.5, 0.7, rgb(246, 250, 255), TexId.SOLID, 0.65);
  mb.addCylinder(21.3 * ts, 0, 9.5 * ts, 3.6, 4.8, 5.2, 12, rgb(246, 250, 255), TexId.SOLID, 0.65);
  mb.addTorus(21.3 * ts, 5.3, 9.5 * ts, 3.8, 1.0, 12, 8, 'y', rgb(252, 254, 255), TexId.SOLID, 0.45);
}

export function addUpstairsShowerRoom3D(mb: MeshBuilder, ts: number): void {
  mb.addBeveledBox(17.5 * ts, 0, 8 * ts, 13.5, 7.8, 22, 0.6, rgb(242, 246, 252), TexId.SOLID, 0.65);
  mb.addBeveledBox(17.04 * ts, 11.2, 8 * ts, 1.4, 11.2, 17, 0.3, rgb(112, 72, 40), TexId.WOOD_GRAIN, 0.4);
  mb.addBox(17.08 * ts, 12.2, 8 * ts, 1.4, 9.2, 14.5, rgb(206, 232, 248), TexId.WINDOW_GLOW, 0.25);
  mb.addBox(17.12 * ts, 23.4, 8 * ts, 2.0, 1.4, 12, rgb(255, 236, 152), TexId.SOLID, 0.3);
  mb.addCylinder(19.5 * ts, 0, 8.5 * ts, 3.8, 4.8, 5.4, 12, rgb(246, 250, 255), TexId.SOLID, 0.65);
  mb.addTorus(19.5 * ts, 5.4, 8.5 * ts, 3.8, 1.0, 12, 8, 'y', rgb(252, 254, 255), TexId.SOLID, 0.45);
}
