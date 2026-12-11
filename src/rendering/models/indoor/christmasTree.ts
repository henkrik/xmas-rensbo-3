import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';

type Vec3 = readonly [number, number, number];

function normalize3(x: number, y: number, z: number): Vec3 {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

/**
 * Adds a faceted 8-triangle octahedron (ideal for glittering garland beads and warm fairy bulbs)
 * with smooth outward-pointing normals.
 */
function addGemOctahedron(
  mb: MeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  color: Color4,
  texId: number,
  outlineScale: number
): void {
  const top: Vec3 = [cx, cy + ry, cz];
  const bot: Vec3 = [cx, cy - ry, cz];
  const ring: Vec3[] = [
    [cx + rx, cy, cz],
    [cx, cy, cz + rz],
    [cx - rx, cy, cz],
    [cx, cy, cz - rz],
  ];
  const ringN: Vec3[] = [
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const pA = ring[i];
    const pB = ring[j];
    const nTop = normalize3(ringN[i][0] + ringN[j][0], 0.9, ringN[i][2] + ringN[j][2]);
    const nBot = normalize3(ringN[i][0] + ringN[j][0], -0.9, ringN[i][2] + ringN[j][2]);
    mb.addTriangle(top, pB, pA, lightenColor(color, 0.05), texId, outlineScale, nTop);
    mb.addTriangle(bot, pA, pB, darkenColor(color, 0.86), texId, outlineScale, nBot);
  }
}

/**
 * Adds a sculpted 3D drooping evergreen bough frond with a 2-segment tapered diamond cross-section
 * (16 triangles). Sweeps outward, droops slightly in the middle, and lifts gently at the tip.
 */
function addEvergreenFrond(
  mb: MeshBuilder,
  bx: number,
  by: number,
  bz: number,
  yaw: number,
  length: number,
  width: number,
  thickness: number,
  droop: number,
  tipLift: number,
  baseColor: Color4,
  tipColor: Color4
): void {
  const fx = Math.cos(yaw);
  const fz = Math.sin(yaw);
  const rx = -fz;
  const rz = fx;

  const basePt: Vec3 = [bx, by, bz];
  const midDist = length * 0.52;
  const midY = by - droop * 0.58;
  const midCx = bx + fx * midDist;
  const midCz = bz + fz * midDist;

  const midTop: Vec3 = [midCx, midY + thickness * 0.72, midCz];
  const midBot: Vec3 = [midCx, midY - thickness * 0.48, midCz];
  const midL: Vec3 = [midCx + rx * width * 0.54, midY - thickness * 0.08, midCz + rz * width * 0.54];
  const midR: Vec3 = [midCx - rx * width * 0.54, midY - thickness * 0.08, midCz - rz * width * 0.54];

  // Plush, gently blunted fan tip (avoids sharp needle spikes)
  const tipCx = bx + fx * (length * 0.92);
  const tipCz = bz + fz * (length * 0.92);
  const tipY = by - droop + tipLift;
  const tipW = width * 0.28;
  const tipL: Vec3 = [tipCx + rx * tipW, tipY - thickness * 0.06, tipCz + rz * tipW];
  const tipR: Vec3 = [tipCx - rx * tipW, tipY - thickness * 0.06, tipCz - rz * tipW];
  const tipPt: Vec3 = [bx + fx * length, tipY + thickness * 0.08, bz + fz * length];

  const upperColor = lightenColor(tipColor, 0.03);
  const underColor = darkenColor(baseColor, 0.68);

  // Base-to-mid upper & lower facets
  const nUpL = normalize3(rx * 0.45 - fx * 0.12, 0.86, rz * 0.45 - fz * 0.12);
  const nUpR = normalize3(-rx * 0.45 - fx * 0.12, 0.86, -rz * 0.45 - fz * 0.12);
  const nDnL = normalize3(rx * 0.45, -0.82, rz * 0.45);
  const nDnR = normalize3(-rx * 0.45, -0.82, -rz * 0.45);

  mb.addTriangle(basePt, midL, midTop, baseColor, TexId.PINE_FOLIAGE, 0, nUpL);
  mb.addTriangle(basePt, midTop, midR, baseColor, TexId.PINE_FOLIAGE, 0, nUpR);
  mb.addTriangle(basePt, midBot, midL, underColor, TexId.PINE_FOLIAGE, 0, nDnL);
  mb.addTriangle(basePt, midR, midBot, underColor, TexId.PINE_FOLIAGE, 0, nDnR);

  // Mid-to-fan-tip facets (soft rounded bough silhouette)
  const nTipUpL = normalize3(rx * 0.35 + fx * 0.25, 0.88, rz * 0.35 + fz * 0.25);
  const nTipUpR = normalize3(-rx * 0.35 + fx * 0.25, 0.88, -rz * 0.35 + fz * 0.25);
  const nTipTop = normalize3(fx * 0.35, 0.92, fz * 0.35);
  const nTipDnL = normalize3(rx * 0.35 + fx * 0.15, -0.85, rz * 0.35 + fz * 0.15);
  const nTipDnR = normalize3(-rx * 0.35 + fx * 0.15, -0.85, -rz * 0.35 + fz * 0.15);

  mb.addTriangle(midTop, midL, tipL, upperColor, TexId.PINE_FOLIAGE, 0, nTipUpL);
  mb.addTriangle(midTop, tipR, midR, upperColor, TexId.PINE_FOLIAGE, 0, nTipUpR);
  mb.addTriangle(midTop, tipL, tipPt, upperColor, TexId.PINE_FOLIAGE, 0, nTipTop);
  mb.addTriangle(midTop, tipPt, tipR, upperColor, TexId.PINE_FOLIAGE, 0, nTipTop);
  mb.addTriangle(midBot, tipL, midL, underColor, TexId.PINE_FOLIAGE, 0, nTipDnL);
  mb.addTriangle(midBot, midR, tipR, underColor, TexId.PINE_FOLIAGE, 0, nTipDnR);
  mb.addTriangle(midBot, tipPt, tipL, underColor, TexId.PINE_FOLIAGE, 0, nTipDnL);
  mb.addTriangle(midBot, tipR, tipPt, underColor, TexId.PINE_FOLIAGE, 0, nTipDnR);
}

/**
 * Adds a sculpted 3D 5-pointed star centered at (cx, cy, cz) facing +/-Z.
 */
function addSculptedStar3D(
  mb: MeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  outerR: number,
  innerR: number,
  depth: number,
  color: Color4,
  texId: number,
  outlineScale: number
): void {
  const frontApex: Vec3 = [cx, cy, cz + depth];
  const backApex: Vec3 = [cx, cy, cz - depth];
  const pts: Vec3[] = [];
  for (let i = 0; i < 10; i++) {
    const ang = Math.PI * 0.5 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, cz]);
  }

  for (let i = 0; i < 10; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % 10];
    const midX = (p0[0] + p1[0]) * 0.5 - cx;
    const midY = (p0[1] + p1[1]) * 0.5 - cy;
    const nFront = normalize3(midX * 0.35, midY * 0.35, 1.0);
    const nBack = normalize3(midX * 0.35, midY * 0.35, -1.0);
    const facetColor = i % 2 === 0 ? lightenColor(color, 0.06) : darkenColor(color, 0.92);
    mb.addTriangle(frontApex, p0, p1, facetColor, texId, outlineScale, nFront);
    mb.addTriangle(backApex, p1, p0, darkenColor(facetColor, 0.92), texId, outlineScale, nBack);
  }
}

