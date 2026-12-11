import { ROOF_RUDOLPH_BOUNDS } from '../../../world/tilemap';
import { getMainHouseRoofElevation } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addRudolphCorpse3D(mb: MeshBuilder): void {
  const rx = ROOF_RUDOLPH_BOUNDS.x + ROOF_RUDOLPH_BOUNDS.width * 0.5;
  const rz = ROOF_RUDOLPH_BOUNDS.y + ROOF_RUDOLPH_BOUNDS.height * 0.5;
  const roofSlope = Math.atan2(16, 60);
  const ry = getMainHouseRoofElevation(rx, rz);

  // Pool of dark crimson blood spread flush across the pitched roof tiles around Rudolph
  const bloodDark = rgb(104, 8, 16);
  const bloodBright = rgb(148, 14, 24);
  const puddleParts: ReadonlyArray<[number, number, number, number, Color4]> = [
    [0, 0.4, 15.0, 11.5, bloodDark],
    [-2.5, -1.2, 8.5, 6.5, bloodBright],
    [3.2, 1.8, 7.5, 6.0, bloodDark],
    [-4.5, 2.5, 6.2, 4.8, bloodBright],
    [4.8, -2.0, 5.4, 4.4, bloodDark],
  ];
  for (const [dx, dz, lenZ, widthX, col] of puddleParts) {
    const px = rx + dx;
    const pz = rz + dz;
    const py = getMainHouseRoofElevation(px, pz) + 0.14;
    mb.addOrientedBox(px, py, pz, lenZ, 0.28, widthX, Math.PI * 0.5, roofSlope, col, TexId.SOLID, 0);
  }

  const fur = rgb(138, 84, 46);
  const belly = rgb(212, 182, 140);
  const hoof = rgb(28, 24, 22);
  const antler = rgb(218, 190, 136);

  // Torso lying on its side along East-West axis next to the chimney
  mb.addSphere(rx + 1.5, ry + 2.0, rz, 5.2, 2.0, 3.0, 10, 12, fur, TexId.FABRIC, 0.65);
  mb.addSphere(rx + 0.8, ry + 1.8, rz + 0.9, 3.4, 1.5, 1.9, 8, 10, belly, TexId.FABRIC, 0.35);
  // Short tail tuft
  mb.addSphere(rx + 6.9, ry + 2.1, rz - 0.3, 1.2, 0.85, 0.95, 6, 8, belly, TexId.SNOW, 0.35);

  // Four limp splayed legs + dark hooves
  const legs: ReadonlyArray<[number, number, number, number]> = [
    [-1.4, 3.2, 0.3, 0.3],
    [0.2, 3.8, -0.2, 0.25],
    [4.0, 3.0, 0.25, 0.32],
    [5.4, 2.4, -0.35, 0.22],
  ];
  for (const [dx, dz, yawOff, legPitch] of legs) {
    const lx = rx + dx;
    const lz = rz + dz;
    const ly = getMainHouseRoofElevation(lx, lz);
    mb.addOrientedBox(lx, ly + 0.95, lz, 1.0, 1.0, 4.2, yawOff, legPitch, fur, TexId.FABRIC, 0.45);
    mb.addSphere(lx, ly + 0.5, lz + 2.0, 0.72, 0.62, 0.72, 6, 8, hoof, TexId.SOLID, 0.35);
  }

  // Head & neck slumped onto the roof tiles (facing West toward the chimney)
  const hx = rx - 4.6;
  const hz = rz + 0.4;
  const hy = getMainHouseRoofElevation(hx, hz);
  mb.addSphere(hx + 2.0, hy + 1.75, hz - 0.2, 2.2, 1.4, 1.6, 8, 10, fur, TexId.FABRIC, 0.5);
  mb.addSphere(hx, hy + 1.85, hz, 2.35, 1.65, 2.1, 8, 12, fur, TexId.FABRIC, 0.6);
  // Snout + Rudolph's signature bright red nose
  mb.addSphere(hx - 2.1, hy + 1.55, hz + 0.15, 1.65, 1.15, 1.25, 6, 8, belly, TexId.FABRIC, 0.45);
  mb.addSphere(hx - 3.65, hy + 1.6, hz + 0.15, 1.05, 1.05, 1.05, 8, 10, rgb(255, 22, 24), TexId.SOLID, 0.45);

  // Closed lifeless eye slits
  mb.addBox(hx - 0.8, hy + 3.05, hz + 0.95, 1.2, 0.28, 0.28, rgb(20, 16, 18), TexId.SOLID, 0);

  // Branching antlers splayed flat on the roof behind the head
  for (const sideZ of [-1, 1] as const) {
    const az = hz - 1.2 + sideZ * 1.1;
    const ay = getMainHouseRoofElevation(hx + 0.6, az) + 1.85;
    mb.addOrientedBox(hx + 1.0, ay, az, 3.8, 0.55, 0.55, sideZ * 0.45, 0.2, antler, TexId.WOOD_GRAIN, 0.35);
    mb.addOrientedBox(hx + 2.1, ay + 0.45, az + sideZ * 0.8, 1.8, 0.42, 0.42, sideZ * 1.1, 0.35, antler, TexId.WOOD_GRAIN, 0.3);
  }

  // Knife visibly sticking straight out of Rudolph's chest
  const kx = rx - 0.4;
  const kz = rz - 0.1;
  const ky = getMainHouseRoofElevation(kx, kz);
  mb.addSphere(kx, ky + 3.5, kz, 1.7, 0.45, 1.7, 6, 8, rgb(172, 12, 20), TexId.SOLID, 0);
  // Gleaming steel blade plunged into torso
  mb.addOrientedBox(kx + 0.15, ky + 4.9, kz, 0.45, 3.8, 1.2, 0.3, 0.26, rgb(220, 228, 240), TexId.SOLID, 0.45);
  // Brass crossguard
  mb.addOrientedBox(kx - 0.35, ky + 6.7, kz, 0.85, 0.6, 2.7, 0.3, 0.26, rgb(218, 174, 62), TexId.SOLID, 0.35);
  // Dark wooden/leather handle grip rising high above chest
  mb.addOrientedBox(kx - 0.9, ky + 8.3, kz, 0.95, 3.0, 0.95, 0.3, 0.26, rgb(42, 28, 22), TexId.WOOD_GRAIN, 0.45);
}
