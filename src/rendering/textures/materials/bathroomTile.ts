import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const bathroomTileMaterial: MaterialTileDefinition = {
  id: TexId.BATHROOM_TILE,
  normalStrength: 2.35,
  evalPixel: (_x, _y, u, v) => {
    const n = 6;
    // Subtle hand-crafted organic wobble on tile edges (strictly seamless)
    const wobble = (periodicFbm(u, v, 12, 2, 901) - 0.5) * 0.018;
    const gx = u * n + wobble;
    const gy = v * n - wobble;
    const ix = ((Math.floor(gx) % n) + n) % n;
    const iy = ((Math.floor(gy) % n) + n) % n;
    const tx = gx - Math.floor(gx);
    const ty = gy - Math.floor(gy);

    const edgeX = Math.min(tx, 1 - tx);
    const edgeY = Math.min(ty, 1 - ty);
    const edgeDist = Math.min(edgeX, edgeY);
    const groutHalf = 0.038;

    // Warm artisanal sandy-taupe mineral grout
    if (edgeDist < groutHalf) {
      const grit = periodicFbm(u, v, 32, 2, 913);
      const groutConcave = smoothstep(0, groutHalf, edgeDist);
      return {
        r: 164 + grit * 26 - groutConcave * 12,
        g: 155 + grit * 24 - groutConcave * 11,
        b: 142 + grit * 20 - groutConcave * 10,
        h: 0.07 + grit * 0.05 + groutConcave * 0.04,
        rough: 0.86 + (1 - grit) * 0.08,
        metal: 0,
        ao: 0.48 + grit * 0.1,
        emissive: 0,
      };
    }

    // Artisanal pillowed ceramic bevel & soft hand-pressed glaze surface
    const bx = smoothstep(groutHalf, groutHalf + 0.115, edgeX);
    const by = smoothstep(groutHalf, groutHalf + 0.115, edgeY);
    const dome = bx * by;

    // Distinct handmade tile-to-tile glaze/tone variation (warm cream, soft mineral sage, ivory)
    const tileTone = hash2d(ix, iy, 929) - 0.5;
    const tileWarm = hash2d(ix, iy, 941) - 0.5;
    const tileSheen = hash2d(ix, iy, 947);
    const glazeRipple = periodicFbm(u, v, 12, 3, 953);

    // Ceramic glaze pools slightly darker/warmer near beveled rim, luminous in center
    const rimPool = (1 - dome) * 16;
    const sheenVar = (glazeRipple - 0.5) * 16;

    const r = 228 + tileTone * 24 + tileWarm * 14 + dome * 14 - rimPool + sheenVar;
    const g = 230 + tileTone * 20 + tileWarm * 4 + dome * 12 - rimPool * 0.88 + sheenVar;
    const b = 224 + tileTone * 16 - tileWarm * 12 + dome * 10 - rimPool * 0.78 + sheenVar;

    return {
      r,
      g,
      b,
      h: 0.3 + dome * 0.5 + (glazeRipple - 0.5) * 0.05,
      rough: 0.09 + (1 - dome) * 0.14 + glazeRipple * 0.08 + tileSheen * 0.07,
      metal: 0,
      ao: 0.74 + dome * 0.26,
      emissive: 0,
    };
  },
};
