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
    mb.addBox(cx, 0, cz, ts + 0.1, wallHeight, ts + 0.1, rgb(18, 18, 22), TexId.SOLID, 0.35);
    return;
  }

  // 1. Dark walnut baseboard plinth (y = 0..1.8)
  mb.addBox(cx, 0, cz, trimW, 1.8, trimDBase, rgb(110, 72, 42), TexId.WOOD_GRAIN, 0.35);

  // 2. Cream raised-panel wainscoting tier (y = 1.8..10.6)
  mb.addBox(cx, 1.8, cz, ts, wainscotH - 1.8, ts, rgb(228, 220, 206), TexId.WOOD_GRAIN, 0.45);
  // Subtle recessed panel reliefs on open North/South & East/West faces (omit if adjacent wall tiles share the seam)
  if (!hasWallZ) {
    mb.addBox(cx, 3.0, cz, ts * 0.72, 6.2, ts + 0.28, rgb(242, 236, 224), TexId.SOLID, 0.25);
  }
  if (!hasWallX) {
    mb.addBox(cx, 3.0, cz, ts + 0.28, 6.2, ts * 0.72, rgb(242, 236, 224), TexId.SOLID, 0.25);
  }

  // 3. Projecting oak dado chair-rail molding (y = 10.6..11.8)
  mb.addBox(cx, 10.6, cz, trimW, 1.2, trimDRail, rgb(146, 98, 56), TexId.WOOD_GRAIN, 0.35);

  // 4. Two stacked 1:1 unstretched Nordic wallpaper tiers (y = 11.8..21.0 & 21.0..30.2)
  const midStart = 11.8;
  const midTop = wallHeight - 1.8;
  const midHeight = Math.max(4, midTop - midStart);
  const lowerTierH = midHeight * 0.5;
  const upperTierH = midHeight - lowerTierH;
  mb.addBox(cx, midStart, cz, ts, lowerTierH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0.55);
  mb.addBox(cx, midStart + lowerTierH, cz, ts, upperTierH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0.55);

  // 5. Routed walnut ceiling crown molding (y = 30.2..wallHeight)
  mb.addBeveledBox(cx, midTop, cz, crownW, 1.8, trimDRail, 0.35, rgb(92, 60, 38), TexId.WOOD_GRAIN, 0.45);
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

  // Lower wall below the window (baseboard + short wainscoting + oak window sill)
  mb.addBox(cx, 0, cz, ts + 0.25, 1.6, ts + 0.3, blackened ? soot : rgb(110, 72, 42), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.35);
  mb.addBox(cx, 1.6, cz, ts, sillY - 1.6, ts, blackened ? soot : rgb(228, 220, 206), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);
  mb.addBeveledBox(cx, sillY, cz, ts + 0.2, 1.2, ts + 1.4, 0.3, blackened ? soot : rgb(138, 92, 52), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);

  // Upper wall lintel above the window + crown molding
  mb.addBox(cx, headerY, cz, ts, wallHeight - headerY - 1.8, ts, blackened ? soot : rgb(236, 226, 208), blackened ? TexId.SOLID : TexId.INTERIOR_WALL, 0.55);
  mb.addBeveledBox(cx, wallHeight - 1.8, cz, ts + 0.25, 1.8, ts + 0.45, 0.35, blackened ? soot : rgb(92, 60, 38), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);

  // Side wooden window mullions & top transom bar
  const openH = headerY - (sillY + 1.2);
  const frameColor = blackened ? soot : rgb(116, 74, 42);
  const frameTex = blackened ? TexId.SOLID : TexId.WOOD_GRAIN;
  mb.addBox(cx - ts * 0.45, sillY + 1.2, cz, 1.6, openH, 5.2, frameColor, frameTex, 0.4);
  mb.addBox(cx + ts * 0.45, sillY + 1.2, cz, 1.6, openH, 5.2, frameColor, frameTex, 0.4);
  mb.addBox(cx, sillY + 1.2 + openH * 0.55, cz, ts - 1.6, 1.1, 3.6, frameColor, frameTex, 0.3);

  if (kind !== 'window-north-transparent') {
    // Warm frosted casement window pane (or charred dark glass when blackened)
    mb.addBox(cx, sillY + 1.2, cz, ts - 2.6, openH - 0.2, 2.2, blackened ? rgb(28, 28, 34) : rgb(252, 232, 158), blackened ? TexId.SOLID : TexId.WINDOW_GLOW, 0.35);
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

  // Outer door casing jamb + carved oak architrave header bar
  const jambX = side === 'door-left' ? col * ts + 1.1 : (col + 1) * ts - 1.1;
  mb.addBox(jambX, 0, cz, 2.2, doorHeight, ts * 0.85, blackened ? soot : rgb(104, 66, 36), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);
  mb.addBeveledBox(cx, doorHeight, cz, ts, 1.4, ts + 0.5, 0.25, blackened ? soot : rgb(104, 66, 36), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);

  // Upper wall lintel (y = doorHeight + 1.4 .. wallHeight - 1.8) + crown molding
  const lintelY = doorHeight + 1.4;
  const lintelH = Math.max(1.5, wallHeight - 1.8 - lintelY);
  mb.addBox(cx, lintelY, cz, ts, lintelH, ts, blackened ? soot : rgb(236, 226, 208), blackened ? TexId.SOLID : TexId.INTERIOR_WALL, 0.55);
  mb.addBeveledBox(cx, wallHeight - 1.8, cz, ts + 0.2, 1.8, ts + 0.45, 0.35, blackened ? soot : rgb(92, 60, 38), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.45);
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

  // Left & right carved oak jamb posts flanking the 13.6-wide doorway opening
  mb.addBox(col * ts + 0.9, 0, cz, 1.8, doorHeight, ts * 0.92, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);
  mb.addBox((col + 1) * ts - 0.9, 0, cz, 1.8, doorHeight, ts * 0.92, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);

  // Header architrave beam above the door leaf
  mb.addBeveledBox(cx, doorHeight, cz, ts, 1.4, ts + 0.5, 0.25, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);

  // Upper wallpapered wall header connecting cleanly to adjacent 2-tile-high walls
  const lintelY = doorHeight + 1.4;
  const lintelH = Math.max(1.5, wallHeight - 1.8 - lintelY);
  mb.addBox(cx, lintelY, cz, ts, lintelH, ts, rgb(236, 226, 208), TexId.INTERIOR_WALL, 0.55);
  mb.addBeveledBox(cx, wallHeight - 1.8, cz, ts + 0.2, 1.8, ts + 0.45, 0.35, rgb(92, 60, 38), TexId.WOOD_GRAIN, 0.45);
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
  for (const offsetX of [-ts * 0.5 + 0.9, ts * 0.5 - 0.9]) {
    const lx = cx + offsetX;
    // Tall paneled door slab recessed cleanly inside the 2-tile doorway
    mb.addBeveledBox(lx, 0, cz, leafW, leafH, 3.8, 0.4, blackened ? soot : rgb(124, 68, 34), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.65);
    // Lower and upper raised door panels on both faces
    mb.addBox(lx, 2.4, cz, leafW * 0.68, 7.2, 4.4, blackened ? rgb(28, 28, 34) : rgb(146, 86, 46), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.3);
    mb.addBox(lx, 12.2, cz, leafW * 0.68, 9.2, 4.4, blackened ? rgb(28, 28, 34) : rgb(146, 86, 46), blackened ? TexId.SOLID : TexId.WOOD_GRAIN, 0.3);
  }
  // Brass double doorknobs on both sides
  for (const dz of [-2.4, 2.4]) {
    mb.addSphere(cx - 2.4, 11.2, cz + dz, 0.9, 0.9, 0.9, 6, 8, blackened ? rgb(48, 48, 54) : rgb(250, 214, 72), TexId.SOLID, 0.35);
    mb.addSphere(cx + 2.4, 11.2, cz + dz, 0.9, 0.9, 0.9, 6, 8, blackened ? rgb(48, 48, 54) : rgb(250, 214, 72), TexId.SOLID, 0.35);
  }
}

