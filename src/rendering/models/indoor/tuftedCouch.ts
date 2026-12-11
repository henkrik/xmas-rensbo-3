import { TexId } from '../../textures3d';
import { Color4, darkenColor, MeshBuilder } from '../meshBuilder';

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
  const darkFabric = darkenColor(fabricColor, 0.84);
  // Base frame & seat cushion
  mb.addBeveledBox(cx, 0.6, cz, w, 4.8, d, 0.9, fabricColor, TexId.FABRIC, 0.65);

  if (facing === 'east') {
    // Backrest on West side, rolled armrests on North & South
    mb.addBeveledBox(cx - w * 0.34, 4.8, cz, w * 0.32, 7.7, d, 1.0, darkFabric, TexId.FABRIC, 0.65);
    mb.addTorus(cx + 1, 5.5, cz - d * 0.44, 2.0, 1.2, 10, 8, 'x', darkFabric, TexId.FABRIC, 0.5);
    mb.addTorus(cx + 1, 5.5, cz + d * 0.44, 2.0, 1.2, 10, 8, 'x', darkFabric, TexId.FABRIC, 0.5);
    mb.addSphere(cx + 0.5, 6.2, cz - d * 0.25, 1.8, 2.2, 3.0, 8, 10, pillowColor, TexId.FABRIC, 0.45);
    mb.addSphere(cx + 0.5, 6.2, cz + d * 0.25, 1.8, 2.2, 3.0, 8, 10, pillowColor, TexId.FABRIC, 0.45);
  } else {
    // Backrest on North side, rolled armrests on West & East
    mb.addBeveledBox(cx, 4.8, cz - d * 0.34, w, 7.7, d * 0.32, 1.0, darkFabric, TexId.FABRIC, 0.65);
    mb.addTorus(cx - w * 0.44, 5.5, cz + 1, 2.0, 1.2, 10, 8, 'z', darkFabric, TexId.FABRIC, 0.5);
    mb.addTorus(cx + w * 0.44, 5.5, cz + 1, 2.0, 1.2, 10, 8, 'z', darkFabric, TexId.FABRIC, 0.5);
    mb.addSphere(cx - w * 0.26, 6.2, cz + 0.5, 3.2, 2.2, 1.8, 8, 10, pillowColor, TexId.FABRIC, 0.45);
    mb.addSphere(cx + w * 0.26, 6.2, cz + 0.5, 3.2, 2.2, 1.8, 8, 10, pillowColor, TexId.FABRIC, 0.45);
  }
}
