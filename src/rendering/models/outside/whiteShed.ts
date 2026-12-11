import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addWhiteShed3D(mb: MeshBuilder, ts: number): void {
  const cx = 27.5 * ts; // 440
  const cz = 18 * ts; // 288
  const w = 5 * ts; // 80
  const d = 4 * ts; // 64
  const baseY = getTerrainHeight(cx, cz, 'level-outside');

  mb.addBeveledBox(cx, baseY - 2, cz, w + 2, 3.2, d + 2, 0.5, rgb(114, 118, 126), TexId.STONE_FLOOR, 0.7);
  mb.addBox(cx, baseY + 1, cz, w, 18.5, d, rgb(238, 240, 246), TexId.HOUSE_SIDING, 0.85);
  mb.addGableRoof(cx, baseY + 19.5, cz, w + 6, 10.5, d + 6, true, rgb(64, 72, 86), rgb(224, 228, 236), TexId.ROOF_SLATE, 0.85, true);
  // Double red barn doors with white X cross-bracing & iron hinges
  const doorZ = cz + d * 0.5 + 0.5;
  mb.addBox(cx, baseY + 1, doorZ, 26, 15.5, 1.4, rgb(214, 38, 38), TexId.WOOD_GRAIN, 0.65);
  mb.addBox(cx, baseY + 1, doorZ + 0.3, 1.4, 15.5, 1.2, rgb(245, 245, 250), TexId.SOLID, 0.35);
  mb.addOrientedBox(cx - 6.5, baseY + 8.5, doorZ + 0.4, 1.1, 14, 1.0, 0, 0.62, rgb(245, 245, 250), TexId.SOLID, 0.3);
  mb.addOrientedBox(cx + 6.5, baseY + 8.5, doorZ + 0.4, 1.1, 14, 1.0, 0, -0.62, rgb(245, 245, 250), TexId.SOLID, 0.3);
}
