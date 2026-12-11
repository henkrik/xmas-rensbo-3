import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addC4Explosive3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  cx: number,
  cz: number,
  elapsedTime: number,
  fastBlink: boolean
): void {
  translucent.addShadowDisc(cx, 0.02, cz, 4.6, 3.8, 0.34);
  const c4Olive = rgb(94, 108, 74);
  const strapDark = rgb(32, 34, 42);
  const keypadDark = rgb(44, 52, 62);
  // Dual stacked C4 blocks + black binding straps
  opaque.addBox(cx - 2.3, 0, cz - 1.5, 4.6, 2.2, 3.0, c4Olive, TexId.SOLID, 0.55);
  opaque.addBox(cx - 2.4, 2.2, cz - 0.6, 4.8, 0.4, 1.2, strapDark, TexId.SOLID, 0.35);
  opaque.addBox(cx - 1.5, 2.2, cz - 1.2, 3.0, 0.7, 2.4, keypadDark, TexId.SOLID, 0.4);
  const blinkRate = fastBlink ? 14 : 3.5;
  const ledLit = Math.floor(elapsedTime * blinkRate) % 2 === 0;
  opaque.addSphere(
    cx + 0.75,
    3.05,
    cz,
    0.48,
    0.48,
    0.48,
    6,
    6,
    ledLit ? rgb(255, 48, 42) : rgb(110, 22, 22),
    TexId.SOLID,
    0.15
  );
}
