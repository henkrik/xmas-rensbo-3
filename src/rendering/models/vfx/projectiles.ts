import { GameState } from '../../../world/gameState';
import { LevelId } from '../../../world/levels/types';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';
import { addExplosionBurst3D } from './fireAndExplosions';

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
    opaque.addSphere(bp.x, bp.z, bp.y, 0.95, 0.95, 0.95, 5, 6, rgb(176, 14, 22), TexId.SOLID, 0.15);
  }

  // Layered Rocket / Explosion Fireball Bursts
  for (const exp of state.explosions) {
    if (exp.levelId !== levelId || exp.timer <= 0) continue;
    const expAlpha = Math.max(0, Math.min(1, exp.timer / Math.max(0.01, exp.maxTimer)));
    addExplosionBurst3D(translucent, pointLights, exp.x, exp.z, exp.y, expAlpha, t);
  }

  for (const proj of state.projectiles) {
    if (proj.kind === 'rocket') {
      const fx = Math.cos(proj.yaw);
      const fy = Math.sin(proj.yaw);

      // Olive-drab rocket fuselage
      opaque.addOrientedBox(proj.x, proj.z, proj.y, 5.8, 1.65, 1.65, proj.yaw, 0, rgb(84, 106, 68), TexId.SOLID, 0.38);
      // Brass collar ring behind warhead
      opaque.addOrientedBox(proj.x + fx * 1.9, proj.z, proj.y + fy * 1.9, 0.75, 1.85, 1.85, proj.yaw, 0, rgb(212, 174, 72), TexId.SOLID, 0.25);
      // Crimson warhead nose
      opaque.addSphere(proj.x + fx * 3.2, proj.z, proj.y + fy * 3.2, 1.12, 1.02, 1.02, 6, 8, rgb(224, 46, 36), TexId.SOLID, 0.25);

      // Cruciform tail fins (vertical + horizontal stabilizer blades)
      opaque.addOrientedBox(proj.x - fx * 2.4, proj.z, proj.y - fy * 2.4, 1.7, 3.2, 0.32, proj.yaw, 0, rgb(42, 46, 54), TexId.SOLID, 0.2);
      opaque.addOrientedBox(proj.x - fx * 2.4, proj.z, proj.y - fy * 2.4, 1.7, 0.32, 3.2, proj.yaw, 0, rgb(42, 46, 54), TexId.SOLID, 0.2);

      // Multi-layered flickering exhaust plume
      const flamePulse = 1 + Math.sin(t * 34) * 0.22;
      // Inner hot white-gold jet
      translucent.addSphere(
        proj.x - fx * 3.7,
        proj.z,
        proj.y - fy * 3.7,
        1.35 * flamePulse,
        1.1 * flamePulse,
        1.1 * flamePulse,
        5,
        6,
        rgb(255, 248, 184, 0.95),
        TexId.EMISSIVE_GLOW,
        0
      );
      // Outer orange-red exhaust plume
      translucent.addSphere(
        proj.x - fx * 4.8,
        proj.z,
        proj.y - fy * 4.8,
        2.3 * flamePulse,
        1.65 * flamePulse,
        1.65 * flamePulse,
        6,
        8,
        rgb(255, 128, 28, 0.85),
        TexId.EMISSIVE_GLOW,
        0
      );
      // Trailing warm smoke puff
      translucent.addSphere(
        proj.x - fx * 6.8,
        proj.z + 0.25,
        proj.y - fy * 6.8,
        1.9,
        1.7,
        1.7,
        5,
        6,
        rgb(214, 218, 224, 0.42),
        TexId.SOLID,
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
      const fx = Math.cos(proj.yaw);
      const fy = Math.sin(proj.yaw);
      const pulse = 1 + Math.sin(t * 28 + proj.x * 0.2) * 0.16;

      // Incandescent white-gold plasma core
      opaque.addSphere(proj.x, proj.z, proj.y, 1.55 * pulse, 1.55 * pulse, 1.55 * pulse, 6, 8, rgb(255, 244, 148), TexId.EMISSIVE_GLOW, 0);
      // Pulsing orange plasma mantle
      translucent.addSphere(proj.x, proj.z, proj.y, 2.95 * pulse, 2.95 * pulse, 2.95 * pulse, 7, 8, rgb(255, 118, 22, 0.86), TexId.EMISSIVE_GLOW, 0);
      // Trailing flame wisp tail
      translucent.addSphere(
        proj.x - fx * 2.5,
        proj.z + Math.sin(t * 24) * 0.35,
        proj.y - fy * 2.5,
        1.85 * pulse,
        1.65 * pulse,
        1.65 * pulse,
        5,
        6,
        rgb(242, 62, 16, 0.72),
        TexId.EMISSIVE_GLOW,
        0
      );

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
      // Uzi brass tracer slug + glowing tracer streak
      const speedXY = Math.hypot(proj.vx, proj.vy);
      const pitch = speedXY > 1e-4 ? Math.atan2(proj.vz ?? 0, speedXY) : 0;
      const fx = Math.cos(proj.yaw);
      const fy = Math.sin(proj.yaw);
      // Metallic brass slug tip
      opaque.addOrientedBox(proj.x, proj.z, proj.y, 2.6, 0.72, 0.72, proj.yaw, pitch, rgb(246, 206, 86), TexId.SOLID, 0.3);
      // Glowing hot-amber tracer tail streak
      translucent.addOrientedBox(
        proj.x - fx * 2.6,
        proj.z,
        proj.y - fy * 2.6,
        4.2,
        0.44,
        0.44,
        proj.yaw,
        pitch,
        rgb(255, 228, 128, 0.72),
        TexId.EMISSIVE_GLOW,
        0
      );
    }
  }
}
