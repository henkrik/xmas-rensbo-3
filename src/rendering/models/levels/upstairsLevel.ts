import { GameState } from '../../../world/gameState';
import {
  BODY_ARMOR_TAKEN_KEY,
  C4_PLACED_STATE_KEY,
  C4_TAKEN_STATE_KEY,
  DIANA_DISTRACTED_KEY,
  DIANA_PRESENT_TAKEN_KEY,
  SIMON_DISTRACTED_KEY,
  SIMON_PRESENT_TAKEN_KEY,
  UPSTAIRS_ALBIN_X,
  UPSTAIRS_BODY_ARMOR_BOUNDS,
  UPSTAIRS_C4_BOUNDS,
  UPSTAIRS_DIANA_PRESENT_BOUNDS,
  UPSTAIRS_SIMON_PRESENT_BOUNDS,
} from '../../../world/levels/levelUpstairs';
import { TILE_SIZE, TileMap } from '../../../world/tilemap';
import { INDOOR_WALL_HEIGHT } from '../../math3d';
import { addCat3D } from '../entities/cat';
import { addHumanoid3D } from '../entities/humanoid';
import { addBedroomBed3D, addOfficeDesk3D } from '../indoor/bedroomAndOffice';
import { addGrandChristmasTree3D } from '../indoor/christmasTree';
import {
  addDiningHutchAndTable3D,
  addTableRoomTable3D,
  addUpstairsLivingSeating3D,
} from '../indoor/diningRoom';
import { addDoorAndFog3D, addOpenedDoor3D } from '../indoor/doorsAndFog';
import {
  addIndoorCeiling3D,
  addIndoorTilesAndWalls,
  buildDestroyingWallLookup,
  tileKey,
  WallOverrideKind,
} from '../indoor/indoorArchitecture';
import { addKitchenFurnitureAndTerrace3D } from '../indoor/kitchen';
import { addUpstairsShowerRoom3D } from '../indoor/spaAndBathroom';
import { addUpstairsStaircase3D } from '../indoor/stairs';
import { hexToColor4, MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addBodyArmor3D } from '../pickups/bodyArmor';
import { addC4Explosive3D } from '../pickups/c4Explosive';
import { addPresentPickup3D } from '../pickups/droppedWeapons';
import {
  addConeOfSight3D,
  addExclamationBadge3D,
  addIndoorDustMotes3D,
} from '../vfx/atmosphere';
import { addBurningFireEffect3D } from '../vfx/fireAndExplosions';

export function buildUpstairsStaticMesh(map: TileMap, state?: GameState): MeshBuilder {
  const mb = new MeshBuilder();
  const ts = map.tileSize; // 16

  const wallOverrides = new Map<string, WallOverrideKind>([
    [tileKey(9, 4), 'window-north-transparent'],
    [tileKey(10, 4), 'window-north-transparent'],
    [tileKey(11, 4), 'window-north-transparent'],
    [tileKey(12, 4), 'window-north-transparent'],
    [tileKey(13, 4), 'window-north-transparent'],
    [tileKey(14, 4), 'window-north-transparent'],
    [tileKey(24, 4), 'window-north'],
    [tileKey(25, 4), 'window-north'],
    [tileKey(21, 18), 'window-south'],
    [tileKey(22, 18), 'window-south'],
    [tileKey(23, 18), 'window-south'],
    [tileKey(10, 21), 'window-south'],
    [tileKey(11, 21), 'window-south'],
    [tileKey(12, 21), 'window-south'],
    [tileKey(13, 21), 'window-south'],
  ]);

  addIndoorTilesAndWalls(mb, map, {
    wallHeight: INDOOR_WALL_HEIGHT,
    wallOverrides,
    openableDoorCoords: [
      [18, 10],
      [24, 10],
      [21, 13],
      [11, 15],
    ],
    skipFloorRect: { minCol: 15, maxCol: 18, minRow: 14, maxRow: 17 },
    blackenedKeys: state?.blackenedWalls,
    destroyingWalls: buildDestroyingWallLookup('level-upstairs', state),
    levelId: 'level-upstairs',
  });

  addIndoorCeiling3D(mb, map, {
    skipRect: { minCol: 15, maxCol: 18, minRow: 14, maxRow: 18 },
    chandeliers: [
      [5.0, 7.5],
      [11.5, 7.0],
      [5.5, 14.0],
      [12.0, 18.0],
      [25.0, 7.0],
      [22.0, 16.5],
    ],
  });

  addKitchenFurnitureAndTerrace3D(mb, ts);
  addDiningHutchAndTable3D(mb, ts);
  addUpstairsLivingSeating3D(mb, ts);
  addGrandChristmasTree3D(mb, ts);
  addTableRoomTable3D(mb, ts);
  addUpstairsShowerRoom3D(mb, ts);
  addUpstairsStaircase3D(mb, ts);
  addBedroomBed3D(mb, ts);
  addOfficeDesk3D(mb, ts);

  return mb;
}

