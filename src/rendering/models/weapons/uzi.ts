import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addUziGeometry3D(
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
  gunPitch: number,
  scale = 1,
  alpha = 1
): void {
  const gunDark = rgb(32, 36, 46, alpha);
  const gunSteel = rgb(64, 72, 88, alpha);
  const gunBarrel = rgb(20, 24, 32, alpha);

  // Receiver body
  mb.addOrientedBox(
    hx + dirX * 1.1 * scale + upGX * 1.35 * scale,
    hy + dirY * 1.1 * scale + upGY * 1.35 * scale,
    hz + dirZ * 1.1 * scale + upGZ * 1.35 * scale,
    4.6 * scale,
    1.6 * scale,
    1.15 * scale,
    yaw,
    gunPitch,
    gunDark,
    TexId.METAL_BRUSHED,
    0.45 * scale
  );
  // Top bolt/sight shroud
  mb.addOrientedBox(
    hx + dirX * 1.0 * scale + upGX * 2.25 * scale,
    hy + dirY * 1.0 * scale + upGY * 2.25 * scale,
    hz + dirZ * 1.0 * scale + upGZ * 2.25 * scale,
    3.2 * scale,
    0.55 * scale,
    0.9 * scale,
    yaw,
    gunPitch,
    gunSteel,
    TexId.METAL_BRUSHED,
    0.3 * scale
  );
  // Forward barrel
  mb.addOrientedBox(
    hx + dirX * 4.3 * scale + upGX * 1.5 * scale,
    hy + dirY * 4.3 * scale + upGY * 1.5 * scale,
    hz + dirZ * 4.3 * scale + upGZ * 1.5 * scale,
    2.6 * scale,
    0.65 * scale,
    0.65 * scale,
    yaw,
    gunPitch,
    gunBarrel,
    TexId.METAL_BRUSHED,
    0.35 * scale
  );
  // Grip & vertical magazine
  mb.addOrientedBox(
    hx + dirX * 0.2 * scale - upGX * 0.55 * scale,
    hy + dirY * 0.2 * scale - upGY * 0.55 * scale,
    hz + dirZ * 0.2 * scale - upGZ * 0.55 * scale,
    1.1 * scale,
    2.6 * scale,
    0.85 * scale,
    yaw,
    gunPitch,
    gunDark,
    TexId.SOLID,
    0.35 * scale
  );
  mb.addOrientedBox(
    hx + dirX * 0.2 * scale - upGX * 2.1 * scale,
    hy + dirY * 0.2 * scale - upGY * 2.1 * scale,
    hz + dirZ * 0.2 * scale - upGZ * 2.1 * scale,
    0.85 * scale,
    1.5 * scale,
    0.7 * scale,
    yaw,
    gunPitch,
    gunSteel,
    TexId.SOLID,
    0.3 * scale
  );
}
