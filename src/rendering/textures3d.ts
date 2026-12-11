/**
 * Thin barrel module for the Procedural PBR Texture Array Generator.
 * Individual materials live in `./textures/materials/*.ts` for conflict-free concurrent editing.
 */

import { bakeMaterialTiles, ProceduralAtlasData } from './textures/atlasCore';
import { bathroomTileMaterial } from './textures/materials/bathroomTile';
import { birchBarkMaterial } from './textures/materials/birchBark';
import { blueSidingMaterial } from './textures/materials/blueSiding';
import { bookshelfMaterial } from './textures/materials/bookshelf';
import { brickRedMaterial } from './textures/materials/brickRed';
import { chessboardMaterial } from './textures/materials/chessboard';
import { emissiveGlowMaterial } from './textures/materials/emissiveGlow';
import { fabricMaterial } from './textures/materials/fabric';
import { giftWrapMaterial } from './textures/materials/giftWrap';
import { gravelMaterial } from './textures/materials/gravel';
import { houseSidingMaterial } from './textures/materials/houseSiding';
import { iceCrystalMaterial } from './textures/materials/iceCrystal';
import { interiorWallMaterial } from './textures/materials/interiorWall';
import { logWallMaterial } from './textures/materials/logWall';
import { metalBrushedMaterial } from './textures/materials/metalBrushed';
import { pineFoliageMaterial } from './textures/materials/pineFoliage';
import { roofSlateMaterial } from './textures/materials/roofSlate';
import { snowMaterial } from './textures/materials/snow';
import { solidMaterial } from './textures/materials/solid';
import { stoneFloorMaterial } from './textures/materials/stoneFloor';
import { velvetFurMaterial } from './textures/materials/velvetFur';
import { windowGlowMaterial } from './textures/materials/windowGlow';
import { woodFloorMaterial } from './textures/materials/woodFloor';
import { woodGrainMaterial } from './textures/materials/woodGrain';

export {
  ATLAS_COLS,
  ATLAS_HEIGHT,
  ATLAS_ROWS,
  ATLAS_WIDTH,
  extractAtlasLayerMipChain,
  TexId,
  TILE_COUNT,
  TILE_RES,
} from './textures/atlasCore';
export type { ProceduralAtlasData, TextureIdValue } from './textures/atlasCore';

const ALL_MATERIALS = [
  solidMaterial,
  snowMaterial,
  gravelMaterial,
  houseSidingMaterial,
  roofSlateMaterial,
  logWallMaterial,
  brickRedMaterial,
  blueSidingMaterial,
  woodFloorMaterial,
  stoneFloorMaterial,
  bathroomTileMaterial,
  interiorWallMaterial,
  pineFoliageMaterial,
  woodGrainMaterial,
  birchBarkMaterial,
  fabricMaterial,
  windowGlowMaterial,
  bookshelfMaterial,
  chessboardMaterial,
  giftWrapMaterial,
  emissiveGlowMaterial,
  metalBrushedMaterial,
  iceCrystalMaterial,
  velvetFurMaterial,
] as const;

let cachedAtlas: ProceduralAtlasData | null = null;

export function getProceduralTextureAtlas(): ProceduralAtlasData {
  if (!cachedAtlas) {
    cachedAtlas = bakeMaterialTiles(ALL_MATERIALS);
  }
  return cachedAtlas;
}
