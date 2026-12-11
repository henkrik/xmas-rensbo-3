import { CollidableDoor, OpenedDoorAnimation } from '../../../world/levels/types';
import { INDOOR_WALL_HEIGHT } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addDoorAndFog3D(opaqueMb: MeshBuilder, door: CollidableDoor): void {
  const b = door.bounds;
  const cx = b.x + b.width * 0.5;
  const cz = b.y + b.height * 0.5;
  const leafW = b.width - 2.4;
  const leafH = 24.0;
  const leafD = 3.4;

  // Molded paneled door leaf centered inside the recessed doorway opening
  opaqueMb.addBeveledBox(cx, 0, cz, leafW, leafH, leafD, 0.32, rgb(132, 78, 40), TexId.WOOD_GRAIN, 0);
  // Recessed shadow frames & raised beveled lower/upper wooden door panels on both faces
  opaqueMb.addBox(cx, 2.2, cz, leafW * 0.74, 7.6, leafD + 0.32, rgb(102, 56, 28), TexId.WOOD_GRAIN, 0);
  opaqueMb.addBeveledBox(cx, 2.55, cz, leafW * 0.62, 6.9, leafD + 0.68, 0.16, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0);
  opaqueMb.addBox(cx, 12.2, cz, leafW * 0.74, 9.6, leafD + 0.32, rgb(102, 56, 28), TexId.WOOD_GRAIN, 0);
  opaqueMb.addBeveledBox(cx, 12.55, cz, leafW * 0.62, 8.9, leafD + 0.68, 0.16, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0);

  // Brass escutcheon plates & lever handles on both sides of the door
  const brass = rgb(228, 188, 68);
  const hx = cx + leafW * 0.34;
  for (const side of [-1, 1] as const) {
    const pz = cz + side * (leafD * 0.5 + 0.15);
    opaqueMb.addBox(hx, 9.8, pz, 0.95, 2.8, 0.3, brass, TexId.METAL_BRUSHED, 0.18);
    opaqueMb.addSegmentCylinder([hx, 11.2, pz], [hx, 11.2, pz + side * 0.85], 0.26, 0.26, 6, brass, TexId.METAL_BRUSHED, 0.18);
    opaqueMb.addSegmentCylinder([hx, 11.2, pz + side * 0.8], [hx - 1.65, 11.15, pz + side * 0.8], 0.23, 0.19, 6, brass, TexId.METAL_BRUSHED, 0.18);
  }

  for (const hr of door.hiddenRegions) {
    opaqueMb.addBox(
      hr.x + hr.width * 0.5,
      0.1,
      hr.y + hr.height * 0.5,
      hr.width + 0.2,
      INDOOR_WALL_HEIGHT + 0.3,
      hr.height + 0.2,
      rgb(12, 14, 22),
      TexId.SOLID,
      0
    );
  }
}

export function addOpenedDoor3D(opaqueMb: MeshBuilder, door: OpenedDoorAnimation): void {
  const b = door.bounds;
  const leafW = b.width - 2.4;
  const leafH = 24.0;
  const leafD = 3.4;

  // Hinge pivot on left jamb inside the recessed doorway opening
  const hx = b.x + 1.2;
  const hz = b.y + b.height * 0.5;
  const ease = 1 - Math.pow(1 - Math.max(0, Math.min(1, door.progress)), 3);
  const angle = door.swingDirection * ease * (Math.PI * 0.48);

  const ux = Math.cos(angle);
  const uz = Math.sin(angle);
  const nx = -uz;
  const nz = ux;
  const cx = hx + ux * leafW * 0.5;
  const cz = hz + uz * leafW * 0.5;

  opaqueMb.addOrientedBox(cx, leafH * 0.5, cz, leafW, leafH, leafD, angle, 0, rgb(132, 78, 40), TexId.WOOD_GRAIN, 0);
  opaqueMb.addOrientedBox(cx, 2.2 + 3.8, cz, leafW * 0.74, 7.6, leafD + 0.32, angle, 0, rgb(102, 56, 28), TexId.WOOD_GRAIN, 0);
  opaqueMb.addOrientedBox(cx, 2.55 + 3.45, cz, leafW * 0.62, 6.9, leafD + 0.68, angle, 0, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0);
  opaqueMb.addOrientedBox(cx, 12.2 + 4.8, cz, leafW * 0.74, 9.6, leafD + 0.32, angle, 0, rgb(102, 56, 28), TexId.WOOD_GRAIN, 0);
  opaqueMb.addOrientedBox(cx, 12.55 + 4.45, cz, leafW * 0.62, 8.9, leafD + 0.68, angle, 0, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0);

  const brass = rgb(228, 188, 68);
  const knobDist = leafW * 0.34;
  const kx = cx + ux * knobDist;
  const kz = cz + uz * knobDist;
  for (const side of [-1, 1] as const) {
    const plateOff = side * (leafD * 0.5 + 0.15);
    const leverOff = side * (leafD * 0.5 + 0.95);
    const px = kx + nx * plateOff;
    const pz = kz + nz * plateOff;
    const lx = kx + nx * leverOff;
    const lz = kz + nz * leverOff;
    opaqueMb.addOrientedBox(px, 11.2, pz, 0.95, 2.8, 0.3, angle, 0, brass, TexId.METAL_BRUSHED, 0.18);
    opaqueMb.addSegmentCylinder([px, 11.2, pz], [lx, 11.2, lz], 0.26, 0.26, 6, brass, TexId.METAL_BRUSHED, 0.18);
    opaqueMb.addSegmentCylinder([lx, 11.2, lz], [lx - ux * 1.65, 11.15, lz - uz * 1.65], 0.23, 0.19, 6, brass, TexId.METAL_BRUSHED, 0.18);
  }
}
