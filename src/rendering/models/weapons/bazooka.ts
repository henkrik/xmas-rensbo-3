import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBazookaGeometry3D(
  mb: MeshBuilder,
  cx: number,
  shoulderY: number,
  cz: number,
  fx: number,
  fz: number,
  rx: number,
  rz: number,
  yaw: number,
  scale = 1
): void {
  const tubeOlive = rgb(72, 92, 54);
  const muzzleDark = rgb(36, 42, 48);
  const sightGold = rgb(228, 178, 62);
  const rocketWarhead = rgb(212, 46, 38);

  // Main shoulder-mounted launch tube resting on right shoulder
  const tx = cx + fx * 1.2 * scale + rx * 3.8 * scale;
  const ty = shoulderY + 1.4 * scale;
  const tz = cz + fz * 1.2 * scale + rz * 3.8 * scale;

  mb.addOrientedBox(
    tx,
    ty,
    tz,
    14.5 * scale,
    2.4 * scale,
    2.4 * scale,
    yaw,
    0,
    tubeOlive,
    TexId.SOLID,
    0.45 * scale
  );
  // Flared front & rear collars
  mb.addOrientedBox(
    tx + fx * 7.2 * scale,
    ty,
    tz + fz * 7.2 * scale,
    1.6 * scale,
    3.0 * scale,
    3.0 * scale,
    yaw,
    0,
    muzzleDark,
    TexId.SOLID,
    0.35 * scale
  );
  mb.addOrientedBox(
    tx - fx * 7.0 * scale,
    ty,
    tz - fz * 7.0 * scale,
    1.6 * scale,
    2.85 * scale,
    2.85 * scale,
    yaw,
    0,
    muzzleDark,
    TexId.SOLID,
    0.35 * scale
  );
  // Warhead peeking inside front muzzle
  mb.addSphere(
    tx + fx * 8.1 * scale,
    ty,
    tz + fz * 8.1 * scale,
    1.0 * scale,
    0.9 * scale,
    0.9 * scale,
    6,
    6,
    rocketWarhead,
    TexId.SOLID,
    0.25 * scale
  );
  // Vertical grip & optical sight
  mb.addOrientedBox(
    tx + fx * 1.8 * scale,
    ty - 1.9 * scale,
    tz + fz * 1.8 * scale,
    1.2 * scale,
    2.2 * scale,
    0.9 * scale,
    yaw,
    0,
    muzzleDark,
    TexId.SOLID,
    0.3 * scale
  );
  mb.addOrientedBox(
    tx + fx * 2.2 * scale - rx * 1.4 * scale,
    ty + 1.35 * scale,
    tz + fz * 2.2 * scale - rz * 1.4 * scale,
    2.4 * scale,
    1.0 * scale,
    0.9 * scale,
    yaw,
    0,
    sightGold,
    TexId.SOLID,
    0.3 * scale
  );
}
