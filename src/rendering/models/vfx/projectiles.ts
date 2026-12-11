import { GameState } from '../../../world/gameState';
import { LevelId } from '../../../world/levels/types';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

export function addProjectilesAndCombatFx3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  state: GameState,
  levelId: LevelId,
  t: number
): void {
  for (const hole of state.bulletHoles) {
    if (hole.levelId !== levelId) continue;
    opaque.addBox(hole.x, hole.z - 0.8, hole.y, 1.6, 1.6, 1.6, rgb(12, 12, 16), TexId.SOLID, 0);
  }

  for (const pool of state.bloodPools) {
    if (pool.levelId !== levelId) continue;
    const fade = Math.max(0, Math.min(1, (pool.maxAge - pool.age) * 0.6));
    translucent.addCylinder(
      pool.x,
      pool.z + 0.08,
      pool.y,
      3.8,
      3.8,
      0.18,
      12,
      rgb(148, 12, 18, 0.88 * fade),
      TexId.SOLID,
      0
    );
  }

  for (const bp of state.bloodParticles) {
    if (bp.levelId !== levelId) continue;
    opaque.addSphere(bp.x, bp.z, bp.y, 0.95, 0.95, 0.95, 6, 6, rgb(176, 14, 22), TexId.SOLID, 0.15);
  }

  // Rocket / Explosion Fireball Bursts
  for (const exp of state.explosions) {
    if (exp.levelId !== levelId || exp.timer <= 0) continue;
    const expAlpha = Math.max(0, Math.min(1, exp.timer / Math.max(0.01, exp.maxTimer)));
    const radius = 5 + (1 - expAlpha) * 18;
    translucent.addSphere(
      exp.x,
      exp.z + radius * 0.45,
      exp.y,
      radius,
      radius * 0.85,
      radius,
      10,
      12,
      rgb(255, 138, 32, expAlpha * 0.85),
      TexId.EMISSIVE_GLOW,
      0
    );
    translucent.addSphere(
      exp.x,
      exp.z + 10,
      exp.y,
      radius * 0.72,
      radius * 0.72,
      radius * 0.72,
      8,
      10,
      rgb(255, 224, 92, expAlpha * 0.9),
      TexId.EMISSIVE_GLOW,
      0
    );
    if (pointLights.length < 8) {
      pointLights.unshift({
        x: exp.x,
        y: exp.z + 8,
        z: exp.y,
        r: 1.0,
        g: 0.56,
        b: 0.18,
        radius: 130,
        intensity: 1.8 * expAlpha,
      });
    }
  }

  for (const proj of state.projectiles) {
    if (proj.kind === 'rocket') {
      const fx = Math.cos(proj.yaw);
      const fy = Math.sin(proj.yaw);
      opaque.addOrientedBox(proj.x, proj.z, proj.y, 5.8, 1.7, 1.7, proj.yaw, 0, rgb(88, 108, 72), TexId.SOLID, 0.4);
      opaque.addSphere(proj.x + fx * 3.1, proj.z, proj.y + fy * 3.1, 1.15, 1.05, 1.05, 6, 8, rgb(224, 48, 38), TexId.SOLID, 0.25);
      opaque.addOrientedBox(proj.x - fx * 2.5, proj.z, proj.y - fy * 2.5, 1.4, 2.7, 2.7, proj.yaw, 0, rgb(36, 40, 48), TexId.SOLID, 0.25);
      const flamePulse = 1 + Math.sin(t * 32) * 0.2;
      translucent.addSphere(
        proj.x - fx * 4.0,
        proj.z,
        proj.y - fy * 4.0,
        2.2 * flamePulse,
        1.8 * flamePulse,
        1.8 * flamePulse,
        6,
        8,
        rgb(255, 144, 36, 0.9),
        TexId.EMISSIVE_GLOW,
        0
      );
      if (pointLights.length < 8) {
        pointLights.unshift({
          x: proj.x,
          y: proj.z + 2,
          z: proj.y,
          r: 1.0,
          g: 0.48,
          b: 0.14,
          radius: 75,
          intensity: 1.25,
        });
      }
    } else if (proj.kind === 'fireball') {
      const pulse = 1 + Math.sin(t * 28 + proj.x * 0.2) * 0.16;
      translucent.addSphere(proj.x, proj.z, proj.y, 3.1 * pulse, 3.1 * pulse, 3.1 * pulse, 8, 10, rgb(255, 118, 22, 0.88), TexId.EMISSIVE_GLOW, 0);
      opaque.addSphere(proj.x, proj.z, proj.y, 1.65 * pulse, 1.65 * pulse, 1.65 * pulse, 6, 8, rgb(255, 234, 84), TexId.EMISSIVE_GLOW, 0);
      if (pointLights.length < 8) {
        pointLights.unshift({
          x: proj.x,
          y: proj.z + 2,
          z: proj.y,
          r: 1.0,
          g: 0.52,
          b: 0.14,
          radius: 75,
          intensity: 1.15,
        });
      }
    } else {
      const speedXY = Math.hypot(proj.vx, proj.vy);
      const pitch = speedXY > 1e-4 ? Math.atan2(proj.vz ?? 0, speedXY) : 0;
      opaque.addOrientedBox(proj.x, proj.z, proj.y, 3.2, 0.8, 0.8, proj.yaw, pitch, rgb(255, 224, 96), TexId.SOLID, 0.35);
    }
  }
}
