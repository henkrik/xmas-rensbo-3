import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

/**
 * Adds a chiseled, flat-shaded faceted granite crag prism with irregular rock faces
 * and a stepped top plateau (outlineScale = 0).
 */
function addFacetedGraniteLedge(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  radBottom: number,
  radTop: number,
  height: number,
  sides: number,
  seed: number,
  baseColor: Color4,
  topColor: Color4
): void {
  const segs = Math.max(6, sides);
  const topY = baseY + height;
  const botRing: Array<[number, number, number]> = [];
  const topRing: Array<[number, number, number]> = [];

  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2 + seed * 0.43;
    const jitterB = 0.84 + 0.3 * Math.abs(Math.sin(a * 2.5 + seed * 1.9));
    const jitterT = 0.82 + 0.28 * Math.abs(Math.cos(a * 3.1 - seed * 1.3));
    const shelfDip = Math.sin(a * 2 + seed) * 0.65;
    botRing.push([
      cx + Math.cos(a) * radBottom * jitterB,
      baseY,
      cz + Math.sin(a) * radBottom * jitterB,
    ]);
    topRing.push([
      cx + Math.cos(a + 0.08) * radTop * jitterT,
      topY + shelfDip,
      cz + Math.sin(a + 0.08) * radTop * jitterT,
    ]);
  }

  for (let i = 0; i < segs; i++) {
    const iNext = (i + 1) % segs;
    const b0 = botRing[i];
    const b1 = botRing[iNext];
    const t0 = topRing[i];
    const t1 = topRing[iNext];

    // Flat-shaded granite facet normal for crisp chiseled look
    const ux = t1[0] - b0[0];
    const uy = t1[1] - b0[1];
    const uz = t1[2] - b0[2];
    const vx = b1[0] - b0[0];
    const vy = b1[1] - b0[1];
    const vz = b1[2] - b0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    const midX = (b0[0] + b1[0] + t0[0] + t1[0]) * 0.25 - cx;
    const midZ = (b0[2] + b1[2] + t0[2] + t1[2]) * 0.25 - cz;
    if (nx * midX + nz * midZ < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    // Alternate slight granite mineral shading across facets
    const shade = 0.92 + ((i + seed) % 3) * 0.06;
    const facetColor: Color4 = [
      Math.min(1, baseColor[0] * shade),
      Math.min(1, baseColor[1] * shade),
      Math.min(1, baseColor[2] * shade),
      1,
    ];

    mb.pushVertex(b0[0], b0[1], b0[2], nx, ny, nz, 0, 1, facetColor, TexId.GRAVEL, 0);
    mb.pushVertex(t1[0], t1[1], t1[2], nx, ny, nz, 1, 0, facetColor, TexId.GRAVEL, 0);
    mb.pushVertex(b1[0], b1[1], b1[2], nx, ny, nz, 1, 1, facetColor, TexId.GRAVEL, 0);

    mb.pushVertex(b0[0], b0[1], b0[2], nx, ny, nz, 0, 1, facetColor, TexId.GRAVEL, 0);
    mb.pushVertex(t0[0], t0[1], t0[2], nx, ny, nz, 0, 0, facetColor, TexId.GRAVEL, 0);
    mb.pushVertex(t1[0], t1[1], t1[2], nx, ny, nz, 1, 0, facetColor, TexId.GRAVEL, 0);

    // Granite top ledge cap
    mb.pushVertex(cx, topY + 0.35, cz, 0, 1, 0, 0.5, 0.5, topColor, TexId.GRAVEL, 0);
    mb.pushVertex(t1[0], t1[1], t1[2], 0, 1, 0, 1, 0, topColor, TexId.GRAVEL, 0);
    mb.pushVertex(t0[0], t0[1], t0[2], 0, 1, 0, 0, 0, topColor, TexId.GRAVEL, 0);
  }
}