export function populateUpstairsDynamicScene(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  state: GameState,
  px: number,
  py: number,
  pz: number,
  t: number
): void {
  const upstairs = state.levels['level-upstairs'];
  const maybeBurnNpc = (key: string, nx: number, ny: number, nz: number): void => {
    if (state.burningNpcs.has(key)) {
      addBurningFireEffect3D(translucent, pointLights, nx, ny, nz, t, 1, pointLights.length < 8);
    }
  };

  pointLights.push(
    { x: 3 * TILE_SIZE, y: 18, z: 15.5 * TILE_SIZE, r: 1.0, g: 0.82, b: 0.38, radius: 145, intensity: 1.35 + Math.sin(t * 4) * 0.12 },
    { x: 5.0 * TILE_SIZE, y: 25, z: 7.5 * TILE_SIZE, r: 1.0, g: 0.78, b: 0.44, radius: 125, intensity: 0.95 },
    { x: 11.5 * TILE_SIZE, y: 25, z: 7.0 * TILE_SIZE, r: 0.95, g: 0.86, b: 0.62, radius: 125, intensity: 0.9 },
    { x: 11.5 * TILE_SIZE, y: 16, z: 4.5 * TILE_SIZE, r: 0.55, g: 0.74, b: 1.0, radius: 95, intensity: 0.8 },
    { x: 12.0 * TILE_SIZE, y: 25, z: 18.0 * TILE_SIZE, r: 1.0, g: 0.78, b: 0.44, radius: 115, intensity: 0.88 },
    { x: 25.0 * TILE_SIZE, y: 25, z: 7.0 * TILE_SIZE, r: 1.0, g: 0.78, b: 0.46, radius: 115, intensity: 0.88 },
    { x: 22.0 * TILE_SIZE, y: 25, z: 16.5 * TILE_SIZE, r: 1.0, g: 0.78, b: 0.46, radius: 115, intensity: 0.88 }
  );

  addIndoorDustMotes3D(translucent, px, pz, t);
  addCat3D(opaque, translucent, upstairs.cat, t);

  if (upstairs.rosannaCutscene?.active) {
    const cs = upstairs.rosannaCutscene;
    addHumanoid3D(
      opaque,
      cs.santaX + 8,
      cs.santaZ,
      cs.santaY + 8,
      cs.facingAngle,
      cs.walkTimer,
      cs.phase === 'jumping',
      {
        coat: rgb(216, 34, 42),
        trim: rgb(248, 250, 255),
        pants: rgb(186, 28, 36),
        skin: rgb(250, 208, 176),
        hair: rgb(250, 252, 255),
        hat: rgb(220, 36, 42),
        hasBeard: true,
        holdingBazooka: true,
      },
      true,
      false,
      translucent
    );
    if (cs.phase === 'rising' && Math.floor(cs.elapsed * 10) % 2 === 0) {
      addExclamationBadge3D(opaque, px, py, pz);
    }
  }

  const isShowerDoorOpen = !upstairs.doors.some((d) => d.id === 'upstairs-shower-door' && d.hiddenRegions.length > 0);
  const isTableRoomDoorOpen = !upstairs.doors.some((d) => d.id === 'upstairs-table-room-door' && d.hiddenRegions.length > 0);
  const isBedroomDoorOpen = !upstairs.doors.some((d) => d.id === 'upstairs-bedroom-door' && d.hiddenRegions.length > 0);
  const isOfficeDoorOpen = !upstairs.doors.some((d) => d.id === 'upstairs-office-door' && d.hiddenRegions.length > 0);

  if (isShowerDoorOpen && !state.player.hasBodyArmor && !state.player.states.get(BODY_ARMOR_TAKEN_KEY)) {
    const ar = UPSTAIRS_BODY_ARMOR_BOUNDS;
    addBodyArmor3D(opaque, translucent, ar.x + ar.width * 0.5, ar.y + ar.height * 0.5, t);
  }

  if (isBedroomDoorOpen && !state.player.states.get(DIANA_PRESENT_TAKEN_KEY)) {
    const pr = UPSTAIRS_DIANA_PRESENT_BOUNDS;
    addPresentPickup3D(opaque, translucent, pr.x + pr.width * 0.5, pr.y + pr.height * 0.5, rgb(214, 40, 40), rgb(255, 209, 102));
  }

  if (isOfficeDoorOpen && !state.player.states.get(SIMON_PRESENT_TAKEN_KEY)) {
    const pr = UPSTAIRS_SIMON_PRESENT_BOUNDS;
    addPresentPickup3D(opaque, translucent, pr.x + pr.width * 0.5, pr.y + pr.height * 0.5, rgb(42, 117, 211), rgb(255, 238, 84));
  }

  if (isOfficeDoorOpen && !state.player.states.get(C4_TAKEN_STATE_KEY)) {
    addC4Explosive3D(opaque, translucent, UPSTAIRS_C4_BOUNDS.x + UPSTAIRS_C4_BOUNDS.width * 0.5, UPSTAIRS_C4_BOUNDS.y + UPSTAIRS_C4_BOUNDS.height * 0.5, t, false);
  }
  if (state.player.states.get(C4_PLACED_STATE_KEY)) {
    addC4Explosive3D(opaque, translucent, 3.1 * TILE_SIZE, 15.6 * TILE_SIZE, t, true);
  }

  // Albin
  addHumanoid3D(
    opaque,
    upstairs.albinX + 6,
    0,
    upstairs.albinY + 6,
    upstairs.albinCombat.aimYaw,
    t,
    upstairs.albinCombat.mode === 'passive' || upstairs.albinCombat.isMoving,
    {
      coat: hexToColor4('#285890'),
      trim: rgb(236, 240, 248),
      pants: rgb(42, 48, 62),
      skin: rgb(248, 206, 174),
      hair: hexToColor4('#7a421c'),
      equippedItem: 'uzi',
      uziReloadTimer: upstairs.albinCombat.reloadTimer,
      isCharred: upstairs.albinCombat.mode === 'burning' || upstairs.albinCombat.charred,
      weaponVibrationTimer: upstairs.albinCombat.weaponVibrationTimer,
      elapsedTime: t,
      deadFallProgress: upstairs.albinCombat.mode === 'dead' ? Math.max(0.05, upstairs.albinCombat.deadFallProgress) : 0,
    },
    false,
    false,
    translucent
  );
  maybeBurnNpc('upstairs:Albin', UPSTAIRS_ALBIN_X + 6, 0, upstairs.albinY + 6);
  if (upstairs.albinCombat.mode === 'hostile' && upstairs.albinCombat.hostileAlertTimer > 0 && Math.floor(upstairs.albinCombat.hostileAlertTimer * 10) % 2 === 0) {
    addExclamationBadge3D(opaque, upstairs.albinX + 6, 0, upstairs.albinY + 6);
  }

  // Diana & Simon
  const isDianaDistracted = Boolean(state.player.states.get(DIANA_DISTRACTED_KEY)) && upstairs.dianaCombat.mode === 'passive';
  const dianaX = upstairs.dianaNpc.x + upstairs.dianaNpc.width * 0.5;
  const dianaZ = upstairs.dianaNpc.y + upstairs.dianaNpc.height * 0.5;
  addHumanoid3D(
    opaque,
    dianaX,
    0,
    dianaZ,
    upstairs.dianaCombat.aimYaw,
    t,
    upstairs.dianaCombat.isMoving,
    {
      coat: hexToColor4('#3a6288'),
      trim: rgb(238, 242, 248),
      pants: rgb(44, 52, 68),
      skin: rgb(250, 208, 176),
      hair: hexToColor4('#2a1a14'),
      sitting: isDianaDistracted,
      hasPresentInLap: isDianaDistracted,
      equippedItem: 'uzi',
      uziReloadTimer: upstairs.dianaCombat.reloadTimer,
      isCharred: upstairs.dianaCombat.mode === 'burning' || upstairs.dianaCombat.charred,
      weaponVibrationTimer: upstairs.dianaCombat.weaponVibrationTimer,
      elapsedTime: t,
      deadFallProgress: upstairs.dianaCombat.mode === 'dead' ? Math.max(0.05, upstairs.dianaCombat.deadFallProgress) : 0,
    },
    false,
    false,
    translucent
  );
  maybeBurnNpc('upstairs:Diana', dianaX, 0, dianaZ);
  if (upstairs.dianaCombat.mode === 'hostile' && upstairs.dianaCombat.hostileAlertTimer > 0 && Math.floor(upstairs.dianaCombat.hostileAlertTimer * 10) % 2 === 0) {
    addExclamationBadge3D(opaque, dianaX, 0, dianaZ);
  }

  const isSimonDistracted = Boolean(state.player.states.get(SIMON_DISTRACTED_KEY)) && upstairs.simonCombat.mode === 'passive';
  const simonX = upstairs.simonNpc.x + upstairs.simonNpc.width * 0.5;
  const simonZ = upstairs.simonNpc.y + upstairs.simonNpc.height * 0.5;
  addHumanoid3D(
    opaque,
    simonX,
    0,
    simonZ,
    upstairs.simonCombat.aimYaw,
    t,
    upstairs.simonCombat.isMoving,
    {
      coat: hexToColor4('#647038'),
      trim: rgb(238, 242, 232),
      pants: rgb(44, 52, 68),
      skin: rgb(248, 204, 172),
      hair: hexToColor4('#583822'),
      sitting: isSimonDistracted,
      hasPresentInLap: isSimonDistracted,
      equippedItem: 'uzi',
      uziReloadTimer: upstairs.simonCombat.reloadTimer,
      isCharred: upstairs.simonCombat.mode === 'burning' || upstairs.simonCombat.charred,
      weaponVibrationTimer: upstairs.simonCombat.weaponVibrationTimer,
      elapsedTime: t,
      deadFallProgress: upstairs.simonCombat.mode === 'dead' ? Math.max(0.05, upstairs.simonCombat.deadFallProgress) : 0,
    },
    false,
    false,
    translucent
  );
  maybeBurnNpc('upstairs:Simon', simonX, 0, simonZ);
  if (upstairs.simonCombat.mode === 'hostile' && upstairs.simonCombat.hostileAlertTimer > 0 && Math.floor(upstairs.simonCombat.hostileAlertTimer * 10) % 2 === 0) {
    addExclamationBadge3D(opaque, simonX, 0, simonZ);
  }

  if (isTableRoomDoorOpen) {
    const henrikX = upstairs.henrikNpc.x + upstairs.henrikNpc.width * 0.5;
    const henrikZ = upstairs.henrikNpc.y + upstairs.henrikNpc.height * 0.5;
    addHumanoid3D(
      opaque,
      henrikX,
      0,
      henrikZ,
      upstairs.henrikCombat.aimYaw,
      t,
      upstairs.henrikCombat.isMoving,
      {
        coat: hexToColor4('#324a78'),
        trim: rgb(236, 240, 248),
        pants: rgb(42, 48, 62),
        skin: rgb(248, 206, 174),
        hair: hexToColor4('#6e4624'),
        equippedItem: 'flamethrower',
        isCharred: upstairs.henrikCombat.mode === 'burning' || upstairs.henrikCombat.charred,
        weaponVibrationTimer: upstairs.henrikCombat.weaponVibrationTimer,
        elapsedTime: t,
        deadFallProgress: upstairs.henrikCombat.mode === 'dead' ? Math.max(0.05, upstairs.henrikCombat.deadFallProgress) : 0,
      },
      false,
      false,
      translucent
    );
    maybeBurnNpc('upstairs:Henrik', henrikX, 0, henrikZ);
    if (upstairs.henrikCombat.mode === 'hostile' && upstairs.henrikCombat.hostileAlertTimer > 0 && Math.floor(upstairs.henrikCombat.hostileAlertTimer * 10) % 2 === 0) {
      addExclamationBadge3D(opaque, henrikX, 0, henrikZ);
    }

    const tanjaX = upstairs.tanjaNpc.x + upstairs.tanjaNpc.width * 0.5;
    const tanjaZ = upstairs.tanjaNpc.y + upstairs.tanjaNpc.height * 0.5;
    addHumanoid3D(
      opaque,
      tanjaX,
      0,
      tanjaZ,
      upstairs.tanjaCombat.aimYaw,
      t,
      upstairs.tanjaCombat.isMoving,
      {
        coat: hexToColor4('#783858'),
        trim: rgb(246, 236, 242),
        pants: rgb(44, 50, 64),
        skin: rgb(250, 208, 176),
        hair: hexToColor4('#743c20'),
        equippedItem: 'flamethrower',
        isCharred: upstairs.tanjaCombat.mode === 'burning' || upstairs.tanjaCombat.charred,
        weaponVibrationTimer: upstairs.tanjaCombat.weaponVibrationTimer,
        elapsedTime: t,
        deadFallProgress: upstairs.tanjaCombat.mode === 'dead' ? Math.max(0.05, upstairs.tanjaCombat.deadFallProgress) : 0,
      },
      false,
      false,
      translucent
    );
    maybeBurnNpc('upstairs:Tanja', tanjaX, 0, tanjaZ);
    if (upstairs.tanjaCombat.mode === 'hostile' && upstairs.tanjaCombat.hostileAlertTimer > 0 && Math.floor(upstairs.tanjaCombat.hostileAlertTimer * 10) % 2 === 0) {
      addExclamationBadge3D(opaque, tanjaX, 0, tanjaZ);
    }
  }

  if (isBedroomDoorOpen) {
    const amX = upstairs.anneMarieNpc.x + upstairs.anneMarieNpc.width * 0.5;
    const amZ = upstairs.anneMarieNpc.y + upstairs.anneMarieNpc.height * 0.5;
    addHumanoid3D(
      opaque,
      amX,
      0,
      amZ,
      upstairs.anneMarieCombat.aimYaw,
      t,
      upstairs.anneMarieCombat.isMoving,
      {
        coat: hexToColor4('#428860'),
        trim: rgb(238, 246, 240),
        pants: rgb(46, 52, 66),
        skin: rgb(250, 212, 182),
        hair: hexToColor4('#c88642'),
        equippedItem: 'katana',
        wildKatanaSwing:
          (upstairs.anneMarieCombat.mode === 'hostile' && upstairs.anneMarieCombat.hostileAlertTimer <= 0) ||
          upstairs.anneMarieCombat.mode === 'burning',
        isCharred: upstairs.anneMarieCombat.mode === 'burning' || upstairs.anneMarieCombat.charred,
        elapsedTime: t,
        deadFallProgress: upstairs.anneMarieCombat.mode === 'dead' ? Math.max(0.05, upstairs.anneMarieCombat.deadFallProgress) : 0,
      },
      false,
      false,
      translucent
    );
    maybeBurnNpc('upstairs:Anne-Marie', amX, 0, amZ);
    if (upstairs.anneMarieCombat.mode === 'hostile' && upstairs.anneMarieCombat.hostileAlertTimer > 0 && Math.floor(upstairs.anneMarieCombat.hostileAlertTimer * 10) % 2 === 0) {
      addExclamationBadge3D(opaque, amX, 0, amZ);
    }
  }

  if (upstairs.rosannaSpawned) {
    const rx = upstairs.rosannaNpc.x + upstairs.rosannaNpc.width * 0.5;
    const rz = upstairs.rosannaNpc.y + upstairs.rosannaNpc.height * 0.5;
    addHumanoid3D(
      opaque,
      rx,
      0,
      rz,
      upstairs.rosannaCombat.aimYaw,
      t,
      upstairs.rosannaCombat.isMoving,
      {
        coat: rgb(216, 34, 42),
        trim: rgb(248, 250, 255),
        pants: rgb(186, 28, 36),
        skin: rgb(250, 208, 176),
        hair: rgb(250, 252, 255),
        hat: rgb(220, 36, 42),
        hasBeard: true,
        holdingBazooka: true,
        isCharred: upstairs.rosannaCombat.mode === 'burning' || upstairs.rosannaCombat.charred,
        weaponVibrationTimer: upstairs.rosannaCombat.weaponVibrationTimer,
        elapsedTime: t,
        deadFallProgress: upstairs.rosannaCombat.mode === 'dead' ? Math.max(0.05, upstairs.rosannaCombat.deadFallProgress) : 0,
      },
      true,
      false,
      translucent
    );
    maybeBurnNpc('upstairs:Rosanna', rx, 0, rz);
    if (upstairs.rosannaCombat.mode === 'hostile' && upstairs.rosannaCombat.hostileAlertTimer > 0 && Math.floor(upstairs.rosannaCombat.hostileAlertTimer * 10) % 2 === 0) {
      addExclamationBadge3D(opaque, rx, 0, rz);
    }
  }

  addConeOfSight3D(translucent, upstairs.albinCone);
  addConeOfSight3D(translucent, upstairs.dianaCone);
  addConeOfSight3D(translucent, upstairs.simonCone);
  if (isTableRoomDoorOpen) {
    addConeOfSight3D(translucent, upstairs.henrikCone);
    addConeOfSight3D(translucent, upstairs.tanjaCone);
  }
  if (isBedroomDoorOpen) {
    addConeOfSight3D(translucent, upstairs.anneMarieCone);
  }
  if (upstairs.rosannaSpawned) {
    addConeOfSight3D(translucent, upstairs.rosannaCone);
  }

  for (const door of upstairs.doors) {
    if (state.destroyingDoors.some((d) => d.levelId === 'level-upstairs' && d.doorId === door.id)) {
      continue;
    }
    addDoorAndFog3D(opaque, door);
  }
  for (const door of upstairs.openedDoors) {
    addOpenedDoor3D(opaque, door);
  }
}
