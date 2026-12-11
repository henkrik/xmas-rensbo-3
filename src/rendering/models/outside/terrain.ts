import { TileMap, TileType } from '../../../world/tilemap';
import { getTerrainHeight, getTerrainNormal } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';
import { addPineTree3D } from './pineTree';
import { addGraniteCliff3D, addHedgeTile3D, addThujaTree3D } from './shrubsAndCliffs';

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

      let color: Color4 = rgb(240, 246, 255);
      let texId: number = TexId.SNOW;
      let yOffset = 0;

      if (tile === TileType.Road || tile === TileType.ElectricCar || tile === TileType.Motorcycle) {
        color = rgb(168, 176, 190);
        texId = TexId.GRAVEL;
        yOffset = -0.28;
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
