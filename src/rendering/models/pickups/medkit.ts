import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addMedkit3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  x: number,
  y: number,
  z: number,
  elapsedTime: number
): void {
  const bobY = z + 1.4 + Math.sin(elapsedTime * 3.2) * 0.45;
  translucent.addShadowDisc(x, z, y, 4.8, 4.8, 0.25);
  // Green circle around the medkit on the floor
  translucent.addTorus(
    x,
    z + 0.3,
    y,
    5.8,
    0.55,
    16,
    6,
    'y',
    rgb(44, 224, 96, 0.82),
    TexId.SOLID,
    0
  );
  // White medkit box
  opaque.addBeveledBox(
    x,
    bobY,
    y,
    7.0,
    4.4,
    5.2,
    0.45,
    rgb(248, 250, 255),
    TexId.SOLID,
    0.55
  );
  // Red cross on top and front/back faces
  opaque.addBox(x, bobY + 4.35, y, 3.8, 0.35, 1.2, rgb(228, 32, 42), TexId.SOLID, 0.2);
  opaque.addBox(x, bobY + 4.35, y, 1.2, 0.35, 3.4, rgb(228, 32, 42), TexId.SOLID, 0.2);
  opaque.addBox(x, bobY + 1.65, y, 3.2, 1.1, 5.45, rgb(228, 32, 42), TexId.SOLID, 0.2);
  opaque.addBox(x, bobY + 0.8, y, 1.1, 2.8, 5.45, rgb(228, 32, 42), TexId.SOLID, 0.2);
}
