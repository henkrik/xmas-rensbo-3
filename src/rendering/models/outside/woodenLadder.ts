import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addWoodenLadder3D(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  height: number,
  standingVertical: boolean
): void {
  const railWood = rgb(168, 112, 58);
  const railDark = rgb(138, 88, 44);
  const rungWood = rgb(186, 130, 74);
  const pegDark = rgb(104, 62, 30);
  const ironWeathered = rgb(62, 66, 74);

  if (standingVertical) {
    // Chamfered side rails with tapered ends & weathered iron foot ferrules
    for (const side of [-1, 1] as const) {
      const rx = cx + side * 2.7;
      // Main timber side rail
      mb.addBeveledBox(rx, baseY + 0.9, cz, 1.15, Math.max(2, height - 2.1), 1.45, 0.2, railWood, TexId.WOOD_GRAIN, 0.26);
      // Tapered bottom foot + weathered iron shoe ferrule
      mb.addCylinder(rx, baseY, cz, 0.58, 0.68, 1.0, 8, ironWeathered, TexId.METAL_BRUSHED, 0.24);
      // Tapered rounded top finial end
      mb.addCylinder(rx, baseY + height - 1.25, cz, 0.68, 0.46, 1.25, 8, railDark, TexId.WOOD_GRAIN, 0.24);
    }

    // 8 Tenoned & pegged cylindrical rungs
    const rungs = 8;
    for (let i = 0; i < rungs; i++) {
      const ry = baseY + 3 + (i / (rungs - 1)) * (height - 5);
      // Cylindrical rung spanning between side rails
      mb.addSegmentCylinder(
        [cx - 2.75, ry, cz],
        [cx + 2.75, ry, cz],
        0.52,
        0.52,
        8,
        rungWood,
        TexId.WOOD_GRAIN,
        0.25,
        false,
        false
      );
      // Protruding tenon end-grain pegs on outside of each rail
      mb.addSegmentCylinder(
        [cx - 3.38, ry, cz],
        [cx - 2.95, ry, cz],
        0.34,
        0.38,
        6,
        pegDark,
        TexId.WOOD_GRAIN,
        0.22,
        true,
        false
      );
      mb.addSegmentCylinder(
        [cx + 2.95, ry, cz],
        [cx + 3.38, ry, cz],
        0.38,
        0.34,
        6,
        pegDark,
        TexId.WOOD_GRAIN,
        0.22,
        false,
        true
      );

      // Weathered iron reinforcement brackets on bottom & top rungs
      if (i === 0 || i === rungs - 1) {
        for (const side of [-1, 1] as const) {
          const bx = cx + side * 2.15;
          mb.addBox(bx, ry - 0.72, cz, 0.75, 0.22, 0.9, ironWeathered, TexId.METAL_BRUSHED, 0);
          mb.addBox(cx + side * 2.7, ry - 0.95, cz + 0.74, 0.95, 0.35, 0.14, ironWeathered, TexId.METAL_BRUSHED, 0);
          mb.addBox(cx + side * 2.7, ry - 0.95, cz - 0.74, 0.95, 0.35, 0.14, ironWeathered, TexId.METAL_BRUSHED, 0);
        }
      }
    }
  } else {
    // Lying flat on ground: length 24 along X, rails at cz ± 2.6
    for (const side of [-1, 1] as const) {
      const rz = cz + side * 2.6;
      // Main chamfered side rail
      mb.addBeveledBox(cx, baseY + 0.25, rz, 21.8, 1.35, 1.25, 0.22, railWood, TexId.WOOD_GRAIN, 0.26);
      // Tapered iron foot ferrule on -X end
      mb.addSegmentCylinder(
        [cx - 12.0, baseY + 0.92, rz],
        [cx - 10.85, baseY + 0.92, rz],
        0.54,
        0.66,
        8,
        ironWeathered,
        TexId.METAL_BRUSHED,
        0.24,
        true,
        true
      );
      // Tapered timber tip on +X end
      mb.addSegmentCylinder(
        [cx + 10.85, baseY + 0.92, rz],
        [cx + 12.0, baseY + 0.92, rz],
        0.66,
        0.46,
        8,
        railDark,
        TexId.WOOD_GRAIN,
        0.24,
        true,
        true
      );
    }

    // 6 Tenoned & pegged cylindrical rungs
    for (let idx = 0; idx < 6; idx++) {
      const rx = cx - 9 + idx * 3.6;
      const ry = baseY + 0.95;
      mb.addSegmentCylinder(
        [rx, ry, cz - 2.65],
        [rx, ry, cz + 2.65],
        0.48,
        0.48,
        8,
        rungWood,
        TexId.WOOD_GRAIN,
        0.25,
        false,
        false
      );
      // Protruding tenon pegs
      mb.addSegmentCylinder(
        [rx, ry, cz - 3.3],
        [rx, ry, cz - 2.9],
        0.32,
        0.36,
        6,
        pegDark,
        TexId.WOOD_GRAIN,
        0.22,
        true,
        false
      );
      mb.addSegmentCylinder(
        [rx, ry, cz + 2.9],
        [rx, ry, cz + 3.3],
        0.36,
        0.32,
        6,
        pegDark,
        TexId.WOOD_GRAIN,
        0.22,
        false,
        true
      );

      // Weathered iron brackets on end rungs
      if (idx === 0 || idx === 5) {
        for (const side of [-1, 1] as const) {
          mb.addBox(rx, baseY + 1.56, cz + side * 2.6, 0.9, 0.16, 1.15, ironWeathered, TexId.METAL_BRUSHED, 0);
        }
      }
    }
  }
}
