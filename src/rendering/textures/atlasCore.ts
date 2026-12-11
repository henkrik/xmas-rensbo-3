/**
 * Shared procedural PBR texture atlas core: constants, TexId enum, noise/baking helpers,
 * and mipmap layer extraction for 256x256x24 2D texture arrays.
 */

export const ATLAS_COLS = 4;
export const ATLAS_ROWS = 6;
export const TILE_RES = 512;
export const TILE_COUNT = ATLAS_COLS * ATLAS_ROWS; // 24
export const ATLAS_WIDTH = ATLAS_COLS * TILE_RES; // 1024
export const ATLAS_HEIGHT = ATLAS_ROWS * TILE_RES; // 1536

export const TexId = {
  SOLID: 0,
  SNOW: 1,
  GRAVEL: 2,
  HOUSE_SIDING: 3,
  ROOF_SLATE: 4,
  LOG_WALL: 5,
  BRICK_RED: 6,
  BLUE_SIDING: 7,
  WOOD_FLOOR: 8,
  STONE_FLOOR: 9,
  BATHROOM_TILE: 10,
  INTERIOR_WALL: 11,
  PINE_FOLIAGE: 12,
  WOOD_GRAIN: 13,
  BIRCH_BARK: 14,
  FABRIC: 15,
  WINDOW_GLOW: 16,
  BOOKSHELF: 17,
  CHESSBOARD: 18,
  GIFT_WRAP: 19,
  EMISSIVE_GLOW: 20,
  METAL_BRUSHED: 21,
  ICE_CRYSTAL: 22,
  VELVET_FUR: 23,
} as const;

export type TextureIdValue = (typeof TexId)[keyof typeof TexId];

export interface ProceduralAtlasData {
  width: number;
  height: number;
  tileCount: number;
  data: Uint8Array;
  normalData: Uint8Array;
  materialData: Uint8Array;
}

export interface MaterialPixel {
  r: number;
  g: number;
  b: number;
  a?: number;
  h: number;
  rough: number;
  metal?: number;
  ao?: number;
  emissive?: number;
}

export interface MaterialTileDefinition {
  id: TextureIdValue;
  normalStrength: number;
  evalPixel: (x: number, y: number, u: number, v: number) => MaterialPixel;
}

