import { TileMap, TileType } from '../../../world/tilemap';
import { getTerrainHeight, getTerrainNormal } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';
import { addPineTree3D } from './pineTree';
import { addGraniteCliff3D, addHedgeTile3D, addThujaTree3D } from './shrubsAndCliffs';

function isDrivewayTile(tile: TileType): boolean {
  return tile === TileType.Road || tile === TileType.ElectricCar || tile === TileType.Motorcycle;
}

function isBorderEligibleTile(tile: TileType): boolean {
  return (
    tile === TileType.Snow ||
    tile === TileType.Tree ||
    tile === TileType.Hedge ||
    tile === TileType.Thuja
  );
}

/**
 * Adds chiseled granite cobble curbing and a soft plowed snowbank berm along
 * an exposed 16-unit driveway edge, strictly following `getTerrainHeight`.
 */
function addDrivewayEdgeCurbAndSnowbank(
  mb: MeshBuilder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  outNx: number,
  outNz: number,
  seed: number
): void {
  const stones = 4;
  const dx = x1 - x0;
  const dz = z1 - z0;
  const edgeLen = Math.hypot(dx, dz) || 16;
  const yaw = Math.atan2(dz, dx);

  for (let i = 0; i < stones; i++) {
    const t = (i + 0.5) / stones;
    const cx = x0 + dx * t;
    const cz = z0 + dz * t;
    const baseY = getTerrainHeight(cx, cz, 'level-outside') - 0.32;

    const stoneLen = edgeLen / stones - 0.35;
    const stoneH = 0.95 + ((seed + i) % 3) * 0.12;
    const stoneD = 1.35 + ((seed + i * 2) % 2) * 0.18;
    const shade = ((seed + i * 3) % 3) * 8;
    const curbColor: Color4 = rgb(118 + shade, 126 + shade, 140 + shade);

    mb.addOrientedBox(
      cx + outNx * 0.45,
      baseY + stoneH * 0.5,
      cz + outNz * 0.45,
      stoneLen,
      stoneH,
      stoneD,
      yaw,
      0,
      curbColor,
      TexId.STONE_FLOOR,
      0
    );
  }

  // Sculpted plowed snowbank berm hugging the outer side of the stone curb
  const snowBerms = 2;
  for (let i = 0; i < snowBerms; i++) {
    const t = (i + 0.5) / snowBerms;
    const bx = x0 + dx * t + outNx * 1.95;
    const bz = z0 + dz * t + outNz * 1.95;
    const by = getTerrainHeight(bx, bz, 'level-outside') + 0.12;
    const bermH = 1.15 + ((seed + i) % 2) * 0.25;
    mb.addOrientedEllipsoid(
      bx,
      by,
      bz,
      edgeLen * 0.34,
      bermH,
      1.65,
      yaw,
      0,
      5,
      8,
      rgb(236, 244, 255),
      TexId.SNOW,
      0
    );
  }
}

