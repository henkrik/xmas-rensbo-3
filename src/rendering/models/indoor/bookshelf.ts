import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addLibraryBookshelfAndWoodRack3D(mb: MeshBuilder, ts: number): void {
  const bx = 10 * ts;
  const bz = 7.55 * ts;
  // Plinth & lower bookshelf tier (1:1 unstretched TexId.BOOKSHELF)
  mb.addBox(bx, 0, bz, 6 * ts, 1.5, 13.5, rgb(88, 52, 26), TexId.WOOD_GRAIN, 0.45);
  mb.addBeveledBox(bx, 1.5, bz, 6 * ts, 12.5, 12.8, 0.5, rgb(128, 78, 40), TexId.BOOKSHELF, 0.65);
  // Waist molding ledge + brass rolling-ladder rail
  mb.addBeveledBox(bx, 14.0, bz, 6 * ts + 1.5, 1.2, 14.2, 0.35, rgb(98, 58, 28), TexId.WOOD_GRAIN, 0.45);
  // Upper bookshelf tier (second 1:1 unstretched TexId.BOOKSHELF) + ceiling crown
  mb.addBeveledBox(bx, 15.2, bz, 6 * ts, 12.2, 12.2, 0.5, rgb(128, 78, 40), TexId.BOOKSHELF, 0.65);
  mb.addBeveledBox(bx, 27.4, bz, 6 * ts + 2, 1.6, 14.0, 0.4, rgb(92, 54, 26), TexId.WOOD_GRAIN, 0.5);
  // Brass globe on mid shelf & rolling oak ladder on east end
  mb.addSphere(8.2 * ts, 16.8, bz + 4.5, 1.8, 1.8, 1.8, 8, 12, rgb(76, 158, 198), TexId.SOLID, 0.4);
  mb.addOrientedBox(12.2 * ts, 11.5, bz + 7.2, 1.1, 22, 1.2, 0, -0.14, rgb(156, 102, 54), TexId.WOOD_GRAIN, 0.4);

  // Stacked Birch & Oak Firewood Rack (col 12, rows 8..9 => x: 192..208, z: 128..160)
  mb.addBeveledBox(12.5 * ts, 0, 9 * ts, 14, 14.5, 2 * ts, 0.7, rgb(148, 92, 48), TexId.LOG_WALL, 0.65);
  for (let i = 0; i < 4; i++) {
    mb.addCylinder(12.5 * ts, 14.5, 8.3 * ts + i * 6.5, 2.2, 2.2, 2.5, 10, rgb(238, 234, 226), TexId.BIRCH_BARK, 0.4);
  }
}
