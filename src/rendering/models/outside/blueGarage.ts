import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBlueGarageAndWallbox3D(mb: MeshBuilder, ts: number): void {
  const cx = 5 * ts; // 80
  const cz = 23.5 * ts; // 376
  const w = 6 * ts; // 96
  const d = 5 * ts; // 80
  const baseY = getTerrainHeight(cx, cz, 'level-outside');

  mb.addBeveledBox(cx, baseY - 2, cz, w + 2, 3.2, d + 2, 0.5, rgb(118, 122, 130), TexId.STONE_FLOOR, 0.7);
  mb.addBox(cx, baseY + 1, cz, w, 20.5, d, rgb(64, 122, 196), TexId.BLUE_SIDING, 0.85);
  mb.addGableRoof(cx, baseY + 21.5, cz, w + 6, 11.5, d + 6, true, rgb(54, 64, 82), rgb(58, 108, 176), TexId.ROOF_SLATE, 0.85, true);
  // Sectional overhead garage doors on South wall
  mb.addBeveledBox(cx - 20, baseY + 1, cz + d * 0.5 + 0.5, 32, 15.5, 1.5, 0.4, rgb(234, 240, 248), TexId.HOUSE_SIDING, 0.55);
  mb.addBeveledBox(cx + 20, baseY + 1, cz + d * 0.5 + 0.5, 32, 15.5, 1.5, 0.4, rgb(234, 240, 248), TexId.HOUSE_SIDING, 0.55);

  // High-Fi EV Wallbox mounted on East wall at col 7, row 22 (x: 128, z: 358)
  const wbY = getTerrainHeight(128, 358, 'level-outside');
  mb.addBeveledBox(129, wbY + 7.5, 358, 3.4, 7.2, 5.6, 0.5, rgb(38, 44, 54), TexId.METAL_BRUSHED, 0.55);
  // Glowing green LED status ring on Wallbox
  mb.addTorus(130.9, wbY + 11.5, 358, 1.2, 0.35, 10, 6, 'x', rgb(64, 248, 136), TexId.EMISSIVE_GLOW, 0.25);
}