export function addOutsideTerrainGrid3D(mb: MeshBuilder, map: TileMap): void {
  const ts = map.tileSize; // 16
  const step = 4;
  const gridCols = Math.floor((map.cols * ts) / step);
  const gridRows = Math.floor((map.rows * ts) / step);

  for (let gz = 0; gz < gridRows; gz++) {
    for (let gx = 0; gx < gridCols; gx++) {
      const x0 = gx * step;
      const z0 = gz * step;
      const x1 = x0 + step;
      const z1 = z0 + step;

      const tileCol = Math.min(map.cols - 1, Math.floor((x0 + step * 0.5) / ts));
      const tileRow = Math.min(map.rows - 1, Math.floor((z0 + step * 0.5) / ts));
      const tile = map.tiles[tileRow][tileCol];

      let color: Color4;
      let texId: number;
      let yOffset = 0;

      if (isDrivewayTile(tile)) {
        // Subtle worn gravel track variation
        const gravelTone = Math.round(Math.sin(x0 * 0.09 + z0 * 0.07) * 6);
        color = rgb(164 + gravelTone, 172 + gravelTone, 186 + gravelTone);
        texId = TexId.GRAVEL;
        yOffset = -0.28;
      } else {
        // Gentle winter snowfield micro-tint for sculpted depth
        const snowTone = Math.round(Math.sin(x0 * 0.045 - z0 * 0.038) * 5);
        color = rgb(236 + snowTone, 243 + Math.round(snowTone * 0.7), 255);
        texId = TexId.SNOW;
      }

      const y00 = getTerrainHeight(x0, z0, 'level-outside') + yOffset;
      const y10 = getTerrainHeight(x1, z0, 'level-outside') + yOffset;
      const y11 = getTerrainHeight(x1, z1, 'level-outside') + yOffset;
      const y01 = getTerrainHeight(x0, z1, 'level-outside') + yOffset;

      const n00 = getTerrainNormal(x0, z0, 'level-outside');
      const n10 = getTerrainNormal(x1, z0, 'level-outside');
      const n11 = getTerrainNormal(x1, z1, 'level-outside');
      const n01 = getTerrainNormal(x0, z1, 'level-outside');

      const u0 = (gx % 4) * 0.25;
      const u1 = u0 + 0.25;
      const v0 = (gz % 4) * 0.25;
      const v1 = v0 + 0.25;

      mb.pushVertex(x0, y00, z0, n00.x, n00.y, n00.z, u0, v0, color, texId, 0);
      mb.pushVertex(x0, y01, z1, n01.x, n01.y, n01.z, u0, v1, color, texId, 0);
      mb.pushVertex(x1, y11, z1, n11.x, n11.y, n11.z, u1, v1, color, texId, 0);

      mb.pushVertex(x0, y00, z0, n00.x, n00.y, n00.z, u0, v0, color, texId, 0);
      mb.pushVertex(x1, y11, z1, n11.x, n11.y, n11.z, u1, v1, color, texId, 0);
      mb.pushVertex(x1, y10, z0, n10.x, n10.y, n10.z, u1, v0, color, texId, 0);
    }
  }

  // Driveway stone curbing & plowed snowbank borders
  for (let r = 0; r < map.rows; r++) {
    for (let c = 0; c < map.cols; c++) {
      if (!isDrivewayTile(map.tiles[r][c])) continue;
      const x0 = c * ts;
      const z0 = r * ts;
      const x1 = x0 + ts;
      const z1 = z0 + ts;
      const seed = c * 17 + r * 31;

      if (c > 0 && isBorderEligibleTile(map.tiles[r][c - 1])) {
        addDrivewayEdgeCurbAndSnowbank(mb, x0, z0, x0, z1, -1, 0, seed + 1);
      }
      if (c < map.cols - 1 && isBorderEligibleTile(map.tiles[r][c + 1])) {
        addDrivewayEdgeCurbAndSnowbank(mb, x1, z0, x1, z1, 1, 0, seed + 2);
      }
      if (r > 0 && isBorderEligibleTile(map.tiles[r - 1][c])) {
        addDrivewayEdgeCurbAndSnowbank(mb, x0, z0, x1, z0, 0, -1, seed + 3);
      }
      if (r < map.rows - 1 && isBorderEligibleTile(map.tiles[r + 1][c])) {
        addDrivewayEdgeCurbAndSnowbank(mb, x0, z1, x1, z1, 0, 1, seed + 4);
      }
    }
  }
}

export function addOutsideFoliageTiles3D(mb: MeshBuilder, map: TileMap): void {
  const ts = map.tileSize;
  for (let r = 0; r < map.rows; r++) {
    for (let c = 0; c < map.cols; c++) {
      const tile = map.tiles[r][c];
      const cx = c * ts + ts * 0.5;
      const cz = r * ts + ts * 0.5;
      const baseY = getTerrainHeight(cx, cz, 'level-outside');
      const seed = (c * 31 + r * 17) % 10;

      if (tile === TileType.Tree) {
        if (r <= 2 && c <= 3) {
          addGraniteCliff3D(mb, cx, baseY, cz, seed);
        }
        const variant = seed < 3 ? 0 : seed < 5 ? 1 : seed < 7 ? 2 : seed < 9 ? 3 : 4;
        const festive = r >= 9 && r <= 20 && seed % 2 === 0;
        addPineTree3D(mb, cx, baseY, cz, variant, 1.0, festive);
      } else if (tile === TileType.Thuja) {
        addThujaTree3D(mb, cx, baseY, cz);
      } else if (tile === TileType.Hedge) {
        addHedgeTile3D(mb, cx, baseY, cz);
      }
    }
  }
}
