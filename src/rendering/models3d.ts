/**
 * High-Fi 3D Mesh Builder & Procedural Ocarina-of-Time-inspired 3D Asset Models.
 *
 * This barrel module re-exports the modularized core builder, characters, level
 * compositors, and dynamic scene assembler located under `./models/` so each
 * 3D asset can be edited independently without merge collisions.
 */

import { GameState } from '../world/gameState';
import { LevelId } from '../world/levels/types';
import { TileMap } from '../world/tilemap';
import { MeshBuilder, MeshData } from './models/meshBuilder';
import { getSceneOverride } from './sceneOverride';
import { buildBasementStaticMesh } from './models/levels/basementLevel';
import { buildOutsideStaticMesh } from './models/levels/outsideLevel';
import { buildPeopleStaticMesh } from './models/levels/peopleLevel';
import { buildUpstairsStaticMesh } from './models/levels/upstairsLevel';

export {
  FLOATS_PER_VERTEX,
  MeshBuilder,
  rgb,
  hexToColor4,
  darkenColor,
  lightenColor,
  extractOutlineMesh,
  type Color4,
  type MeshData,
  type PointLight3D,
  type DynamicSceneMeshes,
} from './models/meshBuilder';

export { buildOutsideStaticMesh } from './models/levels/outsideLevel';
export { buildBasementStaticMesh } from './models/levels/basementLevel';
export { buildUpstairsStaticMesh } from './models/levels/upstairsLevel';
export { buildPeopleStaticMesh } from './models/levels/peopleLevel';
export { buildDynamicSceneMeshes } from './models/levels/dynamicScene';
export { addHumanoid3D, type CharacterColors3D } from './models/entities/humanoid';

const staticMeshCache = new Map<
  LevelId,
  { version: number; map: TileMap; mesh: MeshData }
>();

export function getStaticLevelMesh(
  levelId: LevelId,
  map: TileMap,
  state?: GameState
): MeshData {
  const override = getSceneOverride();
  if (override) {
    return override.staticMesh;
  }
  const version = state?.mapVersion ?? 0;
  const cached = staticMeshCache.get(levelId);
  if (cached && cached.version === version && cached.map === map) {
    return cached.mesh;
  }
  let builder: MeshBuilder;
  if (levelId === 'level-outside') {
    builder = buildOutsideStaticMesh(map);
  } else if (levelId === 'level-basement') {
    builder = buildBasementStaticMesh(map, state);
  } else if (levelId === 'level-upstairs') {
    builder = buildUpstairsStaticMesh(map, state);
  } else {
    builder = buildPeopleStaticMesh(map);
  }
  const mesh = builder.build();
  staticMeshCache.set(levelId, { version, map, mesh });
  return mesh;
}