/**
 * Adds a detailed wrapped gift box with separate lid, cross-ribbons, 4-loop bow, and gift tag.
 */
function addWrappedGiftBox(
  mb: MeshBuilder,
  gx: number,
  baseY: number,
  gz: number,
  w: number,
  h: number,
  d: number,
  yaw: number,
  boxColor: Color4,
  ribbonColor: Color4
): void {
  const outline = 0.26;
  const lidH = Math.min(1.05, h * 0.26);
  const bodyH = h - lidH * 0.65;

  // Main wrapped box body
  mb.addOrientedBox(gx, baseY + bodyH * 0.5, gz, w, bodyH, d, yaw, 0, boxColor, TexId.GIFT_WRAP, outline);
  // Slightly overhanging lid
  const lidY = baseY + h - lidH * 0.5;
  mb.addOrientedBox(
    gx,
    lidY,
    gz,
    w + 0.36,
    lidH,
    d + 0.36,
    yaw,
    0,
    lightenColor(boxColor, 0.05),
    TexId.GIFT_WRAP,
    outline
  );

  // Crisp cross-ribbons wrapping around both axes
  const ribW = Math.max(0.65, Math.min(w, d) * 0.16);
  mb.addOrientedBox(
    gx,
    baseY + h * 0.5 + 0.06,
    gz,
    w + 0.48,
    h + 0.16,
    ribW,
    yaw,
    0,
    ribbonColor,
    TexId.METAL_BRUSHED,
    0.22
  );
  mb.addOrientedBox(
    gx,
    baseY + h * 0.5 + 0.06,
    gz,
    ribW,
    h + 0.16,
    d + 0.48,
    yaw,
    0,
    ribbonColor,
    TexId.METAL_BRUSHED,
    0.22
  );

  // Sculpted 4-loop ribbon bow + center knot on top
  const bowY = baseY + h + 0.48;
  mb.addOrientedBox(gx, bowY - 0.12, gz, ribW * 1.15, 0.65, ribW * 1.15, yaw, 0, ribbonColor, TexId.METAL_BRUSHED, 0.22);
  for (let i = 0; i < 4; i++) {
    const loopYaw = yaw + (i * Math.PI) * 0.5 + Math.PI * 0.25;
    const lx = gx + Math.cos(loopYaw) * (ribW * 1.05);
    const lz = gz + Math.sin(loopYaw) * (ribW * 1.05);
    mb.addOrientedBox(
      lx,
      bowY + 0.12,
      lz,
      ribW * 1.65,
      0.55,
      ribW * 0.72,
      loopYaw,
      0.32,
      lightenColor(ribbonColor, 0.06),
      TexId.METAL_BRUSHED,
      0.22
    );
  }

  // Small cream paper gift tag tucked near the bow
  const tagAng = yaw + 0.75;
  const tagX = gx + Math.cos(tagAng) * (w * 0.26);
  const tagZ = gz + Math.sin(tagAng) * (d * 0.26);
  mb.addOrientedBox(
    tagX,
    baseY + h + 0.14,
    tagZ,
    1.15,
    0.12,
    0.72,
    tagAng + 0.3,
    0.05,
    rgb(250, 242, 224),
    TexId.SOLID,
    0.22
  );
}

