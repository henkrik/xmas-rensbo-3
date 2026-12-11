import { GameState } from '../../../world/gameState';
import { LevelId } from '../../../world/levels/types';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';
import { addBazookaGeometry3D } from '../weapons/bazooka';
import { addFlamethrowerGeometry3D } from '../weapons/flamethrower';
import { addKatanaGeometry3D } from '../weapons/katana';
import { addUziGeometry3D } from '../weapons/uzi';

export function addPresentPickup3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  gx: number,
  gz: number,
  boxColor: Color4,
  ribbonColor: Color4
): void {
  translucent.addShadowDisc(gx, 0, gz, 5.5, 5.5, 0.3);
  opaque.addBeveledBox(gx, 0, gz, 8, 7, 8, 0.5, boxColor, TexId.GIFT_WRAP, 0.7);
  opaque.addTorus(gx, 7.4, gz, 1.8, 0.55, 10, 6, 'x', ribbonColor, TexId.SOLID, 0.4);
  opaque.addTorus(gx, 7.4, gz, 1.8, 0.55, 10, 6, 'z', ribbonColor, TexId.SOLID, 0.4);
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
  translucent.addTorus(fx, 0.35, fz, 4.8, 0.45, 14, 6, 'y', rgb(255, 198, 56, 0.72), TexId.SOLID, 0);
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
    translucent.addTorus(
      drop.x,
      drop.z + 0.35,
      drop.y,
      4.8,
      0.45,
      14,
      6,
      'y',
      rgb(255, 168, 48, 0.78),
      TexId.SOLID,
      0
    );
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
    translucent.addTorus(
      drop.x,
      drop.z + 0.3,
      drop.y,
      5.2,
      0.45,
      14,
      6,
      'y',
      rgb(245, 206, 72, 0.78),
      TexId.SOLID,
      0
    );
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
    translucent.addTorus(
      drop.x,
      drop.z + 0.35,
      drop.y,
      5.2,
      0.45,
      14,
      6,
      'y',
      rgb(245, 206, 72, 0.82),
      TexId.SOLID,
      0
    );
    addBazookaGeometry3D(opaque, drop.x, bobY, drop.y, cSpin, sSpin, 0, 0, spinYaw, 0.92);
  }
}
