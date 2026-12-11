import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

const BOOK_PALETTE: readonly [number, number, number][] = [
  [164, 42, 38],  // crimson leather
  [38, 78, 134],  // royal navy
  [44, 108, 66],  // forest emerald
  [184, 128, 42], // warm ochre
  [104, 54, 118], // plum
  [138, 68, 40],  // chestnut
  [42, 104, 112], // deep teal
  [196, 174, 132], // aged parchment
];

export const bookshelfMaterial: MaterialTileDefinition = {
  id: TexId.BOOKSHELF,
  normalStrength: 2.6,
  evalPixel: (_x, _y, u, v) => {
    const shelves = 4;
    const shelfRow = Math.floor(v * shelves);
    const sy = (v * shelves) % 1; // 0 = top of shelf cavity, 1 = bottom of shelf board

    // Side stiles & carved horizontal timber shelves
    const isSideFrame = u < 0.045 || u > 0.955;
    const isShelfBoard = sy >= 0.84;

    if (isSideFrame || isShelfBoard) {
      const grain = periodicFbm(u * 4, v * 12, 8, 2, 1709);
      let lipProfile = 1;
      if (isShelfBoard && !isSideFrame) {
        const localY = (sy - 0.84) / 0.16;
        lipProfile = 0.78 + Math.sin(localY * Math.PI) * 0.32;
      }
      const base = (128 + (grain - 0.5) * 28) * lipProfile;
      return {
        r: base * 1.12,
        g: base * 0.74,
        b: base * 0.44,
        h: 0.82 + lipProfile * 0.12 + (grain - 0.5) * 0.04,
        rough: 0.4 + (1 - grain) * 0.12,
        metal: 0,
        ao: isShelfBoard && sy < 0.86 ? 0.95 : 0.82,
        emissive: 0,
      };
    }

    // Map inner shelf u to [0, 1] and divide into varied-width books
    const innerU = (u - 0.045) / 0.91;
    const slotCount = 11;
    const rawSlot = innerU * slotCount;
    const slotIdx = Math.floor(rawSlot);
    const sx = rawSlot - slotIdx;

    const bookSeed = slotIdx + shelfRow * 19;
    const hRnd = hash2d(bookSeed, shelfRow, 1721);
    const colorRnd = Math.floor(hash2d(bookSeed, shelfRow, 1733) * BOOK_PALETTE.length);
    const styleRnd = hash2d(bookSeed, shelfRow, 1747);

    // Slight tilt on occasional books (top leans slightly)
    const lean = styleRnd > 0.84 ? (sy - 0.5) * 0.12 : 0;
    const bx = sx + lean;

    // Book top height varies naturally per volume
    const topY = 0.08 + hRnd * 0.22;

    // Deep recessed dark shelf back above books
    if (sy < topY || bx < 0.03 || bx > 0.97) {
      const backDepth = smoothstep(0, 0.25, sy);
      return {
        r: 28 + backDepth * 12,
        g: 18 + backDepth * 8,
        b: 14 + backDepth * 6,
        h: 0.08,
        rough: 0.92,
        metal: 0,
        ao: 0.28 + backDepth * 0.12,
        emissive: 0,
      };
    }

    // Crisp recessed gap between adjacent book spines
    const edgeGap = Math.min(bx - 0.03, 0.97 - bx);
    const spineEdge = smoothstep(0, 0.12, edgeGap);
    const spineArc = Math.sin(((bx - 0.03) / 0.94) * Math.PI);

    // Cast shadow from the shelf board above
    const topShadow = 0.62 + 0.38 * smoothstep(topY, topY + 0.18, sy);

    // Raised horizontal spine ribs & gold-leaf bands
    const band1 = Math.abs(sy - (topY + 0.11));
    const band2 = Math.abs(sy - 0.74);
    const band3 = styleRnd > 0.45 ? Math.abs(sy - (topY + 0.24)) : 1;
    const isGoldBand = band1 < 0.018 || band2 < 0.018 || band3 < 0.014;

    // Decorative title plate on some books
    const isTitlePlate =
      styleRnd < 0.55 &&
      sy > topY + 0.14 &&
      sy < topY + 0.28 &&
      bx > 0.18 &&
      bx < 0.82;

    if (isGoldBand) {
      return {
        r: (236 + spineArc * 18) * topShadow,
        g: (196 + spineArc * 16) * topShadow,
        b: (86 + spineArc * 12) * topShadow,
        h: 0.58 + spineArc * 0.24,
        rough: 0.22,
        metal: 0.88,
        ao: (0.72 + spineArc * 0.26) * topShadow,
        emissive: 0,
      };
    }

    const leatherGrain = periodicFbm(u * 14, v * 14, 16, 2, 1759);
    const [br, bg, bb] = BOOK_PALETTE[colorRnd % BOOK_PALETTE.length];
    const plateBoost = isTitlePlate ? 0.72 : 1.0;

    return {
      r: (br * plateBoost + spineArc * 26 + (leatherGrain - 0.5) * 16) * spineEdge * topShadow,
      g: (bg * plateBoost + spineArc * 22 + (leatherGrain - 0.5) * 14) * spineEdge * topShadow,
      b: (bb * plateBoost + spineArc * 18 + (leatherGrain - 0.5) * 12) * spineEdge * topShadow,
      h: 0.34 + spineArc * 0.34 * spineEdge + (leatherGrain - 0.5) * 0.03,
      rough: 0.46 + (1 - spineArc) * 0.16 + (leatherGrain - 0.5) * 0.08,
      metal: 0,
      ao: (0.58 + spineArc * 0.38) * spineEdge * topShadow,
      emissive: 0,
    };
  },
};
