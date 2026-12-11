import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addKatanaGeometry3D(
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
  yaw: number,
  pitch: number,
  scale = 1
): void {
  const wrapDark = rgb(24, 24, 32);
  const goldGuard = rgb(232, 186, 62);
  const steelBlade = rgb(224, 234, 246);
  const steelEdge = rgb(248, 252, 255);

  // Tsuka (wrapped handle extending slightly behind the hand)
  mb.addOrientedBox(
    hx - dirX * 1.4 * scale,
    hy - dirY * 1.4 * scale,
    hz - dirZ * 1.4 * scale,
    3.6 * scale,
    0.75 * scale,
    0.75 * scale,
    yaw,
    pitch,
    wrapDark,
    TexId.SOLID,
    0.35 * scale
  );
  // Tsuba (gold handguard)
  mb.addOrientedBox(
    hx + dirX * 0.65 * scale,
    hy + dirY * 0.65 * scale,
    hz + dirZ * 0.65 * scale,
    0.45 * scale,
    2.1 * scale,
    2.1 * scale,
    yaw,
    pitch,
    goldGuard,
    TexId.METAL_BRUSHED,
    0.35 * scale
  );
  // Long gleaming katana blade
  mb.addOrientedBox(
    hx + dirX * 6.8 * scale + upGX * 0.15 * scale,
    hy + dirY * 6.8 * scale + upGY * 0.15 * scale,
    hz + dirZ * 6.8 * scale + upGZ * 0.15 * scale,
    11.8 * scale,
    0.95 * scale,
    0.32 * scale,
    yaw,
    pitch,
    steelBlade,
    TexId.METAL_BRUSHED,
    0.4 * scale
  );
  // Bright tapered kissaki tip
  mb.addOrientedBox(
    hx + dirX * 13.4 * scale + upGX * 0.25 * scale,
    hy + dirY * 13.4 * scale + upGY * 0.25 * scale,
    hz + dirZ * 13.4 * scale + upGZ * 0.25 * scale,
    2.2 * scale,
    0.65 * scale,
    0.26 * scale,
    yaw,
    pitch - 0.12,
    steelEdge,
    TexId.METAL_BRUSHED,
    0.3 * scale
  );
}
