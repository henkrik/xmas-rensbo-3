import { STAIRS_WOOD_BURN_DURATION, StairsWoodTile } from '../../../world/levels/levelBasement';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addBurningFireEffect3D } from '../vfx/fireAndExplosions';

export function addStairsWoodStacks3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  tiles: readonly StairsWoodTile[],
  elapsedTime: number
): void {
  let woodFireLights = 0;
  for (const tile of tiles) {
    if (tile.burned) continue;
    const remaining = Math.max(0, STAIRS_WOOD_BURN_DURATION - tile.burnElapsed);
    const burnRatio = tile.burning
      ? Math.max(0.18, remaining / STAIRS_WOOD_BURN_DURATION)
      : 1;
    const logColor = tile.burning ? rgb(76, 44, 28) : rgb(138, 86, 46);
    const barkColor = tile.burning ? rgb(52, 28, 18) : rgb(98, 58, 30);

    const lx = tile.bounds.x + tile.bounds.width * 0.5;
    const lz = tile.bounds.y + tile.bounds.height * 0.5;
    const isVertical = tile.row >= 15 && tile.row <= 18;
    const offX = isVertical ? 2.6 : 0;
    const offZ = isVertical ? 0 : 2.6;
    const longX = isVertical ? 4.4 * burnRatio : 12.0;
    const longZ = isVertical ? 12.0 : 4.4 * burnRatio;
    const crossX = isVertical ? 12.0 : 4.4 * burnRatio;
    const crossZ = isVertical ? 4.4 * burnRatio : 12.0;

    opaque.addBeveledBox(
      lx - offX,
      0,
      lz - offZ,
      longX,
      3.8 * burnRatio,
      longZ,
      0.45,
      logColor,
      TexId.WOOD_GRAIN,
      0.55
    );
    opaque.addBeveledBox(
      lx + offX,
      0,
      lz + offZ,
      longX,
      3.8 * burnRatio,
      longZ,
      0.45,
      barkColor,
      TexId.WOOD_GRAIN,
      0.55
    );
    opaque.addBeveledBox(
      lx,
      3.6 * burnRatio,
      lz,
      crossX,
      3.8 * burnRatio,
      crossZ,
      0.45,
      logColor,
      TexId.WOOD_GRAIN,
      0.55
    );
    opaque.addBeveledBox(
      lx,
      7.2 * burnRatio,
      lz,
      isVertical ? 8.8 : 4.2 * burnRatio,
      3.4 * burnRatio,
      isVertical ? 4.2 * burnRatio : 8.8,
      0.45,
      barkColor,
      TexId.WOOD_GRAIN,
      0.5
    );

    if (tile.burning) {
      addBurningFireEffect3D(
        translucent,
        pointLights,
        lx,
        1.2,
        lz,
        elapsedTime + (tile.col + tile.row) * 0.7,
        1.05,
        woodFireLights < 3 && pointLights.length < 8
      );
      woodFireLights++;
    }
  }
}
