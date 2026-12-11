import { createCat } from '../entities/cat';
import { createDog } from '../entities/dog';
import { createMotorcycle } from '../world/levels/levelOutside';
import { TILE_SIZE } from '../world/tilemap';
import { Vec3 } from './math3d';
import { addCat3D } from './models/entities/cat';
import { addDog3D } from './models/entities/dog';
import { addHumanoid3D } from './models/entities/humanoid';
import { addBedroomBed3D, addOfficeDesk3D } from './models/indoor/bedroomAndOffice';
import { addLibraryBookshelfAndWoodRack3D } from './models/indoor/bookshelf';
import { addChessTable3D } from './models/indoor/chessTable';
import { addGrandChristmasTree3D } from './models/indoor/christmasTree';
import { addHallwayCoatRack3D } from './models/indoor/coatRack';
import { addDiningHutchAndTable3D, addUpstairsLivingSeating3D } from './models/indoor/diningRoom';
import { addBasementFireplace3D } from './models/indoor/fireplace';
import { addCeilingChandelier3D } from './models/indoor/indoorArchitecture';
import { addKitchenFurnitureAndTerrace3D } from './models/indoor/kitchen';
import { addBasementBathroom3D, addBasementSpaTub3D } from './models/indoor/spaAndBathroom';
import { addTuftedCouch3D } from './models/indoor/tuftedCouch';
import {
  FLOATS_PER_VERTEX,
  MeshBuilder,
  MeshData,
  PointLight3D,
  rgb,
} from './models/meshBuilder';
import { addBlueGarageAndWallbox3D } from './models/outside/blueGarage';
import { addElectricCarAndCable3D } from './models/outside/electricCar';
import { addGuestCottages3D } from './models/outside/guestCottages';
import { addMainVilla3D } from './models/outside/mainVilla';
import { addMotorcycle3D } from './models/outside/motorcycle';
import { addPatioTable3D } from './models/outside/patioTable';
import { addPineTree3D } from './models/outside/pineTree';
import { addRudolphCorpse3D } from './models/outside/rudolphCorpse';
import { addWhiteShed3D } from './models/outside/whiteShed';
import { addWoodenLadder3D } from './models/outside/woodenLadder';
import { addBodyArmor3D } from './models/pickups/bodyArmor';
import { addC4Explosive3D } from './models/pickups/c4Explosive';
import { addMedkit3D } from './models/pickups/medkit';
import { addLandmine3D } from './models/pickups/landmine';
import { addBurningFireEffect3D } from './models/vfx/fireAndExplosions';
import { addBazookaGeometry3D } from './models/weapons/bazooka';
import { addFlamethrowerGeometry3D } from './models/weapons/flamethrower';
import { addKatanaGeometry3D } from './models/weapons/katana';
import { addUziGeometry3D } from './models/weapons/uzi';
import { SceneOverride } from './sceneOverride';
import { TexId } from './textures3d';

export interface StudioBounds {
  min: Vec3;
  max: Vec3;
  center: Vec3;
  size: Vec3;
  radius: number;
  vertexCount: number;
  triangleCount: number;
}

export interface StudioBuildResult {
  id: string;
  label: string;
  override: SceneOverride;
  bounds: StudioBounds;
  defaultPitchDeg: number;
}

export interface StudioAnglePreset {
  name: string;
  yaw: number;
  pitch: number;
}

export const STUDIO_TURNTABLE_ANGLES: readonly StudioAnglePreset[] = [
  { name: 'Front 3/4', yaw: 42, pitch: 20 },
  { name: 'Side', yaw: 130, pitch: 18 },
  { name: 'Back 3/4', yaw: 222, pitch: 20 },
  { name: 'Top 3/4', yaw: -35, pitch: 48 },
];

export const STUDIO_ASSET_IDS = [
  'mainVilla',
  'guestCottages',
  'whiteShed',
  'blueGarage',
  'electricCar',
  'patioTable',
  'pineTree',
  'rudolph',
  'woodenLadder',
  'motorcycle',
  'fireplace',
  'bookshelf',
  'christmasTree',
  'diningRoom',
  'kitchen',
  'bedroom',
  'office',
  'coatRack',
  'chessTable',
  'tuftedCouch',
  'spaTub',
  'bathroom',
  'chandelier',
  'santa',
  'dog',
  'cat',
  'katana',
  'uzi',
  'flamethrower',
  'bazooka',
  'medkit',
  'bodyArmor',
  'c4',
  'landmine',
  'materials',
] as const;

export type StudioAssetId = (typeof STUDIO_ASSET_IDS)[number];

