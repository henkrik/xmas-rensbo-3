import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addFlamethrowerGeometry3D(
  mb: MeshBuilder,
  hx: number,
  hy: number,
  hz: number,
  dirX: number,
  dirY: number,
  dirZ: number,
  upGX: number,
  upGY: number,
  upGZ: number,
  rx: number,
  rz: number,
  yaw: number,
  gunPitch: number,
  scale = 1
): void {
  const barrelDark = rgb(44, 48, 56);
  const tankRed = rgb(212, 46, 36);
  const brass = rgb(228, 178, 62);
  const nozzleDark = rgb(28, 30, 36);

  // Heavy main projector tube
  mb.addOrientedBox(
    hx + dirX * 2.5 * scale + upGX * 1.2 * scale,
    hy + dirY * 2.5 * scale + upGY * 1.2 * scale,
    hz + dirZ * 2.5 * scale + upGZ * 1.2 * scale,
    7.8 * scale,
    1.7 * scale,
    1.5 * scale,
    yaw,
    gunPitch,
    barrelDark,
    TexId.SOLID,
    0.45 * scale
  );
  // Pressurized crimson fuel tank mounted underneath & slightly right
  mb.addOrientedBox(
    hx + dirX * 1.4 * scale - upGX * 0.8 * scale + rx * 0.9 * scale,
    hy + dirY * 1.4 * scale - upGY * 0.8 * scale,
    hz + dirZ * 1.4 * scale - upGZ * 0.8 * scale + rz * 0.9 * scale,
    4.6 * scale,
    2.1 * scale,
    1.9 * scale,
    yaw,
    gunPitch,
    tankRed,
    TexId.SOLID,
    0.45 * scale
  );
  // Rear handle & brass regulator collar
  mb.addOrientedBox(
    hx - dirX * 0.2 * scale - upGX * 0.5 * scale,
    hy - dirY * 0.2 * scale - upGY * 0.5 * scale,
    hz - dirZ * 0.2 * scale - upGZ * 0.5 * scale,
    1.3 * scale,
    2.6 * scale,
    1.0 * scale,
    yaw,
    gunPitch,
    nozzleDark,
    TexId.SOLID,
    0.35 * scale
  );
  mb.addOrientedBox(
    hx + dirX * 5.6 * scale + upGX * 1.2 * scale,
    hy + dirY * 5.6 * scale + upGY * 1.2 * scale,
    hz + dirZ * 5.6 * scale + upGZ * 1.2 * scale,
    1.2 * scale,
    2.0 * scale,
    1.8 * scale,
    yaw,
    gunPitch,
    brass,
    TexId.METAL_BRUSHED,
    0.35 * scale
  );
  // Wide igniter bell + pilot spark at muzzle tip
  mb.addOrientedBox(
    hx + dirX * 7.2 * scale + upGX * 1.2 * scale,
    hy + dirY * 7.2 * scale + upGY * 1.2 * scale,
    hz + dirZ * 7.2 * scale + upGZ * 1.2 * scale,
    2.2 * scale,
    1.25 * scale,
    1.25 * scale,
    yaw,
    gunPitch,
    nozzleDark,
    TexId.METAL_BRUSHED,
    0.35 * scale
  );
  mb.addSphere(
    hx + dirX * 8.6 * scale + upGX * 1.45 * scale,
    hy + dirY * 8.6 * scale + upGY * 1.45 * scale,
    hz + dirZ * 8.6 * scale + upGZ * 1.45 * scale,
    0.7 * scale,
    0.7 * scale,
    0.7 * scale,
    6,
    6,
    rgb(255, 168, 48),
    TexId.EMISSIVE_GLOW,
    0
  );
}
