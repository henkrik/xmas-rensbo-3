import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, darkenColor, lightenColor, rgb } from '../meshBuilder';

/**
 * Helper to draw a turned Nordic bedpost with plinth, baluster shaft, collar, and finial.
 */
function addTurnedPost(
  mb: MeshBuilder,
  x: number,
  baseY: number,
  z: number,
  height: number,
  wood: Color4,
  woodDark: Color4
): void {
  // Square plinth base
  mb.addBox(x, baseY, z, 2.0, 1.4, 2.0, woodDark, TexId.WOOD_GRAIN, 0);
  // Lower turned collar
  mb.addCylinder(x, baseY + 1.4, z, 0.92, 0.72, 0.8, 8, wood, TexId.WOOD_GRAIN, 0);
  // Main post shaft
  const shaftH = Math.max(2.0, height - 4.0);
  mb.addCylinder(x, baseY + 2.2, z, 0.76, 0.72, shaftH, 8, wood, TexId.WOOD_GRAIN, 0);
  // Upper neck collar
  const topY = baseY + 2.2 + shaftH;
  mb.addCylinder(x, topY, z, 0.9, 0.62, 0.7, 8, woodDark, TexId.WOOD_GRAIN, 0);
  // Acorn / ball finial
  mb.addSphere(x, topY + 1.15, z, 0.88, 0.95, 0.88, 6, 8, lightenColor(wood, 0.05), TexId.WOOD_GRAIN, 0.2);
}

/**
 * Helper to draw a bedside nightstand with two drawers, brass knobs, and a warm glowing table lamp.
 */
