import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';
import { addTuftedCouch3D } from './tuftedCouch';

export function addDiningHutchAndTable3D(mb: MeshBuilder, ts: number): void {
  // 1. Tall Dining Room China Hutch Cupboard (col 2, rows 6..7 => x: 40, z: 112)
  mb.addBeveledBox(2.5 * ts, 0, 7 * ts, 14.5, 8.8, 2 * ts, 0.6, rgb(134, 82, 42), TexId.WOOD_GRAIN, 0.65);
  mb.addBeveledBox(2.45 * ts, 8.8, 7 * ts, 13.5, 1.2, 2 * ts + 0.5, 0.3, rgb(112, 68, 36), TexId.WOOD_GRAIN, 0.45);
  mb.addBeveledBox(2.35 * ts, 10.0, 7 * ts, 10.5, 14.5, 2 * ts - 2, 0.5, rgb(148, 94, 50), TexId.BOOKSHELF, 0.65);
  mb.addBeveledBox(2.35 * ts, 24.5, 7 * ts, 11.8, 1.8, 2 * ts - 0.5, 0.4, rgb(104, 62, 32), TexId.WOOD_GRAIN, 0.5);

  // 2. Festive Long Dining Table with Candelabrum, Plates, Goblets & 6 High-Back Chairs (cols 4..5, rows 6..9)
  const tx = 5 * ts; // 80
  const tz = 8 * ts; // 128
  mb.addShadowDisc(tx, 0, tz, 17, 32, 0.34);
  mb.addBeveledBox(tx, 0, tz, 2 * ts - 2, 6.8, 4 * ts - 4, 0.7, rgb(148, 92, 48), TexId.WOOD_GRAIN, 0.75);
  // White linen table runner & golden 3-branch candelabrum
  mb.addBeveledBox(tx, 6.7, tz, 12, 0.5, 4 * ts - 8, 0.2, rgb(250, 246, 242), TexId.FABRIC, 0.35);
  mb.addCylinder(tx, 7.2, tz, 2.0, 0.7, 4.5, 10, rgb(250, 214, 78), TexId.METAL_BRUSHED, 0.4);
  mb.addSphere(tx, 12.2, tz, 0.75, 1.4, 0.75, 6, 8, rgb(255, 208, 72), TexId.EMISSIVE_GLOW, 0.2);

  // 6 Porcelain dinner plates & High-back chairs flanking the table
  for (const rowOff of [-18, 0, 18]) {
    mb.addCylinder(tx - 8, 7.1, tz + rowOff, 3.2, 3.4, 0.5, 12, rgb(250, 252, 255), TexId.SOLID, 0.3);
    mb.addCylinder(tx + 8, 7.1, tz + rowOff, 3.2, 3.4, 0.5, 12, rgb(250, 252, 255), TexId.SOLID, 0.3);
    mb.addBeveledBox(tx - 15.5, 0, tz + rowOff, 4.5, 4.5, 6.5, 0.4, rgb(124, 74, 38), TexId.WOOD_GRAIN, 0.5);
    mb.addBeveledBox(tx - 17.2, 4.5, tz + rowOff, 1.4, 5.5, 6.5, 0.3, rgb(112, 66, 32), TexId.WOOD_GRAIN, 0.5);
    mb.addBeveledBox(tx + 15.5, 0, tz + rowOff, 4.5, 4.5, 6.5, 0.4, rgb(124, 74, 38), TexId.WOOD_GRAIN, 0.5);
    mb.addBeveledBox(tx + 17.2, 4.5, tz + rowOff, 1.4, 5.5, 6.5, 0.3, rgb(112, 66, 32), TexId.WOOD_GRAIN, 0.5);
  }
}

export function addUpstairsLivingSeating3D(mb: MeshBuilder, ts: number): void {
  addTuftedCouch3D(mb, 5.5 * ts, 11.5 * ts, 3 * ts - 2, 15, 'south', rgb(214, 84, 58), rgb(248, 206, 68));
  mb.addShadowDisc(2.5 * ts, 0, 12.5 * ts, 8.5, 8.5, 0.3);
  mb.addBeveledBox(2.5 * ts, 0.5, 12.5 * ts, 14.5, 5.2, 14.5, 0.9, rgb(236, 178, 52), TexId.FABRIC, 0.65);
  mb.addBeveledBox(2.1 * ts, 5.2, 12.5 * ts, 4.2, 7.3, 14.5, 0.8, rgb(214, 156, 38), TexId.FABRIC, 0.65);

  mb.addShadowDisc(7.5 * ts, 0, 13.5 * ts, 8.5, 8.5, 0.3);
  mb.addBeveledBox(7.5 * ts, 0.5, 13.5 * ts, 14.5, 5.2, 14.5, 0.9, rgb(68, 156, 124), TexId.FABRIC, 0.65);
  mb.addBeveledBox(7.9 * ts, 5.2, 13.5 * ts, 4.2, 7.3, 14.5, 0.8, rgb(52, 134, 104), TexId.FABRIC, 0.65);
}

export function addTableRoomTable3D(mb: MeshBuilder, ts: number): void {
  mb.addShadowDisc(12 * ts, 0, 18 * ts, 16, 16, 0.32);
  mb.addBeveledBox(12 * ts, 0, 18 * ts, 2 * ts - 2, 6.8, 2 * ts - 2, 0.6, rgb(148, 92, 48), TexId.WOOD_GRAIN, 0.7);
}
