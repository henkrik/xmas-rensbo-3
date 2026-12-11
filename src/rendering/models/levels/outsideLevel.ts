import { NPC_UZI_RELOAD_SECONDS } from '../../../entities/npcCombat';
import { SnowballThrower } from '../../../entities/snowball';
import { GameState } from '../../../world/gameState';
import {
  GROUND_LADDER_BOUNDS,
  LADDER_CLIMB_X,
  ROOF_WALK_Y,
  TILE_SIZE,
  TileMap,
} from '../../../world/tilemap';
import { directionToYaw, getMainHouseRoofElevation, getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { addDog3D } from '../entities/dog';
import { addHumanoid3D, CharacterColors3D } from '../entities/humanoid';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addBlueGarageAndWallbox3D } from '../outside/blueGarage';
import { addElectricCarAndCable3D } from '../outside/electricCar';
import { addGuestCottages3D } from '../outside/guestCottages';
import { addOutsideHorizonRing3D } from '../outside/horizonRing';
import { addMainVilla3D } from '../outside/mainVilla';
import { addMotorcycle3D } from '../outside/motorcycle';
import { addPatioTable3D } from '../outside/patioTable';
import { addOutsideFoliageTiles3D, addOutsideTerrainGrid3D } from '../outside/terrain';
import { addWhiteShed3D } from '../outside/whiteShed';
import { addWoodenLadder3D } from '../outside/woodenLadder';
import { addExclamationBadge3D, addOutsideAtmosphereAndLights3D } from '../vfx/atmosphere';
import { addBurningFireEffect3D } from '../vfx/fireAndExplosions';

export function buildOutsideStaticMesh(map: TileMap): MeshBuilder {
  const mb = new MeshBuilder();
  const ts = map.tileSize; // 16

  addOutsideTerrainGrid3D(mb, map);
  addOutsideHorizonRing3D(mb, map);
  addOutsideFoliageTiles3D(mb, map);
  addMainVilla3D(mb, ts);
  addGuestCottages3D(mb, ts);
  addWhiteShed3D(mb, ts);
  addBlueGarageAndWallbox3D(mb, ts);
  addElectricCarAndCable3D(mb, ts);
  addPatioTable3D(mb, ts);

  return mb;
}

