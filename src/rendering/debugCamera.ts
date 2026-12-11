import { GameState } from '../world/gameState';
import { LevelId } from '../world/levels/types';
import {
  Camera3D,
  getMainHouseRoofElevation,
  getTerrainHeight,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  Vec3,
} from './math3d';

export interface CameraPose {
  eye: Vec3;
  target: Vec3;
  fovDeg?: number;
}

export interface DebugShotPreset {
  id: string;
  label: string;
  levelId: LevelId;
  getPose: () => CameraPose;
  defaultTime?: number;
  openDoors?: boolean;
}

export const DEBUG_SHOT_PRESETS: Record<string, DebugShotPreset> = {
  'outside-hero': {
    id: 'outside-hero',
    label: 'Outside — Moonlit Main Villa & Alpine Peaks',
    levelId: 'level-outside',
    defaultTime: 1.5,
    getPose: () => {
      const baseY = getTerrainHeight(168, 160, 'level-outside');
      return {
        eye: { x: 196, y: baseY + 22, z: 332 },
        target: { x: 186, y: baseY + 24, z: 120 },
        fovDeg: 54,
      };
    },
  },
  'outside-yard': {
    id: 'outside-yard',
    label: 'Outside — EV Car, Patio Table & Cottages',
    levelId: 'level-outside',
    defaultTime: 1.5,
    getPose: () => {
      const baseY = getTerrainHeight(220, 340, 'level-outside');
      return {
        eye: { x: 232, y: baseY + 24, z: 428 },
        target: { x: 222, y: baseY + 8, z: 276 },
        fovDeg: 56,
      };
    },
  },
  'outside-roof': {
    id: 'outside-roof',
    label: 'Outside — Rooftop Chimney & Rudolph Mystery',
    levelId: 'level-outside',
    defaultTime: 1.5,
    getPose: () => {
      const roofY = getMainHouseRoofElevation(150, 74);
      return {
        eye: { x: 180, y: roofY + 22, z: 128 },
        target: { x: 140, y: roofY + 4, z: 68 },
        fovDeg: 52,
      };
    },
  },
  'basement-lounge': {
    id: 'basement-lounge',
    label: 'Basement — Brick Fireplace, Bookshelf & Lounge',
    levelId: 'level-basement',
    defaultTime: 1.5,
    getPose: () => ({
      eye: { x: 124, y: 16, z: 212 },
      target: { x: 178, y: 11, z: 160 },
      fovDeg: 58,
    }),
  },
  'basement-spa': {
    id: 'basement-spa',
    label: 'Basement — Revealed Spa Room & Bathtub',
    levelId: 'level-basement',
    defaultTime: 1.5,
    openDoors: true,
    getPose: () => ({
      eye: { x: 256, y: 15, z: 182 },
      target: { x: 256, y: 7, z: 92 },
      fovDeg: 58,
    }),
  },
  'upstairs-tree': {
    id: 'upstairs-tree',
    label: 'Upstairs — Grand Christmas Tree & Living Hall',
    levelId: 'level-upstairs',
    defaultTime: 1.5,
    getPose: () => ({
      eye: { x: 96, y: 15, z: 214 },
      target: { x: 48, y: 14, z: 248 },
      fovDeg: 58,
    }),
  },
  'upstairs-dining': {
    id: 'upstairs-dining',
    label: 'Upstairs — Festive Dining Room & Kitchen',
    levelId: 'level-upstairs',
    defaultTime: 1.5,
    getPose: () => ({
      eye: { x: 138, y: 16, z: 172 },
      target: { x: 96, y: 9, z: 108 },
      fovDeg: 58,
    }),
  },
  'people-gallery': {
    id: 'people-gallery',
    label: 'People — All 11 Characters Showcase Gallery',
    levelId: 'level-people',
    defaultTime: 1.5,
    getPose: () => ({
      eye: { x: 248, y: 20, z: 356 },
      target: { x: 248, y: 8, z: 175 },
      fovDeg: 58,
    }),
  },
};

export const DEBUG_SHOT_IDS = Object.keys(DEBUG_SHOT_PRESETS);

/**
 * Parses `eyeX,eyeY,eyeZ,targetX,targetY,targetZ[,fovDeg]`.
 */
export function parseCamQueryParam(raw: string | null): CameraPose | null {
  if (!raw) return null;
  const parts = raw
    .split(',')
    .map((s) => Number(s.trim()));
  if (parts.length < 6 || parts.slice(0, 6).some((n) => !Number.isFinite(n))) {
    return null;
  }
  const fovDeg =
    parts.length >= 7 && Number.isFinite(parts[6])
      ? Math.max(15, Math.min(110, parts[6]))
      : undefined;
  return {
    eye: { x: parts[0], y: parts[1], z: parts[2] },
    target: { x: parts[3], y: parts[4], z: parts[5] },
    fovDeg,
  };
}

/**
 * Directly configures a Camera3D to look from `eye` toward `target` with exact projection matrices.
 */
export function applyCameraOverride(
  camera: Camera3D,
  eye: Vec3,
  target: Vec3,
  aspect: number,
  fovDeg = 55
): void {
  const safeAspect = Math.max(0.25, aspect || 1);
  const fovRad = (fovDeg * Math.PI) / 180;
  const dx = target.x - eye.x;
  const dy = target.y - eye.y;
  const dz = target.z - eye.z;
  const dist = Math.max(1, Math.hypot(dx, dy, dz));
  const horizDist = Math.max(1e-4, Math.hypot(dx, dz));

  camera.eye = { ...eye };
  camera.target = { ...target };
  camera.up = { x: 0, y: 1, z: 0 };
  camera.fovY = fovRad;
  camera.near = 1.0;
  camera.far = 2200;
  camera.distance = dist;
  camera.yaw = Math.atan2(dz, dx);
  camera.pitch = Math.atan2(-dy, horizDist);
  camera.viewMatrix = mat4LookAt(camera.eye, camera.target, camera.up);
  camera.projMatrix = mat4Perspective(camera.fovY, safeAspect, camera.near, camera.far);
  camera.viewProjMatrix = mat4Multiply(camera.projMatrix, camera.viewMatrix);
}

/**
 * Opens indoor collidable doors/fog masks for inspection-only debug shots without playing the game.
 */
export function openAllLevelDoorsForInspection(state: GameState): void {
  const basement = state.levels['level-basement'];
  basement.doors = [];
  basement.spaDoorClosed = false;
  basement.spaFogCleared = true;

  const upstairs = state.levels['level-upstairs'];
  upstairs.doors = [];
}