export function computeMeshBounds(opaque: MeshData, translucent: MeshData): StudioBounds {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const scan = (verts: Float32Array): void => {
    for (let i = 0; i < verts.length; i += FLOATS_PER_VERTEX) {
      const x = verts[i];
      const y = verts[i + 1];
      const z = verts[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  };

  scan(opaque.vertices);
  scan(translucent.vertices);

  if (!Number.isFinite(minX)) {
    minX = -5;
    minY = 0;
    minZ = -5;
    maxX = 5;
    maxY = 10;
    maxZ = 5;
  }

  const size = { x: maxX - minX, y: maxY - minY, z: maxZ - minZ };
  const center = {
    x: (minX + maxX) * 0.5,
    y: (minY + maxY) * 0.5,
    z: (minZ + maxZ) * 0.5,
  };
  const radius = Math.max(1.5, Math.hypot(size.x, size.y, size.z) * 0.5);
  const vertexCount = opaque.vertexCount + translucent.vertexCount;
  const triangleCount = Math.floor(vertexCount / 3);

  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
    center,
    size,
    radius,
    vertexCount,
    triangleCount,
  };
}

function buildStudioPedestal(mb: MeshBuilder, bounds: StudioBounds): void {
  const horizR = Math.max(4, Math.hypot(bounds.size.x, bounds.size.z) * 0.5 * 1.28);
  const thickness = Math.max(0.8, Math.min(3.0, bounds.radius * 0.08));
  const rimH = Math.max(0.25, thickness * 0.32);
  const baseY = bounds.min.y - thickness;

  // Slate stage cylinder cleanly capped at bounds.min.y - 0.05 (zero Z-fighting with tree skirt)
  mb.addCylinder(
    bounds.center.x,
    baseY,
    bounds.center.z,
    horizR,
    horizR * 0.96,
    thickness - 0.05,
    36,
    rgb(44, 52, 68),
    TexId.STONE_FLOOR,
    0.45
  );
  // Subtle brass bevel collar ringing the outside perimeter, slightly below the stage surface
  mb.addCylinder(
    bounds.center.x,
    baseY - rimH * 0.25,
    bounds.center.z,
    horizR * 1.03,
    horizR * 1.01,
    rimH,
    36,
    rgb(224, 184, 86),
    TexId.METAL_BRUSHED,
    0.25
  );
}

function buildStudioLights(bounds: StudioBounds): PointLight3D[] {
  const c = bounds.center;
  const r = Math.max(14, bounds.radius);
  return [
    {
      // Warm key front-right
      x: c.x + r * 1.35,
      y: c.y + r * 1.15,
      z: c.z + r * 1.35,
      r: 1.0,
      g: 0.9,
      b: 0.74,
      radius: r * 5.2,
      intensity: 1.35,
    },
    {
      // Cool sky fill left
      x: c.x - r * 1.5,
      y: c.y + r * 0.85,
      z: c.z + r * 0.7,
      r: 0.56,
      g: 0.78,
      b: 1.0,
      radius: r * 4.8,
      intensity: 0.95,
    },
    {
      // Crisp rim highlight behind
      x: c.x - r * 0.6,
      y: c.y + r * 1.4,
      z: c.z - r * 1.55,
      r: 0.88,
      g: 0.94,
      b: 1.0,
      radius: r * 5.0,
      intensity: 1.15,
    },
    {
      // Gentle lower bounce
      x: c.x + r * 0.4,
      y: bounds.min.y + r * 0.35,
      z: c.z - r * 0.6,
      r: 0.92,
      g: 0.82,
      b: 0.68,
      radius: r * 4.0,
      intensity: 0.55,
    },
  ];
}

function buildMaterialsBoard(opaque: MeshBuilder): void {
  const names: Array<{ id: number; tint: ReturnType<typeof rgb> }> = [
    { id: TexId.SOLID, tint: rgb(220, 226, 236) },
    { id: TexId.SNOW, tint: rgb(244, 248, 255) },
    { id: TexId.GRAVEL, tint: rgb(172, 180, 194) },
    { id: TexId.HOUSE_SIDING, tint: rgb(246, 222, 166) },
    { id: TexId.ROOF_SLATE, tint: rgb(72, 84, 108) },
    { id: TexId.LOG_WALL, tint: rgb(176, 110, 62) },
    { id: TexId.BRICK_RED, tint: rgb(192, 68, 52) },
    { id: TexId.BLUE_SIDING, tint: rgb(74, 134, 208) },
    { id: TexId.WOOD_FLOOR, tint: rgb(206, 152, 98) },
    { id: TexId.STONE_FLOOR, tint: rgb(176, 168, 158) },
    { id: TexId.BATHROOM_TILE, tint: rgb(216, 238, 244) },
    { id: TexId.INTERIOR_WALL, tint: rgb(238, 228, 210) },
    { id: TexId.PINE_FOLIAGE, tint: rgb(42, 128, 66) },
    { id: TexId.WOOD_GRAIN, tint: rgb(156, 102, 54) },
    { id: TexId.BIRCH_BARK, tint: rgb(242, 240, 236) },
    { id: TexId.FABRIC, tint: rgb(196, 72, 72) },
    { id: TexId.WINDOW_GLOW, tint: rgb(255, 234, 146) },
    { id: TexId.BOOKSHELF, tint: rgb(146, 92, 52) },
    { id: TexId.CHESSBOARD, tint: rgb(246, 238, 218) },
    { id: TexId.GIFT_WRAP, tint: rgb(222, 48, 56) },
    { id: TexId.EMISSIVE_GLOW, tint: rgb(255, 214, 96) },
    { id: TexId.METAL_BRUSHED, tint: rgb(218, 226, 238) },
    { id: TexId.ICE_CRYSTAL, tint: rgb(188, 226, 255) },
    { id: TexId.VELVET_FUR, tint: rgb(198, 42, 48) },
  ];

  const cols = 6;
  const rows = 4;
  const spacingX = 11.5;
  const spacingZ = 11.5;

  // Matte board under swatches
  opaque.addBeveledBox(
    0,
    -1.4,
    0,
    cols * spacingX + 6,
    1.4,
    rows * spacingZ + 6,
    0.5,
    rgb(32, 38, 52),
    TexId.SOLID,
    0.35
  );

  names.forEach((mat, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = (c - (cols - 1) * 0.5) * spacingX;
    const z = (r - (rows - 1) * 0.5) * spacingZ;
    // Flat UV sample slab + metallic/roughness sphere atop
    opaque.addBeveledBox(x, 0, z, 8.2, 2.2, 8.2, 0.35, mat.tint, mat.id, 0.45);
    opaque.addSphere(x, 5.2, z, 3.0, 3.0, 3.0, 12, 16, mat.tint, mat.id, 0.45);
  });
}

export function buildStudioScene(id: string, elapsedTime = 1.5): StudioBuildResult {
  const opaque = new MeshBuilder();
  const translucent = new MeshBuilder();
  const extraLights: PointLight3D[] = [];
  const t = elapsedTime;
  const ts = TILE_SIZE;
  let defaultPitchDeg = 20;
  let skipPedestal = false;

  switch (id) {
    case 'mainVilla':
      addMainVilla3D(opaque, ts);
      defaultPitchDeg = 18;
      break;
    case 'guestCottages':
      addGuestCottages3D(opaque, ts);
      defaultPitchDeg = 20;
      break;
    case 'whiteShed':
      addWhiteShed3D(opaque, ts);
      break;
    case 'blueGarage':
      addBlueGarageAndWallbox3D(opaque, ts);
      break;
    case 'electricCar':
      addElectricCarAndCable3D(opaque, ts);
      defaultPitchDeg = 18;
      break;
    case 'patioTable':
      addPatioTable3D(opaque, ts);
      break;
    case 'pineTree':
      for (let v = 0; v < 5; v++) {
        addPineTree3D(opaque, (v - 2) * 20, 0, 0, v, 1.0, v === 0);
      }
      defaultPitchDeg = 16;
      break;
    case 'rudolph':
      addRudolphCorpse3D(opaque);
      break;
    case 'woodenLadder':
      addWoodenLadder3D(opaque, -6, 0, 0, 26, true);
      addWoodenLadder3D(opaque, 10, 0, 0, 24, false);
      break;
    case 'motorcycle': {
      const moto = createMotorcycle();
      moto.x = 18 * ts;
      moto.y = 20 * ts;
      addMotorcycle3D(opaque, translucent, moto, t);
      break;
    }
    case 'fireplace':
      addBasementFireplace3D(opaque, ts);
      for (let i = 0; i < 5; i++) {
        const flicker = Math.sin(t * 14 + i * 1.6) * 1.5;
        const flameH = 5.4 + flicker;
        const fzFlame = 11.4 * ts + i * 2.8;
        translucent.addCone(11 * ts - 0.8, 1.8, fzFlame, 1.9, flameH, 10, rgb(245, 108, 22, 0.85), TexId.SOLID, 0);
        translucent.addCone(11 * ts - 0.6, 1.8, fzFlame, 1.05, flameH * 0.68, 8, rgb(255, 212, 74, 0.95), TexId.EMISSIVE_GLOW, 0);
      }
      break;
    case 'bookshelf':
      addLibraryBookshelfAndWoodRack3D(opaque, ts);
      break;
    case 'christmasTree':
      addGrandChristmasTree3D(opaque, ts);
      defaultPitchDeg = 18;
      break;
    case 'diningRoom':
      addDiningHutchAndTable3D(opaque, ts);
      break;
    case 'kitchen':
      addKitchenFurnitureAndTerrace3D(opaque, ts);
      break;
    case 'bedroom':
      addBedroomBed3D(opaque, ts);
      break;
    case 'office':
      addOfficeDesk3D(opaque, ts);
      break;
    case 'coatRack':
      addHallwayCoatRack3D(opaque, ts);
      break;
    case 'chessTable':
      addChessTable3D(opaque, ts);
      break;
    case 'tuftedCouch':
      addTuftedCouch3D(opaque, 0, 0, 44, 15, 'south', rgb(214, 84, 58), rgb(248, 206, 68));
      addUpstairsLivingSeating3D(opaque, ts);
      break;
    case 'spaTub':
      addBasementSpaTub3D(opaque, ts);
      break;
    case 'bathroom':
      addBasementBathroom3D(opaque, ts);
      break;
    case 'chandelier':
      addCeilingChandelier3D(opaque, 0, 0, 16);
      defaultPitchDeg = 16;
      break;
    case 'santa':
      addHumanoid3D(
        opaque,
        0,
        0,
        0,
        0,
        t,
        false,
        {
          coat: rgb(216, 34, 42),
          trim: rgb(248, 250, 255),
          pants: rgb(186, 28, 36),
          skin: rgb(250, 208, 176),
          hair: rgb(250, 252, 255),
          hat: rgb(220, 36, 42),
          hasBeard: true,
          equippedItem: 'uzi',
          elapsedTime: t,
        },
        true,
        false,
        translucent,
        0
      );
      defaultPitchDeg = 16;
      break;
    case 'dog': {
      const dog = createDog(18 * ts, 20 * ts);
      addDog3D(opaque, translucent, dog, t);
      break;
    }
    case 'cat': {
      const cat = createCat(0, 0);
      addCat3D(opaque, translucent, cat, t);
      const hostileCat = createCat(18, 0);
      hostileCat.mode = 'hostile';
      addCat3D(opaque, translucent, hostileCat, t);
      break;
    }
    case 'katana':
      addKatanaGeometry3D(opaque, -6, 3, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1.4);
      break;
    case 'uzi':
      addUziGeometry3D(opaque, -2, 3, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1.8);
      break;
    case 'flamethrower':
      addFlamethrowerGeometry3D(opaque, -4, 3, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1.5);
      break;
    case 'bazooka':
      addBazookaGeometry3D(opaque, 0, 3, 0, 1, 0, 0, 1, 0, 1.3);
      break;
    case 'medkit':
      addMedkit3D(opaque, translucent, 0, 0, 0, t);
      break;
    case 'bodyArmor':
      addBodyArmor3D(opaque, translucent, 0, 0, t);
      break;
    case 'c4':
      addC4Explosive3D(opaque, translucent, 0, 0, t, false);
      break;
    case 'landmine':
      addLandmine3D(opaque, translucent, extraLights, 0, 0, 'blinking', 1.2, t);
      break;
    case 'fire':
      addBurningFireEffect3D(translucent, extraLights, 0, 0, 0, t, 1.6, true);
      break;
    case 'materials':
    default:
      buildMaterialsBoard(opaque);
      defaultPitchDeg = 38;
      skipPedestal = true;
      break;
  }

  const rawOpaque = opaque.build();
  const rawTranslucent = translucent.build();
  const bounds = computeMeshBounds(rawOpaque, rawTranslucent);

  if (!skipPedestal) {
    buildStudioPedestal(opaque, bounds);
  }

  const staticMesh = opaque.build();
  const dynamicScene = {
    opaque: { vertices: new Float32Array(0), vertexCount: 0 },
    translucent: rawTranslucent,
    pointLights: [...extraLights, ...buildStudioLights(bounds)].slice(0, 8),
  };

  return {
    id,
    label: `Studio — ${id}`,
    override: {
      id,
      staticMesh,
      dynamicScene,
    },
    bounds,
    defaultPitchDeg,
  };
}

export function computeTurntablePose(
  bounds: StudioBounds,
  yawDeg: number,
  pitchDeg = 20,
  distanceMultiplier = 1.0
): { eye: Vec3; target: Vec3; fovDeg: number } {
  const fovDeg = 46;
  const halfFovRad = (fovDeg * Math.PI) / 360;
  const dist =
    Math.max(12, (bounds.radius / Math.sin(halfFovRad)) * 1.18) *
    Math.max(0.35, distanceMultiplier);

  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (Math.max(-10, Math.min(80, pitchDeg)) * Math.PI) / 180;
  const cosP = Math.cos(pitch);

  const eye: Vec3 = {
    x: bounds.center.x + Math.sin(yaw) * cosP * dist,
    y: bounds.center.y + Math.sin(pitch) * dist,
    z: bounds.center.z + Math.cos(yaw) * cosP * dist,
  };
  const target: Vec3 = { ...bounds.center };
  return { eye, target, fovDeg };
}
