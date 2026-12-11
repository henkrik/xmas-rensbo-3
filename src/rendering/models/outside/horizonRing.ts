import { TileMap } from '../../../world/tilemap';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

/**
 * Adds a sculpted, faceted Nordic alpine ridge peak with organic granite ribs,
 * craggy shoulders, and a continuous snow-capped upper ridge (zero z-fighting, outlineScale = 0).
 */
function addAlpineRidgePeak(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  radX: number,
  radZ: number,
  height: number,
  yaw: number,
  seed: number,
  snowlineFrac = 0.46
): void {
  const segs = 16;
  const tiers = 5;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Build ring vertices from tier 0 (base) to tier `tiers` (narrow sculpted crest)
  const rings: Array<Array<[number, number, number]>> = [];
  const tierT: number[] = [];

  for (let t = 0; t <= tiers; t++) {
    const frac = t / tiers; // 0 at base, 1 at crest
    tierT.push(frac);
    // Concave-to-steep alpine profile: broad talus base, steeper granite shoulders, sculpted crest
    const rScale = Math.pow(1 - frac, 0.88) * 0.96 + (1 - frac) * 0.04;
    const ring: Array<[number, number, number]> = [];

    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      // Multi-frequency deterministic ridge ribs (stronger on mid-slopes, softer at base)
      const ribNoise =
        Math.sin(a * 3 + seed * 1.7) * 0.16 +
        Math.cos(a * 5 - seed * 2.3) * 0.1 +
        Math.sin(a * 7 + seed * 0.9) * 0.05;
      const ribAmp = 1 + ribNoise * (0.35 + 0.65 * Math.sin(frac * Math.PI));

      // Elongate into a ridge crest near the top instead of a sharp needle point
      const lx = Math.cos(a) * radX * (t === tiers ? 0.14 : rScale * ribAmp);
      const lz = Math.sin(a) * radZ * (t === tiers ? 0.035 : rScale * ribAmp);

      const wx = cx + lx * cosY - lz * sinY;
      const wz = cz + lx * sinY + lz * cosY;

      // Vertical ridge undulation so the summit line is craggy, not a flat ring
      const crestWave =
        Math.cos(a * 2 + seed * 1.3) * height * 0.055 * frac +
        Math.sin(a * 4 - seed * 0.7) * height * 0.025 * frac;
      const wy = baseY + height * Math.pow(frac, 0.92) + crestWave;

      ring.push([wx, wy, wz]);
    }
    rings.push(ring);
  }

  const graniteDark: Color4 = rgb(52, 64, 88);
  const graniteMid: Color4 = rgb(68, 82, 108);
  const graniteLight: Color4 = rgb(88, 100, 126);
  const snowShadow: Color4 = rgb(212, 226, 248);
  const snowBright: Color4 = rgb(238, 246, 255);

  const pushTri = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    color: Color4,
    texId: number
  ) => {
    const ux = p1[0] - p0[0];
    const uy = p1[1] - p0[1];
    const uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0];
    const vy = p2[1] - p0[1];
    const vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    // Ensure outward normal points away from peak center
    const mx = (p0[0] + p1[0] + p2[0]) / 3 - cx;
    const mz = (p0[2] + p1[2] + p2[2]) / 3 - cz;
    if (nx * mx + nz * mz < 0 && ny < 0.25) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    mb.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, 1, color, texId, 0);
    mb.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, 1, 1, color, texId, 0);
    mb.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, 0.5, 0, color, texId, 0);
  };

  for (let t = 0; t < tiers; t++) {
    const r0 = rings[t];
    const r1 = rings[t + 1];
    const midFrac = (tierT[t] + tierT[t + 1]) * 0.5;

    for (let i = 0; i < segs; i++) {
      const iNext = (i + 1) % segs;
      const a = ((i + 0.5) / segs) * Math.PI * 2;
      // Organic snowline dips into gullies and rises on exposed granite ribs
      const localSnowline =
        snowlineFrac +
        Math.sin(a * 3 + seed * 1.7) * 0.1 +
        Math.cos(a * 5 - seed * 1.1) * 0.06;

      const isSnow = midFrac >= localSnowline;
      let color: Color4;
      let texId: number;
      if (isSnow) {
        color = midFrac > localSnowline + 0.18 ? snowBright : snowShadow;
        texId = TexId.SNOW;
      } else {
        const baseRock = t === 0 ? graniteDark : t === 1 ? graniteMid : graniteLight;
        const facetShade = 0.88 + ((i * 5 + t * 3 + seed) % 5) * 0.05;
        color = [
          Math.min(1, baseRock[0] * facetShade),
          Math.min(1, baseRock[1] * facetShade),
          Math.min(1, baseRock[2] * facetShade),
          1,
        ];
        texId = TexId.GRAVEL;
      }

      const b0 = r0[i];
      const b1 = r0[iNext];
      const t0 = r1[i];
      const t1 = r1[iNext];

      pushTri(b0, t1, b1, color, texId);
      pushTri(b0, t0, t1, color, texId);
    }
  }

  // Cap the narrow sculpted snow crest
  const topRing = rings[tiers];
  const apexY = baseY + height * 1.03;
  const apex: [number, number, number] = [cx, apexY, cz];
  for (let i = 0; i < segs; i++) {
    const iNext = (i + 1) % segs;
    pushTri(topRing[i], apex, topRing[iNext], snowBright, TexId.SNOW);
  }
}