export function addThujaTree3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  const seed = Math.abs(Math.floor(cx * 0.37 + cz * 0.71));
  const snowBright: Color4 = rgb(242, 249, 255);
  const snowSoft: Color4 = rgb(228, 240, 255);

  // Sculpted snowdrift collar at base
  mb.addSphere(cx, baseY + 0.3, cz, 4.2, 1.2, 4.2, 6, 10, snowSoft, TexId.SNOW, 0);
  // Sturdy cedar trunk
  mb.addCylinder(cx, baseY, cz, 1.45, 0.95, 5.0, 8, rgb(84, 54, 32), TexId.WOOD_GRAIN, 0);

  // Layered multi-lobe evergreen foliage clusters
  const tiers: ReadonlyArray<{ y: number; r: number; h: number; c: Color4 }> = [
    { y: 3.2, r: 5.2, h: 4.8, c: rgb(28, 94, 50) },
    { y: 7.4, r: 4.5, h: 4.5, c: rgb(36, 110, 58) },
    { y: 11.4, r: 3.6, h: 4.1, c: rgb(44, 124, 68) },
    { y: 15.0, r: 2.6, h: 3.6, c: rgb(52, 138, 76) },
  ];

  tiers.forEach((tier, idx) => {
    // Central tapered bough mass
    mb.addSphere(cx, baseY + tier.y + tier.h * 0.35, cz, tier.r * 0.85, tier.h * 0.58, tier.r * 0.85, 6, 9, tier.c, TexId.PINE_FOLIAGE, 0);
    // 4 organic outer foliage lobes per tier
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + idx * 0.78 + seed * 0.3;
      const ox = Math.cos(ang) * tier.r * 0.42;
      const oz = Math.sin(ang) * tier.r * 0.42;
      mb.addSphere(
        cx + ox,
        baseY + tier.y + tier.h * 0.25,
        cz + oz,
        tier.r * 0.56,
        tier.h * 0.46,
        tier.r * 0.56,
        5,
        7,
        tier.c,
        TexId.PINE_FOLIAGE,
        0
      );
      // Nestled snow cushion on upper bough lobes
      if (idx >= 1 && (k + idx) % 2 === 0) {
        mb.addSphere(
          cx + ox * 0.95,
          baseY + tier.y + tier.h * 0.58,
          cz + oz * 0.95,
          tier.r * 0.42,
          tier.h * 0.22,
          tier.r * 0.42,
          5,
          7,
          snowBright,
          TexId.SNOW,
          0
        );
      }
    }
  });

  // Tapered evergreen spire & sculpted snow crown
  mb.addCone(cx, baseY + 16.8, cz, 2.2, 5.2, 8, rgb(56, 144, 80), TexId.PINE_FOLIAGE, 0);
  mb.addSphere(cx, baseY + 19.6, cz, 1.9, 1.3, 1.9, 5, 8, snowBright, TexId.SNOW, 0);
  mb.addCone(cx, baseY + 19.8, cz, 1.55, 3.0, 8, snowBright, TexId.SNOW, 0);
}

