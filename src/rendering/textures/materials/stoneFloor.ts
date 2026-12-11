import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const stoneFloorMaterial: MaterialTileDefinition = {
  id: TexId.STONE_FLOOR,
  normalStrength: 2.9,
  evalPixel: (_x, _y, u, v) => {
    const rows = 4;
    const cols = 4;

    // Gentle organic hand-cut flagstone edge wobble
    const wobX = (periodicFbm(u, v, 12, 2, 901) - 0.5) * 0.022;
    const wobY = (periodicFbm(u, v, 12, 2, 907) - 0.5) * 0.022;
    const uWob = (u + wobX + 1) % 1;
    const vWob = (v + wobY + 1) % 1;

    const row = Math.floor(vWob * rows);
    const ty = (vWob * rows) % 1;
    // Running-bond ashlar stagger for natural carved flagstone courtyard look
    const uShift = (uWob * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const tx = uShift - col;

    const groutW = 0.055;
    const isGrout = tx < groutW || ty < groutW;

    const stoneMacro = periodicFbm(u, v, 8, 4, 909);
    const mineralNoise = periodicFbm(u * 2, v * 2, 16, 3, 929);

    if (isGrout) {
      const gVal = 148 + (mineralNoise - 0.5) * 18;
      return {
        r: gVal + 2,
        g: gVal,
        b: gVal - 3,
        h: 0.08 + mineralNoise * 0.06,
        rough: 0.88,
        metal: 0,
        ao: 0.48 + mineralNoise * 0.08,
        emissive: 0,
      };
    }

    // Beveled flagstone edges
    const bx = smoothstep(groutW, groutW + 0.085, tx) * (1 - smoothstep(0.915, 1.0, tx));
    const by = smoothstep(groutW, groutW + 0.085, ty) * (1 - smoothstep(0.915, 1.0, ty));
    const bevel = Math.min(bx, by);

    // Subtle per-slab variation & worn center sheen
    const slabTone = (hash2d(col, row, 941) - 0.5) * 22;
    const slabWarm = (hash2d(col, row, 947) - 0.5) * 6;
    const centerDist = Math.hypot(tx - 0.52, ty - 0.52);
    const wornSheen = 1 - smoothstep(0.12, 0.48, centerDist);

    // Subtle mineral flecks (quartz highlights + tiny dark mica specks)
    const brightFleck = smoothstep(0.73, 0.84, mineralNoise) * 14;
    const darkFleck = (1 - smoothstep(0.18, 0.28, mineralNoise)) * 14;

    const h = 0.28 + bevel * 0.44 + stoneMacro * 0.14 + (mineralNoise - 0.5) * 0.05;
    const shade = 216 + slabTone + (stoneMacro - 0.5) * 22 + brightFleck - darkFleck - (1 - bevel) * 12;

    const rough = Math.max(
      0.32,
      Math.min(0.78, 0.52 - wornSheen * 0.14 + (1 - bevel) * 0.2 + (0.5 - mineralNoise) * 0.08)
    );
    const ao = Math.max(0.64, Math.min(1.0, 0.68 + bevel * 0.32));

    return {
      r: shade + slabWarm,
      g: shade,
      b: shade + 2 - slabWarm * 0.5,
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