function addNightstandWithLamp(
  mb: MeshBuilder,
  x: number,
  z: number,
  wood: Color4,
  woodDark: Color4,
  brass: Color4,
  withBooks: boolean
): void {
  mb.addShadowDisc(x, 0, z, 5.2, 4.6, 0.24);
  // 4 short tapered legs
  const lx = 3.2;
  const lz = 2.6;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      mb.addCylinder(x + sx * lx, 0, z + sz * lz, 0.35, 0.5, 1.4, 6, woodDark, TexId.WOOD_GRAIN, 0);
    }
  }
  // Cabinet body
  mb.addBeveledBox(x, 1.3, z, 7.6, 5.4, 6.4, 0.3, wood, TexId.WOOD_GRAIN, 0);
  // Overhanging tabletop
  mb.addBeveledBox(x, 6.6, z, 8.4, 0.7, 7.2, 0.25, lightenColor(wood, 0.04), TexId.WOOD_GRAIN, 0);
  // Two inset drawer fronts + brass knobs
  for (const dy of [2.0, 4.4]) {
    mb.addBox(x, dy, z + 3.15, 6.2, 1.8, 0.28, darkenColor(wood, 0.88), TexId.WOOD_GRAIN, 0);
    mb.addSphere(x, dy + 0.9, z + 3.45, 0.34, 0.34, 0.3, 5, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Warm glowing bedside table lamp
  const lampX = x + (withBooks ? -1.4 : 1.0);
  const lampZ = z - 0.5;
  const topY = 7.3;
  // Lamp base & ceramic body
  mb.addCylinder(lampX, topY, lampZ, 1.35, 1.0, 0.5, 8, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addSphere(lampX, topY + 1.5, lampZ, 1.15, 1.35, 1.15, 6, 8, rgb(188, 132, 92), TexId.SOLID, 0.22);
  mb.addCylinder(lampX, topY + 2.6, lampZ, 0.28, 0.28, 0.9, 6, brass, TexId.METAL_BRUSHED, 0.2);
  // Warm linen lampshade (emissive glow)
  mb.addCylinder(lampX, topY + 3.1, lampZ, 2.35, 1.45, 2.8, 10, rgb(255, 224, 158), TexId.EMISSIVE_GLOW, 0.24);
  // Brass finial on top of shade
  mb.addSphere(lampX, topY + 6.05, lampZ, 0.28, 0.35, 0.28, 4, 6, brass, TexId.METAL_BRUSHED, 0.2);

  if (withBooks) {
    // Small bedside book stack
    mb.addBeveledBox(x + 2.0, topY, z + 1.0, 2.8, 0.65, 2.1, 0.1, rgb(64, 92, 128), TexId.FABRIC, 0.22);
    mb.addBeveledBox(x + 1.85, topY + 0.65, z + 0.9, 2.4, 0.55, 1.8, 0.1, rgb(164, 58, 56), TexId.FABRIC, 0.22);
  } else {
    // Cozy bedside alarm clock / mug
    mb.addCylinder(x - 1.9, topY, z + 1.2, 0.72, 0.68, 1.1, 8, rgb(228, 222, 210), TexId.SOLID, 0.22);
  }
}

export function addBedroomBed3D(mb: MeshBuilder, ts: number): void {
  const bx = 27 * ts;
  const bz = 7 * ts;

  const wood = rgb(134, 82, 42);
  const woodDark = rgb(98, 58, 28);
  const woodTrim = rgb(156, 98, 52);
  const brass = rgb(214, 174, 76);
  const cream = rgb(248, 244, 236);
  const quiltRed = rgb(186, 46, 52);
  const quiltTrim = rgb(236, 222, 192);
  const throwPlaid = rgb(52, 88, 72);

  // Soft contact shadow
  mb.addShadowDisc(bx, 0, bz, 22, 19, 0.32);

  // Woven Nordic area rug underneath bed
  mb.addBox(bx, 0.06, bz + 2.5, 44, 0.22, 36, rgb(188, 152, 114), TexId.FABRIC, 0);
  mb.addBox(bx, 0.14, bz + 2.5, 40.5, 0.18, 32.5, rgb(146, 56, 52), TexId.FABRIC, 0);
  mb.addBox(bx, 0.2, bz + 2.5, 36.5, 0.16, 28.5, rgb(224, 206, 178), TexId.FABRIC, 0);

  // Bed dimensions (preserving 2*ts - 2 footprint: 30 x 30)
  const bedW = 2 * ts - 2;
  const bedD = 2 * ts - 2;
  const hw = bedW * 0.5;
  const hd = bedD * 0.5;

  // Bed frame base & side rails (outlineScale = 0 on carcass)
  mb.addBeveledBox(bx, 1.2, bz, bedW - 1.2, 3.6, bedD - 1.2, 0.4, wood, TexId.WOOD_GRAIN, 0);
  // Lower trim molding around base
  mb.addBox(bx, 1.0, bz, bedW - 0.6, 0.6, bedD - 0.6, woodDark, TexId.WOOD_GRAIN, 0);

  // 4 turned Nordic corner posts
  addTurnedPost(mb, bx - hw + 0.8, 0, bz - hd + 1.0, 14.5, wood, woodDark);
  addTurnedPost(mb, bx + hw - 0.8, 0, bz - hd + 1.0, 14.5, wood, woodDark);
  addTurnedPost(mb, bx - hw + 0.8, 0, bz + hd - 1.0, 9.2, wood, woodDark);
  addTurnedPost(mb, bx + hw - 0.8, 0, bz + hd - 1.0, 9.2, wood, woodDark);

  // Sculpted Nordic carved headboard
  const hbZ = bz - hd + 1.2;
  mb.addBeveledBox(bx, 4.4, hbZ, bedW - 2.4, 8.2, 1.8, 0.4, wood, TexId.WOOD_GRAIN, 0);
  // Arched center crest on headboard
  mb.addBeveledBox(bx, 12.2, hbZ, bedW * 0.52, 1.6, 1.9, 0.45, woodTrim, TexId.WOOD_GRAIN, 0);
  // Carved recessed timber panels on headboard (3 panels)
  for (const px of [-8.2, 0, 8.2]) {
    mb.addBox(bx + px, 5.8, hbZ + 0.88, 6.4, 5.2, 0.3, woodDark, TexId.WOOD_GRAIN, 0);
    mb.addBox(bx + px, 6.3, hbZ + 1.02, 5.2, 4.2, 0.22, woodTrim, TexId.WOOD_GRAIN, 0);
  }
  // Carved central diamond medallion
  mb.addOrientedBox(bx, 11.8, hbZ + 1.05, 1.8, 1.8, 0.35, 0, Math.PI * 0.25, brass, TexId.METAL_BRUSHED, 0);

  // Matching lower carved footboard
  const fbZ = bz + hd - 1.0;
  mb.addBeveledBox(bx, 4.2, fbZ, bedW - 2.4, 3.8, 1.5, 0.35, wood, TexId.WOOD_GRAIN, 0);
  mb.addBox(bx, 7.8, fbZ, bedW - 1.8, 0.65, 1.8, woodTrim, TexId.WOOD_GRAIN, 0);
  for (const px of [-7.5, 7.5]) {
    mb.addBox(bx + px, 5.0, fbZ + 0.72, 10.0, 2.1, 0.24, woodDark, TexId.WOOD_GRAIN, 0);
  }

  // Layered plush mattress
  mb.addBeveledBox(bx, 4.5, bz + 0.2, bedW - 3.0, 2.3, bedD - 3.4, 0.55, cream, TexId.FABRIC, 0);

  // Tucked crimson quilt & folded quilted duvet overhang
  mb.addBeveledBox(bx, 5.4, bz + 2.8, bedW - 2.4, 2.2, bedD - 9.2, 0.65, quiltRed, TexId.FABRIC, 0.22);
  // Quilted duvet side overhangs draping softly over the mattress rails
  mb.addBeveledBox(bx - hw + 1.0, 4.0, bz + 2.8, 1.1, 2.8, bedD - 10.0, 0.35, darkenColor(quiltRed, 0.92), TexId.FABRIC, 0.2);
  mb.addBeveledBox(bx + hw - 1.0, 4.0, bz + 2.8, 1.1, 2.8, bedD - 10.0, 0.35, darkenColor(quiltRed, 0.92), TexId.FABRIC, 0.2);
  // Folded cream duvet turn-down cuff
  mb.addBeveledBox(bx, 6.2, bz - 2.2, bedW - 2.6, 1.65, 3.4, 0.55, quiltTrim, TexId.FABRIC, 0.22);
  // Cozy folded knit throw blanket across foot of bed
  mb.addBeveledBox(bx, 6.6, bz + 9.4, bedW - 2.2, 1.3, 4.8, 0.45, throwPlaid, TexId.VELVET_FUR, 0.22);

  // Plump angled pillows propped against headboard
  mb.addOrientedEllipsoid(bx - 6.6, 8.2, bz - 8.6, 3.4, 1.85, 5.4, Math.PI * 0.5, 0.32, 7, 10, cream, TexId.FABRIC, 0.24);
  mb.addOrientedEllipsoid(bx + 6.6, 8.2, bz - 8.6, 3.4, 1.85, 5.4, Math.PI * 0.5, 0.32, 7, 10, cream, TexId.FABRIC, 0.24);
  // Smaller accent cushion in front
  mb.addOrientedEllipsoid(bx, 7.9, bz - 6.0, 2.2, 1.45, 3.8, Math.PI * 0.5, 0.25, 6, 8, rgb(212, 152, 64), TexId.VELVET_FUR, 0.24);

  // Cozy bedside nightstands with glowing warm table lamps
  addNightstandWithLamp(mb, bx - hw - 5.4, bz - hd + 4.4, wood, woodDark, brass, true);
  addNightstandWithLamp(mb, bx + hw + 5.4, bz - hd + 4.4, wood, woodDark, brass, false);
}

export function addOfficeDesk3D(mb: MeshBuilder, ts: number): void {
  const ox = 21.5 * ts;
  const oz = 16.5 * ts;

  const walnut = rgb(118, 72, 38);
  const walnutDark = rgb(82, 48, 24);
  const walnutLight = rgb(144, 92, 50);
  const brass = rgb(216, 176, 74);
  const leatherGreen = rgb(34, 78, 56);
  const leatherOxblood = rgb(112, 38, 36);
  const leatherDark = rgb(78, 24, 24);

  // Soft contact shadow
  mb.addShadowDisc(ox, 0, oz + 4, 26, 22, 0.32);

  // Cozy study area rug underneath desk and chair
  mb.addBox(ox, 0.06, oz + 5.5, 52, 0.22, 42, rgb(48, 76, 60), TexId.FABRIC, 0);
  mb.addBox(ox, 0.14, oz + 5.5, 48, 0.18, 38, rgb(138, 48, 44), TexId.FABRIC, 0);
  mb.addBox(ox, 0.2, oz + 5.5, 43.5, 0.16, 33.5, rgb(206, 178, 128), TexId.FABRIC, 0);

  // Executive timber desk (preserving 3*ts - 4 = 44 wide, 2*ts - 2 = 30 deep footprint)
  const deskW = 3 * ts - 4;
  const deskD = 2 * ts - 2;
  const pedW = 11.2;
  const pedOffset = deskW * 0.5 - pedW * 0.5 - 0.8;

  // Left and right drawer pedestals (outlineScale = 0 on desk carcass)
  for (const side of [-1, 1]) {
    const px = ox + side * pedOffset;
    // Plinth base
    mb.addBox(px, 0.2, oz, pedW + 0.8, 0.9, deskD - 1.4, walnutDark, TexId.WOOD_GRAIN, 0);
    // Pedestal carcass
    mb.addBeveledBox(px, 1.1, oz, pedW, 6.2, deskD - 2.2, 0.3, walnut, TexId.WOOD_GRAIN, 0);
    // 3 paneled drawer fronts facing the chair (+Z) with brass cup pulls
    for (let d = 0; d < 3; d++) {
      const dy = 1.6 + d * 1.85;
      mb.addBox(px, dy, oz + (deskD - 2.2) * 0.5 + 0.12, pedW - 1.6, 1.45, 0.3, walnutDark, TexId.WOOD_GRAIN, 0);
      mb.addBox(px, dy + 0.55, oz + (deskD - 2.2) * 0.5 + 0.4, 2.4, 0.32, 0.35, brass, TexId.METAL_BRUSHED, 0.2);
    }
    // Decorative recessed side panels facing outward
    mb.addBox(px + side * (pedW * 0.5 + 0.08), 2.0, oz, 0.25, 4.4, deskD - 5.4, walnutDark, TexId.WOOD_GRAIN, 0);
  }

  // Back modesty panel (facing -Z) with recessed paneling
  mb.addBox(ox, 1.2, oz - deskD * 0.5 + 1.8, deskW - 2.4, 6.0, 1.4, walnut, TexId.WOOD_GRAIN, 0);
  mb.addBox(ox, 2.0, oz - deskD * 0.5 + 1.05, deskW - 6.0, 4.2, 0.25, walnutDark, TexId.WOOD_GRAIN, 0);

  // Center pencil drawer above kneehole
  mb.addBox(ox, 5.8, oz + 2.5, deskW - pedW * 2 - 2.0, 1.4, deskD - 8.0, walnut, TexId.WOOD_GRAIN, 0);
  mb.addBox(ox, 6.35, oz + 2.5 + (deskD - 8.0) * 0.5 + 0.2, 2.6, 0.3, 0.32, brass, TexId.METAL_BRUSHED, 0.2);

  // Overhanging beveled executive desktop
  mb.addBeveledBox(ox, 7.2, oz, deskW + 1.2, 1.2, deskD + 0.8, 0.45, walnutLight, TexId.WOOD_GRAIN, 0);

  // Inlaid dark green leather writing blotter with gold trim border
  const topY = 8.4;
  mb.addBox(ox, topY, oz + 2.2, 19.6, 0.16, 11.4, brass, TexId.METAL_BRUSHED, 0);
  mb.addBox(ox, topY + 0.08, oz + 2.2, 18.8, 0.16, 10.6, leatherGreen, TexId.FABRIC, 0);

  // Green-shaded brass banker's lamp (left-rear of desk)
  const lampX = ox - 14.5;
  const lampZ = oz - 6.8;
  mb.addCylinder(lampX, topY, lampZ, 2.2, 1.6, 0.65, 10, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(lampX, topY + 0.65, lampZ, 1.1, 0.6, 0.7, 8, brass, TexId.METAL_BRUSHED, 0.22);
  // Curved brass stem
  mb.addSegmentCylinder([lampX, topY + 1.2, lampZ], [lampX + 0.4, topY + 5.2, lampZ - 0.6], 0.34, 0.3, 7, brass, TexId.METAL_BRUSHED, 0.2);
  mb.addSegmentCylinder([lampX + 0.4, topY + 5.2, lampZ - 0.6], [lampX + 1.4, topY + 6.4, lampZ + 0.8], 0.3, 0.28, 7, brass, TexId.METAL_BRUSHED, 0.2);
  // Emerald-green arched banker's shade + warm glowing underside
  mb.addOrientedBox(lampX + 1.6, topY + 6.2, lampZ + 1.2, 5.4, 1.5, 2.8, 0.32, -0.18, rgb(28, 138, 74), TexId.EMISSIVE_GLOW, 0.24);
  mb.addOrientedBox(lampX + 1.6, topY + 5.55, lampZ + 1.2, 4.6, 0.45, 2.1, 0.32, -0.18, rgb(255, 232, 162), TexId.EMISSIVE_GLOW, 0);

  // Open leather-bound ledger on the writing blotter
  const bookX = ox - 1.2;
  const bookZ = oz + 1.8;
  mb.addBox(bookX, topY + 0.22, bookZ, 9.6, 0.28, 6.4, leatherOxblood, TexId.FABRIC, 0.22);
  mb.addOrientedBox(bookX - 2.3, topY + 0.62, bookZ, 4.4, 0.42, 5.8, 0, -0.06, rgb(246, 238, 218), TexId.SOLID, 0.2);
  mb.addOrientedBox(bookX + 2.3, topY + 0.62, bookZ, 4.4, 0.42, 5.8, 0, 0.06, rgb(244, 236, 214), TexId.SOLID, 0.2);
  // Red ribbon bookmark
  mb.addBox(bookX + 0.2, topY + 0.86, bookZ + 1.2, 0.38, 0.08, 4.2, rgb(188, 36, 42), TexId.SOLID, 0);

  // Brass inkwell & white feather quill beside the ledger
  const inkX = ox + 6.4;
  const inkZ = oz - 0.8;
  mb.addCylinder(inkX, topY + 0.22, inkZ, 1.05, 0.9, 1.2, 8, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(inkX, topY + 1.42, inkZ, 0.55, 0.55, 0.35, 8, rgb(24, 28, 38), TexId.SOLID, 0.2);
  // Quill shaft & feather plume
  mb.addSegmentCylinder([inkX, topY + 1.5, inkZ], [inkX + 2.2, topY + 5.2, inkZ - 1.2], 0.14, 0.08, 6, rgb(244, 240, 230), TexId.SOLID, 0.2);
  mb.addOrientedEllipsoid(inkX + 1.65, topY + 4.3, inkZ - 0.9, 1.7, 0.42, 0.18, -0.5, 1.02, 5, 6, rgb(252, 250, 244), TexId.SOLID, 0.22);

  // Stack of 3 leather-bound hardcover books on right side of desk
  const stackX = ox + 14.2;
  const stackZ = oz - 4.2;
  mb.addBeveledBox(stackX, topY, stackZ, 5.8, 1.15, 7.6, 0.15, rgb(138, 42, 44), TexId.FABRIC, 0.22);
  mb.addBeveledBox(stackX - 0.3, topY + 1.15, stackZ + 0.2, 5.2, 1.0, 6.8, 0.15, rgb(42, 64, 102), TexId.FABRIC, 0.22);
  mb.addBeveledBox(stackX + 0.2, topY + 2.15, stackZ - 0.2, 4.6, 0.9, 6.0, 0.15, rgb(44, 88, 58), TexId.FABRIC, 0.22);

  // Tufted leather executive swivel armchair at (ox, 0, oz + 14)
  const chX = ox;
  const chZ = oz + 14.5;
  mb.addShadowDisc(chX, 0, chZ, 6.8, 6.8, 0.26);
  // 5-spoke wooden/brass swivel base
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const fx = chX + Math.cos(ang) * 5.2;
    const fz = chZ + Math.sin(ang) * 5.2;
    mb.addSegmentCylinder([chX, 1.5, chZ], [fx, 0.55, fz], 0.5, 0.38, 6, walnutDark, TexId.WOOD_GRAIN, 0.2);
    mb.addSphere(fx, 0.42, fz, 0.44, 0.42, 0.44, 5, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }
  // Central swivel column
  mb.addCylinder(chX, 1.2, chZ, 0.85, 0.72, 3.4, 8, brass, TexId.METAL_BRUSHED, 0.22);
  // Plump tufted leather seat cushion
  mb.addBeveledBox(chX, 4.4, chZ, 10.6, 2.2, 9.8, 0.65, leatherOxblood, TexId.VELVET_FUR, 0.26);
  // High tufted backrest (facing -Z toward desk, so backrest is at +Z)
  mb.addBeveledBox(chX, 6.2, chZ + 4.2, 10.2, 8.2, 2.2, 0.6, leatherOxblood, TexId.VELVET_FUR, 0.26);
  // Top rolled headrest bolster
  mb.addOrientedEllipsoid(chX, 14.3, chZ + 4.0, 1.25, 1.25, 4.8, Math.PI * 0.5, 0, 6, 8, leatherDark, TexId.VELVET_FUR, 0.24);
  // Subtle leather tufting buttons on backrest face
  for (const bxOff of [-2.8, 0, 2.8]) {
    for (const byOff of [8.6, 11.4]) {
      mb.addSphere(chX + bxOff, byOff, chZ + 3.05, 0.3, 0.3, 0.22, 4, 6, leatherDark, TexId.SOLID, 0);
    }
  }
  // Padded wooden-post armrests
  for (const sx of [-1, 1]) {
    const ax = chX + sx * 5.0;
    mb.addCylinder(ax, 6.4, chZ - 2.6, 0.42, 0.42, 3.0, 6, walnutDark, TexId.WOOD_GRAIN, 0.2);
    mb.addBeveledBox(ax, 9.2, chZ + 0.6, 1.5, 1.1, 8.2, 0.35, leatherDark, TexId.VELVET_FUR, 0.24);
  }
}
