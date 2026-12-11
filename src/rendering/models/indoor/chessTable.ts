import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, darkenColor, lightenColor, rgb } from '../meshBuilder';

/**
 * Helper to draw a sculpted 3D chess piece with lean 6-segment geometry.
 */
function addChessPiece(
  mb: MeshBuilder,
  x: number,
  baseY: number,
  z: number,
  kind: 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn',
  color: Color4,
  facingZ: number
): void {
  const outline = 0.22;
  const trim = lightenColor(color, 0.08);

  if (kind === 'pawn') {
    mb.addCylinder(x, baseY, z, 0.56, 0.42, 0.32, 6, color, TexId.SOLID, outline);
    mb.addCylinder(x, baseY + 0.32, z, 0.34, 0.18, 0.85, 6, color, TexId.SOLID, outline);
    mb.addSphere(x, baseY + 1.38, z, 0.34, 0.36, 0.34, 4, 6, trim, TexId.SOLID, outline);
    return;
  }

  // Taller base for major pieces
  mb.addCylinder(x, baseY, z, 0.64, 0.46, 0.38, 6, color, TexId.SOLID, outline);

  if (kind === 'rook') {
    mb.addCylinder(x, baseY + 0.38, z, 0.4, 0.34, 1.25, 6, color, TexId.SOLID, outline);
    mb.addCylinder(x, baseY + 1.63, z, 0.46, 0.48, 0.36, 6, trim, TexId.SOLID, outline);
    // 4 tiny battlements
    for (const [dx, dz] of [[-0.28, 0], [0.28, 0], [0, -0.28], [0, 0.28]]) {
      mb.addBox(x + dx, baseY + 1.98, z + dz, 0.22, 0.26, 0.22, trim, TexId.SOLID, 0.18);
    }
    return;
  }

  if (kind === 'knight') {
    mb.addSegmentCylinder([x, baseY + 0.38, z], [x, baseY + 1.55, z + facingZ * 0.18], 0.38, 0.28, 6, color, TexId.SOLID, outline);
    // Horse head / snout facing forward
    mb.addOrientedBox(x, baseY + 1.72, z + facingZ * 0.32, 0.42, 0.54, 0.78, 0, facingZ * 0.38, trim, TexId.SOLID, outline);
    // Small ears
    mb.addCone(x - 0.12, baseY + 2.0, z + facingZ * 0.05, 0.11, 0.3, 5, trim, TexId.SOLID, 0.18);
    mb.addCone(x + 0.12, baseY + 2.0, z + facingZ * 0.05, 0.11, 0.3, 5, trim, TexId.SOLID, 0.18);
    return;
  }

  if (kind === 'bishop') {
    mb.addCylinder(x, baseY + 0.38, z, 0.38, 0.22, 1.32, 6, color, TexId.SOLID, outline);
    mb.addSphere(x, baseY + 1.98, z, 0.34, 0.52, 0.34, 4, 6, trim, TexId.SOLID, outline);
    mb.addSphere(x, baseY + 2.54, z, 0.14, 0.14, 0.14, 4, 5, trim, TexId.SOLID, 0.18);
    return;
  }

  if (kind === 'queen') {
    mb.addCylinder(x, baseY + 0.38, z, 0.42, 0.24, 1.55, 6, color, TexId.SOLID, outline);
    mb.addCylinder(x, baseY + 1.93, z, 0.28, 0.48, 0.45, 6, trim, TexId.SOLID, outline);
    mb.addSphere(x, baseY + 2.54, z, 0.26, 0.26, 0.26, 4, 6, trim, TexId.SOLID, outline);
    return;
  }

  // King with crown & cross finial
  mb.addCylinder(x, baseY + 0.38, z, 0.44, 0.26, 1.72, 6, color, TexId.SOLID, outline);
  mb.addCylinder(x, baseY + 2.1, z, 0.32, 0.46, 0.4, 6, trim, TexId.SOLID, outline);
  // Cross finial
  mb.addBox(x, baseY + 2.5, z, 0.16, 0.56, 0.16, trim, TexId.SOLID, 0.18);
  mb.addBox(x, baseY + 2.74, z, 0.46, 0.15, 0.15, trim, TexId.SOLID, 0.18);
}

/**
 * Helper to draw a cozy turned-leg chess stool flanking the table.
 */
function addChessStool(
  mb: MeshBuilder,
  x: number,
  z: number,
  wood: Color4,
  woodDark: Color4,
  velvet: Color4
): void {
  // 4 splayed turned legs resting cleanly on the rug
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      mb.addSegmentCylinder(
        [x + sx * 2.5, 0.24, z + sz * 2.5],
        [x + sx * 1.9, 4.2, z + sz * 1.9],
        0.34,
        0.42,
        6,
        woodDark,
        TexId.WOOD_GRAIN,
        0.2
      );
    }
  }
  // Wooden seat rim
  mb.addCylinder(x, 4.0, z, 3.3, 3.4, 0.75, 10, wood, TexId.WOOD_GRAIN, 0.22);
  // Plump velvet cushion
  mb.addCylinder(x, 4.75, z, 3.2, 2.9, 0.9, 10, velvet, TexId.VELVET_FUR, 0.24);
}

