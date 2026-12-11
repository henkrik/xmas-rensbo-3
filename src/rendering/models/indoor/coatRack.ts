import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, darkenColor, lightenColor, rgb } from '../meshBuilder';

const WOOD_OAK = rgb(122, 76, 40);
const WOOD_DARK = rgb(88, 52, 26);
const BRASS = rgb(214, 174, 88);
const IRON = rgb(48, 52, 62);
const FUR_CREAM = rgb(240, 234, 222);

function addWinterBoot(
  mb: MeshBuilder,
  x: number,
  z: number,
  yaw: number,
  leather: Color4,
  sole: Color4
): void {
  const ol = 0.22;
  const cx = Math.cos(yaw);
  const sz = Math.sin(yaw);
  // Thick lugged sole
  mb.addOrientedBox(x + cx * 0.7, 0.45, z + sz * 0.7, 3.6, 0.8, 1.75, yaw, 0, sole, TexId.SOLID, ol);
  // Rounded toe box & vamp
  mb.addOrientedEllipsoid(x + cx * 1.45, 1.25, z + sz * 1.45, 1.4, 0.85, 0.92, yaw, 0, 4, 6, leather, TexId.FABRIC, ol);
  // Boot shaft & fluffy shearling fur cuff
  mb.addCylinder(x - cx * 0.35, 0.8, z - sz * 0.35, 0.95, 1.08, 3.6, 6, leather, TexId.FABRIC, ol);
  mb.addCylinder(x - cx * 0.35, 4.25, z - sz * 0.35, 1.22, 1.22, 0.72, 6, FUR_CREAM, TexId.VELVET_FUR, ol);
}