export function hash2d(ix: number, iy: number, seed = 0): number {
  let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/**
 * Tileable periodic value noise (wraps seamlessly over period `period`).
 */
export function periodicNoise(x: number, y: number, period: number, seed: number): number {
  const fx = ((x % period) + period) % period;
  const fy = ((y % period) + period) % period;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const ix1 = (ix + 1) % period;
  const iy1 = (iy + 1) % period;

  const v00 = hash2d(ix, iy, seed);
  const v10 = hash2d(ix1, iy, seed);
  const v01 = hash2d(ix, iy1, seed);
  const v11 = hash2d(ix1, iy1, seed);

  const vx0 = v00 + (v10 - v00) * sx;
  const vx1 = v01 + (v11 - v01) * sx;
  return vx0 + (vx1 - vx0) * sy;
}

export function periodicFbm(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    sum += amp * periodicNoise(u * freq, v * freq, freq, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / Math.max(1e-5, norm);
}

function writePixelToAtlas(
  buf: Uint8Array,
  tileId: number,
  x: number,
  y: number,
  c0: number,
  c1: number,
  c2: number,
  c3: number
): void {
  const col = tileId % ATLAS_COLS;
  const row = Math.floor(tileId / ATLAS_COLS);
  const px = col * TILE_RES + (x & (TILE_RES - 1));
  const py = row * TILE_RES + (y & (TILE_RES - 1));
  const idx = (py * ATLAS_WIDTH + px) * 4;
  buf[idx] = clampByte(c0);
  buf[idx + 1] = clampByte(c1);
  buf[idx + 2] = clampByte(c2);
  buf[idx + 3] = clampByte(c3);
}

function bakeTileNormals(
  normalData: Uint8Array,
  tileId: number,
  heightField: Float32Array,
  strength: number
): void {
  const mask = TILE_RES - 1;
  const hAt = (x: number, y: number): number => heightField[(y & mask) * TILE_RES + (x & mask)];

  for (let y = 0; y < TILE_RES; y++) {
    for (let x = 0; x < TILE_RES; x++) {
      const tl = hAt(x - 1, y - 1);
      const t = hAt(x, y - 1);
      const tr = hAt(x + 1, y - 1);
      const l = hAt(x - 1, y);
      const r = hAt(x + 1, y);
      const bl = hAt(x - 1, y + 1);
      const b = hAt(x, y + 1);
      const br = hAt(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      writePixelToAtlas(
        normalData,
        tileId,
        x,
        y,
        (nx * 0.5 + 0.5) * 255,
        (ny * 0.5 + 0.5) * 255,
        (nz * 0.5 + 0.5) * 255,
        255
      );
    }
  }
}

export function bakeMaterialTiles(
  materials: readonly MaterialTileDefinition[]
): ProceduralAtlasData {
  const data = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const normalData = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const materialData = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const heightField = new Float32Array(TILE_RES * TILE_RES);

  for (const mat of materials) {
    for (let y = 0; y < TILE_RES; y++) {
      const v = y / TILE_RES;
      for (let x = 0; x < TILE_RES; x++) {
        const u = x / TILE_RES;
        const p = mat.evalPixel(x, y, u, v);
        heightField[y * TILE_RES + x] = p.h;
        writePixelToAtlas(data, mat.id, x, y, p.r, p.g, p.b, p.a ?? 255);
        writePixelToAtlas(
          materialData,
          mat.id,
          x,
          y,
          p.rough * 255,
          (p.metal ?? 0) * 255,
          (p.ao ?? 1) * 255,
          (p.emissive ?? 0) * 255
        );
      }
    }
    bakeTileNormals(normalData, mat.id, heightField, mat.normalStrength);
  }

  return {
    width: ATLAS_WIDTH,
    height: ATLAS_HEIGHT,
    tileCount: TILE_COUNT,
    data,
    normalData,
    materialData,
  };
}

/**
 * Slices a 4x6 atlas RGBA8 buffer into contiguous per-layer 256x256 arrays and
 * builds a complete box-filtered mipmap chain [256, 128, 64, 32, 16, 8, 4, 2, 1].
 */
export function extractAtlasLayerMipChain(
  atlasBuffer: Uint8Array,
  tileCount: number = TILE_COUNT,
  renormalizeNormals = false
): Uint8Array[] {
  const levels: Uint8Array[] = [];
  const base = new Uint8Array(tileCount * TILE_RES * TILE_RES * 4);

  for (let tid = 0; tid < tileCount; tid++) {
    const col = tid % ATLAS_COLS;
    const row = Math.floor(tid / ATLAS_COLS);
    const srcX0 = col * TILE_RES;
    const srcY0 = row * TILE_RES;
    const layerOffset = tid * TILE_RES * TILE_RES * 4;
    for (let y = 0; y < TILE_RES; y++) {
      const srcRowStart = ((srcY0 + y) * ATLAS_WIDTH + srcX0) * 4;
      const dstRowStart = layerOffset + y * TILE_RES * 4;
      base.set(atlasBuffer.subarray(srcRowStart, srcRowStart + TILE_RES * 4), dstRowStart);
    }
  }
  levels.push(base);

  let prevRes = TILE_RES;
  let prev = base;
  while (prevRes > 1) {
    const nextRes = prevRes >> 1;
    const next = new Uint8Array(tileCount * nextRes * nextRes * 4);
    for (let tid = 0; tid < tileCount; tid++) {
      const srcLayerOff = tid * prevRes * prevRes * 4;
      const dstLayerOff = tid * nextRes * nextRes * 4;
      for (let y = 0; y < nextRes; y++) {
        const sy = y * 2;
        for (let x = 0; x < nextRes; x++) {
          const sx = x * 2;
          const i00 = srcLayerOff + (sy * prevRes + sx) * 4;
          const i10 = srcLayerOff + (sy * prevRes + sx + 1) * 4;
          const i01 = srcLayerOff + ((sy + 1) * prevRes + sx) * 4;
          const i11 = srcLayerOff + ((sy + 1) * prevRes + sx + 1) * 4;
          const dstIdx = dstLayerOff + (y * nextRes + x) * 4;

          let r = (prev[i00] + prev[i10] + prev[i01] + prev[i11]) * 0.25;
          let g = (prev[i00 + 1] + prev[i10 + 1] + prev[i01 + 1] + prev[i11 + 1]) * 0.25;
          let b = (prev[i00 + 2] + prev[i10 + 2] + prev[i01 + 2] + prev[i11 + 2]) * 0.25;
          const a = (prev[i00 + 3] + prev[i10 + 3] + prev[i01 + 3] + prev[i11 + 3]) * 0.25;

          if (renormalizeNormals) {
            const nx = (r / 255) * 2 - 1;
            const ny = (g / 255) * 2 - 1;
            const nz = (b / 255) * 2 - 1;
            const len = Math.hypot(nx, ny, nz) || 1;
            r = ((nx / len) * 0.5 + 0.5) * 255;
            g = ((ny / len) * 0.5 + 0.5) * 255;
            b = ((nz / len) * 0.5 + 0.5) * 255;
          }

          next[dstIdx] = Math.round(r);
          next[dstIdx + 1] = Math.round(g);
          next[dstIdx + 2] = Math.round(b);
          next[dstIdx + 3] = Math.round(a);
        }
      }
    }
    levels.push(next);
    prev = next;
    prevRes = nextRes;
  }

  return levels;
}
