import { GameState } from '../../../world/gameState';
import {
  BASEMENT_FLAMETHROWER_BOUNDS,
  BASEMENT_MINE_BOUNDS,
  BASEMENT_SPA_HIDDEN_MASK,
} from '../../../world/levels/levelBasement';
import { TILE_SIZE, TileMap } from '../../../world/tilemap';
import { INDOOR_WALL_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { addHumanoid3D } from '../entities/humanoid';
import { addLibraryBookshelfAndWoodRack3D } from '../indoor/bookshelf';
import { addChessTable3D } from '../indoor/chessTable';
import { addHallwayCoatRack3D } from '../indoor/coatRack';
import { addDoorAndFog3D, addOpenedDoor3D } from '../indoor/doorsAndFog';
import { addBasementFireplace3D } from '../indoor/fireplace';
import {
  addDoorWallLintelTile3D,
  addIndoorCeiling3D,
  addIndoorTilesAndWalls,
  addLockedDoubleDoor3D,
  buildDestroyingWallLookup,
  tileKey,
  WallOverrideKind,
} from '../indoor/indoorArchitecture';
import { addBasementBathroom3D, addBasementSpaTub3D } from '../indoor/spaAndBathroom';
import { addBasementStaircase3D } from '../indoor/stairs';
import { addTuftedCouch3D } from '../indoor/tuftedCouch';
import { hexToColor4, MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addLandmine3D } from '../pickups/landmine';
import { addSpaFlamethrowerPickup3D } from '../pickups/droppedWeapons';
import { addStairsWoodStacks3D } from '../pickups/stairsWoodStack';
import {
  addConeOfSight3D,
  addExclamationBadge3D,
  addIndoorDustMotes3D,
} from '../vfx/atmosphere';
import { addBurningFireEffect3D } from '../vfx/fireAndExplosions';

export function buildBasementStaticMesh(map: TileMap, state?: GameState): MeshBuilder {
  const mb = new MeshBuilder();
  const ts = map.tileSize; // 16

  const wallOverrides = new Map<string, WallOverrideKind>([
    [tileKey(15, 12), 'door-left'],
    [tileKey(16, 12), 'door-right'],
    [tileKey(15, 20), 'door-left'],
    [tileKey(16, 20), 'door-right'],
    [tileKey(7, 20), 'window-south'],
    [tileKey(8, 20), 'window-south'],
    [tileKey(9, 20), 'window-south'],
    [tileKey(10, 20), 'window-south'],
    [tileKey(11, 20), 'window-south'],
    [tileKey(12, 20), 'window-south'],
  ]);

  addIndoorTilesAndWalls(mb, map, {
    wallHeight: INDOOR_WALL_HEIGHT,
    wallOverrides,
    openableDoorCoords: [[20, 12]],
    blackenedKeys: state?.blackenedWalls,
    destroyingWalls: buildDestroyingWallLookup('level-basement', state),
    levelId: 'level-basement',
  });

  addDoorWallLintelTile3D(mb, 15, 12, ts, INDOOR_WALL_HEIGHT, 'door-left');
  addDoorWallLintelTile3D(mb, 16, 12, ts, INDOOR_WALL_HEIGHT, 'door-right');

  addIndoorCeiling3D(mb, map, {
    skipRect: { minCol: 18, maxCol: 21, minRow: 15, maxRow: 18 },
    chandeliers: [
      [9.5, 9.5],
      [9.5, 16.5],
      [16.0, 16.0],
      [16.0, 8.5],
      [20.5, 9.5],
    ],
  });

  addBasementSpaTub3D(mb, ts);
  addLibraryBookshelfAndWoodRack3D(mb, ts);
  addTuftedCouch3D(mb, 7.55 * ts, 10.5 * ts, 15, 3 * ts - 2, 'east', rgb(172, 154, 134), rgb(186, 56, 56));
  addBasementFireplace3D(mb, ts);
  addTuftedCouch3D(mb, 9.5 * ts, 14.5 * ts, 3 * ts - 2, 15, 'south', rgb(172, 154, 134), rgb(64, 128, 178));
  addChessTable3D(mb, ts);
  addHallwayCoatRack3D(mb, ts);

  const frontDoorBlackened =
    state?.blackenedWalls.has('level-basement:15,20') ||
    state?.blackenedWalls.has('level-basement:16,20') ||
    false;
  addLockedDoubleDoor3D(mb, 16 * ts, 20.5 * ts, ts, frontDoorBlackened);

  addBasementStaircase3D(mb, ts);
  addBasementBathroom3D(mb, ts);

  return mb;
}

export function populateBasementDynamicScene(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  state: GameState,
  px: number,
  pz: number,
  t: number
): void {
  const basement = state.levels['level-basement'];
  const maybeBurnNpc = (key: string, nx: number, ny: number, nz: number): void => {
    if (state.burningNpcs.has(key)) {
      addBurningFireEffect3D(translucent, pointLights, nx, ny, nz, t, 1, pointLights.length < 8);
    }
  };

  // Animated Fireplace Flames & Warm Hearth Point Light
  for (let i = 0; i < 5; i++) {
    const flicker = Math.sin(t * 14 + i * 1.6) * 1.5;
    const flameH = 5.4 + flicker;
    const fzFlame = 11.4 * TILE_SIZE + i * 2.8;
    translucent.addCone(11 * TILE_SIZE - 0.8, 1.8, fzFlame, 1.9, flameH, 10, rgb(245, 108, 22, 0.85), TexId.SOLID, 0);
    translucent.addCone(11 * TILE_SIZE - 0.6, 1.8, fzFlame, 1.05, flameH * 0.68, 8, rgb(255, 212, 74, 0.95), TexId.EMISSIVE_GLOW, 0);
  }
  pointLights.push(
    { x: 10.5 * TILE_SIZE, y: 9, z: 12 * TILE_SIZE, r: 1.0, g: 0.58, b: 0.2, radius: 145, intensity: 1.45 + Math.sin(t * 13) * 0.2 },
    { x: 9.5 * TILE_SIZE, y: 25, z: 9.5 * TILE_SIZE, r: 1.0, g: 0.76, b: 0.42, radius: 120, intensity: 0.9 },
    { x: 9.5 * TILE_SIZE, y: 25, z: 16.5 * TILE_SIZE, r: 1.0, g: 0.76, b: 0.42, radius: 120, intensity: 0.9 },
    { x: 16.0 * TILE_SIZE, y: 25, z: 16.0 * TILE_SIZE, r: 1.0, g: 0.76, b: 0.42, radius: 125, intensity: 0.95 },
    { x: 16.0 * TILE_SIZE, y: 25, z: 8.5 * TILE_SIZE, r: 0.85, g: 0.92, b: 1.0, radius: 115, intensity: 0.9 },
    { x: 20.5 * TILE_SIZE, y: 25, z: 9.5 * TILE_SIZE, r: 1.0, g: 0.84, b: 0.55, radius: 100, intensity: 0.85 }
  );

  addIndoorDustMotes3D(translucent, px, pz, t);

  // Arjan
  const arjanX = basement.windowNpc.x + basement.windowNpc.width * 0.5;
  const arjanZ = basement.windowNpc.y + basement.windowNpc.height * 0.5;
  addHumanoid3D(
    opaque,
    arjanX,
    0,
    arjanZ,
    basement.arjanCombat.aimYaw,
    t,
    basement.arjanCombat.isMoving,
    {
      coat: hexToColor4('#423933'),
      trim: rgb(224, 220, 214),
      pants: rgb(44, 52, 68),
      skin: rgb(248, 206, 174),
      hair: hexToColor4('#4e433c'),
      equippedItem: 'uzi',
      uziReloadTimer: basement.arjanCombat.reloadTimer,
      isCharred: basement.arjanCombat.mode === 'burning' || basement.arjanCombat.charred,
      weaponVibrationTimer: basement.arjanCombat.weaponVibrationTimer,
      elapsedTime: t,
      deadFallProgress: basement.arjanCombat.mode === 'dead' ? Math.max(0.05, basement.arjanCombat.deadFallProgress) : 0,
    },
    false,
    false,
    translucent
  );
  maybeBurnNpc('basement:Arjan', arjanX, 0, arjanZ);
  if (basement.arjanCombat.mode === 'hostile' && basement.arjanCombat.hostileAlertTimer > 0 && Math.floor(basement.arjanCombat.hostileAlertTimer * 10) % 2 === 0) {
    addExclamationBadge3D(opaque, arjanX, 0, arjanZ);
  }

  // Olexa
  const olexaX = basement.olexaNpc.x + basement.olexaNpc.width * 0.5;
  const olexaZ = basement.olexaNpc.y + basement.olexaNpc.height * 0.5;
  addHumanoid3D(
    opaque,
    olexaX,
    0,
    olexaZ,
    basement.olexaCombat.aimYaw,
    t,
    basement.olexaCombat.isMoving,
    {
      coat: hexToColor4('#52446a'),
      trim: rgb(232, 228, 240),
      pants: rgb(44, 52, 68),
      skin: rgb(248, 206, 174),
      hair: hexToColor4('#342618'),
      equippedItem: 'uzi',
      uziReloadTimer: basement.olexaCombat.reloadTimer,
      isCharred: basement.olexaCombat.mode === 'burning' || basement.olexaCombat.charred,
      weaponVibrationTimer: basement.olexaCombat.weaponVibrationTimer,
      elapsedTime: t,
      deadFallProgress: basement.olexaCombat.mode === 'dead' ? Math.max(0.05, basement.olexaCombat.deadFallProgress) : 0,
    },
    false,
    false,
    translucent
  );
  maybeBurnNpc('basement:Olexa', olexaX, 0, olexaZ);
  if (basement.olexaCombat.mode === 'hostile' && basement.olexaCombat.hostileAlertTimer > 0 && Math.floor(basement.olexaCombat.hostileAlertTimer * 10) % 2 === 0) {
    addExclamationBadge3D(opaque, olexaX, 0, olexaZ);
  }

  // Hanneloes in the bathroom
  const isBathroomClosed = basement.doors.some(
    (d) => d.id === 'basement-bathroom-door' && d.hiddenRegions.length > 0
  );
  if (!isBathroomClosed) {
    const tx = basement.toiletNpc.x + basement.toiletNpc.width * 0.5;
    const tz = basement.toiletNpc.y + basement.toiletNpc.height * 0.5;
    const isSittingOnToilet =
      basement.hanneloesCombat.mode === 'passive' && basement.toiletNpc.x >= 21 * TILE_SIZE;
    const baseY = isSittingOnToilet ? 2.0 : 0;
    addHumanoid3D(
      opaque,
      tx,
      baseY,
      tz,
      basement.hanneloesCombat.aimYaw,
      t,
      basement.hanneloesCombat.isMoving,
      {
        coat: hexToColor4('#2d7862'),
        trim: rgb(238, 244, 242),
        pants: rgb(52, 56, 74),
        skin: rgb(250, 208, 176),
        hair: hexToColor4('#8a4822'),
        sitting: isSittingOnToilet,
        equippedItem: isSittingOnToilet ? 'empty' : 'uzi',
        uziReloadTimer: basement.hanneloesCombat.reloadTimer,
        isCharred: basement.hanneloesCombat.mode === 'burning' || basement.hanneloesCombat.charred,
        weaponVibrationTimer: basement.hanneloesCombat.weaponVibrationTimer,
        elapsedTime: t,
        deadFallProgress: basement.hanneloesCombat.mode === 'dead' ? Math.max(0.05, basement.hanneloesCombat.deadFallProgress) : 0,
      },
      false,
      false,
      translucent
    );
    maybeBurnNpc('basement:Hanneloes', tx, baseY, tz);
    if (
      (basement.toiletCutscene?.active && Math.floor(basement.toiletCutscene.timer * 10) % 2 === 0) ||
      (basement.hanneloesCombat.mode === 'hostile' &&
        basement.hanneloesCombat.hostileAlertTimer > 0 &&
        Math.floor(basement.hanneloesCombat.hostileAlertTimer * 10) % 2 === 0)
    ) {
      addExclamationBadge3D(opaque, tx, baseY, tz);
    }
  }

  addConeOfSight3D(translucent, basement.coneOfSight);
  addConeOfSight3D(translucent, basement.olexaConeOfSight);
  if (!isBathroomClosed) {
    addConeOfSight3D(translucent, basement.hanneloesCone);
  }

  for (const door of basement.doors) {
    if (state.destroyingDoors.some((d) => d.levelId === 'level-basement' && d.doorId === door.id)) {
      continue;
    }
    addDoorAndFog3D(opaque, door);
  }
  for (const door of basement.openedDoors) {
    addOpenedDoor3D(opaque, door);
  }

  if (basement.spaDoorClosed) {
    const spaDestroying = state.destroyingDoors.some(
      (d) => d.levelId === 'level-basement' && d.doorId === 'basement-hall-north-door'
    );
    if (!spaDestroying) {
      addLockedDoubleDoor3D(opaque, 16 * TILE_SIZE, 12.5 * TILE_SIZE, TILE_SIZE);
    }
    if (!basement.spaFogCleared) {
      opaque.addBox(
        BASEMENT_SPA_HIDDEN_MASK.x + BASEMENT_SPA_HIDDEN_MASK.width * 0.5,
        0.2,
        BASEMENT_SPA_HIDDEN_MASK.y + BASEMENT_SPA_HIDDEN_MASK.height * 0.5,
        BASEMENT_SPA_HIDDEN_MASK.width,
        INDOOR_WALL_HEIGHT + 0.4,
        BASEMENT_SPA_HIDDEN_MASK.height,
        rgb(12, 14, 22),
        TexId.SOLID,
        0
      );
    }
  }

  const mineX = BASEMENT_MINE_BOUNDS.x + BASEMENT_MINE_BOUNDS.width * 0.5;
  const mineZ = BASEMENT_MINE_BOUNDS.y + BASEMENT_MINE_BOUNDS.height * 0.5;
  addLandmine3D(opaque, translucent, pointLights, mineX, mineZ, basement.mineState, basement.mineTimer, t);

  if (basement.mineExplosionTimer > 0) {
    const expAlpha = Math.max(0, Math.min(1, basement.mineExplosionTimer / 0.65));
    const radius = 5 + (1 - expAlpha) * 18;
    translucent.addSphere(mineX, radius * 0.45, mineZ - 6, radius, radius * 0.85, radius, 10, 12, rgb(255, 138, 32, expAlpha * 0.85), TexId.SOLID, 0);
    translucent.addSphere(16 * TILE_SIZE, 10, 12.5 * TILE_SIZE, radius * 0.72, radius * 0.72, radius * 0.72, 8, 10, rgb(255, 224, 92, expAlpha * 0.9), TexId.SOLID, 0);
  }

  if (!basement.spaDoorClosed && !basement.flamethrowerPickedUp) {
    addSpaFlamethrowerPickup3D(
      opaque,
      translucent,
      BASEMENT_FLAMETHROWER_BOUNDS.x + BASEMENT_FLAMETHROWER_BOUNDS.width * 0.5,
      BASEMENT_FLAMETHROWER_BOUNDS.y + BASEMENT_FLAMETHROWER_BOUNDS.height * 0.5,
      t
    );
  }

  addStairsWoodStacks3D(opaque, translucent, pointLights, basement.stairsWoodTiles, t);
}