export function addHedgeTile3D(mb: MeshBuilder, cx: number, baseY: number, cz: number): void {
  // Deterministic seed per tile so adjacent hedge tiles form a continuous, organic row
  const seed = Math.abs(Math.floor(cx * 0.19 + cz * 0.31));
  const deepGreen: Color4 = rgb(28, 90, 48);
  const midGreen: Color4 = rgb(38, 112, 58);
  const brightGreen: Color4 = rgb(48, 126, 66);
  const snowCap: Color4 = rgb(242, 249, 255);
  const snowShadow: Color4 = rgb(228, 240, 255);

  // Subtle recessed inner core so there are no gaps between adjacent 16x16 hedge tiles
  mb.addBeveledBox(cx, baseY, cz, 14.2, 6.4, 14.2, 2.0, deepGreen, TexId.PINE_FOLIAGE, 0);

  // Organic multi-lobe evergreen/boxwood cluster within exact 16x16 footprint (cx ± 7.8, cz ± 7.8)
  const lobes: ReadonlyArray<{ ox: number; oz: number; rx: number; ry: number; rz: number; y: number; c: Color4 }> = [
    { ox: -3.8, oz: -3.6, rx: 4.1, ry: 4.3, rz: 4.0, y: 4.2, c: midGreen },
    { ox: 3.9, oz: -3.4, rx: 4.0, ry: 4.6, rz: 4.1, y: 4.4, c: brightGreen },
    { ox: -3.6, oz: 3.8, rx: 4.1, ry: 4.5, rz: 4.0, y: 4.3, c: brightGreen },
    { ox: 3.7, oz: 3.7, rx: 4.0, ry: 4.2, rz: 4.1, y: 4.1, c: midGreen },
    { ox: 0.0, oz: -4.2, rx: 3.9, ry: 4.1, rz: 3.5, y: 4.0, c: deepGreen },
    { ox: 0.0, oz: 4.2, rx: 3.9, ry: 4.2, rz: 3.5, y: 4.1, c: midGreen },
    { ox: -4.3, oz: 0.0, rx: 3.5, ry: 4.1, rz: 3.9, y: 4.0, c: deepGreen },
    { ox: 4.3, oz: 0.0, rx: 3.5, ry: 4.3, rz: 3.9, y: 4.2, c: midGreen },
    { ox: 0.0, oz: 0.0, rx: 4.6, ry: 5.0, rz: 4.6, y: 4.8, c: brightGreen },
  ];

  lobes.forEach((lobe, idx) => {
    const hVar = 0.92 + (((seed + idx * 5) % 5) * 0.04);
    const jx = Math.sin(seed + idx * 1.7) * 0.45;
    const jz = Math.cos(seed - idx * 2.1) * 0.45;
    const lx = cx + lobe.ox + jx;
    const lz = cz + lobe.oz + jz;
    const ly = baseY + lobe.y * hVar;

    mb.addSphere(lx, ly, lz, lobe.rx, lobe.ry * hVar, lobe.rz, 5, 8, lobe.c, TexId.PINE_FOLIAGE, 0);

    // Sculpted snow pillow resting organically on top of the foliage lobe
    mb.addSphere(
      lx,
      ly + lobe.ry * hVar * 0.72,
      lz,
      lobe.rx * 0.88,
      1.35 + ((seed + idx) % 2) * 0.25,
      lobe.rz * 0.88,
      5,
      8,
      idx === 8 ? snowCap : snowShadow,
      TexId.SNOW,
      0
    );
  });
}

export function addGraniteCliff3D(mb: MeshBuilder, cx: number, baseY: number, cz: number, seed: number): void {
  const h = 15 + (seed % 5) * 3;
  const rx = 10.5 + (seed % 3) * 1.5;

  const graniteBase: Color4 = rgb(92, 100, 114);
  const graniteTop: Color4 = rgb(116, 124, 138);
  const graniteDark: Color4 = rgb(74, 82, 96);
  const snowShelf: Color4 = rgb(242, 249, 255);
  const snowSoft: Color4 = rgb(228, 240, 255);

  // Main chiseled granite cliff crag
  addFacetedGraniteLedge(mb, cx, baseY - 2.5, cz, rx * 0.92, rx * 0.66, h, 8, seed + 1, graniteBase, graniteTop);
  // Overhanging sculpted snow shelf on main peak
  mb.addSphere(cx, baseY + h - 2.0, cz, rx * 0.68, 2.2, rx * 0.66, 6, 10, snowShelf, TexId.SNOW, 0);

  // Flanking lower stepped granite shoulder ledge #1
  const ang1 = seed * 1.3 + 0.4;
  const l1x = cx + Math.cos(ang1) * rx * 0.46;
  const l1z = cz + Math.sin(ang1) * rx * 0.46;
  const h1 = h * 0.62;
  addFacetedGraniteLedge(mb, l1x, baseY - 2.5, l1z, rx * 0.56, rx * 0.44, h1, 7, seed + 5, graniteDark, graniteBase);
  mb.addSphere(l1x, baseY + h1 - 2.1, l1z, rx * 0.46, 1.6, rx * 0.44, 5, 8, snowSoft, TexId.SNOW, 0);

  // Flanking lower stepped granite shoulder ledge #2
  const ang2 = ang1 + 2.35;
  const l2x = cx + Math.cos(ang2) * rx * 0.42;
  const l2z = cz + Math.sin(ang2) * rx * 0.42;
  const h2 = h * 0.44;
  addFacetedGraniteLedge(mb, l2x, baseY - 2.5, l2z, rx * 0.5, rx * 0.38, h2, 6, seed + 11, graniteBase, graniteTop);
  mb.addSphere(l2x, baseY + h2 - 2.1, l2z, rx * 0.4, 1.35, rx * 0.38, 5, 8, snowShelf, TexId.SNOW, 0);
}