export function addGrandChristmasTree3D(mb: MeshBuilder, ts: number): void {
  const tx = 3 * ts; // 48
  const tz = 15.5 * ts; // 248

  // Soft contact shadow
  mb.addShadowDisc(tx, 0, tz, 16.0, 16.0, 0.38);

  // 1. Woven Festive Tree Skirt (outlineScale = 0)
  mb.addCylinder(tx, 0.18, tz, 14.3, 13.6, 0.75, 16, rgb(176, 26, 36), TexId.VELVET_FUR, 0);
  // Inner stitched cream-gold quilted medallion ring
  mb.addCylinder(tx, 0.88, tz, 9.6, 9.2, 0.18, 16, rgb(214, 178, 92), TexId.FABRIC, 0);
  mb.addCylinder(tx, 1.02, tz, 8.2, 7.8, 0.14, 16, rgb(156, 22, 32), TexId.VELVET_FUR, 0);
  // Burnished gold braided outer border
  mb.addTorus(tx, 0.62, tz, 13.9, 0.52, 20, 6, 'y', rgb(236, 194, 68), TexId.METAL_BRUSHED, 0);

  // 2. Cast-Brass Stand Collar & Visible Textured Bark Trunk (outlineScale = 0)
  mb.addCylinder(tx, 1.0, tz, 3.6, 2.9, 1.1, 10, rgb(118, 92, 46), TexId.METAL_BRUSHED, 0);
  mb.addCylinder(tx, 1.8, tz, 2.7, 1.9, 7.2, 8, rgb(96, 58, 32), TexId.WOOD_GRAIN, 0);
  mb.addCylinder(tx, 8.8, tz, 1.9, 0.55, 17.6, 8, rgb(84, 50, 28), TexId.WOOD_GRAIN, 0);

  // 3. Shaded Inner Foliage Core (deep spruce shadow prevents hollow gaps, outlineScale = 0)
  mb.addCone(tx, 6.2, tz, 8.8, 9.4, 10, rgb(12, 46, 22), TexId.PINE_FOLIAGE, 0);
  mb.addCone(tx, 12.2, tz, 6.4, 8.8, 10, rgb(15, 54, 26), TexId.PINE_FOLIAGE, 0);
  mb.addCone(tx, 18.0, tz, 4.0, 8.5, 10, rgb(18, 62, 30), TexId.PINE_FOLIAGE, 0);

  // 4. Lush Layered Evergreen Bough Clusters (6 tiers + crown tuft, deep warm spruce, outlineScale = 0)
  const tiers = [
    { y: 7.0, count: 10, reach: 13.4, width: 6.2, thick: 2.5, droop: 2.2, lift: 0.7, baseC: rgb(14, 56, 26), tipC: rgb(26, 88, 40), subSprigs: true },
    { y: 10.6, count: 9, reach: 11.4, width: 5.5, thick: 2.3, droop: 1.95, lift: 0.65, baseC: rgb(17, 64, 30), tipC: rgb(30, 98, 46), subSprigs: true },
    { y: 14.0, count: 8, reach: 9.4, width: 4.9, thick: 2.1, droop: 1.65, lift: 0.6, baseC: rgb(20, 72, 34), tipC: rgb(36, 108, 52), subSprigs: true },
    { y: 17.3, count: 7, reach: 7.5, width: 4.2, thick: 1.85, droop: 1.35, lift: 0.55, baseC: rgb(24, 80, 38), tipC: rgb(42, 118, 58), subSprigs: true },
    { y: 20.4, count: 6, reach: 5.6, width: 3.5, thick: 1.6, droop: 1.0, lift: 0.5, baseC: rgb(28, 88, 42), tipC: rgb(48, 128, 64), subSprigs: true },
    { y: 23.2, count: 5, reach: 3.9, width: 2.8, thick: 1.35, droop: 0.65, lift: 0.45, baseC: rgb(34, 98, 48), tipC: rgb(56, 140, 72), subSprigs: false },
  ];

  for (let t = 0; t < tiers.length; t++) {
    const tier = tiers[t];
    const phase = t * 0.58;
    for (let i = 0; i < tier.count; i++) {
      const hash = Math.sin(t * 17.3 + i * 31.7);
      const yaw = phase + (i / tier.count) * Math.PI * 2 + hash * 0.14;
      const len = tier.reach * (0.94 + hash * 0.08);
      const yOff = Math.cos(t * 11.1 + i * 23.3) * 0.4;
      const by = tier.y + yOff;
      const bx = tx + Math.cos(yaw) * 1.1;
      const bz = tz + Math.sin(yaw) * 1.1;

      addEvergreenFrond(
        mb,
        bx,
        by,
        bz,
        yaw,
        len,
        tier.width,
        tier.thick,
        tier.droop,
        tier.lift,
        tier.baseC,
        tier.tipC
      );

      // Fanned left/right sub-sprigs for plush overlapping fullness
      if (tier.subSprigs) {
        const sprigBaseDist = len * 0.30;
        const sx = bx + Math.cos(yaw) * sprigBaseDist;
        const sz = bz + Math.sin(yaw) * sprigBaseDist;
        const sy = by - tier.droop * 0.22;
        for (const side of [-1, 1] as const) {
          addEvergreenFrond(
            mb,
            sx,
            sy,
            sz,
            yaw + side * 0.46,
            len * 0.60,
            tier.width * 0.68,
            tier.thick * 0.76,
            tier.droop * 0.55,
            tier.lift * 0.65,
            darkenColor(tier.baseC, 0.92),
            tier.tipC
          );
        }
      }
    }
  }

  // Crown tuft of 4 upward-reaching boughs framing the star topper
  for (let i = 0; i < 4; i++) {
    const yaw = i * (Math.PI * 0.5) + 0.35;
    addEvergreenFrond(
      mb,
      tx,
      25.4,
      tz,
      yaw,
      2.3,
      1.9,
      1.05,
      -0.8,
      0.3,
      rgb(34, 98, 48),
      rgb(56, 142, 72)
    );
  }

  // 5. Smooth Draped Velvet & Golden Bead Garlands tucked snugly onto the foliage (outlineScale = 0)
  const garlandTiers = [
    { y: 10.4, rad: 9.6, swags: 6, droop: 1.05, color: rgb(196, 30, 42) },
    { y: 15.0, rad: 7.2, swags: 5, droop: 0.9, color: rgb(232, 188, 62) },
    { y: 19.5, rad: 4.7, swags: 4, droop: 0.7, color: rgb(196, 30, 42) },
  ];

  for (let g = 0; g < garlandTiers.length; g++) {
    const gt = garlandTiers[g];
    const segsPerSwag = 4;
    const totalSegs = gt.swags * segsPerSwag;
    const gPhase = g * 0.52;
    const pts: Vec3[] = [];
    for (let i = 0; i <= totalSegs; i++) {
      const u = i / totalSegs;
      const ang = gPhase + u * Math.PI * 2;
      const swagPhase = (i % segsPerSwag) / segsPerSwag;
      const sag = Math.sin(swagPhase * Math.PI) * gt.droop;
      const rOut = gt.rad + Math.sin(swagPhase * Math.PI) * 0.35;
      pts.push([tx + Math.cos(ang) * rOut, gt.y - sag, tz + Math.sin(ang) * rOut]);
    }
    for (let i = 0; i < totalSegs; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      mb.addSegmentCylinder(p0, p1, 0.22, 0.22, 5, gt.color, TexId.VELVET_FUR, 0, false, false);
      // Golden bead at every second joint along the smooth drape
      if (i % 2 === 0) {
        addGemOctahedron(mb, p1[0], p1[1], p1[2], 0.38, 0.38, 0.38, rgb(248, 210, 78), TexId.METAL_BRUSHED, 0);
      }
    }
  }

  // 6. Glowing Warm Fairy Bulbs nestled in the boughs (outlineScale = 0)
  for (let i = 0; i < 24; i++) {
    const tNorm = i / 24;
    const ang = i * 2.39996; // Golden angle distribution
    const rad = (12.4 - tNorm * 9.2) + Math.sin(i * 5.1) * 0.45;
    const by = 6.2 + tNorm * 18.2;
    const bx = tx + Math.cos(ang) * rad;
    const bz = tz + Math.sin(ang) * rad;
    const bulbColor = i % 3 === 0 ? rgb(255, 232, 152) : rgb(255, 208, 108);
    addGemOctahedron(mb, bx, by, bz, 0.46, 0.62, 0.46, bulbColor, TexId.EMISSIVE_GLOW, 0);
  }

  // 7. Hero Metallic/Glass/Painted Ornaments with Brass Caps (outlineScale = 0.24)
  const ornamentSpecs: Array<{ color: Color4; tex: number }> = [
    { color: rgb(224, 38, 46), tex: TexId.METAL_BRUSHED }, // Crimson metallic
    { color: rgb(246, 204, 74), tex: TexId.METAL_BRUSHED }, // Burnished gold
    { color: rgb(62, 146, 232), tex: TexId.ICE_CRYSTAL }, // Royal sapphire glass
    { color: rgb(236, 238, 246), tex: TexId.ICE_CRYSTAL }, // Pearl frost glass
    { color: rgb(192, 64, 168), tex: TexId.SOLID }, // Painted plum
  ];

  for (let i = 0; i < 20; i++) {
    const tNorm = i / 20;
    const ang = 0.4 + i * 2.39996 * 1.35;
    const rad = 12.6 * (1 - tNorm * 0.72) + 0.35;
    const oy = 6.6 + tNorm * 17.2;
    const ox = tx + Math.cos(ang) * rad;
    const oz = tz + Math.sin(ang) * rad;
    const r = 1.28 - tNorm * 0.26;
    const spec = ornamentSpecs[i % ornamentSpecs.length];

    mb.addSphere(ox, oy, oz, r, r, r, 4, 6, spec.color, spec.tex, 0.24);
    // Brass crown cap on top of each ornament
    mb.addCylinder(ox, oy + r * 0.86, oz, r * 0.36, r * 0.28, r * 0.42, 6, rgb(234, 194, 72), TexId.METAL_BRUSHED, 0.22);
  }

  // 8. Sculpted Multi-Pointed Golden Star Topper (warm controlled glow, outlineScale = 0.28)
  mb.addCylinder(tx, 25.8, tz, 0.42, 0.26, 1.8, 8, rgb(224, 184, 66), TexId.METAL_BRUSHED, 0.22);
  addSculptedStar3D(mb, tx, 28.6, tz, 2.55, 1.05, 0.78, rgb(248, 206, 72), TexId.METAL_BRUSHED, 0.28);
  // Warm controlled glowing inner star core (no blown-out bloom)
  addSculptedStar3D(mb, tx, 28.6, tz, 1.55, 0.65, 0.86, rgb(255, 224, 118), TexId.EMISSIVE_GLOW, 0);

  // 9. Detailed Wrapped Gift Boxes Underneath (crisp ribbons, bows, and gift tags)
  const gifts: Array<[number, number, number, number, number, number, Color4, Color4]> = [
    [tx - 8.5, tz + 8.0, 6.2, 5.2, 5.8, 0.22, rgb(208, 36, 44), rgb(246, 206, 72)],
    [tx + 7.5, tz + 8.2, 5.6, 4.6, 5.4, -0.35, rgb(42, 112, 198), rgb(244, 240, 228)],
    [tx - 1.5, tz + 10.2, 5.0, 4.2, 4.8, 0.14, rgb(42, 148, 76), rgb(216, 42, 48)],
    [tx + 8.8, tz - 5.5, 5.2, 4.4, 5.0, 0.48, rgb(148, 52, 178), rgb(246, 206, 72)],
    [tx - 9.0, tz - 4.6, 4.2, 3.4, 4.0, -0.42, rgb(228, 178, 58), rgb(186, 28, 38)],
  ];
  for (const [gx, gz, gw, gh, gd, yaw, boxC, ribC] of gifts) {
    addWrappedGiftBox(mb, gx, 0.85, gz, gw, gh, gd, yaw, boxC, ribC);
  }
}
