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

  // Ground contact shadow + crisp soft emerald pickup glow ring
  translucent.addShadowDisc(x, z, y, 5.1, 5.1, 0.26);
  translucent.addTorus(
    x,
    z + 0.22,
    y,
    5.6,
    0.34,
    16,
    5,
    'y',
    rgb(54, 232, 118, 0.78),
    TexId.EMISSIVE_GLOW,
    0
  );

  // Palette
  const shellWhite = rgb(244, 247, 252);
  const lidWhite = rgb(252, 253, 255);
  const shellShadow = rgb(206, 214, 226);
  const gasketDark = rgb(44, 50, 62);
  const seamCrimson = rgb(196, 36, 46);
  const metalGuard = rgb(168, 178, 192);
  const metalDark = rgb(98, 108, 122);
  const crossRed = rgb(224, 30, 42);
  const medallionRim = rgb(228, 234, 242);
  const gripSlate = rgb(52, 58, 70);

  // Bottom skid base & rounded lower shell
  opaque.addBox(x, bobY, y, 6.2, 0.24, 4.3, shellShadow, TexId.SOLID, 0.22);
  opaque.addBeveledBox(x, bobY + 0.18, y, 7.2, 2.48, 5.2, 0.45, shellWhite, TexId.SOLID, 0.26);

  // Molded recessed lid seam (rubber gasket + crimson accent band)
  opaque.addBox(x, bobY + 2.58, y, 7.34, 0.22, 5.34, gasketDark, TexId.SOLID, 0);
  opaque.addBox(x, bobY + 2.75, y, 7.38, 0.14, 5.38, seamCrimson, TexId.SOLID, 0);

  // Rounded beveled upper lid
  opaque.addBeveledBox(x, bobY + 2.86, y, 7.2, 1.52, 5.2, 0.55, lidWhite, TexId.SOLID, 0.26);
  opaque.addBox(x, bobY + 4.28, y, 5.7, 0.18, 3.7, lidWhite, TexId.SOLID, 0);

  // Metallic corner guards (4 vertical corner bumpers) & bottom rubber feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      opaque.addBox(
        x + sx * 3.42,
        bobY + 0.32,
        y + sz * 2.42,
        0.62,
        3.65,
        0.62,
        metalGuard,
        TexId.METAL_BRUSHED,
        0
      );
      opaque.addBox(
        x + sx * 2.7,
        bobY - 0.08,
        y + sz * 1.85,
        0.85,
        0.22,
        0.72,
        gasketDark,
        TexId.SOLID,
        0
      );
    }
  }

  // Front metallic snap latches (+Z face) & rear hinge knuckles (-Z face)
  for (const sx of [-1, 1]) {
    const lx = x + sx * 2.05;
    // Latch housing
    opaque.addBox(lx, bobY + 2.15, y + 2.66, 0.82, 1.15, 0.34, metalGuard, TexId.METAL_BRUSHED, 0);
    // Latch clasp lever
    opaque.addBox(lx, bobY + 2.38, y + 2.82, 0.52, 0.68, 0.22, crossRed, TexId.SOLID, 0);
    // Rear hinge barrel
    opaque.addSegmentCylinder(
      [lx - 0.42, bobY + 2.76, y - 2.68],
      [lx + 0.42, bobY + 2.76, y - 2.68],
      0.2,
      0.2,
      6,
      metalDark,
      TexId.METAL_BRUSHED,
      0
    );
  }

  // Hinged carry handle arching cleanly over the top lid
  for (const sx of [-1, 1]) {
    const hx = x + sx * 2.15;
    // Mounting bracket on lid
    opaque.addBox(hx, bobY + 4.38, y, 0.56, 0.28, 0.68, metalDark, TexId.METAL_BRUSHED, 0);
    // Upright handle arm
    opaque.addSegmentCylinder(
      [hx, bobY + 4.58, y],
      [hx - sx * 0.22, bobY + 5.42, y],
      0.16,
      0.16,
      6,
      metalGuard,
      TexId.METAL_BRUSHED,
      0
    );
  }
  // Ergonomic grip bar
  opaque.addSegmentCylinder(
    [x - 1.98, bobY + 5.42, y],
    [x + 1.98, bobY + 5.42, y],
    0.26,
    0.26,
    8,
    gripSlate,
    TexId.SOLID,
    0.22
  );

  // Raised crimson cross medallion on top lid
  opaque.addCylinder(x, bobY + 4.44, y, 1.55, 1.48, 0.16, 12, medallionRim, TexId.SOLID, 0);
  opaque.addBox(x, bobY + 4.56, y, 2.25, 0.2, 0.74, crossRed, TexId.SOLID, 0);
  opaque.addBox(x, bobY + 4.56, y, 0.74, 0.2, 2.25, crossRed, TexId.SOLID, 0);

  // Raised crimson cross medallions on front (+Z) and back (-Z) faces
  for (const sz of [-1, 1]) {
    const fz = y + sz * 2.64;
    const cz = y + sz * 2.74;
    opaque.addBox(x, bobY + 0.68, fz, 2.65, 1.85, 0.18, medallionRim, TexId.SOLID, 0);
    opaque.addBox(x, bobY + 1.32, cz, 2.05, 0.58, 0.18, crossRed, TexId.SOLID, 0);
    opaque.addBox(x, bobY + 0.82, cz, 0.58, 1.58, 0.18, crossRed, TexId.SOLID, 0);
  }
}
