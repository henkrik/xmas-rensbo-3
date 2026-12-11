import { MotorcycleState } from '../../../world/gameState';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addMotorcycle3D(
  mb: MeshBuilder,
  translucentMb: MeshBuilder,
  motorcycle: MotorcycleState,
  elapsedTime: number
): void {
  const cx = motorcycle.x + motorcycle.width * 0.5;
  const cz = motorcycle.y + motorcycle.height * 0.5;
  const baseY = getTerrainHeight(cx, cz, 'level-outside');
  translucentMb.addShadowDisc(cx, baseY, cz, 11, 5.5, 0.36);

  if (motorcycle.status === 'crashed') {
    mb.addOrientedBox(cx, baseY + 2.5, cz, 18, 3.8, 7.0, 0.4, 1.1, rgb(42, 46, 56), TexId.SOLID, 0.7);
    for (let i = 0; i < 4; i++) {
      const p = (elapsedTime * 0.9 + i * 0.25) % 1;
      translucentMb.addSphere(
        cx + Math.sin(elapsedTime * 3 + i) * 2.5,
        baseY + 5 + p * 15,
        cz,
        2.0 + p * 2.6,
        1.8 + p * 2.2,
        2.0 + p * 2.6,
        8,
        10,
        rgb(176, 184, 196, (1 - p) * 0.65),
        TexId.SOLID,
        0
      );
    }
    return;
  }

  // Front & Rear Rubber Tires (Torus) + Chrome Rims
  for (const wx of [-6.8, 6.8]) {
    mb.addTorus(cx + wx, baseY + 3.4, cz, 2.5, 1.0, 14, 8, 'z', rgb(24, 26, 32), TexId.SOLID, 0.55);
    mb.addCylinder(cx + wx, baseY + 2.2, cz, 1.7, 1.7, 2.2, 10, rgb(210, 218, 232), TexId.SOLID, 0.35);
  }
  // Engine block & chrome twin exhaust pipes
  mb.addBeveledBox(cx, baseY + 2.8, cz, 9.5, 3.8, 3.8, 0.6, rgb(56, 62, 74), TexId.SOLID, 0.6);
  mb.addOrientedBox(cx - 3.5, baseY + 2.6, cz + 2.2, 9.0, 1.0, 1.0, 0, 0.12, rgb(216, 224, 236), TexId.SOLID, 0.4);
  // Sculpted Teardrop Fuel Tank & Stepped Leather Saddle
  mb.addSphere(cx + 2.2, baseY + 6.4, cz, 3.8, 2.0, 2.2, 8, 12, rgb(32, 36, 46), TexId.SOLID, 0.6);
  mb.addSphere(cx - 3.2, baseY + 5.8, cz, 4.2, 1.4, 2.1, 8, 10, rgb(64, 42, 30), TexId.FABRIC, 0.55);
  // Front Forks, Handlebars & Chrome Headlight (HDR Emissive Glow)
  mb.addOrientedBox(cx + 5.2, baseY + 5.8, cz, 1.2, 6.8, 2.8, 0, -0.35, rgb(206, 214, 228), TexId.METAL_BRUSHED, 0.45);
  mb.addBox(cx + 4.4, baseY + 8.6, cz, 1.2, 1.2, 8.2, rgb(42, 46, 56), TexId.METAL_BRUSHED, 0.45);
  mb.addSphere(cx + 6.8, baseY + 7.2, cz, 1.4, 1.5, 1.5, 8, 10, rgb(255, 244, 164), TexId.EMISSIVE_GLOW, 0.35);
}
