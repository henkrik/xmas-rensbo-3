import { hash2d, MaterialTileDefinition, periodicFbm, smoothstep, TexId } from '../atlasCore';

export const brickRedMaterial: MaterialTileDefinition = {
  id: TexId.BRICK_RED,
  normalStrength: 3.6,
  evalPixel: (_x, _y, u, v) => {
    const rows = 8;
    const cols = 4;

    // Organic mortar-edge wobble for artisanal hand-laid brick feel
    const wobbleX = (periodicFbm(u, v, 16, 2, 601) - 0.5) * 0.028;
    const wobbleY = (periodicFbm(u, v, 16, 2, 607) - 0.5) * 0.036;
    const uWob = (u + wobbleX + 1) % 1;
    const vWob = (v + wobbleY + 1) % 1;

    const row = Math.floor(vWob * rows);
    const ry = (vWob * rows) % 1;
    const uShift = (uWob * cols + (row % 2) * 0.5) % cols;
    const col = Math.floor(uShift);
    const rx = uShift - col;

    const mortarY = 0.12;
    const mortarX = 0.06;
    const isMortar = ry < mortarY || rx < mortarX;

    const clayMacro = periodicFbm(u, v, 12, 4, 606);
    const clayPits = periodicFbm(u * 2, v * 2, 16, 3, 641);

    if (isMortar) {
      // Recessed granular lime mortar with deep AO
      const mVal = 176 + (clayMacro - 0.5) * 22 + (clayPits - 0.5) * 16;
      return {
        r: mVal + 4,
        g: mVal,
        b: mVal - 8,
        h: 0.05 + clayPits * 0.08,
        rough: 0.92,
        metal: 0,
        ao: 0.38 + clayMacro * 0.12,
        emissive: 0,
      };
    }

    // Chipped beveled brick edges
    const bx = smoothstep(mortarX, mortarX + 0.08, rx) * (1 - smoothstep(0.92, 1.0, rx));
    const by = smoothstep(mortarY, mortarY + 0.12, ry) * (1 - smoothstep(0.88, 1.0, ry));
    const bevel = Math.min(bx, by);

    // Rich brick-to-brick terracotta / ochre / kiln-fired variation
    const rndTone = hash2d(col, row, 613);
    const rndOchre = hash2d(col, row, 629) - 0.5; // -0.5..0.5 shifts between ochre-tan and deep terracotta
    const rndRough = (hash2d(col, row, 643) - 0.5) * 0.24;
    const rndTilt = (hash2d(col, row, 653) - 0.5) * 0.12;

    const h = 0.26 + bevel * 0.48 + rndTilt + (clayMacro - 0.5) * 0.18 + (clayPits - 0.5) * 0.1;
    const shade = 184 + rndTone * 54 + (clayMacro - 0.5) * 28 + (clayPits - 0.5) * 18 - (1 - bevel) * 20;

    const rough = Math.max(0.52, Math.min(0.92, 0.72 + rndRough + (1 - bevel) * 0.16 + (0.5 - clayPits) * 0.1));
    const ao = Math.max(0.5, Math.min(1.0, 0.56 + bevel * 0.44));

    return {
      r: shade + rndOchre * 16,
      g: shade * (0.83 + rndOchre * 0.08),
      b: shade * (0.74 - rndOchre * 0.06),
      h,
      rough,
      metal: 0,
      ao,
      emissive: 0,
    };
  },
};
