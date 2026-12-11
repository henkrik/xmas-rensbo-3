/**
 * Next-Gen Nintendo Switch 2 "Ocarina of Time Remake" Procedural PBR Texture Array Generator.
 *
 * Generates synchronized 256x256x24 (1024x1536) RGBA8 atlases for:
 *  - Albedo (rich painterly PBR base colors & surface detail)
 *  - Tangent-Space Normal Map (derived via seamless toroidal 3x3 Sobel from per-tile heightfields)
 *  - RMAE Material Map (R = Roughness, G = Metallic, B = Micro-AO, A = Emissive Mask)
 *
 * Also slices the 4x6 atlas into contiguous 2D texture array layers with full 9-level mipmap
 * chains (256 -> 1) for hardware trilinear + anisotropic repeat filtering with zero tile bleeding.
 */

export const ATLAS_COLS = 4;
export const ATLAS_ROWS = 6;
export const TILE_RES = 256;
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

function hash2d(ix: number, iy: number, seed = 0): number {
  let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/**
 * Tileable periodic value noise (wraps seamlessly over period `period`).
 */
function periodicNoise(x: number, y: number, period: number, seed: number): number {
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

function periodicFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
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

/**
 * Generates a tile's tangent-space normal map in `normalData` using toroidal 3x3 Sobel
 * filtering on `heightField` so tile boundaries wrap seamlessly.
 */
function bakeTileNormals(
  normalData: Uint8Array,
  tileId: number,
  heightField: Float32Array,
  strength: number
): void {
  const mask = TILE_RES - 1;
  const hAt = (x: number, y: number): number => heightField[((y & mask) << 8) | (x & mask)];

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

let cachedAtlas: ProceduralAtlasData | null = null;

export function getProceduralTextureAtlas(): ProceduralAtlasData {
  if (cachedAtlas) {
    return cachedAtlas;
  }

  const data = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const normalData = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const materialData = new Uint8Array(ATLAS_WIDTH * ATLAS_HEIGHT * 4);
  const heightField = new Float32Array(TILE_RES * TILE_RES);

  const setTile = (
    tileId: number,
    normalStrength: number,
    fn: (
      x: number,
      y: number,
      u: number,
      v: number
    ) => {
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
  ): void => {
    for (let y = 0; y < TILE_RES; y++) {
      const v = y / TILE_RES;
      for (let x = 0; x < TILE_RES; x++) {
        const u = x / TILE_RES;
        const p = fn(x, y, u, v);
        heightField[y * TILE_RES + x] = p.h;
        writePixelToAtlas(data, tileId, x, y, p.r, p.g, p.b, p.a ?? 255);
        writePixelToAtlas(
          materialData,
          tileId,
          x,
          y,
          p.rough * 255,
          (p.metal ?? 0) * 255,
          (p.ao ?? 1) * 255,
          (p.emissive ?? 0) * 255
        );
      }
    }
    bakeTileNormals(normalData, tileId, heightField, normalStrength);
  };

  // 0: SOLID (Crisp matte-satin sculpted base with subtle micro-grain)
  setTile(TexId.SOLID, 0.35, (_x, _y, u, v) => {
    const micro = periodicFbm(u, v, 8, 3, 10) * 0.04;
    return {
      r: 255,
      g: 255,
      b: 255,
      h: micro,
      rough: 0.56,
      metal: 0,
      ao: 0.96 + micro * 0.5,
      emissive: 0,
    };
  });

  // 1: SNOW (Velvety wind-sculpted winter snowdrifts with soft crystalline micro-relief)
  setTile(TexId.SNOW, 0.60, (x, y, u, v) => {
    const drift =
      Math.sin(u * Math.PI * 2 + Math.sin(v * Math.PI * 2) * 0.85) * 0.25 +
      periodicFbm(u, v, 4, 4, 101) * 0.55;
    const fine = periodicFbm(u, v, 16, 2, 107) * 0.2;
    const h = drift + fine;
    const grain = hash2d(x, y, 109) > 0.985 ? 10 : 0;
    const shadowTint = smoothstep(0.25, 0.72, h);
    return {
      r: 226 + shadowTint * 29 + grain,
      g: 236 + shadowTint * 19 + grain,
      b: 252 + shadowTint * 3,
      h,
      rough: 0.38 + (1 - shadowTint) * 0.14,
      metal: 0,
      ao: 0.88 + shadowTint * 0.12,
      emissive: 0,
    };
  });

  // 2: GRAVEL (Organic crushed alpine driveway stones dusted with winter frost)
  setTile(TexId.GRAVEL, 0.95, (_x, _y, u, v) => {
    const fbmCoarse = periodicFbm(u, v, 8, 3, 202);
    const fbmFine = periodicFbm(u, v, 32, 3, 219);
    const fbmFrost = periodicFbm(u, v, 4, 3, 233);
    const grit = periodicNoise(u * 64, v * 64, 64, 241);
    const h = fbmCoarse * 0.45 + fbmFine * 0.35 + grit * 0.2;
    const frostMask = smoothstep(0.54, 0.78, fbmFrost) * 0.65;
    const stoneShade = 132 + fbmCoarse * 48 + fbmFine * 26 + (grit - 0.5) * 28;
    const r = stoneShade * (1 - frostMask) + 216 * frostMask;
    const g = (stoneShade + 4) * (1 - frostMask) + 226 * frostMask;
    const b = (stoneShade + 14) * (1 - frostMask) + 244 * frostMask;
    return {
      r,
      g,
      b,
      h,
      rough: 0.68 - frostMask * 0.22,
      metal: 0,
      ao: 0.76 + fbmCoarse * 0.24,
      emissive: 0,
    };
  });

  // 3: HOUSE_SIDING (Nordic painted bevel clapboard siding with crisp wood grain & deep shadow laps)
  setTile(TexId.HOUSE_SIDING, 2.4, (_x, _y, u, v) => {
    const planks = 8;
    const py = (v * planks) % 1;
    const plankIdx = Math.floor(v * planks);
    const grain = periodicFbm(u * 2.5 + plankIdx * 0.17, v * 0.5, 8, 3, 303);
    const lapShadow = smoothstep(0.0, 0.14, py);
    const bevelEdge = smoothstep(0.92, 1.0, py);
    const h = py * 0.68 + grain * 0.12 - bevelEdge * 0.2;
    const val = 205 + lapShadow * 36 + grain * 14 - bevelEdge * 22;
    return {
      r: val,
      g: val,
      b: val - 2,
      h,
      rough: 0.44 + (1 - lapShadow) * 0.16,
      metal: 0,
      ao: 0.68 + lapShadow * 0.32,
      emissive: 0,
    };
  });

  // 4: ROOF_SLATE (Layered architectural slate tiles with frosted icy lower lips)
  setTile(TexId.ROOF_SLATE, 2.7, (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const uShift = (u * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const seamX = Math.min(rx, 1 - rx);
    const tileRand = hash2d(col, row, 404);
    const noise = periodicFbm(u, v, 12, 3, 409);

    const isGap = ry < 0.08 || seamX < 0.035;
    const frostLip = smoothstep(0.76, 0.96, ry) * (0.4 + 0.6 * noise);
    const h = isGap ? 0.05 : 0.25 + ry * 0.55 + noise * 0.15 + frostLip * 0.12;
    const base = 185 + (tileRand - 0.5) * 32 + noise * 18;
    const shade = isGap ? 118 : base + frostLip * 55;
    return {
      r: shade,
      g: shade + 5 + frostLip * 8,
      b: shade + 16 + frostLip * 14,
      h,
      rough: isGap ? 0.82 : 0.38 - frostLip * 0.12,
      metal: 0,
      ao: isGap ? 0.45 : 0.78 + ry * 0.22,
      emissive: 0,
    };
  });

  // 5: LOG_WALL (Sculpted Swedish round timber logs with deep chinking & organic whorls)
  setTile(TexId.LOG_WALL, 3.2, (_x, _y, u, v) => {
    const logs = 6;
    const logIdx = Math.floor(v * logs);
    const ly = (v * logs) % 1;
    const cy = (ly - 0.5) * 2;
    const cyl = Math.sqrt(Math.max(0, 1 - cy * cy));
    const grain = Math.sin(u * Math.PI * 6 + logIdx * 2.1 + periodicFbm(u, v, 8, 3, 505) * 3.5);
    const isChink = ly < 0.06 || ly > 0.94;
    const h = isChink ? 0.06 : 0.2 + cyl * 0.72 + grain * 0.04;
    const vCol = isChink ? 128 : 178 + cyl * 62 + grain * 10;
    return {
      r: vCol,
      g: vCol * 0.95,
      b: vCol * 0.88,
      h,
      rough: isChink ? 0.88 : 0.62 - cyl * 0.12,
      metal: 0,
      ao: isChink ? 0.44 : 0.68 + cyl * 0.32,
      emissive: 0,
    };
  });

  // 6: BRICK_RED (Artisan beveled terracotta bricks with recessed lime mortar)
  setTile(TexId.BRICK_RED, 2.9, (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const uShift = (u * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const isMortar = ry < 0.12 || rx < 0.06;
    const grain = periodicFbm(u, v, 16, 3, 606);

    if (isMortar) {
      return {
        r: 204 + grain * 18,
        g: 198 + grain * 18,
        b: 188 + grain * 16,
        h: 0.12 + grain * 0.08,
        rough: 0.9,
        metal: 0,
        ao: 0.58,
        emissive: 0,
      };
    }

    const bx = smoothstep(0.06, 0.14, rx) * (1 - smoothstep(0.92, 1.0, rx));
    const by = smoothstep(0.12, 0.22, ry) * (1 - smoothstep(0.9, 1.0, ry));
    const bevel = Math.min(bx, by);
    const rnd = hash2d(col, row, 613);
    const h = 0.32 + bevel * 0.45 + grain * 0.14;
    const shade = 192 + rnd * 46 + grain * 18;
    return {
      r: shade,
      g: shade * 0.82,
      b: shade * 0.76,
      h,
      rough: 0.72 + (1 - bevel) * 0.14,
      metal: 0,
      ao: 0.72 + bevel * 0.28,
      emissive: 0,
    };
  });

  // 7: BLUE_SIDING (Architectural board-and-batten timber siding)
  setTile(TexId.BLUE_SIDING, 2.4, (_x, _y, u, v) => {
    const boards = 8;
    const bx = (u * boards) % 1;
    const bIdx = Math.floor(u * boards);
    const grain = periodicFbm(u * 0.5, v * 2.5 + bIdx * 0.23, 8, 3, 707);
    const isBatten = bx < 0.22;
    const battenProfile = isBatten ? Math.sin((bx / 0.22) * Math.PI) : 0;
    const h = isBatten ? 0.55 + battenProfile * 0.35 : 0.22 + grain * 0.1;
    const shade = isBatten ? 228 + battenProfile * 24 : 216 + grain * 18;
    return {
      r: shade,
      g: shade,
      b: shade,
      h,
      rough: 0.45,
      metal: 0,
      ao: isBatten ? 0.85 + battenProfile * 0.15 : bx < 0.28 || bx > 0.94 ? 0.65 : 0.95,
      emissive: 0,
    };
  });

  // 8: WOOD_FLOOR (Warm varnished Scandinavian oak parquet with satin clearcoat sheen)
  setTile(TexId.WOOD_FLOOR, 1.9, (_x, _y, u, v) => {
    const planksY = 8;
    const row = Math.floor(v * planksY);
    const ry = (v * planksY) % 1;
    const uShift = (u * 2 + (row % 2) * 0.5) % 2;
    const col = Math.floor(uShift);
    const rx = uShift - col;
    const isSeam = ry < 0.05 || rx < 0.025;
    const toneRnd = hash2d(col, row, 808);
    const woodWave = Math.sin(
      Math.hypot((rx - 0.5) * 1.8, (ry - 0.5) * 4.5) * 16 +
        periodicFbm(u * 2, v * 4, 8, 3, 811) * 4.0
    );

    if (isSeam) {
      return {
        r: 132,
        g: 112,
        b: 92,
        h: 0.06,
        rough: 0.82,
        metal: 0,
        ao: 0.45,
        emissive: 0,
      };
    }

    const h = 0.4 + woodWave * 0.04;
    const base = 224 + (toneRnd - 0.5) * 24 + woodWave * 8;
    return {
      r: base,
      g: base * 0.96,
      b: base * 0.9,
      h,
      rough: 0.24 + Math.abs(woodWave) * 0.08,
      metal: 0,
      ao: 0.92,
      emissive: 0,
    };
  });

  // 9: STONE_FLOOR (Chiseled Temple-of-Time style limestone flagstones)
  setTile(TexId.STONE_FLOOR, 2.5, (_x, _y, u, v) => {
    const n = 4;
    const gx = u * n;
    const gy = v * n;
    const col = Math.floor(gx);
    const row = Math.floor(gy);
    const tx = gx - col;
    const ty = gy - row;
    const isGrout = tx < 0.06 || ty < 0.06;
    const marble = periodicFbm(u, v, 8, 4, 909);

    if (isGrout) {
      return {
        r: 136,
        g: 134,
        b: 130,
        h: 0.1,
        rough: 0.88,
        metal: 0,
        ao: 0.52,
        emissive: 0,
      };
    }

    const bx = smoothstep(0.06, 0.14, tx) * (1 - smoothstep(0.92, 1.0, tx));
    const by = smoothstep(0.06, 0.14, ty) * (1 - smoothstep(0.92, 1.0, ty));
    const bevel = Math.min(bx, by);
    const checker = (row + col) % 2 === 0 ? 236 : 218;
    const shade = checker + (marble - 0.5) * 24;
    return {
      r: shade,
      g: shade,
      b: shade + 3,
      h: 0.3 + bevel * 0.42 + marble * 0.15,
      rough: 0.46 + (1 - bevel) * 0.18,
      metal: 0,
      ao: 0.72 + bevel * 0.28,
      emissive: 0,
    };
  });

  // 10: BATHROOM_TILE (Lustrous glazed porcelain spa mosaic with beveled edges)
  setTile(TexId.BATHROOM_TILE, 2.2, (_x, _y, u, v) => {
    const n = 8;
    const tx = (u * n) % 1;
    const ty = (v * n) % 1;
    const isGrout = tx < 0.07 || ty < 0.07;
    if (isGrout) {
      return {
        r: 178,
        g: 198,
        b: 208,
        h: 0.1,
        rough: 0.75,
        metal: 0,
        ao: 0.62,
        emissive: 0,
      };
    }
    const bx = smoothstep(0.07, 0.16, tx) * (1 - smoothstep(0.9, 1.0, tx));
    const by = smoothstep(0.07, 0.16, ty) * (1 - smoothstep(0.9, 1.0, ty));
    const dome = Math.min(bx, by);
    return {
      r: 234 + dome * 12,
      g: 245 + dome * 8,
      b: 252,
      h: 0.45 + dome * 0.38,
      rough: 0.12 + (1 - dome) * 0.12,
      metal: 0,
      ao: 0.85 + dome * 0.15,
      emissive: 0,
    };
  });

  // 11: INTERIOR_WALL (Embossed Nordic silk damask wallpaper with subtle satin relief)
  setTile(TexId.INTERIOR_WALL, 1.6, (_x, _y, u, v) => {
    const stripe = Math.floor(u * 8) % 2 === 0 ? 1 : 0;
    const motif =
      Math.sin(u * Math.PI * 16) * Math.cos(v * Math.PI * 10) * 0.5 + 0.5;
    const trim = v < 0.05 || v > 0.95 ? 1 : 0;
    const h = 0.35 + motif * 0.28 + trim * 0.2;
    const base = trim ? (v < 0.018 || v > 0.982 ? 196 : 250) : 236 + stripe * 8 + motif * 10;
    return {
      r: base,
      g: base - 2,
      b: base - 6,
      h,
      rough: 0.52 - motif * 0.14,
      metal: trim ? 0.12 : 0,
      ao: 0.92 + motif * 0.08,
      emissive: 0,
    };
  });

  // 12: PINE_FOLIAGE (Lush layered spruce boughs with radial needles & frosted tips)
  setTile(TexId.PINE_FOLIAGE, 2.6, (_x, _y, u, v) => {
    const rows = 5;
    const row = Math.floor(v * rows);
    const ry = (v * rows) % 1;
    const ox = (u * 4 + (row % 2) * 0.5) % 1;
    const dx = (ox - 0.5) * 2;
    const scallop = 0.78 - dx * dx * 0.36;
    const needle = Math.sin(Math.atan2(ry, dx) * 22) * 0.5 + 0.5;
    const isUnderShadow = ry > scallop && ry < scallop + 0.12;
    const isSnowTip = ry > scallop - 0.16 && ry <= scallop;
    const h = isUnderShadow ? 0.1 : 0.35 + (1 - ry) * 0.4 + needle * 0.14 + (isSnowTip ? 0.12 : 0);
    const shade = isUnderShadow ? 148 : isSnowTip ? 250 : 216 + needle * 22;
    return {
      r: shade,
      g: shade,
      b: shade + (isSnowTip ? 5 : 0),
      h,
      rough: isSnowTip ? 0.42 : 0.68,
      metal: 0,
      ao: isUnderShadow ? 0.42 : 0.85 + needle * 0.15,
      emissive: 0,
    };
  });

  // 13: WOOD_GRAIN (Fine crafted architectural oak grain without repeating bullseye rings)
  setTile(TexId.WOOD_GRAIN, 0.9, (_x, _y, u, v) => {
    const fbm = periodicFbm(u * 0.5, v * 2.0, 8, 3, 1313);
    const streak = Math.sin((v * 14 + fbm * 2.6) * Math.PI);
    const fine = periodicFbm(u, v * 4, 16, 2, 1321);
    const h = 0.45 + streak * 0.12 + fine * 0.1;
    const val = 224 + streak * 14 + (fine - 0.5) * 18;
    return {
      r: val,
      g: val * 0.95,
      b: val * 0.88,
      h,
      rough: 0.34 + (0.5 - streak * 0.5) * 0.14,
      metal: 0,
      ao: 0.9 + streak * 0.08,
      emissive: 0,
    };
  });

  // 14: BIRCH_BARK (Nordic silver birch bark with tactile dark lenticels)
  setTile(TexId.BIRCH_BARK, 2.3, (_x, _y, u, v) => {
    const band = Math.floor(v * 24);
    const bv = (v * 24) % 1;
    const col = Math.floor(u * 7);
    const rnd = hash2d(col, band, 1414);
    const noise = periodicFbm(u, v, 12, 3, 1419);
    const isKnot = rnd > 0.74 && bv > 0.22 && bv < 0.78;
    const h = isKnot ? 0.18 : 0.52 + noise * 0.18;
    const val = isKnot ? 88 : 242 - Math.sin(u * Math.PI * 6) * 8 + noise * 10;
    return {
      r: val,
      g: val,
      b: val,
      h,
      rough: isKnot ? 0.86 : 0.64,
      metal: 0,
      ao: isKnot ? 0.58 : 0.95,
      emissive: 0,
    };
  });

  // 15: FABRIC (Plush quilted velvet upholstery with gentle diamond relief)
  setTile(TexId.FABRIC, 0.95, (x, y, u, v) => {
    const ux = ((u * 4) % 1) - 0.5;
    const vy = ((v * 4) % 1) - 0.5;
    const d = (Math.abs(ux) + Math.abs(vy)) * 2;
    const puff = Math.cos(Math.min(1, d) * Math.PI * 0.5);
    const weave = ((x + y) % 4 === 0 ? -0.04 : 0.02);
    const shade = 218 + puff * 28 + weave * 80;
    return {
      r: shade,
      g: shade,
      b: shade,
      h: 0.25 + puff * 0.55 + weave,
      rough: 0.82 - puff * 0.1,
      metal: 0,
      ao: 0.62 + puff * 0.38,
      emissive: 0,
    };
  });

  // 16: WINDOW_GLOW (Carved dark timber Georgian mullions + radiant HDR candlelit amber glass)
  setTile(TexId.WINDOW_GLOW, 2.2, (_x, _y, u, v) => {
    const isFrame = u < 0.07 || u > 0.93 || v < 0.07 || v > 0.93;
    const isMullion = Math.abs(u - 0.5) < 0.032 || Math.abs(v - 0.5) < 0.032;
    if (isFrame || isMullion) {
      return {
        r: 72,
        g: 50,
        b: 36,
        h: 0.78,
        rough: 0.48,
        metal: 0,
        ao: 0.82,
        emissive: 0,
      };
    }
    const dist = Math.hypot(u - 0.5, v - 0.5) / 0.6;
    const warmth = Math.max(0.35, 1 - dist * 0.45);
    const frostCorner = smoothstep(0.6, 1.0, dist) * 0.25;
    return {
      r: 255,
      g: 215 * warmth + 36,
      b: 120 * warmth + frostCorner * 110,
      h: 0.25,
      rough: 0.14,
      metal: 0,
      ao: 1.0,
      emissive: 0.82 * warmth + 0.18,
    };
  });

  // 17: BOOKSHELF (Embossed antique leather books with gleaming gold-leaf spine bands)
  const bookColors: [number, number, number][] = [
    [186, 46, 42],
    [42, 108, 172],
    [48, 138, 78],
    [206, 150, 44],
    [126, 72, 154],
    [174, 86, 52],
  ];
  setTile(TexId.BOOKSHELF, 2.5, (x, _y, u, v) => {
    const shelfRow = Math.floor(v * 4);
    const sy = ((v * 4) % 1) * 64;
    if (sy >= 54 || u < 0.04 || u > 0.96) {
      const bevel = sy === 54 ? 176 : 142;
      return {
        r: bevel,
        g: bevel * 0.66,
        b: bevel * 0.4,
        h: 0.82,
        rough: 0.42,
        metal: 0,
        ao: 0.85,
        emissive: 0,
      };
    }
    const bookIdx = Math.floor(x / 22) + shelfRow * 11;
    const bx = x % 22;
    const topHeight = 6 + Math.floor(hash2d(bookIdx, shelfRow, 17) * 10);
    if (sy < topHeight) {
      return { r: 34, g: 22, b: 16, h: 0.1, rough: 0.9, metal: 0, ao: 0.35, emissive: 0 };
    }
    if (bx <= 1 || bx >= 21) {
      return { r: 32, g: 20, b: 14, h: 0.25, rough: 0.85, metal: 0, ao: 0.48, emissive: 0 };
    }
    const spineArc = Math.sin((bx / 22) * Math.PI);
    const isGold =
      Math.abs(sy - (topHeight + 5.5)) < 1.3 || Math.abs(sy - 46.5) < 1.3;
    if (isGold) {
      return {
        r: 250,
        g: 214,
        b: 98,
        h: 0.56 + spineArc * 0.22,
        rough: 0.22,
        metal: 0.88,
        ao: 0.95,
        emissive: 0,
      };
    }
    const [br, bg, bb] = bookColors[bookIdx % bookColors.length];
    return {
      r: br + spineArc * 18,
      g: bg + spineArc * 18,
      b: bb + spineArc * 18,
      h: 0.45 + spineArc * 0.25,
      rough: 0.52,
      metal: 0,
      ao: 0.72 + spineArc * 0.28,
      emissive: 0,
    };
  });

  // 18: CHESSBOARD (Inlaid satin walnut & maple chessboard)
  setTile(TexId.CHESSBOARD, 1.4, (_x, _y, u, v) => {
    const cx = Math.floor(u * 8);
    const cy = Math.floor(v * 8);
    const tx = (u * 8) % 1;
    const ty = (v * 8) % 1;
    const isLight = (cx + cy) % 2 === 0;
    const seam = tx < 0.04 || ty < 0.04;
    const grain = Math.sin(u * 64 + cy) * 5;
    if (isLight) {
      return {
        r: 244 + grain,
        g: 232 + grain,
        b: 204 + grain,
        h: seam ? 0.35 : 0.5,
        rough: 0.26,
        metal: 0,
        ao: seam ? 0.75 : 0.96,
        emissive: 0,
      };
    }
    return {
      r: 86 + grain,
      g: 50 + grain,
      b: 30 + grain,
      h: seam ? 0.35 : 0.48,
      rough: 0.26,
      metal: 0,
      ao: seam ? 0.75 : 0.96,
      emissive: 0,
    };
  });

  // 19: GIFT_WRAP (Foil holiday wrapping paper + metallic satin gold ribbon)
  setTile(TexId.GIFT_WRAP, 2.0, (_x, _y, u, v) => {
    const dx = Math.abs(u - 0.5);
    const dy = Math.abs(v - 0.5);
    const isRibbon = dx < 0.086 || dy < 0.086;
    if (isRibbon) {
      const isEdge = Math.abs(dx - 0.078) < 0.008 || Math.abs(dy - 0.078) < 0.008;
      return {
        r: 255,
        g: isEdge ? 198 : 232,
        b: isEdge ? 46 : 104,
        h: 0.72,
        rough: 0.2,
        metal: 0.85,
        ao: 0.98,
        emissive: 0,
      };
    }
    const wave = Math.sin((u + v) * Math.PI * 10);
    const stripe = wave > 0 ? 250 : 220;
    return {
      r: stripe,
      g: stripe,
      b: stripe,
      h: 0.35 + wave * 0.05,
      rough: 0.32,
      metal: 0.12,
      ao: 0.96,
      emissive: 0,
    };
  });

  // 20: EMISSIVE_GLOW (Radiant HDR emissive core for bulbs, lanterns, star, LEDs, flames, cat eyes)
  setTile(TexId.EMISSIVE_GLOW, 0.4, (_x, _y, u, v) => {
    const dist = Math.hypot(u - 0.5, v - 0.5) * 1.4;
    const core = Math.max(0.4, 1 - dist * 0.35);
    return {
      r: 255,
      g: 255,
      b: 255,
      h: core * 0.5,
      rough: 0.18,
      metal: 0,
      ao: 1.0,
      emissive: 0.88 + core * 0.12,
    };
  });

  // 21: METAL_BRUSHED (Forged steel, brushed gunmetal, brass fittings & glossy vehicle trim)
  setTile(TexId.METAL_BRUSHED, 1.3, (_x, _y, u, v) => {
    const brush = periodicFbm(u * 0.4, v * 4.0, 16, 3, 2121);
    const sheen = 228 + (brush - 0.5) * 32;
    return {
      r: sheen,
      g: sheen,
      b: sheen + 4,
      h: 0.5 + brush * 0.12,
      rough: 0.2 + brush * 0.12,
      metal: 0.9,
      ao: 0.92 + brush * 0.08,
      emissive: 0,
    };
  });

  // 22: ICE_CRYSTAL (Translucent-feel crystalline winter ice & frosted car glass)
  setTile(TexId.ICE_CRYSTAL, 2.2, (_x, _y, u, v) => {
    const facet = periodicFbm(u, v, 8, 4, 2222);
    const streak = Math.sin((u * 3 + v * 5) * Math.PI + facet * 4.0) * 0.5 + 0.5;
    return {
      r: 215 + streak * 35,
      g: 238 + streak * 17,
      b: 255,
      h: 0.4 + facet * 0.35 + streak * 0.15,
      rough: 0.08 + (1 - streak) * 0.1,
      metal: 0.06,
      ao: 0.95,
      emissive: 0.06 * streak,
    };
  });

  // 23: VELVET_FUR (Plush winter velvet & snowy fur trim for Santa & holiday coats)
  setTile(TexId.VELVET_FUR, 0.45, (_x, _y, u, v) => {
    const pile = periodicFbm(u, v, 16, 4, 2323);
    const tuft = periodicFbm(u, v, 6, 3, 2329);
    const shade = 222 + pile * 24 + tuft * 10;
    return {
      r: shade,
      g: shade,
      b: shade,
      h: 0.35 + pile * 0.4 + tuft * 0.25,
      rough: 0.84 - pile * 0.12,
      metal: 0,
      ao: 0.72 + tuft * 0.28,
      emissive: 0,
    };
  });

  cachedAtlas = {
    width: ATLAS_WIDTH,
    height: ATLAS_HEIGHT,
    tileCount: TILE_COUNT,
    data,
    normalData,
    materialData,
  };
  return cachedAtlas;
}

/**
 * Slices a 4x6 atlas RGBA8 buffer into contiguous per-layer 256x256 arrays and
 * builds a complete box-filtered mipmap chain [256, 128, 64, 32, 16, 8, 4, 2, 1].
 * Each returned Uint8Array has size `tileCount * mipRes * mipRes * 4`.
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