export function populateOutsideDynamicScene(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  state: GameState,
  px: number,
  py: number,
  pz: number,
  t: number
): void {
  const outside = state.levels['level-outside'];
  const maybeBurnNpc = (key: string, nx: number, ny: number, nz: number): void => {
    if (state.burningNpcs.has(key)) {
      addBurningFireEffect3D(translucent, pointLights, nx, ny, nz, t, 1, pointLights.length < 8);
    }
  };

  // Footprints in snow
  for (const fp of state.footprints) {
    const alpha = Math.max(0, 1 - fp.age / fp.maxAge) * 0.65;
    const fy = getTerrainHeight(fp.x, fp.y, 'level-outside') + 0.15;
    translucent.addSphere(fp.x, fy, fp.y, 1.2, 0.2, 1.6, 6, 8, rgb(138, 162, 198, alpha), TexId.SOLID, 0);
  }

  // Ladder (on ground or placed outside the south wall of main house)
  if (!state.hasLadder && !state.ladderPlaced) {
    const lx = GROUND_LADDER_BOUNDS.x + GROUND_LADDER_BOUNDS.width * 0.5;
    const lz = GROUND_LADDER_BOUNDS.y + GROUND_LADDER_BOUNDS.height * 0.5;
    const ly = getTerrainHeight(lx, lz, 'level-outside');
    addWoodenLadder3D(opaque, lx, ly, lz, 24, false);
  } else if (state.ladderPlaced) {
    const lx = LADDER_CLIMB_X + 6;
    const lz = 10 * TILE_SIZE + 3.2;
    const ly = getTerrainHeight(lx, lz, 'level-outside');
    const roofEdgeY = getMainHouseRoofElevation(lx, ROOF_WALK_Y + 6);
    addWoodenLadder3D(opaque, lx, ly, lz, roofEdgeY - ly + 2.5, true);
  }

  addMotorcycle3D(opaque, translucent, state.motorcycle, t);
  addDog3D(opaque, translucent, state.dog, t);

  // Alex practicing golf swings in the southwest lawn (or armed with Uzi when hostile)
  if (outside.alexNpc) {
    const ax = outside.alexNpc.x + outside.alexNpc.width * 0.5;
    const az = outside.alexNpc.y + outside.alexNpc.height * 0.5;
    const ay = getTerrainHeight(ax, az, 'level-outside');
    const alexCombat = outside.alexCombat;
    const alexHostile = alexCombat.mode === 'hostile' || alexCombat.mode === 'burning';
    addHumanoid3D(
      opaque,
      ax,
      ay,
      az,
      alexHostile || alexCombat.mode === 'dead' ? alexCombat.aimYaw : directionToYaw(outside.alexNpc.facing),
      t,
      alexCombat.isMoving,
      {
        coat: rgb(156, 56, 50),
        trim: rgb(238, 238, 244),
        pants: rgb(52, 58, 72),
        skin: rgb(248, 206, 174),
        hair: rgb(168, 176, 160),
        holdingClub: alexCombat.mode === 'passive',
        equippedItem: alexHostile ? 'uzi' : 'empty',
        uziReloadTimer: alexCombat.reloadTimer,
        uziReloadDuration: NPC_UZI_RELOAD_SECONDS,
        weaponVibrationTimer: alexCombat.weaponVibrationTimer,
        isCharred: alexCombat.mode === 'burning' || alexCombat.charred,
        elapsedTime: t,
        deadFallProgress: alexCombat.mode === 'dead' ? Math.max(0.05, alexCombat.deadFallProgress) : 0,
      },
      false,
      false,
      translucent
    );
    maybeBurnNpc('outside:Alex', ax, ay, az);
    if (
      alexCombat.mode === 'hostile' &&
      alexCombat.hostileAlertTimer > 0 &&
      Math.floor(alexCombat.hostileAlertTimer * 10) % 2 === 0
    ) {
      addExclamationBadge3D(opaque, ax, ay + 21.5, az);
    }
  }

  // Snowball throwers (Sylvester & Annelotte; draw Uzis when hostile)
  state.throwers.forEach((th: SnowballThrower, idx: number) => {
    const tx = th.x + th.width * 0.5;
    const tz = th.y + th.height * 0.5;
    const ty = getTerrainHeight(tx, tz, 'level-outside');
    const combat = idx === 0 ? outside.sylvesterCombat : outside.annelotteCombat;
    const isHostile = combat.mode === 'hostile' || combat.mode === 'burning';
    const npcYaw = isHostile || combat.mode === 'dead' ? combat.aimYaw : directionToYaw(th.facing);
    const isThrowing =
      combat.mode === 'passive' && (th.throwTimer < 0.25 || th.throwTimer > th.throwInterval - 0.35);
    const baseStyle: CharacterColors3D =
      idx === 0
        ? {
            coat: rgb(176, 88, 50),
            trim: rgb(242, 248, 255),
            pants: rgb(44, 54, 72),
            skin: rgb(248, 208, 176),
            hair: rgb(74, 44, 30),
            hat: rgb(176, 88, 50),
          }
        : {
            coat: rgb(128, 64, 112),
            trim: rgb(242, 248, 255),
            pants: rgb(44, 54, 72),
            skin: rgb(250, 210, 178),
            hair: rgb(176, 104, 48),
            hat: rgb(128, 64, 112),
          };
    const style: CharacterColors3D = {
      ...baseStyle,
      equippedItem: isHostile ? 'uzi' : 'empty',
      uziReloadTimer: combat.reloadTimer,
      uziReloadDuration: NPC_UZI_RELOAD_SECONDS,
      weaponVibrationTimer: combat.weaponVibrationTimer,
      isCharred: combat.mode === 'burning' || combat.charred,
      elapsedTime: t,
      deadFallProgress: combat.mode === 'dead' ? Math.max(0.05, combat.deadFallProgress) : 0,
    };
    addHumanoid3D(
      opaque,
      tx,
      ty,
      tz,
      npcYaw,
      isThrowing ? t * 2 : t,
      isThrowing || combat.isMoving,
      style,
      false,
      false,
      translucent
    );
    maybeBurnNpc(idx === 0 ? 'outside:Sylvester' : 'outside:Annelotte', tx, ty, tz);
    if (
      combat.mode === 'hostile' &&
      combat.hostileAlertTimer > 0 &&
      Math.floor(combat.hostileAlertTimer * 10) % 2 === 0
    ) {
      addExclamationBadge3D(opaque, tx, ty + 21.5, tz);
    }
  });

  // Flying Snowballs + ground shadow
  for (const sb of state.snowballs) {
    const sx = sb.x + sb.width * 0.5;
    const sz = sb.y + sb.height * 0.5;
    const groundY = getTerrainHeight(sx, sz, 'level-outside');
    translucent.addShadowDisc(sx, groundY, sz, 2.8, 2.8, 0.28);
    opaque.addSphere(sx, groundY + 7.5, sz, 3.3, 3.3, 3.3, 10, 12, rgb(248, 252, 255), TexId.SNOW, 0.6);
  }

  addOutsideAtmosphereAndLights3D(translucent, pointLights, px, py, pz, t);
}
