import { GameState } from '../../../world/gameState';
import { LevelId } from '../../../world/levels/types';
import { TileMap, TileType } from '../../../world/tilemap';
import { INDOOR_WALL_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export type WallOverrideKind =
  | 'door-left'
  | 'door-right'
  | 'window-south'
  | 'window-north'
  | 'window-north-transparent';

export interface IndoorWallOptions {
  wallHeight?: number;
  wallOverrides?: Map<string, WallOverrideKind>;
  /** Floor coordinates that act as doorway openings and should have a 3D frame + upper header built above them. */
  openableDoorCoords?: ReadonlyArray<readonly [number, number]>;
  /** Optional floor rectangle (e.g. descending stairwell opening) where flat y=0 floor tiles are omitted. */
  skipFloorRect?: { minCol: number; maxCol: number; minRow: number; maxRow: number };
  /** Outer border wall/door coordinates blackened by rocket impacts ("levelId:col,row"). */
  blackenedKeys?: ReadonlySet<string>;
  /** Currently squishing/fading interior walls ("col,row" -> floor tile replacement). */
  destroyingWalls?: ReadonlyMap<string, TileType>;
  levelId?: LevelId;
}

export function tileKey(col: number, row: number): string {
  return `${col},${row}`;
}

export function addStandardWallTile3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  ts: number,
  wallHeight: number,
  trimAdjacentWidth = 0,
  hasWallX = false,
  hasWallZ = false,
  blackened = false
): void {
  const wainscotH = 10.6;
  const trimW = hasWallX
    ? Math.max(4, ts - trimAdjacentWidth)
    : Math.max(4, ts + 0.3 - trimAdjacentWidth);
  const trimDBase = hasWallZ ? ts : ts + 0.35;
  const trimDRail = hasWallZ ? ts : ts + 0.45;
  const crownW = hasWallX ? trimW : trimW + 0.1;

  if (blackened) {
    mb.addBox(cx, 0, cz, ts + 0.1, wallHeight, ts + 0.1, rgb(18, 18, 22), TexId.SOLID, 0);
    return;
  }

  // 1. Crisp dark walnut baseboard plinth + quarter-round top cap (y = 0..2.05)
  mb.addBox(cx, 0, cz, trimW, 1.65, trimDBase, rgb(102, 64, 36), TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, 1.65, cz, hasWallX ? trimW : trimW - 0.12, 0.4, hasWallZ ? ts : ts + 0.2, rgb(124, 80, 46), TexId.WOOD_GRAIN, 0);

  // 2. Cream raised-panel wainscoting tier (y = 2.05..10.4)
  mb.addBox(cx, 2.05, cz, ts, wainscotH - 2.25, ts, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0);
  // Recessed panel shadow frames & raised beveled panel reliefs on open faces
  if (!hasWallZ) {
    mb.addBox(cx, 2.85, cz, ts * 0.76, 6.7, ts + 0.14, rgb(206, 196, 180), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(cx, 3.2, cz, ts * 0.66, 6.0, ts + 0.3, 0.16, rgb(242, 236, 224), TexId.SOLID, 0);
  }
  if (!hasWallX) {
    mb.addBox(cx, 2.85, cz, ts + 0.14, 6.7, ts * 0.76, rgb(206, 196, 180), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(cx, 3.2, cz, ts + 0.3, 6.0, ts * 0.66, 0.16, rgb(242, 236, 224), TexId.SOLID, 0);
  }

  // 3. Beveled projecting oak dado chair-rail molding (y = 10.4..11.8)
  mb.addBeveledBox(cx, 10.4, cz, trimW, 1.4, trimDRail, 0.22, rgb(146, 98, 56), TexId.WOOD_GRAIN, 0);

  // 4. Two stacked 1:1 unstretched Nordic wallpaper tiers (y = 11.8..wallHeight - 2.0)
  const midStart = 11.8;
  const midTop = wallHeight - 2.0;
  const midHeight = Math.max(4, midTop - midStart);
  const lowerTierH = midHeight * 0.5;
  const upperTierH = midHeight - lowerTierH;
  mb.addBox(cx, midStart, cz, ts, lowerTierH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0);
  mb.addBox(cx, midStart + lowerTierH, cz, ts, upperTierH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0);

  // 5. Stepped routed walnut ceiling crown molding (y = wallHeight - 2.0..wallHeight)
  mb.addBox(cx, midTop, cz, crownW, 0.6, hasWallZ ? ts : ts + 0.25, rgb(116, 76, 46), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, midTop + 0.55, cz, crownW, 1.45, trimDRail, 0.32, rgb(92, 60, 38), TexId.WOOD_GRAIN, 0);
}

export function addWindowWallTile3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  ts: number,
  wallHeight: number,
  kind: 'window-south' | 'window-north' | 'window-north-transparent',
  blackened = false
): void {
  const sillY = 7.4;
  const headerY = 25.4;
  const soot = rgb(20, 20, 26);

  // Lower wall below the window (baseboard + wainscoting + apron trim + beveled oak window sill)
  mb.addBox(cx, 0, cz, ts + 0.25, 1.65, ts + 0.3, blackened ? soot : rgb(102, 64, 36), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, 1.65, cz, ts, sillY - 1.65, ts, blackened ? soot : rgb(228, 220, 206), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);
  mb.addBox(cx, sillY - 0.85, cz, ts - 0.4, 0.85, ts + 0.55, blackened ? soot : rgb(116, 74, 42), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, sillY, cz, ts + 0.3, 1.25, ts + 1.5, 0.28, blackened ? soot : rgb(138, 92, 52), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);

  // Upper wall lintel above the window + stepped crown molding
  mb.addBox(cx, headerY, cz, ts, wallHeight - headerY - 2.0, ts, blackened ? soot : rgb(236, 226, 208), blackened ? TexId.SOLID : TexId.INTERIOR_WALL, 0);
  mb.addBox(cx, wallHeight - 2.0, cz, ts + 0.15, 0.6, ts + 0.25, blackened ? soot : rgb(116, 76, 46), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, wallHeight - 1.45, cz, ts + 0.25, 1.45, ts + 0.45, 0.32, blackened ? soot : rgb(92, 60, 38), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0);

  // Recessed multi-pane wooden window casing, outer jambs, top header, and 4-pane muntin grid
  const openY = sillY + 1.25;
  const openH = headerY - openY;
  const casingColor = blackened ? soot : rgb(110, 70, 40);
  const sashColor = blackened ? soot : rgb(134, 88, 50);
  const frameTex = blackened ? TexId.SOLID : TexId.WOOD_GRAIN;

  // Outer casing jambs & header casing
  mb.addBox(cx - ts * 0.44, openY, cz, 1.8, openH, ts * 0.58, casingColor, frameTex, 0);
  mb.addBox(cx + ts * 0.44, openY, cz, 1.8, openH, ts * 0.58, casingColor, frameTex, 0);
  mb.addBeveledBox(cx, headerY - 1.0, cz, ts, 1.1, ts * 0.64, 0.18, casingColor, frameTex, 0);

  // Inner recessed sash rails & cross muntins (vertical center mullion + horizontal transom bar)
  mb.addBox(cx, openY + openH * 0.52, cz, ts - 2.4, 0.9, 3.2, sashColor, frameTex, 0);
  mb.addBox(cx, openY, cz, 0.85, openH - 0.8, 3.0, sashColor, frameTex, 0);

  if (kind !== 'window-north-transparent') {
    // Warm frosted casement window pane recessed behind muntins (or charred dark glass when blackened)
    mb.addBox(cx, openY, cz, ts - 2.8, openH - 0.8, 1.8, blackened ? rgb(28, 28, 34) : rgb(252, 232, 158), blackened ? TexId.SOLID : TexId.WINDOW_GLOW, 0);
  }
}

export function addDoorWallLintelTile3D(
  mb: MeshBuilder,
  col: number,
  row: number,
  ts: number,
  wallHeight: number,
  side: 'door-left' | 'door-right',
  blackened = false
): void {
  const cx = col * ts + ts * 0.5;
  const cz = row * ts + ts * 0.5;
  const doorHeight = 24.4;
  const soot = rgb(20, 20, 26);

  // Floor threshold beneath the door leaf so there is never a black gap when close to the doorway
  mb.addQuad(
    [col * ts, 0, (row + 1) * ts],
    [(col + 1) * ts, 0, (row + 1) * ts],
    [(col + 1) * ts, 0, row * ts],
    [col * ts, 0, row * ts],
    [0, 1, 0],
    rgb(142, 98, 58),
    TexId.WOOD_GRAIN,
    0
  );

  // Molded outer door casing jamb + stepped inner stop + carved oak architrave header bar
  const jambX = side === 'door-left' ? col * ts + 1.1 : (col + 1) * ts - 1.1;
  const stopX = side === 'door-left' ? col * ts + 2.0 : (col + 1) * ts - 2.0;
  const woodColor = blackened ? soot : rgb(104, 66, 36);
  const trimColor = blackened ? soot : rgb(124, 80, 44);
  const woodTex = blackened ? TexId.SOLID : TexId.WOOD_GRAIN;
  mb.addBox(jambX, 0, cz, 2.2, doorHeight, ts * 0.92, woodColor, woodTex, 0);
  mb.addBox(stopX, 0, cz, 0.55, doorHeight, ts * 0.55, trimColor, woodTex, 0);
  mb.addBeveledBox(cx, doorHeight, cz, ts, 1.5, ts + 0.6, 0.25, woodColor, woodTex, 0);

  // Upper wall lintel (y = doorHeight + 1.5 .. wallHeight - 2.0) + crown molding
  const lintelY = doorHeight + 1.5;
  const lintelH = Math.max(1.5, wallHeight - 2.0 - lintelY);
  mb.addBox(cx, lintelY, cz, ts, lintelH, ts, blackened ? soot : rgb(236, 226, 208), blackened ? TexId.SOLID : TexId.INTERIOR_WALL, 0);
  mb.addBox(cx, wallHeight - 2.0, cz, ts + 0.15, 0.6, ts + 0.25, blackened ? soot : rgb(116, 76, 46), woodTex, 0);
  mb.addBeveledBox(cx, wallHeight - 1.45, cz, ts + 0.2, 1.45, ts + 0.45, 0.32, blackened ? soot : rgb(92, 60, 38), woodTex, 0);
}

/**
 * Builds the 3D recessed jambs, molded lintel architrave, and upper wall header
 * above an openable floor doorway tile (making room in the wall for the 24-unit-tall door).
 */
export function addDoorwayFrameAndHeader3D(
  mb: MeshBuilder,
  col: number,
  row: number,
  ts: number,
  wallHeight = INDOOR_WALL_HEIGHT
): void {
  const cx = col * ts + ts * 0.5;
  const cz = row * ts + ts * 0.5;
  const doorHeight = 24.4;

  // Left & right molded oak casing jambs + plinth blocks flanking the doorway opening
  mb.addBox(col * ts + 0.9, 0, cz, 1.8, doorHeight, ts * 0.94, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
  mb.addBox((col + 1) * ts - 0.9, 0, cz, 1.8, doorHeight, ts * 0.94, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
  mb.addBox(col * ts + 0.9, 0, cz, 2.05, 2.1, ts + 0.25, rgb(88, 54, 30), TexId.WOOD_GRAIN, 0);
  mb.addBox((col + 1) * ts - 0.9, 0, cz, 2.05, 2.1, ts + 0.25, rgb(88, 54, 30), TexId.WOOD_GRAIN, 0);

  // Molded header architrave beam above the door leaf
  mb.addBeveledBox(cx, doorHeight, cz, ts + 0.2, 1.5, ts + 0.6, 0.25, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);

  // Upper wallpapered wall header connecting cleanly to adjacent 2-tile-high walls
  const lintelY = doorHeight + 1.5;
  const lintelH = Math.max(1.5, wallHeight - 2.0 - lintelY);
  mb.addBox(cx, lintelY, cz, ts, lintelH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0);
  mb.addBox(cx, wallHeight - 2.0, cz, ts + 0.15, 0.6, ts + 0.25, rgb(116, 76, 46), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(cx, wallHeight - 1.45, cz, ts + 0.2, 1.45, ts + 0.45, 0.32, rgb(92, 60, 38), TexId.WOOD_GRAIN, 0);
}

export function addLockedDoubleDoor3D(
  mb: MeshBuilder,
  cx: number,
  cz: number,
  ts: number,
  blackened = false
): void {
  const leafW = ts - 2.6;
  const leafH = 24.0;
  const soot = rgb(20, 20, 26);
  const woodTex = blackened ? TexId.SOLID : TexId.WOOD_GRAIN;
  for (const offsetX of [-ts * 0.5 + 0.9, ts * 0.5 - 0.9]) {
    const lx = cx + offsetX;
    // Tall paneled door slab recessed cleanly inside the 2-tile doorway
    mb.addBeveledBox(lx, 0, cz, leafW, leafH, 3.6, 0.35, blackened ? soot : rgb(124, 68, 34), woodTex, 0);
    // Recessed shadow frames + raised beveled lower and upper door panels on both faces
    mb.addBox(lx, 2.2, cz, leafW * 0.74, 7.6, 4.0, blackened ? rgb(24, 24, 30) : rgb(98, 52, 26), woodTex, 0);
    mb.addBeveledBox(lx, 2.55, cz, leafW * 0.62, 6.9, 4.35, 0.16, blackened ? rgb(32, 32, 38) : rgb(148, 88, 48), woodTex, 0);
    mb.addBox(lx, 12.0, cz, leafW * 0.74, 9.6, 4.0, blackened ? rgb(24, 24, 30) : rgb(98, 52, 26), woodTex, 0);
    mb.addBeveledBox(lx, 12.35, cz, leafW * 0.62, 8.9, 4.35, 0.16, blackened ? rgb(32, 32, 38) : rgb(148, 88, 48), woodTex, 0);
  }
  // Brass escutcheon plates & lever handles on both sides
  const brass = blackened ? rgb(48, 48, 54) : rgb(228, 188, 68);
  const brassTex = blackened ? TexId.SOLID : TexId.METAL_BRUSHED;
  for (const dz of [-2.0, 2.0]) {
    const dir = dz > 0 ? 1 : -1;
    for (const side of [-1, 1] as const) {
      const hx = cx + side * 2.2;
      mb.addBox(hx, 9.8, cz + dz, 0.95, 2.8, 0.35, brass, brassTex, 0.18);
      mb.addSegmentCylinder([hx, 11.2, cz + dz], [hx, 11.2, cz + dz + dir * 0.85], 0.28, 0.28, 6, brass, brassTex, 0.18);
      mb.addSegmentCylinder([hx, 11.2, cz + dz + dir * 0.8], [hx + side * 1.55, 11.15, cz + dz + dir * 0.8], 0.24, 0.2, 6, brass, brassTex, 0.18);
    }
  }
}

export function addCeilingChandelier3D(mb: MeshBuilder, cx: number, cz: number, ceilingY = INDOOR_WALL_HEIGHT): void {
  const brass = rgb(218, 178, 72);
  const brightBrass = rgb(236, 198, 92);
  const darkIron = rgb(46, 44, 52);
  const waxCream = rgb(246, 238, 214);
  const amberGlow = rgb(255, 224, 138);

  // 1. Ornate stepped ceiling rose medallion (brass + dark iron collar)
  mb.addCylinder(cx, ceilingY - 0.55, cz, 2.55, 2.25, 0.55, 10, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, ceilingY - 1.05, cz, 1.7, 1.15, 0.55, 10, darkIron, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, ceilingY - 1.45, cz, 0.85, 0.55, 0.45, 8, brightBrass, TexId.METAL_BRUSHED, 0.20);

  // 2. Central wrought-iron chain/rod with decorative brass beads
  mb.addCylinder(cx, ceilingY - 4.8, cz, 0.28, 0.28, 3.45, 8, darkIron, TexId.METAL_BRUSHED, 0.20);
  for (let b = 0; b < 3; b++) {
    const by = ceilingY - 1.95 - b * 0.85;
    mb.addSphere(cx, by, cz, 0.46, 0.36, 0.46, 5, 6, brass, TexId.METAL_BRUSHED, 0.20);
  }

  // 3. Turned central baluster hub & finial drop
  mb.addCylinder(cx, ceilingY - 5.25, cz, 1.15, 0.65, 0.75, 10, brass, TexId.METAL_BRUSHED, 0.22);
  mb.addCylinder(cx, ceilingY - 5.75, cz, 0.65, 0.95, 0.55, 10, darkIron, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(cx, ceilingY - 6.1, cz, 0.55, 0.65, 0.55, 5, 8, brightBrass, TexId.METAL_BRUSHED, 0.22);

  // 4. Concentric wrought-iron & brass wheel rings
  mb.addTorus(cx, ceilingY - 4.75, cz, 3.35, 0.26, 14, 6, 'y', darkIron, TexId.METAL_BRUSHED, 0.22);
  mb.addTorus(cx, ceilingY - 4.75, cz, 2.75, 0.16, 14, 6, 'y', brass, TexId.METAL_BRUSHED, 0.20);

  // 5. Six scrolled curved wrought-iron arms with bobeche drip cups, candle sleeves & warm amber frosted globes
  const armCount = 6;
  for (let i = 0; i < armCount; i++) {
    const ang = (i * Math.PI * 2) / armCount;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    const p0: [number, number, number] = [cx + ca * 0.75, ceilingY - 5.15, cz + sa * 0.75];
    const p1: [number, number, number] = [cx + ca * 2.15, ceilingY - 5.65, cz + sa * 2.15];
    const p2: [number, number, number] = [cx + ca * 3.55, ceilingY - 5.25, cz + sa * 3.55];
    const p3: [number, number, number] = [cx + ca * 4.1, ceilingY - 4.55, cz + sa * 4.1];

    mb.addSegmentCylinder(p0, p1, 0.22, 0.19, 6, darkIron, TexId.METAL_BRUSHED, 0.20, false, false);
    mb.addSegmentCylinder(p1, p2, 0.19, 0.17, 6, darkIron, TexId.METAL_BRUSHED, 0.20, false, false);
    mb.addSegmentCylinder(p2, p3, 0.17, 0.16, 6, darkIron, TexId.METAL_BRUSHED, 0.20, false, true);

    // Decorative brass scroll brace tying arm to the main wheel ring
    const s0: [number, number, number] = [cx + ca * 2.75, ceilingY - 4.75, cz + sa * 2.75];
    const s1: [number, number, number] = [cx + ca * 2.15, ceilingY - 5.55, cz + sa * 2.15];
    mb.addSegmentCylinder(s0, s1, 0.12, 0.12, 5, brass, TexId.METAL_BRUSHED, 0.20, false, false);

    const gx = p3[0];
    const gz = p3[2];

    // Flared brass bobeche drip cup
    mb.addCylinder(gx, ceilingY - 4.65, gz, 0.42, 0.92, 0.42, 8, brightBrass, TexId.METAL_BRUSHED, 0.22);
    // Wax candle sleeve
    mb.addCylinder(gx, ceilingY - 4.25, gz, 0.34, 0.32, 0.95, 8, waxCream, TexId.SOLID, 0.20);
    // Warm amber frosted globe
    mb.addSphere(gx, ceilingY - 3.15, gz, 0.88, 1.02, 0.88, 6, 8, amberGlow, TexId.EMISSIVE_GLOW, 0.24);
  }
}

export function addIndoorCeiling3D(
  mb: MeshBuilder,
  map: TileMap,
  options?: {
    skipRect?: { minCol: number; maxCol: number; minRow: number; maxRow: number };
    chandeliers?: ReadonlyArray<readonly [number, number]>;
    ceilingY?: number;
  }
): void {
  const ts = map.tileSize;
  const ceilingY = options?.ceilingY ?? INDOOR_WALL_HEIGHT;
  const skip = options?.skipRect;

  for (let r = 0; r < map.rows; r++) {
    for (let c = 0; c < map.cols; c++) {
      const tile = map.tiles[r][c];
      if (tile === TileType.VoidBlack || tile === TileType.InteriorWall) continue;
      if (skip && c >= skip.minCol && c <= skip.maxCol && r >= skip.minRow && r <= skip.maxRow) {
        continue;
      }

      // Downward-facing warm coffered plaster ceiling quad at y = ceilingY
      mb.addQuad(
        [c * ts, ceilingY, r * ts],
        [(c + 1) * ts, ceilingY, r * ts],
        [(c + 1) * ts, ceilingY, (r + 1) * ts],
        [c * ts, ceilingY, (r + 1) * ts],
        [0, -1, 0],
        rgb(240, 232, 218),
        TexId.SOLID,
        0
      );

      // Carved oak timber ceiling beams every 3 columns with corbel brackets at wall junctions
      if (c % 3 === 0) {
        const bx = c * ts + ts * 0.5;
        const bz = r * ts + ts * 0.5;
        mb.addBeveledBox(bx, ceilingY - 1.5, bz, 2.4, 1.5, ts, 0.22, rgb(112, 70, 38), TexId.WOOD_GRAIN, 0);
        // Corbel brackets where the beam meets north or south interior walls
        if (map.tiles[r - 1]?.[c] === TileType.InteriorWall) {
          mb.addBeveledBox(bx, ceilingY - 3.0, r * ts + 1.1, 1.8, 1.7, 2.2, 0.2, rgb(92, 56, 30), TexId.WOOD_GRAIN, 0);
        }
        if (map.tiles[r + 1]?.[c] === TileType.InteriorWall) {
          mb.addBeveledBox(bx, ceilingY - 3.0, (r + 1) * ts - 1.1, 1.8, 1.7, 2.2, 0.2, rgb(92, 56, 30), TexId.WOOD_GRAIN, 0);
        }
      }
    }
  }

  // Sculpted stairwell ceiling trim around floor/ceiling openings
  if (skip) {
    const x0 = skip.minCol * ts;
    const x1 = (skip.maxCol + 1) * ts;
    const z0 = skip.minRow * ts;
    const z1 = (skip.maxRow + 1) * ts;
    const w = x1 - x0;
    const d = z1 - z0;
    mb.addBeveledBox((x0 + x1) * 0.5, ceilingY - 1.7, z0 + 0.65, w, 1.7, 1.3, 0.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox((x0 + x1) * 0.5, ceilingY - 1.7, z1 - 0.65, w, 1.7, 1.3, 0.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(x0 + 0.65, ceilingY - 1.7, (z0 + z1) * 0.5, 1.3, 1.7, d, 0.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
    mb.addBeveledBox(x1 - 0.65, ceilingY - 1.7, (z0 + z1) * 0.5, 1.3, 1.7, d, 0.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0);
  }

  for (const [col, row] of options?.chandeliers ?? []) {
    addCeilingChandelier3D(mb, col * ts, row * ts, ceilingY);
  }
}

export function addIndoorTilesAndWalls(
  mb: MeshBuilder,
  map: TileMap,
  options?: IndoorWallOptions
): void {
  const ts = map.tileSize;
  const wallHeight = options?.wallHeight ?? INDOOR_WALL_HEIGHT;
  const overrides = options?.wallOverrides;

  const openableSet = new Set<string>();
  for (const [dc, dr] of options?.openableDoorCoords ?? []) {
    openableSet.add(tileKey(dc, dr));
    addDoorwayFrameAndHeader3D(mb, dc, dr, ts, wallHeight);
  }

  for (let r = 0; r < map.rows; r++) {
    for (let c = 0; c < map.cols; c++) {
      const tile = map.tiles[r][c];
      if (tile === TileType.VoidBlack) continue;

      const cx = c * ts + ts * 0.5;
      const cz = r * ts + ts * 0.5;

      const destroyingFloor = options?.destroyingWalls?.get(tileKey(c, r));
      if (tile === TileType.InteriorWall && destroyingFloor === undefined) {
        const override = overrides?.get(tileKey(c, r));
        const blackKey = options?.levelId ? `${options.levelId}:${c},${r}` : `${c},${r}`;
        const blackened = options?.blackenedKeys?.has(blackKey) === true;
        if (override === 'door-left' || override === 'door-right') {
          addDoorWallLintelTile3D(mb, c, r, ts, wallHeight, override, blackened);
        } else if (
          override === 'window-south' ||
          override === 'window-north' ||
          override === 'window-north-transparent'
        ) {
          addWindowWallTile3D(mb, cx, cz, ts, wallHeight, override, blackened);
        } else {
          // Slight trim pullback if an openable door sits directly to the East or West so moldings don't overhang the door leaf
          const leftDoor = openableSet.has(tileKey(c - 1, r)) || overrides?.has(tileKey(c - 1, r));
          const rightDoor = openableSet.has(tileKey(c + 1, r)) || overrides?.has(tileKey(c + 1, r));
          const trimPullback = leftDoor || rightDoor ? 0.5 : 0;
          const hasWallX =
            map.tiles[r]?.[c - 1] === TileType.InteriorWall ||
            map.tiles[r]?.[c + 1] === TileType.InteriorWall;
          const hasWallZ =
            map.tiles[r - 1]?.[c] === TileType.InteriorWall ||
            map.tiles[r + 1]?.[c] === TileType.InteriorWall;
          addStandardWallTile3D(mb, cx, cz, ts, wallHeight, trimPullback, hasWallX, hasWallZ, blackened);
        }
      } else {
        const floorTileType = destroyingFloor ?? tile;
        const skipFloor = options?.skipFloorRect;
        if (
          skipFloor &&
          c >= skipFloor.minCol &&
          c <= skipFloor.maxCol &&
          r >= skipFloor.minRow &&
          r <= skipFloor.maxRow
        ) {
          continue;
        }
        let floorColor = rgb(198, 146, 92);
        let floorTex: number = TexId.WOOD_FLOOR;

        if (floorTileType === TileType.StoneTileFloor) {
          floorColor = rgb(182, 170, 160);
          floorTex = TexId.STONE_FLOOR;
        } else if (floorTileType === TileType.BathroomTileFloor) {
          floorColor = rgb(216, 238, 244);
          floorTex = TexId.BATHROOM_TILE;
        } else if (floorTileType === TileType.StairsFloor) {
          floorColor = rgb(168, 116, 68);
          floorTex = TexId.WOOD_GRAIN;
        }

        mb.addQuad(
          [c * ts, 0, (r + 1) * ts],
          [(c + 1) * ts, 0, (r + 1) * ts],
          [(c + 1) * ts, 0, r * ts],
          [c * ts, 0, r * ts],
          [0, 1, 0],
          floorColor,
          floorTex,
          0
        );
      }
    }
  }
}

export function buildDestroyingWallLookup(
  levelId: LevelId,
  state?: GameState
): ReadonlyMap<string, TileType> | undefined {
  if (!state || state.destroyingWalls.length === 0) return undefined;
  const out = new Map<string, TileType>();
  for (const w of state.destroyingWalls) {
    if (w.levelId === levelId) {
      out.set(tileKey(w.col, w.row), w.replacementTile);
    }
  }
  return out;
}