export function addHallwayCoatRack3D(mb: MeshBuilder, ts: number): void {
  const rackX = 14.08 * ts;
  const rackZ = 18.0 * ts;
  const ol = 0.24;

  // Wall-mounted oak backboard with routed trim & beveled upper hat shelf
  mb.addBeveledBox(rackX + 0.5, 18.9, rackZ, 1.4, 2.8, 26.4, 0.25, WOOD_OAK, TexId.WOOD_GRAIN, ol);
  mb.addBox(rackX + 1.1, 19.3, rackZ, 0.35, 1.6, 24.8, lightenColor(WOOD_OAK, 0.06), TexId.WOOD_GRAIN, 0);
  mb.addBeveledBox(rackX + 2.3, 21.7, rackZ, 4.8, 0.95, 26.8, 0.25, WOOD_OAK, TexId.WOOD_GRAIN, ol);

  // Wrought-iron brackets under the hat shelf
  for (const bz of [rackZ - 9.5, rackZ + 9.5]) {
    mb.addOrientedBox(rackX + 1.9, 20.1, bz, 3.3, 0.65, 0.65, 0, -0.72, IRON, TexId.METAL_BRUSHED, 0.22);
  }

  // Items on the upper hat shelf: folded knit beanie & woven storage basket
  mb.addSphere(rackX + 2.4, 23.2, rackZ - 6.8, 1.75, 1.25, 1.75, 4, 6, rgb(164, 46, 48), TexId.FABRIC, ol);
  mb.addBox(rackX + 2.4, 24.3, rackZ - 6.8, 0.9, 0.85, 0.9, FUR_CREAM, TexId.VELVET_FUR, 0.2);
  mb.addBox(rackX + 2.4, 22.65, rackZ + 6.5, 3.8, 2.8, 6.2, rgb(174, 134, 84), TexId.WOOD_GRAIN, ol);

  // Brass hooks, wooden hangers & sculpted winter parkas/coats
  const coatConfigs: Array<{ z: number; coat: Color4 | null; accent: Color4; hasScarf?: boolean }> = [
    { z: rackZ - 7.8, coat: rgb(176, 42, 46), accent: FUR_CREAM },
    { z: rackZ, coat: rgb(38, 62, 106), accent: rgb(196, 172, 118), hasScarf: true },
    { z: rackZ + 7.8, coat: null, accent: WOOD_OAK, hasScarf: true },
  ];

  for (const cfg of coatConfigs) {
    // Brass wall peg & hook
    mb.addCylinder(rackX + 1.45, 19.65, cfg.z, 0.32, 0.42, 1.35, 6, BRASS, TexId.METAL_BRUSHED, 0.22);
    mb.addBox(rackX + 2.5, 19.9, cfg.z, 0.55, 0.55, 0.55, BRASS, TexId.METAL_BRUSHED, 0.2);
    mb.addSegmentCylinder(
      [rackX + 2.45, 19.6, cfg.z],
      [rackX + 2.45, 18.2, cfg.z],
      0.16,
      0.16,
      5,
      BRASS,
      TexId.METAL_BRUSHED,
      0.2
    );

    // Triangular wooden coat hanger frame
    mb.addOrientedBox(rackX + 2.55, 17.5, cfg.z - 1.65, 0.5, 0.6, 3.8, Math.PI * 0.5, 0.42, WOOD_OAK, TexId.WOOD_GRAIN, 0.22);
    mb.addOrientedBox(rackX + 2.55, 17.5, cfg.z + 1.65, 0.5, 0.6, 3.8, Math.PI * 0.5, -0.42, WOOD_OAK, TexId.WOOD_GRAIN, 0.22);
    mb.addBox(rackX + 2.55, 16.5, cfg.z, 0.45, 0.45, 6.2, WOOD_OAK, TexId.WOOD_GRAIN, 0.22);

    if (cfg.coat) {
      // Sculpted winter coat torso with flared lower skirt
      mb.addBeveledBox(rackX + 2.8, 7.6, cfg.z, 2.35, 9.6, 5.4, 0.5, cfg.coat, TexId.FABRIC, ol);
      // Rounded draped sleeves
      mb.addSegmentCylinder(
        [rackX + 2.75, 16.4, cfg.z - 2.6],
        [rackX + 2.85, 9.4, cfg.z - 3.3],
        0.95,
        0.82,
        6,
        cfg.coat,
        TexId.FABRIC,
        ol
      );
      mb.addSegmentCylinder(
        [rackX + 2.75, 16.4, cfg.z + 2.6],
        [rackX + 2.85, 9.4, cfg.z + 3.3],
        0.95,
        0.82,
        6,
        cfg.coat,
        TexId.FABRIC,
        ol
      );
      // Plush collar / hood trim & brass toggle buttons
      mb.addCylinder(rackX + 3.0, 16.45, cfg.z, 1.55, 1.65, 1.05, 7, cfg.accent, TexId.VELVET_FUR, 0.22);
      for (const by of [14.8, 12.6, 10.4]) {
        mb.addBox(rackX + 4.05, by, cfg.z, 0.36, 0.36, 0.36, BRASS, TexId.METAL_BRUSHED, 0.2);
      }
      // Cozy knit scarf draped over the navy overcoat
      if (cfg.hasScarf) {
        mb.addBox(rackX + 4.15, 10.4, cfg.z - 0.7, 0.65, 6.2, 1.35, rgb(186, 52, 48), TexId.FABRIC, 0.22);
        mb.addBox(rackX + 4.2, 11.2, cfg.z - 0.7, 0.7, 0.45, 1.4, FUR_CREAM, TexId.FABRIC, 0);
        mb.addBox(rackX + 4.2, 13.4, cfg.z - 0.7, 0.7, 0.45, 1.4, FUR_CREAM, TexId.FABRIC, 0);
      }
    } else if (cfg.hasScarf) {
      // Cozy knit scarf draped casually over the empty third hanger
      mb.addBox(rackX + 2.85, 10.2, cfg.z - 0.8, 0.75, 6.6, 1.45, rgb(48, 108, 86), TexId.FABRIC, 0.22);
      mb.addBox(rackX + 2.85, 11.4, cfg.z + 0.8, 0.75, 5.4, 1.45, rgb(48, 108, 86), TexId.FABRIC, 0.22);
      mb.addBox(rackX + 2.9, 11.2, cfg.z - 0.8, 0.8, 0.45, 1.5, FUR_CREAM, TexId.FABRIC, 0);
    }
  }

  // Dark rubber boot tray & 2 neatly paired sets of winter boots at the base
  mb.addBox(rackX + 3.4, 0, rackZ, 5.4, 0.35, 19.0, IRON, TexId.SOLID, 0);
  // Pair 1: Warm chestnut leather shearling boots
  addWinterBoot(mb, rackX + 3.2, rackZ - 6.4, 0.12, rgb(128, 74, 40), rgb(44, 38, 36));
  addWinterBoot(mb, rackX + 3.2, rackZ - 3.9, -0.06, rgb(128, 74, 40), rgb(44, 38, 36));
  // Pair 2: Deep forest-green winter snow boots
  addWinterBoot(mb, rackX + 3.2, rackZ + 3.6, 0.08, rgb(44, 78, 64), rgb(38, 42, 46));
  addWinterBoot(mb, rackX + 3.2, rackZ + 6.1, -0.1, rgb(44, 78, 64), rgb(38, 42, 46));

  // Freestanding turned wooden hall tree at north end of tile
  const tx = 14.55 * ts;
  const tz = 17.28 * ts;
  mb.addShadowDisc(tx, 0, tz, 4.3, 4.3, 0.26);

  // Turned central wooden column with lathe rings
  mb.addCylinder(tx, 1.1, tz, 1.25, 0.95, 2.8, 8, WOOD_DARK, TexId.WOOD_GRAIN, ol);
  mb.addCylinder(tx, 3.85, tz, 1.18, 1.18, 0.65, 8, WOOD_OAK, TexId.WOOD_GRAIN, ol);
  mb.addCylinder(tx, 4.5, tz, 0.92, 0.68, 13.7, 8, WOOD_OAK, TexId.WOOD_GRAIN, ol);
  mb.addCylinder(tx, 10.9, tz, 1.05, 1.05, 0.6, 8, WOOD_DARK, TexId.WOOD_GRAIN, ol);
  mb.addCylinder(tx, 18.2, tz, 0.88, 0.55, 1.1, 8, WOOD_DARK, TexId.WOOD_GRAIN, ol);

  // 4 splayed scroll feet + 4 curved brass crown hooks
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Splayed scroll leg (2-segment curve) + brass foot cap
    const footMid: [number, number, number] = [tx + ca * 2.1, 1.6, tz + sa * 2.1];
    const footEnd: [number, number, number] = [tx + ca * 3.5, 0.35, tz + sa * 3.5];
    mb.addSegmentCylinder([tx + ca * 0.7, 2.6, tz + sa * 0.7], footMid, 0.55, 0.45, 5, WOOD_OAK, TexId.WOOD_GRAIN, ol);
    mb.addSegmentCylinder(footMid, footEnd, 0.45, 0.34, 5, WOOD_DARK, TexId.WOOD_GRAIN, ol);
    mb.addBox(footEnd[0], 0.1, footEnd[2], 0.72, 0.55, 0.72, BRASS, TexId.METAL_BRUSHED, 0.2);

    // Curved brass S-hook at top crown
    const hookMid: [number, number, number] = [tx + ca * 1.9, 17.3, tz + sa * 1.9];
    const hookTip: [number, number, number] = [tx + ca * 2.85, 18.7, tz + sa * 2.85];
    mb.addSegmentCylinder([tx + ca * 0.65, 17.8, tz + sa * 0.65], hookMid, 0.24, 0.2, 5, BRASS, TexId.METAL_BRUSHED, 0.22);
    mb.addSegmentCylinder(hookMid, hookTip, 0.2, 0.18, 5, BRASS, TexId.METAL_BRUSHED, 0.22);
    mb.addBox(hookTip[0], hookTip[1] - 0.2, hookTip[2], 0.52, 0.52, 0.52, BRASS, TexId.METAL_BRUSHED, 0.2);
  }

  // Dark wool fedora hat perched on top finial of hall tree
  mb.addCylinder(tx, 19.25, tz, 3.15, 3.15, 0.42, 10, rgb(38, 40, 48), TexId.FABRIC, ol);
  mb.addCylinder(tx, 19.65, tz, 1.98, 1.68, 2.15, 10, rgb(44, 46, 56), TexId.FABRIC, ol);
  mb.addCylinder(tx, 19.75, tz, 2.04, 2.04, 0.48, 10, rgb(168, 42, 44), TexId.SOLID, 0.2);
  mb.addBox(tx, 21.75, tz, 2.2, 0.25, 0.6, darkenColor(rgb(44, 46, 56), 0.78), TexId.FABRIC, 0);
}
