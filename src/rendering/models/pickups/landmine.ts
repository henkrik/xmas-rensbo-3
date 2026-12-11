import { BASEMENT_MINE_FUSE_SECONDS } from '../../../world/levels/levelBasement';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

export function addLandmine3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  mineX: number,
  mineZ: number,
  mineState: string,
  mineTimer: number,
  elapsedTime: number
): void {
  if (mineState === 'exploded') return;
  translucent.addShadowDisc(mineX, 0, mineZ, 5.0, 5.0, 0.25);
  opaque.addCylinder(mineX, 0, mineZ, 4.4, 4.7, 1.35, 12, rgb(66, 76, 56), TexId.SOLID, 0.55);
  opaque.addCylinder(mineX, 1.35, mineZ, 2.7, 2.7, 0.5, 10, rgb(96, 104, 86), TexId.SOLID, 0.35);

  const isBlinking = mineState === 'blinking';
  const fuseProgress = isBlinking
    ? 1 - Math.max(0, Math.min(1, mineTimer / BASEMENT_MINE_FUSE_SECONDS))
    : 0;
  const ledOn = isBlinking
    ? Math.sin(elapsedTime * (12 + fuseProgress * 26)) > 0
    : Math.sin(elapsedTime * 3.5) > 0.4;
  opaque.addSphere(
    mineX,
    2.15,
    mineZ,
    0.85,
    0.75,
    0.85,
    8,
    8,
    ledOn ? rgb(255, 36, 36) : rgb(84, 18, 18),
    TexId.SOLID,
    0.2
  );
  if (isBlinking && ledOn && pointLights.length < 8) {
    pointLights.push({
      x: mineX,
      y: 4,
      z: mineZ,
      r: 1.0,
      g: 0.18,
      b: 0.14,
      radius: 65,
      intensity: 0.95,
    });
  }
}
