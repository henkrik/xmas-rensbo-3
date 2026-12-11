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
  const leafD = 3.6;

  // Paneled door leaf centered inside the recessed doorway opening (making room in the wall)
  opaqueMb.addBeveledBox(cx, 0, cz, leafW, leafH, leafD, 0.4, rgb(132, 78, 40), TexId.WOOD_GRAIN, 0.7);
  // Lower and upper raised wooden door panels on both faces
  opaqueMb.addBox(cx, 2.4, cz, leafW * 0.68, 7.4, leafD + 0.6, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0.35);
  opaqueMb.addBox(cx, 12.4, cz, leafW * 0.68, 9.2, leafD + 0.6, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0.35);

  // Brass doorknobs on both sides of the door
  for (const dz of [-leafD * 0.5 - 0.6, leafD * 0.5 + 0.6]) {
    opaqueMb.addSphere(cx + leafW * 0.32, 11.2, cz + dz, 0.9, 0.9, 0.9, 6, 8, rgb(250, 214, 72), TexId.SOLID, 0.35);
  }

  for (const hr of door.hiddenRegions) {
    opaqueMb.addBox(
      hr.x + hr.width * 0.5,
      0.2,
      hr.y + hr.height * 0.5,
      hr.width,
      INDOOR_WALL_HEIGHT + 0.4,
      hr.height,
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
  const leafD = 3.6;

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

  opaqueMb.addOrientedBox(cx, leafH * 0.5, cz, leafW, leafH, leafD, angle, 0, rgb(132, 78, 40), TexId.WOOD_GRAIN, 0.7);
  opaqueMb.addOrientedBox(cx, 2.4 + 3.7, cz, leafW * 0.68, 7.4, leafD + 0.6, angle, 0, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0.35);
  opaqueMb.addOrientedBox(cx, 12.4 + 4.6, cz, leafW * 0.68, 9.2, leafD + 0.6, angle, 0, rgb(156, 96, 52), TexId.WOOD_GRAIN, 0.35);

  const knobDist = leafW * 0.32;
  const kx = cx + ux * knobDist;
  const kz = cz + uz * knobDist;
  for (const side of [-1, 1] as const) {
    const off = side * (leafD * 0.5 + 0.6);
    opaqueMb.addSphere(kx + nx * off, 11.2, kz + nz * off, 0.9, 0.9, 0.9, 6, 8, rgb(250, 214, 72), TexId.SOLID, 0.35);
  }
}
