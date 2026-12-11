import { GameState } from '../../../world/gameState';
import { LevelId } from '../../../world/levels/types';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addBazookaGeometry3D } from '../weapons/bazooka';
import { addFlamethrowerGeometry3D } from '../weapons/flamethrower';
import { addKatanaGeometry3D } from '../weapons/katana';
import { addUziGeometry3D } from '../weapons/uzi';

function addPickupGlowRings(
  translucent: MeshBuilder,
  x: number,
  y: number,
  z: number,
  radius: number,
  color: Color4,
  elapsedTime: number
): void {
  const pulse = 1 + Math.sin(elapsedTime * 3.8) * 0.05;
  // Crisp outer glowing ring
  translucent.addTorus(x, y + 0.32, z, radius * pulse, 0.28, 16, 6, 'y', color, TexId.EMISSIVE_GLOW, 0);
  // Subtle inner shimmer ring
  const innerColor: Color4 = [
    Math.min(1, color[0] + 0.15),
    Math.min(1, color[1] + 0.15),
    Math.min(1, color[2] + 0.15),
    color[3] * 0.55,
  ];
  translucent.addTorus(x, y + 0.26, z, radius * 0.72, 0.16, 14, 5, 'y', innerColor, TexId.EMISSIVE_GLOW, 0);
}

export function addPresentPickup3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  gx: number,
  gz: number,
  boxColor: Color4,
  ribbonColor: Color4
): void {
  const lidColor = lightenColor(boxColor, 0.06);
  const ribbonShade = darkenColor(ribbonColor, 0.86);
  const ribbonBright = lightenColor(ribbonColor, 0.1);

  translucent.addShadowDisc(gx, 0, gz, 5.8, 5.8, 0.3);

  // Sculpted wrapped gift box body + overhanging beveled lid
  opaque.addBeveledBox(gx, 0, gz, 8.0, 5.8, 8.0, 0.35, boxColor, TexId.GIFT_WRAP, 0.42);
  opaque.addBeveledBox(gx, 5.55, gz, 8.6, 1.65, 8.6, 0.3, lidColor, TexId.GIFT_WRAP, 0.42);

  // Crisp satin ribbon bands wrapping all 4 sides and top
  opaque.addBox(gx, 0.05, gz, 8.22, 5.6, 1.25, ribbonShade, TexId.SOLID, 0);
  opaque.addBox(gx, 0.05, gz, 1.25, 5.6, 8.22, ribbonShade, TexId.SOLID, 0);
  opaque.addBox(gx, 5.58, gz, 8.78, 1.72, 1.32, ribbonColor, TexId.SOLID, 0);
  opaque.addBox(gx, 5.58, gz, 1.32, 1.72, 8.78, ribbonColor, TexId.SOLID, 0);

  // Sculpted 4-loop satin bow + central knot + trailing ribbon tails
  const bowY = 7.45;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const lx = gx + Math.cos(a) * 1.15;
    const lz = gz + Math.sin(a) * 1.15;
    opaque.addOrientedEllipsoid(lx, bowY + 0.35, lz, 1.35, 0.72, 0.56, a, 0.32, 5, 7, ribbonBright, TexId.SOLID, 0.22);
  }
  opaque.addSphere(gx, bowY + 0.18, gz, 0.65, 0.52, 0.65, 5, 7, ribbonColor, TexId.SOLID, 0.2);

  // Two trailing satin ribbon tails draped across the lid
  opaque.addOrientedBox(gx + 1.45, 7.28, gz + 0.55, 2.1, 0.16, 0.72, 0.38, -0.1, ribbonColor, TexId.SOLID, 0);
  opaque.addOrientedBox(gx - 1.35, 7.28, gz - 0.6, 2.0, 0.16, 0.72, -2.72, -0.1, ribbonColor, TexId.SOLID, 0);
}

