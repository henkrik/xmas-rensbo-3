import { DAMAGED_WIRE_HAZARD } from '../../../world/tilemap';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addElectricCarAndCable3D(mb: MeshBuilder, ts: number): void {
  const carX = 18.5 * ts; // 296
  const carZ = 22 * ts; // 352
  const baseY = getTerrainHeight(carX, carZ, 'level-outside');

  // Ground contact shadow under EV
  mb.addShadowDisc(carX, baseY, carZ, 24, 13, 0.38);

  // 4 Rubber Tires (Torus) + Brushed Alloy Hubs
  for (const [wx, wz] of [
    [-14, -9.8],
    [14, -9.8],
    [-14, 9.8],
    [14, 9.8],
  ]) {
    mb.addTorus(carX + wx, baseY + 3.6, carZ + wz, 2.6, 1.2, 14, 8, 'z', rgb(26, 28, 34), TexId.SOLID, 0.5);
    mb.addCylinder(carX + wx, baseY + 2.2, carZ + wz, 1.8, 1.8, 2.8, 10, rgb(222, 228, 238), TexId.METAL_BRUSHED, 0.35);
  }

  // Lower sculpted aerodynamic metallic body & rocker panels
  mb.addBeveledBox(carX, baseY + 2.4, carZ, 45, 6.8, 21, 1.4, rgb(38, 134, 156), TexId.METAL_BRUSHED, 0.75);
  // Front & rear bumpers
  mb.addBeveledBox(carX, baseY + 2.0, carZ, 47, 2.8, 20, 0.8, rgb(28, 36, 46), TexId.SOLID, 0.55);
  // Sloped greenhouse cabin + icy tinted glass windows
  mb.addBeveledBox(carX - 1.5, baseY + 8.6, carZ, 26, 5.8, 17.5, 1.6, rgb(36, 58, 86), TexId.ICE_CRYSTAL, 0.7);
  mb.addBeveledBox(carX - 1.5, baseY + 13.6, carZ, 21, 1.4, 15.5, 0.5, rgb(44, 148, 170), TexId.METAL_BRUSHED, 0.55);
  // Snow drift on car roof & hood
  mb.addBeveledBox(carX - 1.5, baseY + 14.6, carZ, 19, 1.3, 14, 0.5, rgb(244, 250, 255), TexId.SNOW, 0.4);
  // Side mirrors
  mb.addSphere(carX - 9, baseY + 9.2, carZ - 10.2, 1.2, 0.9, 1.5, 6, 8, rgb(38, 134, 156), TexId.METAL_BRUSHED, 0.4);
  mb.addSphere(carX - 9, baseY + 9.2, carZ + 10.2, 1.2, 0.9, 1.5, 6, 8, rgb(38, 134, 156), TexId.METAL_BRUSHED, 0.4);
  // Full-width HDR LED DRL front lightbar (West) & crimson rear taillight bar (East)
  mb.addBox(carX - 22.8, baseY + 5.8, carZ, 1.0, 1.6, 17, rgb(255, 248, 200), TexId.EMISSIVE_GLOW, 0.3);
  mb.addBox(carX + 22.8, baseY + 6.0, carZ, 1.0, 1.6, 17, rgb(238, 38, 48), TexId.EMISSIVE_GLOW, 0.3);

  // Charging cable running along row 22 (z = 358) from Wallbox (x = 128) to Car port (x = 274)
  for (let segX = 132; segX < 272; segX += 10) {
    const cy = getTerrainHeight(segX, 358, 'level-outside');
    mb.addBeveledBox(segX + 5, cy + 0.4, 358, 10.5, 1.4, 1.6, 0.4, rgb(26, 30, 38), TexId.SOLID, 0.4);
  }
  // Exposed frayed copper core at DAMAGED_WIRE_HAZARD
  const hx = DAMAGED_WIRE_HAZARD.x + DAMAGED_WIRE_HAZARD.width * 0.5;
  const hz = DAMAGED_WIRE_HAZARD.y + DAMAGED_WIRE_HAZARD.height * 0.5;
  const hy = getTerrainHeight(hx, hz, 'level-outside');
  mb.addBeveledBox(hx, hy + 0.6, hz, 8.5, 2.0, 3.0, 0.5, rgb(242, 138, 42), TexId.SOLID, 0.5);
}
