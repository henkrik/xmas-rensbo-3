import { Dog } from '../../../entities/dog';
import { directionToYaw, getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addDog3D(
  mb: MeshBuilder,
  translucentMb: MeshBuilder,
  dog: Dog,
  elapsedTime: number
): void {
  const cx = dog.x + dog.width * 0.5;
  const cz = dog.y + dog.height * 0.5;
  const baseY = getTerrainHeight(cx, cz, 'level-outside');
  translucentMb.addShadowDisc(cx, baseY, cz, 5.8, 4.4, 0.35);

  const yaw = typeof dog.yaw === 'number' ? dog.yaw : directionToYaw(dog.facing);
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const fx = cyaw;
  const fz = syaw;
  const rx = -syaw;
  const rz = cyaw;

  const isRunning = dog.mode === 'chasing' || Math.hypot(dog.vx, dog.vy) > 2;
  const legBounce = isRunning ? Math.sin(elapsedTime * 16) * 1.2 : 0;
  const bodyColor = rgb(206, 142, 74);
  const chestColor = rgb(238, 196, 138);
  const earColor = rgb(128, 76, 34);

  if (dog.mode === 'dead') {
    // Fallen-over dog in a crimson pool of blood
    mb.addCylinder(cx, baseY + 0.08, cz, 7.2, 7.2, 0.16, 14, rgb(138, 12, 18), TexId.SOLID, 0);
    mb.addOrientedBox(cx, baseY + 1.1, cz, 7.4, 1.8, 4.2, yaw, 0, bodyColor, TexId.FABRIC, 0.55);
    mb.addSphere(cx + fx * 3.8, baseY + 1.5, cz + fz * 3.8, 2.5, 1.7, 2.4, 8, 10, bodyColor, TexId.FABRIC, 0.55);
    mb.addSphere(cx + fx * 3.2 + rx * 1.4, baseY + 1.1, cz + fz * 3.2 + rz * 1.4, 1.2, 0.6, 1.6, 6, 8, earColor, TexId.FABRIC, 0.4);
    return;
  }

  // 4 Articulated Legs & Rounded Paws
  for (const [fSign, rSign] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const lx = cx + fx * fSign * 3.1 + rx * rSign * 1.85;
    const lz = cz + fz * fSign * 3.1 + rz * rSign * 1.85;
    const ly = baseY + Math.max(0, fSign * legBounce * 0.45);
    mb.addCylinder(lx, ly + 0.5, lz, 0.85, 0.95, 3.0, 8, bodyColor, TexId.SOLID, 0.55);
    mb.addSphere(lx + fx * 0.3, ly + 0.55, lz + fz * 0.3, 1.0, 0.65, 1.1, 6, 8, chestColor, TexId.SOLID, 0.45);
  }

  // Sculpted Torso, Haunches & Fluffy Chest
  mb.addSphere(cx - fx * 1.4, baseY + 4.3, cz - fz * 1.4, 3.4, 2.3, 2.4, 8, 12, bodyColor, TexId.FABRIC, 0.65);
  mb.addSphere(cx + fx * 1.8, baseY + 4.6, cz + fz * 1.8, 3.0, 2.5, 2.5, 8, 12, bodyColor, TexId.FABRIC, 0.65);
  mb.addSphere(cx + fx * 3.2, baseY + 4.4, cz + fz * 3.2, 2.1, 2.0, 2.1, 6, 10, chestColor, TexId.FABRIC, 0.5);

  // Red Collar + Shiny Gold Dog Tag
  mb.addTorus(cx + fx * 3.5, baseY + 5.6, cz + fz * 3.5, 2.1, 0.52, 12, 6, 'y', rgb(224, 36, 42), TexId.SOLID, 0.45);
  mb.addSphere(cx + fx * 5.4, baseY + 4.8, cz + fz * 5.4, 0.55, 0.55, 0.55, 6, 6, rgb(252, 214, 68), TexId.SOLID, 0.25);

  // Expressive Head, Snout, Wet Black Nose, Happy Pink Tongue & Floppy Ears
  const hx = cx + fx * 4.8;
  const hz = cz + fz * 4.8;
  const hy = baseY + 7.1;
  mb.addSphere(hx, hy, hz, 2.85, 2.65, 2.85, 10, 14, bodyColor, TexId.SOLID, 0.7);
  mb.addSphere(hx + fx * 2.2, hy - 0.5, hz + fz * 2.2, 1.65, 1.35, 1.55, 8, 10, chestColor, TexId.SOLID, 0.6);
  mb.addSphere(hx + fx * 3.65, hy - 0.15, hz + fz * 3.65, 0.65, 0.55, 0.65, 6, 8, rgb(24, 24, 30), TexId.SOLID, 0.25);
  // Happy pink tongue
  mb.addSphere(hx + fx * 2.9, hy - 1.45, hz + fz * 2.9, 0.55, 0.75, 0.45, 6, 6, rgb(245, 112, 138), TexId.SOLID, 0.2);
  // Eyes with catchlights
  for (const side of [1, -1] as const) {
    mb.addSphere(hx + fx * 2.2 + rx * 1.25 * side, hy + 0.55, hz + fz * 2.2 + rz * 1.25 * side, 0.5, 0.58, 0.5, 6, 6, rgb(22, 24, 32), TexId.SOLID, 0.15);
  }
  // Floppy ears
  mb.addSphere(hx - fx * 0.2 + rx * 2.75, hy - 0.3, hz - fz * 0.2 + rz * 2.75, 0.95, 2.35, 1.35, 8, 10, earColor, TexId.SOLID, 0.55);
  mb.addSphere(hx - fx * 0.2 - rx * 2.75, hy - 0.3, hz - fz * 0.2 - rz * 2.75, 0.95, 2.35, 1.35, 8, 10, earColor, TexId.SOLID, 0.55);

  // Wagging Tail
  const wag = Math.sin(elapsedTime * 18) * 1.5;
  mb.addOrientedBox(
    cx - fx * 4.6 + rx * wag,
    baseY + 5.9,
    cz - fz * 4.6 + rz * wag,
    3.4,
    1.1,
    1.1,
    yaw,
    0.58,
    earColor,
    TexId.SOLID,
    0.5
  );

  // Floating 3D Puffy Heart when dog is chasing
  if (dog.mode === 'chasing' || dog.hearts.length > 0) {
    const heartY = baseY + 13.0 + Math.sin(elapsedTime * 6) * 1.2;
    translucentMb.addSphere(cx - 1.15, heartY, cz, 1.55, 1.55, 1.25, 8, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
    translucentMb.addSphere(cx + 1.15, heartY, cz, 1.55, 1.55, 1.25, 8, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
    translucentMb.addCone(cx, heartY - 2.4, cz, 2.25, 2.6, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
  }
}
