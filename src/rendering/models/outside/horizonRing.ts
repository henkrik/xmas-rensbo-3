import { TileMap } from '../../../world/tilemap';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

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
    const wave = Math.sin(x * 0.015) * Math.cos(z * 0.014) * 7.5;
    return base + ridge + wave;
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
      const u0 = ((x - skirtMinX) / step) * 0.5;
      const u1 = u0 + 0.5;
      const v0 = ((z - skirtMinZ) / step) * 0.5;
      const v1 = v0 + 0.5;
      const c = rgb(228, 238, 254);

      mb.pushVertex(x, y00, z, 0, 1, 0, u0, v0, c, TexId.SNOW, 0);
      mb.pushVertex(x, y01, z1, 0, 1, 0, u0, v1, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y11, z1, 0, 1, 0, u1, v1, c, TexId.SNOW, 0);

      mb.pushVertex(x, y00, z, 0, 1, 0, u0, v0, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y11, z1, 0, 1, 0, u1, v1, c, TexId.SNOW, 0);
      mb.pushVertex(x1, y10, z, 0, 1, 0, u1, v0, c, TexId.SNOW, 0);
    }
  }

  // Sculpted Multi-Ridge Alpine Mountain Massifs (overlapping asymmetric sub-peaks, granite ridges & snow caps)
  const addMountainMassif = (mx: number, mz: number, rad: number, h: number, seed: number): void => {
    const by = skirtHeight(mx, mz) - 14;
    const subCount = 3;
    for (let k = 0; k < subCount; k++) {
      const ang = seed * 1.7 + k * 2.1;
      const offR = k === 0 ? 0 : rad * (0.36 + (k % 2) * 0.14);
      const px = mx + Math.cos(ang) * offR;
      const pz = mz + Math.sin(ang) * offR * 0.65;
      const sRad = k === 0 ? rad : rad * (0.68 - k * 0.1);
      const sH = k === 0 ? h : h * (0.72 - k * 0.12);
      const segs = 11 + ((seed + k) % 3);
      mb.addCone(px, by, pz, sRad, sH, segs, rgb(66, 78, 104), TexId.STONE_FLOOR, 0);
      mb.addCone(px, by + sH * 0.45, pz, sRad * 0.56, sH * 0.56, segs, rgb(232, 242, 255), TexId.SNOW, 0);
    }
  };

  const massifs: ReadonlyArray<readonly [number, number, number, number]> = [
    [-280, -290, 175, 165],
    [-60, -340, 185, 195],
    [160, -360, 195, 170], // Lower pass behind Villa so Giant Moon shines between peaks!
    [390, -330, 190, 210],
    [640, -270, 185, 175],
    [840, -140, 175, 150],
    [-330, -40, 165, 145],
    [-340, 210, 165, 130],
    [-310, 460, 160, 120],
    [850, 90, 165, 145],
    [840, 330, 165, 130],
  ];
  massifs.forEach(([mx, mz, rad, h], idx) => addMountainMassif(mx, mz, rad, h, idx + 1));

  // Distant Foothill Evergreen Silhouettes framing the playable yard
  for (let i = 0; i < 24; i++) {
    const ang = -Math.PI * 0.92 + (i / 23) * (Math.PI * 1.84);
    const rx = 256 + Math.sin(ang) * 335;
    const rz = 210 - Math.cos(ang) * 305;
    if (rx > -16 && rx < 528 && rz > -16 && rz < 464) continue;
    const fy = skirtHeight(rx, rz);
    const scale = 1.2 + (i % 3) * 0.3;
    mb.addCone(rx, fy, rz, 10 * scale, 28 * scale, 7, rgb(24, 72, 48), TexId.PINE_FOLIAGE, 0);
    mb.addCone(rx, fy + 16 * scale, rz, 5 * scale, 13 * scale, 7, rgb(240, 248, 255), TexId.SNOW, 0);
  }
}