export function addOutsideHorizonRing3D(mb: MeshBuilder, map: TileMap): void {
  const ts = map.tileSize;
  const minPlayX = 0;
  const maxPlayX = map.cols * ts; // 512
  const minPlayZ = 0;
  const maxPlayZ = map.rows * ts; // 448

  // Extended rolling snowfield skirt out to [-480..992] x [-480..928] so no void edges exist
  const skirtMinX = -480;
  const skirtMaxX = 992;
  const skirtMinZ = -480;
  const skirtMaxZ = 928;
  const step = 32;

  const skirtHeight = (x: number, z: number): number => {
    const base = getTerrainHeight(
      Math.max(minPlayX, Math.min(maxPlayX, x)),
      Math.max(minPlayZ, Math.min(maxPlayZ, z)),
      'level-outside'
    );
    const dx = Math.max(0, minPlayX - x, x - maxPlayX);
    const dz = Math.max(0, minPlayZ - z, z - maxPlayZ);
    const distOut = Math.hypot(dx, dz);
    if (distOut <= 1) return base;
    const ridge = Math.pow(Math.min(1, distOut / 380), 1.35) * 42;
    const wave =
      Math.sin(x * 0.015) * Math.cos(z * 0.014) * 7.5 +
      Math.sin(x * 0.008 - z * 0.011) * 4.0;
    return base + ridge + wave;
  };

  const skirtNormal = (x: number, z: number): [number, number, number] => {
    const eps = 8;
    const hL = skirtHeight(x - eps, z);
    const hR = skirtHeight(x + eps, z);
    const hD = skirtHeight(x, z - eps);
    const hU = skirtHeight(x, z + eps);
    const nx = hL - hR;
    const ny = 2 * eps;
    const nz = hD - hU;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  };

  for (let z = skirtMinZ; z < skirtMaxZ; z += step) {
    for (let x = skirtMinX; x < skirtMaxX; x += step) {
      const cx = x + step * 0.5;
      const cz = z + step * 0.5;
      if (cx > minPlayX && cx < maxPlayX && cz > minPlayZ && cz < maxPlayZ) {
        continue;
      }
      const x1 = x + step;
      const z1 = z + step;
      const y00 = skirtHeight(x, z);
      const y10 = skirtHeight(x1, z);
      const y11 = skirtHeight(x1, z1);
      const y01 = skirtHeight(x, z1);
      const n00 = skirtNormal(x, z);
      const n10 = skirtNormal(x1, z);
      const n11 = skirtNormal(x1, z1);
      const n01 = skirtNormal(x, z1);
      const u0 = ((x - skirtMinX) / step) * 0.5;
      const u1 = u0 + 0.5;
      const v0 = ((z - skirtMinZ) / step) * 0.5;
      const v1 = v0 + 0.5;
      const c = rgb(226, 236, 254);

      mb.pushVertex(x, y00, z, n00[0], n00[1], n00[2], u0, v0, c, TexId.SNOW, 0);
      mb.pushVertex(x, y01, z1, n01[0], n01[1], n01[2], u0, v1, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y11, z1, n11[0], n11[1], n11[2], u1, v1, c, TexId.SNOW, 0);

      mb.pushVertex(x, y00, z, n00[0], n00[1], n00[2], u0, v0, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y11, z1, n11[0], n11[1], n11[2], u1, v1, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y10, z, n10[0], n10[1], n10[2], u1, v0, c, TexId.SNOW, 0);
    }
  }

  // Sculpted Multi-Ridge Nordic Alpine Mountain Massifs
  // Each massif has a primary elongated alpine ridge + 2 flanking craggy granite shoulders + lower foothill spur
  const addMountainMassif = (
    mx: number,
    mz: number,
    rad: number,
    h: number,
    yaw: number,
    seed: number
  ): void => {
    const by = skirtHeight(mx, mz) - 18;
    // Primary alpine ridge
    addAlpineRidgePeak(mb, mx, by, mz, rad * 1.15, rad * 0.78, h, yaw, seed, 0.44);

    // Left craggy granite shoulder
    const leftAng = yaw + 0.35;
    const lx = mx + Math.cos(leftAng) * rad * 0.52;
    const lz = mz + Math.sin(leftAng) * rad * 0.44;
    addAlpineRidgePeak(
      mb,
      lx,
      by - 4,
      lz,
      rad * 0.72,
      rad * 0.56,
      h * 0.68,
      yaw - 0.45,
      seed + 7,
      0.52
    );

    // Right secondary shoulder
    const rightAng = yaw + Math.PI - 0.3;
    const rx = mx + Math.cos(rightAng) * rad * 0.48;
    const rz = mz + Math.sin(rightAng) * rad * 0.42;
    addAlpineRidgePeak(
      mb,
      rx,
      by - 6,
      rz,
      rad * 0.66,
      rad * 0.52,
      h * 0.6,
      yaw + 0.55,
      seed + 13,
      0.55
    );

    // Foreground lower snow-dusted foothill
    const footX = mx + (256 - mx) * 0.16;
    const footZ = mz + (210 - mz) * 0.16;
    const footY = skirtHeight(footX, footZ) - 12;
    addAlpineRidgePeak(
      mb,
      footX,
      footY,
      footZ,
      rad * 0.58,
      rad * 0.44,
      h * 0.36,
      yaw + 0.2,
      seed + 21,
      0.38
    );
  };

  const massifs: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [-280, -290, 175, 168, 0.42],
    [-60, -340, 185, 198, -0.18],
    [160, -365, 190, 152, 0.12], // Lower pass behind Villa so Giant Moon shines between peaks!
    [390, -330, 190, 212, -0.25],
    [640, -270, 185, 176, -0.52],
    [840, -140, 175, 152, -1.15],
    [-330, -40, 165, 146, 1.25],
    [-340, 210, 165, 132, 1.55],
    [-310, 460, 160, 122, 1.85],
    [850, 90, 165, 146, -1.48],
    [840, 330, 165, 132, -1.72],
  ];
  massifs.forEach(([mx, mz, rad, h, yaw], idx) => addMountainMassif(mx, mz, rad, h, yaw, idx + 1));

  // Distant Foothill Evergreen Silhouettes framing the playable yard (3-tier Nordic spruces, outlineScale = 0)
  for (let i = 0; i < 28; i++) {
    const ang = -Math.PI * 0.94 + (i / 27) * (Math.PI * 1.88);
    const ringJitter = (i % 3) * 26 - 18;
    const rx = 256 + Math.sin(ang) * (332 + ringJitter);
    const rz = 210 - Math.cos(ang) * (302 + ringJitter * 0.8);
    if (rx > -18 && rx < 530 && rz > -18 && rz < 466) continue;
    const fy = skirtHeight(rx, rz) - 1.5;
    const scale = 1.15 + (i % 4) * 0.25;
    mb.addCone(rx, fy, rz, 10.5 * scale, 16 * scale, 7, rgb(22, 64, 44), TexId.PINE_FOLIAGE, 0);
    mb.addCone(rx, fy + 9.5 * scale, rz, 8.2 * scale, 14.5 * scale, 7, rgb(28, 76, 52), TexId.PINE_FOLIAGE, 0);
    mb.addCone(rx, fy + 18.0 * scale, rz, 5.4 * scale, 11.5 * scale, 7, rgb(236, 245, 255), TexId.SNOW, 0);
  }
}
