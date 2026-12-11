import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';
import { addFairyLightGarland3D, addIcicleRow3D, addWindowWithShutters3D } from './festiveDecor';

export function addGuestCottages3D(mb: MeshBuilder, ts: number): void {
  for (const [stugaCol, wallColor, gableColor] of [
    [21, rgb(172, 106, 58), rgb(156, 94, 48)],
    [27, rgb(164, 98, 52), rgb(148, 88, 44)],
  ] as const) {
    const cx = stugaCol * ts;
    const cz = 7 * ts;
    const w = 4 * ts;
    const d = 4 * ts;
    const baseY = getTerrainHeight(cx, cz, 'level-outside');

    mb.addBeveledBox(cx, baseY - 3, cz, w + 3, 4.2, d + 3, 0.6, rgb(118, 122, 132), TexId.STONE_FLOOR, 0.7);
    mb.addBox(cx, baseY + 1, cz, w, 20, d, wallColor, TexId.LOG_WALL, 0.85);

    // Authentic Swedish protruding notched log corners ("knuttimring")
    for (const [kx, kz] of [
      [cx - w * 0.5, cz - d * 0.5],
      [cx + w * 0.5, cz - d * 0.5],
      [cx - w * 0.5, cz + d * 0.5],
      [cx + w * 0.5, cz + d * 0.5],
    ]) {
      mb.addBox(kx, baseY + 1, kz, 5.2, 20.2, 5.2, gableColor, TexId.LOG_WALL, 0.6);
    }

    mb.addGableRoof(cx, baseY + 21, cz, w + 7, 12, d + 7, true, rgb(58, 68, 86), gableColor, TexId.ROOF_SLATE, 0.85, true);
    addFairyLightGarland3D(mb, cx - w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.6, cx + w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.6, 10, 1.0);
    addIcicleRow3D(mb, cx - w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.4, cx + w * 0.5, baseY + 20.8, cz + d * 0.5 + 3.4, 8);
    // Small stuga brick chimney
    mb.addBox(cx + 12, baseY + 26, cz - 8, 7, 9, 7, rgb(182, 60, 46), TexId.BRICK_RED, 0.6);
    mb.addBox(cx + 12, baseY + 34.5, cz - 8, 8.2, 1.5, 8.2, rgb(245, 250, 255), TexId.SNOW, 0.4);
    // Door, stone step & shuttered window
    mb.addBeveledBox(cx - 11, baseY + 1, cz + d * 0.5 + 0.5, 10.5, 15.5, 1.6, 0.4, rgb(112, 62, 32), TexId.WOOD_GRAIN, 0.55);
    mb.addBeveledBox(cx - 11, baseY, cz + d * 0.5 + 3.5, 13, 2.0, 5.5, 0.4, rgb(138, 142, 152), TexId.STONE_FLOOR, 0.45);
    addWindowWithShutters3D(mb, cx + 11, baseY + 7, cz + d * 0.5 + 0.3, 12, 8.5, rgb(186, 44, 42));
  }
}