export function addSpaFlamethrowerPickup3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  fx: number,
  fz: number,
  elapsedTime: number
): void {
  const bobY = 3.2 + Math.sin(elapsedTime * 3.4) * 0.85;
  const spinYaw = elapsedTime * 1.5;
  const cSpin = Math.cos(spinYaw);
  const sSpin = Math.sin(spinYaw);
  translucent.addShadowDisc(fx, 0, fz, 5.5, 5.5, 0.28);
  addPickupGlowRings(translucent, fx, 0, fz, 4.9, rgb(255, 198, 56, 0.82), elapsedTime);
  addFlamethrowerGeometry3D(
    opaque,
    fx - cSpin * 3.0,
    bobY,
    fz - sSpin * 3.0,
    cSpin,
    0,
    sSpin,
    0,
    1,
    0,
    -sSpin,
    cSpin,
    spinYaw,
    0,
    1.05
  );
}

export function addDroppedWeapons3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  state: GameState,
  levelId: LevelId,
  elapsedTime: number
): void {
  for (const drop of state.droppedUzis) {
    if (drop.levelId !== levelId) continue;
    const fade =
      typeof drop.maxAge === 'number'
        ? Math.max(0, Math.min(1, 1 - (drop.age ?? 0) / drop.maxAge))
        : 1;
    if (fade <= 0.01) continue;
    const cDrop = Math.cos(drop.yaw);
    const sDrop = Math.sin(drop.yaw);
    translucent.addShadowDisc(drop.x, drop.z, drop.y, 3.2, 3.2, 0.28 * fade);
    addUziGeometry3D(
      fade < 0.99 ? translucent : opaque,
      drop.x - cDrop * 1.4,
      drop.z + 2.2,
      drop.y - sDrop * 1.4,
      cDrop,
      0,
      sDrop,
      0,
      1,
      0,
      drop.yaw,
      0,
      0.95,
      fade
    );
  }

  for (const drop of state.droppedFlamethrowers) {
    if (drop.levelId !== levelId) continue;
    const bobY = drop.z + 2.8 + Math.sin(elapsedTime * 3.4) * 0.65;
    const spinYaw = drop.yaw + elapsedTime * 1.4;
    const cSpin = Math.cos(spinYaw);
    const sSpin = Math.sin(spinYaw);
    translucent.addShadowDisc(drop.x, drop.z, drop.y, 5.2, 5.2, 0.28);
    addPickupGlowRings(translucent, drop.x, drop.z, drop.y, 4.8, rgb(255, 168, 48, 0.82), elapsedTime);
    addFlamethrowerGeometry3D(
      opaque,
      drop.x - cSpin * 2.8,
      bobY,
      drop.y - sSpin * 2.8,
      cSpin,
      0,
      sSpin,
      0,
      1,
      0,
      -sSpin,
      cSpin,
      spinYaw,
      0,
      0.95
    );
  }

  for (const drop of state.droppedKatanas) {
    if (drop.levelId !== levelId) continue;
    const cDrop = Math.cos(drop.yaw);
    const sDrop = Math.sin(drop.yaw);
    translucent.addShadowDisc(drop.x, drop.z, drop.y, 4.5, 4.5, 0.28);
    addPickupGlowRings(translucent, drop.x, drop.z, drop.y, 5.2, rgb(245, 206, 72, 0.82), elapsedTime);
    addKatanaGeometry3D(
      opaque,
      drop.x - cDrop * 4.5,
      drop.z + 1.8,
      drop.y - sDrop * 4.5,
      cDrop,
      0,
      sDrop,
      0,
      1,
      0,
      drop.yaw,
      0,
      0.9
    );
  }

  for (const drop of state.droppedBazookas) {
    if (drop.levelId !== levelId) continue;
    const bobY = drop.z + 3.0 + Math.sin(elapsedTime * 3.4) * 0.65;
    const spinYaw = drop.yaw + elapsedTime * 1.4;
    const cSpin = Math.cos(spinYaw);
    const sSpin = Math.sin(spinYaw);
    translucent.addShadowDisc(drop.x, drop.z, drop.y, 5.4, 5.4, 0.28);
    addPickupGlowRings(translucent, drop.x, drop.z, drop.y, 5.2, rgb(245, 206, 72, 0.85), elapsedTime);
    addBazookaGeometry3D(opaque, drop.x, bobY, drop.y, cSpin, sSpin, 0, 0, spinYaw, 0.92);
  }
}