export function addCeilingChandelier3D(mb: MeshBuilder, cx: number, cz: number, ceilingY = INDOOR_WALL_HEIGHT): void {
  // Brushed brass ceiling canopy & chain rod
  mb.addCylinder(cx, ceilingY - 1.0, cz, 2.2, 1.0, 1.0, 10, rgb(212, 174, 74), TexId.METAL_BRUSHED, 0.35);
  mb.addCylinder(cx, ceilingY - 4.2, cz, 0.45, 0.45, 3.4, 8, rgb(196, 158, 66), TexId.METAL_BRUSHED, 0.3);
  // Warm radial ring & 4 glowing frosted HDR globes
  mb.addTorus(cx, ceilingY - 4.3, cz, 3.6, 0.45, 12, 6, 'y', rgb(224, 182, 74), TexId.METAL_BRUSHED, 0.35);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const gx = cx + Math.cos(ang) * 3.6;
    const gz = cz + Math.sin(ang) * 3.6;
    mb.addSphere(gx, ceilingY - 4.9, gz, 1.15, 1.3, 1.15, 6, 8, rgb(255, 232, 150), TexId.EMISSIVE_GLOW, 0.25);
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

      // Exposed oak timber rafters every 3 columns for rich Wind Waker HD ceiling depth
      if (c % 3 === 0) {
        const bx = c * ts + ts * 0.5;
        const bz = r * ts + ts * 0.5;
        mb.addBox(bx, ceilingY - 1.2, bz, 2.2, 1.2, ts, rgb(116, 74, 42), TexId.WOOD_GRAIN, 0.35);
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
    mb.addBox((x0 + x1) * 0.5, ceilingY - 1.6, z0 + 0.6, w, 1.6, 1.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);
    mb.addBox((x0 + x1) * 0.5, ceilingY - 1.6, z1 - 0.6, w, 1.6, 1.2, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);
    mb.addBox(x0 + 0.6, ceilingY - 1.6, (z0 + z1) * 0.5, 1.2, 1.6, d, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);
    mb.addBox(x1 - 0.6, ceilingY - 1.6, (z0 + z1) * 0.5, 1.2, 1.6, d, rgb(104, 66, 36), TexId.WOOD_GRAIN, 0.45);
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
