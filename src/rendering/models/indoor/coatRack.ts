import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addHallwayCoatRack3D(mb: MeshBuilder, ts: number): void {
  const rackX = 14.08 * ts;
  const rackZ = 18.0 * ts;
  const wood = rgb(118, 72, 38);
  const chrome = rgb(214, 222, 234);

  // Wall-mounted oak backboard & upper hat shelf along west wall
  mb.addBeveledBox(rackX + 0.5, 19.2, rackZ, 1.4, 2.4, 26, 0.25, wood, TexId.WOOD_GRAIN, 0.5);
  mb.addBeveledBox(rackX + 2.2, 21.6, rackZ, 4.6, 0.9, 26, 0.25, wood, TexId.WOOD_GRAIN, 0.45);
  // Wrought-iron brackets under the shelf
  for (const bz of [rackZ - 9.5, rackZ + 9.5]) {
    mb.addOrientedBox(rackX + 1.8, 20.1, bz, 3.2, 0.7, 0.7, 0, -0.7, rgb(48, 52, 62), TexId.SOLID, 0.3);
  }

  // Triangular coat hangers + brass peg hooks + hanging winter coats along the rail
  const coatConfigs: Array<{ z: number; coat: Color4 | null; accent: Color4 }> = [
    { z: rackZ - 7.8, coat: rgb(182, 44, 46), accent: rgb(238, 232, 222) },
    { z: rackZ, coat: rgb(42, 68, 114), accent: rgb(196, 172, 118) },
    { z: rackZ + 7.8, coat: null, accent: wood }, // empty visible triangular hanger
  ];

  for (const cfg of coatConfigs) {
    // Wall peg & hanger wire hook
    mb.addCylinder(rackX + 1.4, 19.6, cfg.z, 0.35, 0.45, 1.4, 8, chrome, TexId.SOLID, 0.3);
    mb.addTorus(rackX + 2.4, 18.9, cfg.z, 0.65, 0.18, 8, 6, 'x', chrome, TexId.SOLID, 0.25);

    // Triangular wooden coat hanger frame (top shoulder bars + horizontal trouser bar)
    mb.addOrientedBox(rackX + 2.5, 17.5, cfg.z - 1.6, 0.55, 0.65, 3.8, Math.PI * 0.5, 0.42, wood, TexId.WOOD_GRAIN, 0.35);
    mb.addOrientedBox(rackX + 2.5, 17.5, cfg.z + 1.6, 0.55, 0.65, 3.8, Math.PI * 0.5, -0.42, wood, TexId.WOOD_GRAIN, 0.35);
    mb.addBox(rackX + 2.5, 16.5, cfg.z, 0.5, 0.5, 6.2, wood, TexId.WOOD_GRAIN, 0.3);

    if (cfg.coat) {
      // Hung coat torso with flared skirt, sleeves & contrasting collar lapels
      mb.addBeveledBox(rackX + 2.7, 8.2, cfg.z, 2.2, 9.2, 5.2, 0.45, cfg.coat, TexId.FABRIC, 0.55);
      mb.addOrientedBox(rackX + 2.7, 12.2, cfg.z - 2.6, 1.5, 6.8, 1.5, Math.PI * 0.5, 0.14, cfg.coat, TexId.FABRIC, 0.45);
      mb.addOrientedBox(rackX + 2.7, 12.2, cfg.z + 2.6, 1.5, 6.8, 1.5, Math.PI * 0.5, -0.14, cfg.coat, TexId.FABRIC, 0.45);
      mb.addBox(rackX + 3.7, 15.6, cfg.z, 0.5, 2.2, 2.4, cfg.accent, TexId.FABRIC, 0.3);
    }
  }

  // Classic freestanding bentwood coat tree stand at north end of tile with tripod base, hooks & hat
  const tx = 14.55 * ts;
  const tz = 17.28 * ts;
  mb.addShadowDisc(tx, 0, tz, 4.2, 4.2, 0.26);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    mb.addOrientedBox(
      tx + Math.cos(a) * 1.9,
      1.2,
      tz + Math.sin(a) * 1.9,
      3.6,
      1.1,
      0.95,
      a,
      0.48,
      wood,
      TexId.WOOD_GRAIN,
      0.45
    );
    // Curved upper branch hooks
    mb.addOrientedBox(
      tx + Math.cos(a) * 1.5,
      17.8,
      tz + Math.sin(a) * 1.5,
      2.8,
      0.65,
      0.65,
      a,
      -0.55,
      wood,
      TexId.WOOD_GRAIN,
      0.35
    );
    mb.addSphere(tx + Math.cos(a) * 2.7, 18.8, tz + Math.sin(a) * 2.7, 0.45, 0.45, 0.45, 6, 6, chrome, TexId.SOLID, 0.25);
  }
  mb.addCylinder(tx, 1.2, tz, 0.95, 0.65, 17.8, 10, wood, TexId.WOOD_GRAIN, 0.55);
  // Dark wool fedora hat perched on top finial of coat stand
  mb.addCylinder(tx, 19.2, tz, 3.1, 3.1, 0.45, 12, rgb(38, 40, 48), TexId.FABRIC, 0.45);
  mb.addCylinder(tx, 19.65, tz, 1.95, 1.7, 2.1, 12, rgb(44, 46, 56), TexId.FABRIC, 0.45);
  mb.addCylinder(tx, 19.75, tz, 2.02, 2.02, 0.5, 12, rgb(168, 42, 44), TexId.SOLID, 0.25);
}
