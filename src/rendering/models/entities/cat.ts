import { Cat } from '../../../entities/cat';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addCat3D(mb: MeshBuilder, translucentMb: MeshBuilder, cat: Cat, elapsedTime = 0): void {
  const cx = cat.x + cat.width * 0.5;
  const cz = cat.y + cat.height * 0.5;
  const baseY = cat.jumpZ ?? 0;
  const shadowScale = Math.max(0.55, 1 - baseY * 0.025);
  translucentMb.addShadowDisc(cx, 0, cz, 4.4 * shadowScale, 4.4 * shadowScale, 0.32 * shadowScale);

  const speed = Math.hypot(cat.vx, cat.vy);
  const isHostile = cat.mode === 'hostile' || cat.mode === 'latched';
  const isDead = cat.mode === 'dead';
  const isRunning = cat.mode === 'flee' || isHostile || speed > 1.5;
  const yaw =
    typeof cat.yaw === 'number'
      ? cat.yaw
      : speed > 0.5
        ? Math.atan2(cat.vy, cat.vx)
        : Math.PI / 2;
  const fx = Math.cos(yaw);
  const fz = Math.sin(yaw);
  const rx = -fz;
  const rz = fx;

  const catBlack = rgb(28, 30, 40);
  const blinkClock = cat.blinkRedTimer > 0 ? cat.blinkRedTimer : elapsedTime;
  const isRedBlink = isHostile && Math.floor(blinkClock * 10) % 2 === 0;
  const bodyColor = isRedBlink ? rgb(236, 36, 36) : catBlack;
  const spineSpikeColor = isRedBlink ? rgb(255, 72, 64) : rgb(42, 44, 58);

  if (isDead) {
    // Fallen cat + dark crimson puddle
    translucentMb.addShadowDisc(cx, 0.03, cz, 5.6, 5.2, 0.72);
    mb.addOrientedBox(cx, 0.9, cz, 5.6, 1.4, 3.4, yaw, 0, catBlack, TexId.SOLID, 0.55);
    mb.addSphere(cx + fx * 3.1, 1.3, cz + fz * 3.1, 2.2, 1.5, 2.2, 8, 10, catBlack, TexId.SOLID, 0.55);
    return;
  }

  const runStride = isRunning ? Math.sin(elapsedTime * 18) * 1.4 : 0;

  if (isHostile) {
    // Angry Halloween cat with sharply crooked / arched spine + puffed bristles
    // Front torso rising steeply backward into the hump (pitch < 0 raises -lx side, lowers +lx shoulder side)
    mb.addOrientedBox(
      cx + fx * 1.45,
      baseY + 4.35,
      cz + fz * 1.45,
      3.4,
      2.3,
      3.0,
      yaw,
      -0.46,
      bodyColor,
      TexId.SOLID,
      0.65
    );
    // High crooked dorsal peak at mid-back
    mb.addSphere(cx, baseY + 5.7, cz, 2.3, 2.2, 1.85, 8, 10, bodyColor, TexId.SOLID, 0.65);
    mb.addCone(cx, baseY + 7.2, cz, 0.85, 2.0, 6, spineSpikeColor, TexId.SOLID, 0.4);
    mb.addCone(cx - fx * 1.2, baseY + 6.7, cz - fz * 1.2, 0.7, 1.7, 6, spineSpikeColor, TexId.SOLID, 0.4);
    // Rear torso sloping steeply down behind the hump
    mb.addOrientedBox(
      cx - fx * 1.5,
      baseY + 4.25,
      cz - fz * 1.5,
      3.4,
      2.3,
      3.0,
      yaw,
      0.52,
      bodyColor,
      TexId.SOLID,
      0.65
    );

    // Outstretched headcrab-pouncing legs & white claws
    for (const [fSign, rSign] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const pounceSpread = cat.mode === 'latched' ? 1.55 : 1.15;
      const lx =
        cx +
        fx * (fSign * 2.5 + fSign * runStride * 0.5) +
        rx * rSign * (1.25 * pounceSpread);
      const lz =
        cz +
        fz * (fSign * 2.5 + fSign * runStride * 0.5) +
        rz * rSign * (1.25 * pounceSpread);
      mb.addCylinder(lx, baseY + 0.1, lz, 0.55, 0.55, 3.0, 8, bodyColor, TexId.SOLID, 0.4);
      mb.addSphere(lx + fx * 0.35, baseY + 0.35, lz + fz * 0.35, 0.65, 0.45, 0.75, 6, 6, rgb(248, 246, 250), TexId.SOLID, 0.25);
    }
  } else if (isRunning) {
    // Sleek stretched running body & animated legs oriented along running direction
    mb.addOrientedBox(cx, baseY + 3.0, cz, 5.4, 2.8, 3.2, yaw, 0, bodyColor, TexId.SOLID, 0.65);
    for (const [fSign, rSign] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const lx = cx + fx * (fSign * 2.1 + fSign * runStride * 0.65) + rx * rSign * 1.1;
      const lz = cz + fz * (fSign * 2.1 + fSign * runStride * 0.65) + rz * rSign * 1.1;
      mb.addCylinder(lx, baseY, lz, 0.55, 0.55, 2.6, 8, bodyColor, TexId.SOLID, 0.4);
      mb.addSphere(lx + fx * 0.25, baseY + 0.35, lz + fz * 0.25, 0.65, 0.45, 0.75, 6, 6, rgb(244, 246, 252), TexId.SOLID, 0.25);
    }
  } else {
    // Lithe seated feline body & white front paws oriented along yaw
    mb.addCylinder(cx, baseY, cz, 2.8, 2.1, 5.0, 12, bodyColor, TexId.SOLID, 0.65);
    mb.addSphere(cx + fx * 2.3 + rx * 1.05, baseY + 0.55, cz + fz * 2.3 + rz * 1.05, 0.75, 0.55, 0.95, 6, 6, rgb(244, 246, 252), TexId.SOLID, 0.3);
    mb.addSphere(cx + fx * 2.3 - rx * 1.05, baseY + 0.55, cz + fz * 2.3 - rz * 1.05, 0.75, 0.55, 0.95, 6, 6, rgb(244, 246, 252), TexId.SOLID, 0.3);
  }

  // Sculpted Cat Head + Pointed Ears + Eyes facing `yaw`
  const headDist = isHostile ? 3.55 : isRunning ? 3.2 : 1.0;
  const headY = baseY + (isHostile ? 4.4 : isRunning ? 5.2 : 6.6);
  const hx = cx + fx * headDist;
  const hz = cz + fz * headDist;
  const eyeColor = isHostile ? rgb(255, 58, 42) : rgb(92, 248, 118);
  mb.addSphere(hx, headY, hz, 2.5, 2.3, 2.5, 10, 12, bodyColor, TexId.SOLID, 0.65);
  mb.addCone(hx + rx * 1.45, headY + 1.6, hz + rz * 1.45, 0.9, 2.2, 8, bodyColor, TexId.SOLID, 0.5);
  mb.addCone(hx - rx * 1.45, headY + 1.6, hz - rz * 1.45, 0.9, 2.2, 8, bodyColor, TexId.SOLID, 0.5);
  mb.addSphere(hx + fx * 2.15 + rx * 0.95, headY + 0.25, hz + fz * 2.15 + rz * 0.95, 0.5, 0.55, 0.45, 6, 6, eyeColor, TexId.EMISSIVE_GLOW, 0.15);
  mb.addSphere(hx + fx * 2.15 - rx * 0.95, headY + 0.25, hz + fz * 2.15 - rz * 0.95, 0.5, 0.55, 0.45, 6, 6, eyeColor, TexId.EMISSIVE_GLOW, 0.15);

  // S-curved trailing swishing tail (bristled vertical bottle-brush tail when hostile)
  if (isHostile) {
    const twitch = Math.sin(elapsedTime * 16) * 0.45;
    mb.addSphere(cx - fx * 3.2 + rx * twitch, baseY + 6.4, cz - fz * 3.2 + rz * twitch, 1.05, 3.2, 1.05, 8, 10, bodyColor, TexId.SOLID, 0.5);
  } else {
    const swish = Math.sin(elapsedTime * 5) * 0.9;
    mb.addSphere(cx - fx * 3.3 + rx * swish, baseY + (isRunning ? 3.8 : 2.2), cz - fz * 3.3 + rz * swish, 0.7, 2.2, 0.7, 6, 8, bodyColor, TexId.SOLID, 0.45);
  }
}
