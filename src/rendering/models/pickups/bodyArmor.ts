import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBodyArmor3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  cx: number,
  cz: number,
  elapsedTime: number
): void {
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 5);
  translucent.addShadowDisc(cx, 0.03, cz, 6.2 + pulse * 0.5, 6.2 + pulse * 0.5, 0.35);
  opaque.addTorus(cx, 0.25, cz, 5.4, 0.32, 16, 6, 'y', rgb(30, 58, 138), TexId.SOLID, 0.2);

  const bob = Math.sin(elapsedTime * 3.2) * 0.55;
  const navyMain = rgb(24, 48, 112);
  const navyPlate = rgb(38, 72, 152);
  const strapDark = rgb(26, 30, 38);
  // Tactical vest torso + reinforced ballistic chest plate + shoulder straps
  opaque.addBox(cx - 2.9, 1.4 + bob, cz - 1.5, 5.8, 5.4, 3.0, navyMain, TexId.FABRIC, 0.6);
  opaque.addBox(cx - 2.1, 2.2 + bob, cz - 1.8, 4.2, 3.6, 3.6, navyPlate, TexId.SOLID, 0.5);
  opaque.addBox(cx - 2.6, 6.8 + bob, cz - 1.2, 1.3, 1.5, 2.4, strapDark, TexId.SOLID, 0.4);
  opaque.addBox(cx + 1.3, 6.8 + bob, cz - 1.2, 1.3, 1.5, 2.4, strapDark, TexId.SOLID, 0.4);
}
