import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';

/**
 * Plush tufted velvet/linen sofa with sculpted rolled arms, button-tufted backrest,
 * contoured seat cushions, piped seams, cozy throw pillows, and turned wooden legs.
 */
export function addTuftedCouch3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  w: number,
  d: number,
  facing: 'north' | 'south' | 'east',
  fabricColor: Color4,
  pillowColor: Color4
): void {
  mb.addShadowDisc(cx, 0, cz, w * 0.54, d * 0.54, 0.32);

  // Local couch coordinate space:
  //   u = along couch length (span), v = front (+v) to back (-v)
  //   facing === 'east'  => front is +X, length is Z (span = d, depth = w)
  //   facing === 'south' => front is +Z, length is X (span = w, depth = d)
  //   facing === 'north' => front is -Z, length is X (span = w, depth = d)
  const isEast = facing === 'east';
  const isNorth = facing === 'north';
  const span = isEast ? d : w;
  const depth = isEast ? w : d;

  const toWorld = (u: number, v: number): [number, number] => {
    if (isEast) return [cx + v, cz + u];
    if (isNorth) return [cx - u, cz - v];
    return [cx + u, cz + v];
  };

  const addLocalBox = (
    u: number,
    baseY: number,
    v: number,
    su: number,
    h: number,
    sv: number,
    color: Color4,
    texId: number,
    outlineScale: number
  ): void => {
    const [wx, wz] = toWorld(u, v);
    const bw = isEast ? sv : su;
    const bd = isEast ? su : sv;
    mb.addBox(wx, baseY, wz, bw, h, bd, color, texId, outlineScale);
  };

  const addLocalBeveledBox = (
    u: number,
    baseY: number,
    v: number,
    su: number,
    h: number,
    sv: number,
    bevel: number,
    color: Color4,
    texId: number,
    outlineScale: number
  ): void => {
    const [wx, wz] = toWorld(u, v);
    const bw = isEast ? sv : su;
    const bd = isEast ? su : sv;
    mb.addBeveledBox(wx, baseY, wz, bw, h, bd, bevel, color, texId, outlineScale);
  };

  const darkFabric = darkenColor(fabricColor, 0.84);
  const deepFabric = darkenColor(fabricColor, 0.72);
  const lightFabric = lightenColor(fabricColor, 0.06);
  const pipingColor = darkenColor(fabricColor, 0.76);
  const woodOak = rgb(94, 56, 30);
  const brass = rgb(212, 172, 74);

  const armThick = Math.min(3.4, span * 0.14);
  const innerSpan = Math.max(8, span - armThick * 2);
  const backThick = depth * 0.28;
  const backV = -depth * 0.5 + backThick * 0.5;
  const seatDepth = depth - backThick * 0.85;
  const seatV = depth * 0.5 - seatDepth * 0.5;

  // 1. Turned Wooden Legs with Brass Ferrules & Carved Oak Base Apron
  const legU = span * 0.44;
  const legV = depth * 0.40;
  for (const su of [-1, 1] as const) {
    for (const sv of [-1, 1] as const) {
      const [lx, lz] = toWorld(su * legU, sv * legV);
      mb.addCylinder(lx, 0, lz, 0.48, 0.56, 0.35, 7, brass, TexId.METAL_BRUSHED, 0.22);
      mb.addCylinder(lx, 0.32, lz, 0.56, 0.88, 1.25, 7, woodOak, TexId.WOOD_GRAIN, 0.24);
    }
  }
  // Recessed oak base rail
  addLocalBeveledBox(0, 1.35, 0, span - 0.8, 1.25, depth - 0.8, 0.25, woodOak, TexId.WOOD_GRAIN, 0.24);

  // 2. Upholstered Lower Deck & Front Piped Seam
  addLocalBeveledBox(0, 2.35, 0.2, span - 0.4, 1.55, depth - 0.5, 0.3, darkFabric, TexId.FABRIC, 0.26);
  // Subtle piping trim along bottom front of deck
  addLocalBox(0, 2.45, depth * 0.5 - 0.22, span - 1.2, 0.28, 0.35, pipingColor, TexId.FABRIC, 0.22);

  // 3. Contoured Seat Cushions (2 or 3 cushions depending on span) with Piped Seams
  const cushionCount = span >= 30 ? 3 : 2;
  const gap = 0.45;
  const cushionW = (innerSpan - gap * (cushionCount - 1)) / cushionCount;
  for (let i = 0; i < cushionCount; i++) {
    const cu = -innerSpan * 0.5 + cushionW * 0.5 + i * (cushionW + gap);
    // Main plush seat cushion
    addLocalBeveledBox(cu, 3.7, seatV + 0.2, cushionW, 2.25, seatDepth - 0.3, 0.65, fabricColor, TexId.FABRIC, 0.26);
    // Gentle domed crown on top of cushion
    addLocalBeveledBox(cu, 5.55, seatV + 0.1, cushionW - 1.1, 0.55, seatDepth - 1.5, 0.25, lightFabric, TexId.FABRIC, 0.22);
    // Front top piped welt
    addLocalBox(cu, 5.45, depth * 0.5 - 0.12, cushionW - 0.4, 0.24, 0.32, pipingColor, TexId.FABRIC, 0.22);
  }

  // 4. Button-Tufted Backrest with Curved Top Rail & Recessed Buttons
  // Rear structural shell
  addLocalBeveledBox(0, 3.8, backV - 0.25, span - 0.6, 8.6, backThick, 0.85, darkFabric, TexId.FABRIC, 0.28);
  // Plush tufted backrest bolsters per cushion bay
  for (let i = 0; i < cushionCount; i++) {
    const bu = -innerSpan * 0.5 + cushionW * 0.5 + i * (cushionW + gap);
    addLocalBeveledBox(bu, 5.7, backV + backThick * 0.36, cushionW - 0.2, 6.2, backThick * 0.52, 0.65, fabricColor, TexId.FABRIC, 0.26);
  }
  // Curved top crest rail
  const [crStartX, crStartZ] = toWorld(-span * 0.47, backV - 0.1);
  const [crEndX, crEndZ] = toWorld(span * 0.47, backV - 0.1);
  mb.addSegmentCylinder([crStartX, 12.15, crStartZ], [crEndX, 12.15, crEndZ], 1.15, 1.15, 8, lightFabric, TexId.FABRIC, 0.26);

  // Recessed button tufts (2 rows along the backrest front face)
  const tuftCols = cushionCount * 2;
  const tuftV = backV + backThick * 0.64;
  for (let row = 0; row < 2; row++) {
    const ty = row === 0 ? 7.6 : 10.1;
    const cols = row === 0 ? tuftCols : tuftCols - 1;
    for (let c = 0; c < cols; c++) {
      const tu = -innerSpan * 0.4 + (cols > 1 ? (c / (cols - 1)) * (innerSpan * 0.8) : 0);
      const [bx, bz] = toWorld(tu, tuftV);
      // Dark shadow dimple
      mb.addSphere(bx, ty, bz, 0.42, 0.42, 0.42, 4, 6, deepFabric, TexId.FABRIC, 0);
      // Fabric button in center of dimple
      const [btnX, btnZ] = toWorld(tu, tuftV + 0.15);
      mb.addSphere(btnX, ty, btnZ, 0.26, 0.26, 0.26, 4, 6, lightenColor(fabricColor, 0.08), TexId.FABRIC, 0.22);
    }
  }

  // 5. Sculpted Chesterfield Rolled Arms (Base + Full-Depth Roll + Front Scroll Rosette)
  for (const side of [-1, 1] as const) {
    const au = side * (span * 0.5 - armThick * 0.5);
    // Lower arm wall
    addLocalBeveledBox(au, 3.6, 0.15, armThick * 0.88, 4.2, depth - 0.8, 0.45, darkFabric, TexId.FABRIC, 0.26);
    // Full-depth sculpted rolled arm cylinder
    const [rBackX, rBackZ] = toWorld(au + side * 0.18, -depth * 0.46);
    const [rFrontX, rFrontZ] = toWorld(au + side * 0.18, depth * 0.46);
    mb.addSegmentCylinder([rBackX, 7.9, rBackZ], [rFrontX, 7.9, rFrontZ], armThick * 0.58, armThick * 0.62, 10, fabricColor, TexId.FABRIC, 0.26);
    // Decorative front scroll rosette button
    const [capX, capZ] = toWorld(au + side * 0.18, depth * 0.48);
    mb.addSphere(capX, 7.9, capZ, 0.52, 0.52, 0.52, 4, 6, pipingColor, TexId.FABRIC, 0.22);
  }

  // 6. Cozy Throw Pillows tucked into Inner Corners
  const baseYaw = isEast ? 0 : isNorth ? -Math.PI * 0.5 : Math.PI * 0.5;
  const pV = backV + backThick * 0.88;
  for (const side of [-1, 1] as const) {
    const pu = side * (innerSpan * 0.36);
    const [px, pz] = toWorld(pu, pV);
    const pColor = side === -1 ? pillowColor : lightenColor(pillowColor, 0.06);
    mb.addOrientedEllipsoid(px, 7.6, pz, 1.45, 2.35, 2.65, baseYaw + side * 0.38, -0.18, 6, 8, pColor, TexId.VELVET_FUR, 0.24);
  }

  // 7. Folded Cozy Throw Blanket draped over one arm
  const throwU = innerSpan * 0.5 + armThick * 0.45;
  const throwColor = rgb(214, 186, 134);
  const throwStripe = rgb(176, 44, 48);
  addLocalBeveledBox(throwU, 8.85, 0.4, armThick * 1.15, 0.55, depth * 0.44, 0.2, throwColor, TexId.FABRIC, 0.24);
  addLocalBeveledBox(throwU + armThick * 0.52, 5.3, 0.4, 0.48, 3.8, depth * 0.42, 0.16, throwColor, TexId.FABRIC, 0.24);
  addLocalBox(throwU + armThick * 0.58, 5.7, 0.4, 0.42, 0.48, depth * 0.42, throwStripe, TexId.FABRIC, 0.22);
}
