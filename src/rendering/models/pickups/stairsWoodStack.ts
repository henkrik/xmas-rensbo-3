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

    const oakColor = tile.burning ? rgb(74, 42, 26) : rgb(142, 88, 48);
    const darkBarkColor = tile.burning ? rgb(50, 26, 16) : rgb(98, 58, 30);
    const birchColor = tile.burning ? rgb(96, 74, 58) : rgb(216, 206, 190);
    const plankColor = tile.burning ? rgb(82, 50, 32) : rgb(166, 114, 66);

    const lx = tile.bounds.x + tile.bounds.width * 0.5;
    const lz = tile.bounds.y + tile.bounds.height * 0.5;
    const isVertical = tile.row >= 15 && tile.row <= 18;
    const seed = (tile.col * 7 + tile.row * 13) % 5;
    const jitter = (seed - 2) * 0.35;
    const halfLen = 6.2;
    const rBase = 1.95 * burnRatio;
    const rMid = 1.78 * burnRatio;
    const rTop = 1.55 * burnRatio;
    const outline = 0.16;

    // Layer 1: two heavy base firewood logs (birch & oak)
    const off1 = 2.65;
    if (isVertical) {
      opaque.addSegmentCylinder(
        [lx - off1, rBase, lz - halfLen],
        [lx - off1, rBase, lz + halfLen],
        rBase,
        rBase * 0.94,
        6,
        oakColor,
        TexId.WOOD_GRAIN,
        outline
      );
      opaque.addSegmentCylinder(
        [lx + off1, rBase, lz - halfLen + 0.4],
        [lx + off1, rBase, lz + halfLen - 0.3],
        rBase * 0.92,
        rBase,
        6,
        birchColor,
        TexId.BIRCH_BARK,
        outline
      );
    } else {
      opaque.addSegmentCylinder(
        [lx - halfLen, rBase, lz - off1],
        [lx + halfLen, rBase, lz - off1],
        rBase,
        rBase * 0.94,
        6,
        oakColor,
        TexId.WOOD_GRAIN,
        outline
      );
      opaque.addSegmentCylinder(
        [lx - halfLen + 0.4, rBase, lz + off1],
        [lx + halfLen - 0.3, rBase, lz + off1],
        rBase * 0.92,
        rBase,
        6,
        birchColor,
        TexId.BIRCH_BARK,
        outline
      );
    }

    // Layer 2: cross-stacked split firewood logs
    const y2 = 3.55 * burnRatio + rMid * 0.72;
    const off2 = 2.15;
    if (isVertical) {
      opaque.addSegmentCylinder(
        [lx - halfLen, y2, lz - off2],
        [lx + halfLen, y2, lz - off2 + jitter],
        rMid,
        rMid * 0.92,
        6,
        birchColor,
        TexId.BIRCH_BARK,
        outline
      );
      opaque.addSegmentCylinder(
        [lx - halfLen + 0.5, y2, lz + off2],
        [lx + halfLen - 0.4, y2, lz + off2 - jitter],
        rMid * 0.9,
        rMid,
        6,
        darkBarkColor,
        TexId.WOOD_GRAIN,
        outline
      );
    } else {
      opaque.addSegmentCylinder(
        [lx - off2, y2, lz - halfLen],
        [lx - off2 + jitter, y2, lz + halfLen],
        rMid,
        rMid * 0.92,
        6,
        birchColor,
        TexId.BIRCH_BARK,
        outline
      );
      opaque.addSegmentCylinder(
        [lx + off2, y2, lz - halfLen + 0.5],
        [lx + off2 - jitter, y2, lz + halfLen - 0.4],
        rMid * 0.9,
        rMid,
        6,
        darkBarkColor,
        TexId.WOOD_GRAIN,
        outline
      );
    }

    // Layer 3: rustic timber plank + top split log forming the barricade crest
    const yPlank = 6.9 * burnRatio;
    const plankYaw = (isVertical ? 0.14 : Math.PI * 0.5 + 0.14) + (seed - 2) * 0.06;
    opaque.addOrientedBox(
      lx,
      yPlank,
      lz,
      11.6,
      1.35 * burnRatio,
      3.4 * burnRatio,
      plankYaw,
      0.04,
      plankColor,
      TexId.WOOD_GRAIN,
      outline
    );

    const y3 = 8.4 * burnRatio + rTop * 0.5;
    if (isVertical) {
      opaque.addSegmentCylinder(
        [lx - 4.6, y3, lz + jitter * 0.6],
        [lx + 4.6, y3, lz - jitter * 0.6],
        rTop,
        rTop * 0.88,
        6,
        seed % 2 === 0 ? oakColor : birchColor,
        seed % 2 === 0 ? TexId.WOOD_GRAIN : TexId.BIRCH_BARK,
        outline
      );
    } else {
      opaque.addSegmentCylinder(
        [lx + jitter * 0.6, y3, lz - 4.6],
        [lx - jitter * 0.6, y3, lz + 4.6],
        rTop,
        rTop * 0.88,
        6,
        seed % 2 === 0 ? oakColor : birchColor,
        seed % 2 === 0 ? TexId.WOOD_GRAIN : TexId.BIRCH_BARK,
        outline
      );
    }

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
