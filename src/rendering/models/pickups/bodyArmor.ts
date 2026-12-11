import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addBodyArmor3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  cx: number,
  cz: number,
  elapsedTime: number
): void {
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 5);
  translucent.addShadowDisc(cx, 0.03, cz, 6.2 + pulse * 0.5, 6.2 + pulse * 0.5, 0.35);
  translucent.addTorus(
    cx,
    0.22,
    cz,
    5.4,
    0.28,
    16,
    5,
    'y',
    rgb(62, 132, 255, 0.78),
    TexId.EMISSIVE_GLOW,
    0
  );

  const bob = Math.sin(elapsedTime * 3.2) * 0.55;
  const baseY = 1.4 + bob;

  // Palette: Switch 2 tactical/Hyrule cuirass vest (navy ballistic weave + slate steel plates + brass hardware)
  const navyDark = rgb(20, 36, 78);
  const navyMain = rgb(28, 50, 108);
  const plateBlue = rgb(48, 82, 152);
  const plateSlate = rgb(58, 76, 114);
  const plateHighlight = rgb(78, 116, 184);
  const strapDark = rgb(28, 34, 46);
  const pouchNavy = rgb(32, 44, 72);
  const brassGold = rgb(212, 174, 78);
  const steelBuckle = rgb(164, 176, 194);

  // Ballistic weave under-vest core (waist + upper torso)
  opaque.addBeveledBox(cx, baseY, cz, 5.2, 2.0, 2.8, 0.35, navyDark, TexId.FABRIC, 0.24);
  opaque.addBeveledBox(cx, baseY + 1.85, cz, 5.8, 3.6, 3.1, 0.45, navyMain, TexId.FABRIC, 0.26);

  // Side cummerbund ballistic panels
  for (const sx of [-1, 1]) {
    opaque.addBox(cx + sx * 2.82, baseY + 0.35, cz, 0.45, 2.1, 2.55, strapDark, TexId.FABRIC, 0.22);
  }

  // Front beveled chest & abdominal trauma plates (+Z)
  opaque.addBeveledBox(cx, baseY + 2.35, cz + 1.35, 4.1, 2.75, 0.75, 0.32, plateBlue, TexId.METAL_BRUSHED, 0.24);
  opaque.addBox(cx, baseY + 2.65, cz + 1.72, 1.05, 2.1, 0.26, plateHighlight, TexId.METAL_BRUSHED, 0);
  opaque.addOrientedBox(
    cx,
    baseY + 4.05,
    cz + 1.85,
    0.82,
    0.82,
    0.22,
    0,
    Math.PI * 0.25,
    brassGold,
    TexId.METAL_BRUSHED,
    0
  );
  opaque.addBeveledBox(cx, baseY + 0.55, cz + 1.25, 3.5, 1.65, 0.65, 0.25, plateSlate, TexId.METAL_BRUSHED, 0.22);

  // Back beveled trauma plates & spine ridge (-Z)
  opaque.addBeveledBox(cx, baseY + 2.35, cz - 1.35, 4.1, 2.75, 0.75, 0.32, plateBlue, TexId.METAL_BRUSHED, 0.24);
  opaque.addBox(cx, baseY + 2.55, cz - 1.72, 0.95, 2.25, 0.26, plateHighlight, TexId.METAL_BRUSHED, 0);
  opaque.addBeveledBox(cx, baseY + 0.55, cz - 1.25, 3.5, 1.65, 0.65, 0.25, plateSlate, TexId.METAL_BRUSHED, 0.22);

  // Sculpted shoulder straps, angled pauldrons, and brass/steel buckles
  for (const sx of [-1, 1]) {
    // Padded ballistic shoulder strap
    opaque.addBeveledBox(cx + sx * 2.02, baseY + 5.25, cz, 1.35, 1.45, 2.65, 0.28, strapDark, TexId.FABRIC, 0.24);
    // Angled armored shoulder pauldron cap
    opaque.addOrientedBox(
      cx + sx * 2.92,
      baseY + 5.65,
      cz,
      1.65,
      0.55,
      2.55,
      0,
      -sx * 0.34,
      plateBlue,
      TexId.METAL_BRUSHED,
      0.24
    );
    // Front shoulder buckle hardware
    opaque.addBox(cx + sx * 2.02, baseY + 5.05, cz + 1.42, 0.76, 0.58, 0.26, brassGold, TexId.METAL_BRUSHED, 0);
  }

  // Armored collar guard (back gorget + left/right wings)
  opaque.addBeveledBox(cx, baseY + 5.45, cz - 1.15, 2.9, 1.05, 0.55, 0.18, plateSlate, TexId.METAL_BRUSHED, 0.22);
  for (const sx of [-1, 1]) {
    opaque.addOrientedBox(
      cx + sx * 1.42,
      baseY + 5.95,
      cz - 0.35,
      0.45,
      0.95,
      1.35,
      sx * 0.28,
      0,
      plateSlate,
      TexId.METAL_BRUSHED,
      0.22
    );
  }

  // Tactical waist belt
  opaque.addBox(cx, baseY + 0.12, cz, 5.55, 0.44, 3.15, strapDark, TexId.FABRIC, 0.2);

  // 3 front utility/mag pouches with flaps & brass/steel buckles
  for (const ox of [-1.48, 0, 1.48]) {
    opaque.addBox(cx + ox, baseY + 0.38, cz + 1.68, 1.18, 1.38, 0.58, pouchNavy, TexId.FABRIC, 0.2);
    opaque.addBox(cx + ox, baseY + 1.34, cz + 1.72, 1.24, 0.44, 0.64, navyMain, TexId.FABRIC, 0);
    opaque.addBox(cx + ox, baseY + 1.16, cz + 2.02, 0.42, 0.34, 0.16, steelBuckle, TexId.METAL_BRUSHED, 0);
  }

  // 2 side utility pouches with clasps
  for (const sx of [-1, 1]) {
    opaque.addBox(cx + sx * 3.08, baseY + 0.48, cz, 0.55, 1.28, 1.45, pouchNavy, TexId.FABRIC, 0);
    opaque.addBox(cx + sx * 3.36, baseY + 1.05, cz, 0.16, 0.34, 0.44, brassGold, TexId.METAL_BRUSHED, 0);
  }
}
