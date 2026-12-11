import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addKitchenFurnitureAndTerrace3D(mb: MeshBuilder, ts: number): void {
  // Snowy Moonlit Exterior Terrace outside Kitchen North Windows (cols 7..16, rows 1..3)
  // so looking out the kitchen windows reveals a snowy winter night for the Rosanna Santa cutscene
  for (let c = 7; c <= 16; c++) {
    mb.addQuad(
      [c * ts, -1, 3.8 * ts],
      [(c + 1) * ts, -1, 3.8 * ts],
      [(c + 1) * ts, -1, 1.2 * ts],
      [c * ts, -1, 1.2 * ts],
      [0, 1, 0],
      rgb(228, 240, 252),
      TexId.SNOW,
      0
    );
  }
  mb.addCone(8.2 * ts, -1, 1.8 * ts, 7.5, 22, 10, rgb(32, 82, 50), TexId.PINE_FOLIAGE, 0.55);
  mb.addCone(14.5 * ts, -1, 1.8 * ts, 8.0, 24, 10, rgb(36, 90, 54), TexId.PINE_FOLIAGE, 0.55);

  // Kitchen Island, Upper Kitchen Cabinets, Stainless Range Hood & Candlelit Altar
  const ix = 11 * ts;
  const iz = 7 * ts;
  mb.addShadowDisc(ix, 0, iz, 17, 17, 0.32);
  mb.addBeveledBox(ix, 0, iz, 2 * ts - 2, 8.0, 2 * ts - 2, 0.5, rgb(236, 232, 224), TexId.SOLID, 0.7);
  mb.addBeveledBox(ix, 7.8, iz, 2 * ts + 1, 1.6, 2 * ts + 1, 0.5, rgb(168, 114, 66), TexId.WOOD_GRAIN, 0.6);
  mb.addCylinder(ix, 9.4, iz, 3.2, 4.6, 1.8, 12, rgb(248, 250, 255), TexId.SOLID, 0.4);
  mb.addSphere(ix - 1.2, 11.2, iz, 1.5, 1.4, 1.5, 6, 8, rgb(220, 42, 42), TexId.SOLID, 0.3);
  mb.addSphere(ix + 1.4, 11.2, iz + 0.8, 1.4, 1.4, 1.4, 6, 8, rgb(245, 148, 38), TexId.SOLID, 0.3);

  // East wall Stove & Sink Counter (col 15, rows 5..8)
  mb.addBeveledBox(15.5 * ts, 0, 7 * ts, 14.5, 8.6, 4 * ts - 2, 0.6, rgb(228, 232, 238), TexId.SOLID, 0.7);
  mb.addBox(15.5 * ts, 8.6, 6 * ts, 11, 0.4, 18, rgb(32, 36, 44), TexId.SOLID, 0.35);
  mb.addTorus(15.5 * ts, 8.9, 5.7 * ts, 2.2, 0.35, 10, 6, 'y', rgb(238, 64, 48), TexId.SOLID, 0.2);
  mb.addTorus(15.5 * ts, 8.9, 6.4 * ts, 2.2, 0.35, 10, 6, 'y', rgb(238, 64, 48), TexId.SOLID, 0.2);
  mb.addCylinder(15.8 * ts, 8.6, 8 * ts, 0.5, 0.5, 3.2, 8, rgb(210, 220, 232), TexId.SOLID, 0.3);

  // Kitchen Tile Backsplash + Stainless Range Hood over Stove + Upper Wall Cabinets
  mb.addBox(15.92 * ts, 8.8, 7 * ts, 1.4, 9.2, 4 * ts - 2, rgb(228, 240, 246), TexId.BATHROOM_TILE, 0.3);
  mb.addBeveledBox(15.5 * ts, 18.2, 6 * ts, 12.5, 2.8, 18, 0.4, rgb(186, 196, 212), TexId.SOLID, 0.45);
  mb.addBox(15.7 * ts, 21.0, 6 * ts, 7.2, 11.0, 8.5, rgb(174, 184, 200), TexId.SOLID, 0.4);
  mb.addBeveledBox(15.65 * ts, 18.2, 8 * ts, 10.5, 10.8, 2 * ts - 2, 0.4, rgb(164, 112, 66), TexId.WOOD_GRAIN, 0.55);

  // Kitchen Altar / Shrine (cols 10..11, row 10)
  mb.addBeveledBox(11 * ts, 0, 10.5 * ts, 2 * ts - 2, 9.5, 14, 0.6, rgb(142, 42, 46), TexId.WOOD_GRAIN, 0.7);
  mb.addBeveledBox(11 * ts, 9.4, 10.3 * ts, 18, 2.2, 8, 0.4, rgb(242, 198, 72), TexId.SOLID, 0.5);
  mb.addCylinder(10.4 * ts, 9.5, 10.6 * ts, 1.1, 1.1, 4.0, 10, rgb(255, 232, 128), TexId.SOLID, 0.35);
  mb.addCylinder(11.6 * ts, 9.5, 10.6 * ts, 1.1, 1.1, 4.0, 10, rgb(255, 232, 128), TexId.SOLID, 0.35);
}
