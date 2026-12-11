import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addThujaTree3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  mb.addSphere(cx, baseY + 0.3, cz, 3.2, 1.0, 3.2, 5, 8, rgb(242, 248, 255), TexId.SNOW, 0.3);
  mb.addCylinder(cx, baseY, cz, 1.5, 1.0, 4.5, 8, rgb(88, 56, 32), TexId.WOOD_GRAIN, 0.55);
  mb.addCone(cx, baseY + 3.0, cz, 5.4, 9.5, 9, rgb(36, 114, 60), TexId.PINE_FOLIAGE, 0.65);
  mb.addCone(cx, baseY + 8.5, cz, 4.4, 9.0, 9, rgb(44, 130, 70), TexId.PINE_FOLIAGE, 0.65);
  mb.addCone(cx, baseY + 14.0, cz, 3.1, 7.2, 8, rgb(54, 144, 80), TexId.PINE_FOLIAGE, 0.65);
  mb.addCone(cx, baseY + 17.5, cz, 2.0, 4.5, 8, rgb(244, 250, 255), TexId.SNOW, 0.5);
}

export function addHedgeTile3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  mb.addBeveledBox(cx, baseY, cz, 15.6, 8.8, 15.6, 1.8, rgb(38, 114, 58), TexId.PINE_FOLIAGE, 0.65);
  mb.addBeveledBox(cx, baseY + 7.6, cz, 16.0, 2.4, 16.0, 1.0, rgb(244, 250, 255), TexId.SNOW, 0.45);
}

export function addGraniteCliff3D(mb: MeshBuilder, cx: number, baseY: number, cz: number, seed: number): void {
  const h = 15 + (seed % 5) * 3;
  const rx = 10.5 + (seed % 3) * 1.5;
  mb.addCylinder(cx, baseY - 2, cz, rx, rx * 0.72, h, 10, rgb(108, 116, 128), TexId.STONE_FLOOR, 0.75);
  mb.addSphere(cx, baseY + h - 2.0, cz, rx * 0.7, 2.8, rx * 0.7, 8, 12, rgb(244, 250, 255), TexId.SNOW, 0.55);
}
