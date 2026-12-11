import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

/**
 * Adds a sculpted 3-tier curling Zelda-style flame tongue with outward radial normals.
 * Triangle count: 5 * segs (e.g. segs=5 -> 25 tris, segs=4 -> 20 tris).
 */
function addFlameTongue(
  mb: MeshBuilder,
  bx: number,
  by: number,
  bz: number,
  rBase: number,
  height: number,
  leanX: number,
  leanZ: number,
  curlX: number,
  curlZ: number,
  color: Color4,
  segs = 5
): void {
  const y0 = by;
  const y1 = by + height * 0.34;
  const y2 = by + height * 0.7;
  const y3 = by + height;

  const r0 = rBase * 0.85;
  const r1 = rBase * 1.05;
  const r2 = rBase * 0.52;

  const c0x = bx;
  const c0z = bz;
  const c1x = bx + leanX * 0.45;
  const c1z = bz + leanZ * 0.45;
  const c2x = bx + leanX * 0.85 + curlX * 0.45;
  const c2z = bz + leanZ * 0.85 + curlZ * 0.45;
  const tipX = bx + leanX * 0.65 + curlX;
  const tipZ = bz + leanZ * 0.65 + curlZ;

  const step = (Math.PI * 2) / segs;
  for (let i = 0; i < segs; i++) {
    const a0 = i * step;
    const a1 = (i + 1) * step;
    const cos0 = Math.cos(a0);
    const sin0 = Math.sin(a0);
    const cos1 = Math.cos(a1);
    const sin1 = Math.sin(a1);

    const midA = (a0 + a1) * 0.5;
    const nx = Math.cos(midA);
    const nz = Math.sin(midA);
    const lowerNorm: readonly [number, number, number] = [nx * 0.96, 0.28, nz * 0.96];
    const upperNorm: readonly [number, number, number] = [nx * 0.88, 0.47, nz * 0.88];

    const p00: readonly [number, number, number] = [c0x + cos0 * r0, y0, c0z + sin0 * r0];
    const p01: readonly [number, number, number] = [c0x + cos1 * r0, y0, c0z + sin1 * r0];
    const p10: readonly [number, number, number] = [c1x + cos0 * r1, y1, c1z + sin0 * r1];
    const p11: readonly [number, number, number] = [c1x + cos1 * r1, y1, c1z + sin1 * r1];
    const p20: readonly [number, number, number] = [c2x + cos0 * r2, y2, c2z + sin0 * r2];
    const p21: readonly [number, number, number] = [c2x + cos1 * r2, y2, c2z + sin1 * r2];
    const tip: readonly [number, number, number] = [tipX, y3, tipZ];

    // Tier 1: base -> mid bulge
    mb.addQuad(p00, p01, p11, p10, lowerNorm, color, TexId.EMISSIVE_GLOW, 0);
    // Tier 2: mid bulge -> upper taper
    mb.addQuad(p10, p11, p21, p20, upperNorm, color, TexId.EMISSIVE_GLOW, 0);
    // Tier 3: upper taper -> curling tip
    mb.addTriangle(p20, p21, tip, color, TexId.EMISSIVE_GLOW, 0, upperNorm);
  }
}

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
  // 1. Glowing ember bed at the base (36 tris)
  const bedPulse = 1 + Math.sin(t * 14) * 0.08;
  translucentMb.addSphere(
    cx,
    baseY + 0.85 * scale,
    cz,
    3.1 * scale * bedPulse,
    1.15 * scale,
    3.1 * scale * bedPulse,
    4,
    6,
    rgb(235, 68, 16, 0.72),
    TexId.EMISSIVE_GLOW,
    0
  );

  // 2. Inner bright golden-white core tongues (2 * 25 = 50 tris)
  for (let i = 0; i < 2; i++) {
    const ang = t * 4.6 + i * Math.PI;
    const swayX = Math.cos(ang) * 0.9 * scale;
    const swayZ = Math.sin(ang) * 0.9 * scale;
    const coreH = (7.2 + Math.sin(t * 18 + i * 2.4) * 1.1) * scale;
    addFlameTongue(
      translucentMb,
      cx + swayX * 0.3,
      baseY + 0.6 * scale,
      cz + swayZ * 0.3,
      1.55 * scale,
      coreH,
      swayX * 0.6,
      swayZ * 0.6,
      -swayX * 0.8,
      -swayZ * 0.8,
      rgb(255, 248, 186, 0.95),
      5
    );
  }

  // 3. Warm amber mid-flame curling tongues (4 * 25 = 100 tris)
  for (let i = 0; i < 4; i++) {
    const ang = t * 3.4 + i * (Math.PI * 0.5);
    const orbitR = (1.35 + (i % 2) * 0.45) * scale;
    const fx = cx + Math.cos(ang) * orbitR;
    const fz = cz + Math.sin(ang) * orbitR;
    const flicker = Math.sin(t * 15 + i * 1.7) * 1.4 * scale;
    const flameH = Math.max(4.5 * scale, (8.4 + flicker) * scale);
    const leanX = Math.cos(ang) * 1.5 * scale;
    const leanZ = Math.sin(ang) * 1.5 * scale;
    const curlX = -Math.sin(ang) * 1.8 * scale - leanX * 0.45;
    const curlZ = Math.cos(ang) * 1.8 * scale - leanZ * 0.45;
    addFlameTongue(
      translucentMb,
      fx,
      baseY + (0.4 + (i % 2) * 0.6) * scale,
      fz,
      1.65 * scale,
      flameH,
      leanX,
      leanZ,
      curlX,
      curlZ,
      rgb(255, 174, 34, 0.88),
      5
    );
  }

  // 4. Curling orange/crimson outer wisps (4 * 20 = 80 tris)
  for (let i = 0; i < 4; i++) {
    const ang = -t * 2.8 + i * (Math.PI * 0.5) + 0.4;
    const orbitR = (2.15 + (i % 2) * 0.5) * scale;
    const fx = cx + Math.cos(ang) * orbitR;
    const fz = cz + Math.sin(ang) * orbitR;
    const flicker = Math.sin(t * 13 + i * 2.1) * 1.3 * scale;
    const wispH = Math.max(3.8 * scale, (6.4 + flicker) * scale);
    const leanX = Math.cos(ang) * 2.1 * scale;
    const leanZ = Math.sin(ang) * 2.1 * scale;
    const curlX = Math.sin(ang) * 2.2 * scale - leanX * 0.5;
    const curlZ = -Math.cos(ang) * 2.2 * scale - leanZ * 0.5;
    addFlameTongue(
      translucentMb,
      fx,
      baseY + 0.25 * scale,
      fz,
      1.3 * scale,
      wispH,
      leanX,
      leanZ,
      curlX,
      curlZ,
      i % 2 === 0 ? rgb(245, 78, 18, 0.8) : rgb(224, 44, 16, 0.76),
      4
    );
  }

  // 5. Rising glowing spark embers (5 * 12 = 60 tris)
  for (let i = 0; i < 5; i++) {
    const phase = (t * (0.75 + (i % 3) * 0.18) + i * 0.21) % 1;
    const ang = t * 3.8 + i * 1.45 + phase * 3.0;
    const r = (1.2 + phase * 2.4) * scale;
    const ex = cx + Math.cos(ang) * r;
    const ez = cz + Math.sin(ang) * r;
    const ey = baseY + (2.4 + phase * 11.5) * scale;
    const sr = (0.34 * (1 - phase * 0.55)) * scale;
    const alpha = (1 - phase) * 0.95;
    const sparkColor = i % 2 === 0 ? rgb(255, 236, 118, alpha) : rgb(255, 138, 38, alpha);
    translucentMb.addSphere(ex, ey, ez, sr, sr * 1.35, sr, 3, 4, sparkColor, TexId.EMISSIVE_GLOW, 0);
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

/**
 * Crisp layered explosion burst: incandescent core, billowing fireball lobes,
 * expanding fiery shockwave ring, and hot flying spark streaks.
 */
export function addExplosionBurst3D(
  translucentMb: MeshBuilder,
  pointLights: PointLight3D[],
  cx: number,
  baseY: number,
  cz: number,
  expAlpha: number,
  t: number
): void {
  const progress = 1 - expAlpha;
  const radius = 4.5 + progress * 17.5;

  // Inner incandescent white-gold core
  const coreR = radius * 0.52 * (0.65 + expAlpha * 0.35);
  translucentMb.addSphere(
    cx,
    baseY + radius * 0.42,
    cz,
    coreR,
    coreR,
    coreR,
    6,
    8,
    rgb(255, 246, 178, Math.min(1, expAlpha * 1.05)),
    TexId.EMISSIVE_GLOW,
    0
  );

  // Mid billowing amber-orange fireball lobes (3 clustered lobes)
  for (let i = 0; i < 3; i++) {
    const ang = i * ((Math.PI * 2) / 3) + progress * 1.4;
    const offR = radius * 0.38;
    const lobeR = radius * (0.64 - i * 0.06);
    translucentMb.addSphere(
      cx + Math.cos(ang) * offR,
      baseY + radius * (0.36 + i * 0.14),
      cz + Math.sin(ang) * offR,
      lobeR,
      lobeR * 0.88,
      lobeR,
      6,
      8,
      i === 0 ? rgb(255, 162, 36, expAlpha * 0.84) : rgb(242, 86, 20, expAlpha * 0.78),
      TexId.EMISSIVE_GLOW,
      0
    );
  }

  // Expanding fiery shockwave ring near ground
  const ringR = radius * 1.05;
  const tubeR = Math.max(0.35, 1.8 * expAlpha);
  translucentMb.addTorus(
    cx,
    baseY + 1.4 + progress * 2.2,
    cz,
    ringR,
    tubeR,
    12,
    5,
    'y',
    rgb(255, 188, 64, expAlpha * 0.72),
    TexId.EMISSIVE_GLOW,
    0
  );

  // Hot radial spark streaks flying outward
  for (let i = 0; i < 5; i++) {
    const ang = i * 1.256 + t * 0.4;
    const dist = radius * (0.85 + progress * 0.45);
    const sx = cx + Math.cos(ang) * dist;
    const sz = cz + Math.sin(ang) * dist;
    const sy = baseY + 2.5 + progress * (6 + (i % 3) * 3.5);
    translucentMb.addOrientedBox(
      sx,
      sy,
      sz,
      2.8 * expAlpha + 0.8,
      0.42,
      0.42,
      ang,
      0.35,
      rgb(255, 224, 96, expAlpha * 0.92),
      TexId.EMISSIVE_GLOW,
      0
    );
  }

  if (pointLights.length < 8) {
    pointLights.unshift({
      x: cx,
      y: baseY + 8,
      z: cz,
      r: 1.0,
      g: 0.56,
      b: 0.18,
      radius: 130,
      intensity: 1.8 * expAlpha,
    });
  }
}
