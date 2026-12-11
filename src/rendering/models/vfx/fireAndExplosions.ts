import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

export function addBurningFireEffect3D(
  translucentMb: MeshBuilder,
  pointLights: PointLight3D[],
  cx: number,
  baseY: number,
  cz: number,
  t: number,
  scale = 1,
  addLight = true
): void {
  for (let i = 0; i < 6; i++) {
    const ang = t * 5.2 + i * ((Math.PI * 2) / 6);
    const orbitR = (1.6 + (i % 2) * 1.3) * scale;
    const fx = cx + Math.cos(ang) * orbitR;
    const fz = cz + Math.sin(ang) * orbitR;
    const flicker = Math.sin(t * 15 + i * 1.9) * 1.8 * scale;
    const flameH = Math.max(2.5, (5.8 + flicker) * scale);
    const flameBaseY = baseY + (0.8 + (i % 3) * 2.2) * scale;
    translucentMb.addCone(
      fx,
      flameBaseY,
      fz,
      1.9 * scale,
      flameH,
      8,
      i % 2 === 0 ? rgb(255, 128, 28, 0.92) : rgb(255, 224, 68, 0.92),
      TexId.EMISSIVE_GLOW,
      0
    );
  }
  if (addLight) {
    pointLights.push({
      x: cx,
      y: baseY + 8 * scale,
      z: cz,
      r: 1.0,
      g: 0.56,
      b: 0.16,
      radius: 75 * scale,
      intensity: 0.9 + Math.sin(t * 16) * 0.18,
    });
  }
}
