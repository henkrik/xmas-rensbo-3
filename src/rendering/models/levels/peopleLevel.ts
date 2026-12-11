import { GameState } from '../../../world/gameState';
import { TileMap } from '../../../world/tilemap';
import { directionToYaw, INDOOR_WALL_HEIGHT } from '../../math3d';
import { addHumanoid3D } from '../entities/humanoid';
import { addIndoorCeiling3D, addIndoorTilesAndWalls } from '../indoor/indoorArchitecture';
import { hexToColor4, MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addBurningFireEffect3D } from '../vfx/fireAndExplosions';

export function buildPeopleStaticMesh(map: TileMap): MeshBuilder {
  const mb = new MeshBuilder();
  addIndoorTilesAndWalls(mb, map, { wallHeight: INDOOR_WALL_HEIGHT });
  addIndoorCeiling3D(mb, map, {
    chandeliers: [
      [10, 13],
      [20, 13],
    ],
  });
  return mb;
}

export function populatePeopleDynamicScene(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  state: GameState,
  t: number
): void {
  const peopleLevel = state.levels['level-people'];
  for (const npc of peopleLevel.npcs) {
    const nx = npc.bounds.x + npc.bounds.width * 0.5;
    const nz = npc.bounds.y + npc.bounds.height * 0.5;
    addHumanoid3D(
      opaque,
      nx,
      0,
      nz,
      directionToYaw(npc.facing),
      t,
      false,
      {
        coat: hexToColor4(npc.shirtColor),
        trim: rgb(242, 244, 248),
        pants: rgb(44, 52, 68),
        skin: rgb(248, 206, 174),
        hair: hexToColor4(npc.hairColor),
        holdingClub: npc.name === 'Alex',
        holdingBook: npc.name === 'Anne-Marie',
      },
      false,
      false,
      translucent
    );
    if (state.burningNpcs.has(`people:${npc.name}`)) {
      addBurningFireEffect3D(translucent, pointLights, nx, 0, nz, t, 1, pointLights.length < 8);
    }
  }
}