export function addChessTable3D(mb: MeshBuilder, ts: number): void {
  const cx = 9 * ts;
  const cz = 17.5 * ts;

  const wood = rgb(124, 74, 38);
  const woodDark = rgb(86, 48, 22);
  const woodTrim = rgb(154, 96, 50);
  const brass = rgb(218, 178, 76);
  const ivoryPiece = rgb(246, 232, 184);
  const ebonyPiece = rgb(58, 62, 74);

  // Clean woven bordered area rug matching bedroom/office (replaces clipping shadow discs)
  mb.addBox(cx, 0.04, cz, 38.0, 0.16, 22.0, rgb(136, 48, 46), TexId.FABRIC, 0);
  mb.addBox(cx, 0.12, cz, 34.8, 0.14, 18.8, rgb(48, 78, 60), TexId.FABRIC, 0);
  mb.addBox(cx, 0.18, cz, 31.2, 0.12, 15.2, rgb(214, 192, 148), TexId.FABRIC, 0);

  // 4 carved splayed claw feet on the pedestal base
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const fx = cx + Math.cos(ang) * 5.6;
    const fz = cz + Math.sin(ang) * 4.8;
    mb.addSegmentCylinder([cx, 1.5, cz], [fx, 0.45, fz], 0.9, 0.55, 6, woodDark, TexId.WOOD_GRAIN, 0.22);
    mb.addSphere(fx, 0.45, fz, 0.62, 0.48, 0.62, 4, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Turned pedestal column (lower bulb, narrow waist, upper collar)
  mb.addCylinder(cx, 0.8, cz, 2.6, 1.8, 1.2, 10, woodDark, TexId.WOOD_GRAIN, 0.22);
  mb.addSphere(cx, 2.7, cz, 2.15, 1.25, 2.15, 6, 10, wood, TexId.WOOD_GRAIN, 0.22);
  mb.addCylinder(cx, 3.6, cz, 1.35, 1.75, 2.2, 10, wood, TexId.WOOD_GRAIN, 0.22);
  mb.addCylinder(cx, 5.4, cz, 2.4, 3.2, 0.6, 10, woodDark, TexId.WOOD_GRAIN, 0.22);

  // Carved beveled tabletop apron & molded rim (preserving 22 x 16 footprint)
  mb.addBeveledBox(cx, 5.8, cz, 22.0, 1.3, 16.4, 0.45, wood, TexId.WOOD_GRAIN, 0.24);
  // Subtle brass inlay border framing the chessboard
  mb.addBox(cx, 7.02, cz, 14.4, 0.18, 14.4, brass, TexId.METAL_BRUSHED, 0.2);
  // Inlaid chessboard surface
  mb.addBox(cx, 7.12, cz, 13.6, 0.24, 13.6, rgb(245, 236, 212), TexId.CHESSBOARD, 0.2);
  // Side wooden tray rails left & right of board
  mb.addBox(cx - 8.8, 7.1, cz, 2.4, 0.22, 13.6, darkenColor(woodTrim, 0.92), TexId.WOOD_GRAIN, 0.2);
  mb.addBox(cx + 8.8, 7.1, cz, 2.4, 0.22, 13.6, darkenColor(woodTrim, 0.92), TexId.WOOD_GRAIN, 0.2);

  // Distinct sculpted 3D chess pieces in a lively mid-game arrangement
  // Board spans [-6.8, +6.8] in X and Z (8 squares, cell = 1.7)
  const boardY = 7.36;
  const sq = (col: number, row: number): [number, number] => [
    cx + (col - 3.5) * 1.65,
    cz + (row - 3.5) * 1.65,
  ];

  // Ivory (North side, facing +Z)
  const ivoryLayout: Array<[number, number, 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn']> = [
    [4, 0, 'king'],
    [3, 1, 'queen'],
    [0, 0, 'rook'],
    [7, 0, 'rook'],
    [2, 1, 'bishop'],
    [5, 2, 'knight'],
    [1, 2, 'pawn'],
    [4, 3, 'pawn'],
  ];
  for (const [col, row, kind] of ivoryLayout) {
    const [px, pz] = sq(col, row);
    addChessPiece(mb, px, boardY, pz, kind, ivoryPiece, 1);
  }

  // Ebony (South side, facing -Z)
  const ebonyLayout: Array<[number, number, 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn']> = [
    [4, 7, 'king'],
    [3, 6, 'queen'],
    [0, 7, 'rook'],
    [7, 7, 'rook'],
    [5, 6, 'bishop'],
    [2, 5, 'knight'],
    [6, 5, 'pawn'],
    [3, 4, 'pawn'],
  ];
  for (const [col, row, kind] of ebonyLayout) {
    const [px, pz] = sq(col, row);
    addChessPiece(mb, px, boardY, pz, kind, ebonyPiece, -1);
  }

  // Flanking cozy velvet stools on left and right of the table
  addChessStool(mb, cx - 14.2, cz, wood, woodDark, rgb(148, 42, 46));
  addChessStool(mb, cx + 14.2, cz, wood, woodDark, rgb(42, 86, 64));
}
