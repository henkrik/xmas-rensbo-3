import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addPatioTable3D(mb: MeshBuilder, ts: number): void {
  const px = 8 * ts; // 128
  const pz = 15 * ts; // 240
  const baseY = getTerrainHeight(px, pz, 'level-outside');
  mb.addShadowDisc(px, baseY, pz, 15, 14, 0.3);
  // Table legs & plank top
  mb.addBox(px - 8, baseY, pz, 2.0, 5.8, 11, rgb(122, 76, 38), TexId.WOOD_GRAIN, 0.55);
  mb.addBox(px + 8, baseY, pz, 2.0, 5.8, 11, rgb(122, 76, 38), TexId.WOOD_GRAIN, 0.55);
  mb.addBeveledBox(px, baseY + 5.2, pz, 23, 1.4, 14.5, 0.4, rgb(152, 98, 50), TexId.WOOD_GRAIN, 0.65);
  mb.addBeveledBox(px, baseY + 6.4, pz, 21, 1.1, 13, 0.4, rgb(244, 250, 255), TexId.SNOW, 0.4);
  // Folded winter patio umbrella in center of table
  mb.addCylinder(px, baseY + 1, pz, 0.8, 0.8, 17, 8, rgb(92, 62, 36), TexId.WOOD_GRAIN, 0.45);
  mb.addCone(px, baseY + 9.5, pz, 3.6, 9.5, 10, rgb(198, 52, 48), TexId.FABRIC, 0.55);
  // Benches
  mb.addBeveledBox(px, baseY + 2.4, pz - 10.5, 21, 1.2, 4.2, 0.3, rgb(142, 90, 44), TexId.WOOD_GRAIN, 0.55);
  mb.addBeveledBox(px, baseY + 2.4, pz + 10.5, 21, 1.2, 4.2, 0.3, rgb(142, 90, 44), TexId.WOOD_GRAIN, 0.55);
}
