import { hash2d, MaterialTileDefinition, TexId } from '../atlasCore';

const BOOK_COLORS: [number, number, number][] = [
  [186, 46, 42],
  [42, 108, 172],
  [48, 138, 78],
  [206, 150, 44],
  [126, 72, 154],
  [174, 86, 52],
];

export const bookshelfMaterial: MaterialTileDefinition = {
  id: TexId.BOOKSHELF,
  normalStrength: 2.5,
  evalPixel: (x, _y, u, v) => {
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
    const [br, bg, bb] = BOOK_COLORS[bookIdx % BOOK_COLORS.length];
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
  },
};
