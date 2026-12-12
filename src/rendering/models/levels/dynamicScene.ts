import { PLAYER_UZI_RELOAD_SECONDS } from '../../../entities/player';
import { GameState } from '../../../world/gameState';
import { TILE_SIZE } from '../../../world/tilemap';
import {
  directionToYaw,
  getPlayerElevation,
  getTerrainHeight,
  INDOOR_WALL_HEIGHT,
} from '../../math3d';
import { TexId } from '../../textures3d';
import { addHumanoid3D, CharacterColors3D } from '../entities/humanoid';
import { DynamicSceneMeshes, MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { getSceneOverride } from '../../sceneOverride';
import { addDroppedWeapons3D } from '../pickups/droppedWeapons';
import { addMedkit3D } from '../pickups/medkit';
import { addProjectilesAndCombatFx3D } from '../vfx/projectiles';
import { populateBasementDynamicScene } from './basementLevel';
import { populateOutsideDynamicScene } from './outsideLevel';
import { populatePeopleDynamicScene } from './peopleLevel';
import { populateUpstairsDynamicScene } from './upstairsLevel';

export function buildDynamicSceneMeshes(
  state: GameState,
  cameraDistance?: number
): DynamicSceneMeshes {
  const override = getSceneOverride();
  if (override) {
    return override.dynamicScene;
  }
  const opaque = new MeshBuilder();
  const translucent = new MeshBuilder();
  const pointLights: PointLight3D[] = [];
  const t = state.elapsedTime;
  const levelId = state.currentLevelId;

  // 1. Santa (Player)
  const playerVisible =
    state.player.blinkTimer <= 0 || Math.floor(state.player.blinkTimer * 12) % 2 === 0;
  const px = state.player.x + state.player.width * 0.5;
  const pz =
    state.climbing && levelId === 'level-outside'
      ? 10 * TILE_SIZE + 5.2
      : state.player.y + state.player.height * 0.5;
  const py = getPlayerElevation(state);
  const shadowGroundY = state.climbing
    ? getTerrainHeight(px, pz, levelId)
    : py - (state.player.jumpOffset ?? 0);
  const playerYaw =
    state.climbing && levelId === 'level-outside'
      ? -Math.PI / 2
      : typeof state.player.renderYaw === 'number'
        ? state.player.renderYaw
        : typeof state.player.yaw === 'number'
          ? state.player.yaw
          : directionToYaw(state.player.facing);

  if (playerVisible) {
    const electrocutedFlash =
      state.electrocutionTimer > 0 && Math.floor(t * 20) % 2 === 0;
    const sharedWeaponFields = {
      equippedItem: state.player.equippedItem,
      holdingBazooka: state.player.equippedItem === 'bazooka',
      punchTimer: state.player.punchTimer,
      punchHand: state.player.punchHand,
      uziEquipTimer: state.player.uziEquipTimer,
      uziDropTimer: state.player.uziDropTimer,
      uziReloadTimer: state.player.uziReloadTimer,
      uziReloadDuration: PLAYER_UZI_RELOAD_SECONDS,
      katanaSwingTimer: state.player.katanaSwingTimer,
      weaponVibrationTimer: state.player.weaponVibrationTimer,
      elapsedTime: t,
    };
    const santaStyle: CharacterColors3D = electrocutedFlash
      ? {
          coat: rgb(245, 250, 120),
          trim: rgb(255, 255, 255),
          pants: rgb(245, 250, 120),
          skin: rgb(255, 255, 255),
          hair: rgb(255, 255, 255),
          hat: rgb(245, 250, 120),
          hasBeard: true,
          ...sharedWeaponFields,
        }
      : {
          coat: rgb(216, 34, 42),
          trim: rgb(248, 250, 255),
          pants: rgb(186, 28, 36),
          skin: rgb(250, 208, 176),
          hair: rgb(250, 252, 255),
          hat: rgb(220, 36, 42),
          hasBeard: true,
          isCharred: state.playerCharredTimer > 0,
          ...sharedWeaponFields,
        };

    const rosannaCutsceneActive =
      levelId === 'level-upstairs' &&
      Boolean(state.levels['level-upstairs'].rosannaCutscene?.active);
    const tableRoomAmbushActive =
      levelId === 'level-upstairs' &&
      Boolean(state.levels['level-upstairs'].tableRoomAmbushCutscene?.active);
    const toiletCutsceneActive =
      levelId === 'level-basement' &&
      Boolean(state.levels['level-basement'].toiletCutscene?.active);
    const isPlayerTranslucent =
      (cameraDistance !== undefined && cameraDistance < TILE_SIZE) ||
      rosannaCutsceneActive ||
      tableRoomAmbushActive ||
      toiletCutsceneActive;
    const playerTargetBuilder = isPlayerTranslucent ? translucent : opaque;
    const playerStartVertex = playerTargetBuilder.vertexCount;

    addHumanoid3D(
      playerTargetBuilder,
      px,
      py,
      pz,
      playerYaw,
      state.player.walkTimer,
      state.player.isMoving,
      santaStyle,
      true,
      state.hasLadder && !state.ladderPlaced,
      translucent,
      shadowGroundY
    );

    if (isPlayerTranslucent) {
      playerTargetBuilder.scaleAlphaRange(playerStartVertex, 0.06);
    }
  }

  // 2. Level-specific dynamic entities & lighting
  if (levelId === 'level-outside') {
    populateOutsideDynamicScene(opaque, translucent, pointLights, state, px, py, pz, t);
  } else if (levelId === 'level-basement') {
    populateBasementDynamicScene(opaque, translucent, pointLights, state, px, pz, t);
  } else if (levelId === 'level-upstairs') {
    populateUpstairsDynamicScene(opaque, translucent, pointLights, state, px, py, pz, t);
  } else if (levelId === 'level-people') {
    populatePeopleDynamicScene(opaque, translucent, pointLights, state, t);
  }

  // 3. Dropped weapons, destroying walls/doors, medkits, combat FX & projectiles
  addDroppedWeapons3D(opaque, translucent, state, levelId, t);

  for (const wall of state.destroyingWalls) {
    if (wall.levelId !== levelId) continue;
    const p = Math.max(0, Math.min(1, wall.elapsed / Math.max(0.01, wall.duration)));
    const alpha = Math.max(0.01, 1 - p);
    const h = Math.max(0.4, INDOOR_WALL_HEIGHT * (1 - p));
    translucent.addBox(
      wall.col * TILE_SIZE + TILE_SIZE * 0.5,
      0,
      wall.row * TILE_SIZE + TILE_SIZE * 0.5,
      TILE_SIZE,
      h,
      TILE_SIZE,
      rgb(18, 18, 24, alpha),
      TexId.SOLID,
      0
    );
  }

  for (const d of state.destroyingDoors) {
    if (d.levelId !== levelId) continue;
    const p = Math.max(0, Math.min(1, d.elapsed / Math.max(0.01, d.duration)));
    const alpha = Math.max(0.01, 1 - p);
    const h = Math.max(0.4, 24.0 * (1 - p));
    translucent.addBox(
      d.bounds.x + d.bounds.width * 0.5,
      0,
      d.bounds.y + d.bounds.height * 0.5,
      d.bounds.width - 1.2,
      h,
      4.2,
      rgb(18, 18, 24, alpha),
      TexId.SOLID,
      0
    );
  }

  for (const medkit of state.medkits) {
    if (medkit.levelId !== levelId) continue;
    if (
      medkit.id === 'basement-spa-medkit' &&
      state.levels['level-basement'].spaDoorClosed &&
      !state.levels['level-basement'].spaFogCleared
    ) {
      continue;
    }
    addMedkit3D(opaque, translucent, medkit.x, medkit.y, medkit.z, t);
  }

  addProjectilesAndCombatFx3D(opaque, translucent, pointLights, state, levelId, t);

  // 4. Debug 3D Collision Bounding Boxes (?debug mode)
  if (state.debugMode) {
    translucent.addBox(
      state.player.x + state.player.width * 0.5,
      py,
      pz,
      state.player.width,
      2.2,
      state.player.height,
      rgb(64, 245, 128, 0.45),
      TexId.SOLID,
      0
    );
    for (const inter of state.interactables) {
      const ix = inter.bounds.x + inter.bounds.width * 0.5;
      const iz = inter.bounds.y + inter.bounds.height * 0.5;
      const iy = getTerrainHeight(ix, iz, levelId);
      translucent.addBox(
        ix,
        iy + 0.5,
        iz,
        inter.bounds.width,
        2.0,
        inter.bounds.height,
        rgb(255, 232, 64, 0.3),
        TexId.SOLID,
        0
      );
    }
  }

  return {
    opaque: opaque.build(),
    translucent: translucent.build(),
    pointLights,
  };
}
