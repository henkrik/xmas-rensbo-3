import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addC4Explosive3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  cx: number,
  cz: number,
  elapsedTime: number,
  fastBlink: boolean
): void {
  translucent.addShadowDisc(cx, 0.02, cz, 4.8, 4.0, 0.34);

  const c4Olive = rgb(98, 112, 76);
  const c4OliveDark = rgb(82, 95, 64);
  const strapDark = rgb(34, 38, 44);
  const brassClasp = rgb(196, 158, 72);
  const steelDark = rgb(52, 58, 66);
  const keypadBody = rgb(44, 50, 58);
  const keyCap = rgb(172, 178, 184);
  const wireRed = rgb(198, 46, 38);
  const wireYellow = rgb(218, 176, 44);

  // Bundled triple C4 demolition bricks (two base bricks + one top brick)
  opaque.addBeveledBox(cx, 0, cz - 0.92, 4.7, 1.35, 1.68, 0.18, c4Olive, TexId.FABRIC, 0.26);
  opaque.addBeveledBox(cx, 0, cz + 0.92, 4.7, 1.35, 1.68, 0.18, c4OliveDark, TexId.FABRIC, 0.26);
  opaque.addBeveledBox(cx - 0.2, 1.32, cz, 4.35, 1.24, 2.08, 0.18, c4Olive, TexId.FABRIC, 0.25);

  // Tactical webbing straps wrapping the bundle
  opaque.addBox(cx - 1.35, 0.02, cz, 0.56, 2.66, 3.68, strapDark, TexId.FABRIC, 0.24);
  opaque.addBox(cx + 1.15, 0.02, cz, 0.56, 2.66, 3.68, strapDark, TexId.FABRIC, 0.24);
  opaque.addBox(cx, 1.1, cz, 4.92, 0.34, 0.62, strapDark, TexId.FABRIC, 0.22);

  // Brass & steel tactical buckle clasps on top of straps
  opaque.addBox(cx - 1.35, 2.64, cz, 0.74, 0.24, 0.86, brassClasp, TexId.METAL_BRUSHED, 0.22);
  opaque.addBox(cx - 1.35, 2.74, cz, 0.42, 0.18, 0.48, steelDark, TexId.METAL_BRUSHED, 0.18);
  opaque.addBox(cx + 1.15, 2.64, cz, 0.74, 0.24, 0.86, brassClasp, TexId.METAL_BRUSHED, 0.22);
  opaque.addBox(cx + 1.15, 2.74, cz, 0.42, 0.18, 0.48, steelDark, TexId.METAL_BRUSHED, 0.18);

  // Angled digital keypad timer module
  const kpPitch = 0.22;
  opaque.addOrientedBox(
    cx - 0.12,
    2.96,
    cz + 0.06,
    2.25,
    0.58,
    1.88,
    0,
    kpPitch,
    keypadBody,
    TexId.METAL_BRUSHED,
    0.25
  );

  // Recessed LCD timer readout screen
  const screenColor = fastBlink ? rgb(255, 84, 52) : rgb(86, 214, 128);
  opaque.addOrientedBox(
    cx - 0.62,
    3.33,
    cz + 0.06,
    0.72,
    0.1,
    1.36,
    0,
    kpPitch,
    screenColor,
    TexId.EMISSIVE_GLOW,
    0.16
  );

  // 2x3 tactile keypad buttons
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = cx + 0.08 + row * 0.42;
      const bz = cz - 0.42 + col * 0.46;
      const by = 3.2 - row * 0.09;
      opaque.addOrientedBox(bx, by, bz, 0.24, 0.12, 0.28, 0, kpPitch, keyCap, TexId.SOLID, 0.12);
    }
  }

  // Blinking status LED indicator + metal collar
  const blinkRate = fastBlink ? 14 : 3.5;
  const ledLit = Math.floor(elapsedTime * blinkRate) % 2 === 0;
  opaque.addCylinder(cx - 0.88, 3.24, cz - 0.62, 0.28, 0.24, 0.18, 8, steelDark, TexId.METAL_BRUSHED, 0.18);
  opaque.addSphere(
    cx - 0.88,
    3.48,
    cz - 0.62,
    0.24,
    0.22,
    0.24,
    6,
    6,
    ledLit ? rgb(255, 52, 42) : rgb(98, 22, 22),
    ledLit ? TexId.EMISSIVE_GLOW : TexId.SOLID,
    0.16
  );

  // Brass blasting cap inserted into right side of top brick
  opaque.addSegmentCylinder(
    [cx + 1.85, 1.98, cz - 0.32],
    [cx + 2.48, 1.98, cz - 0.32],
    0.22,
    0.2,
    8,
    brassClasp,
    TexId.METAL_BRUSHED,
    0.2
  );

  // Coiled detonator wire loop (red & yellow insulated leads)
  const redPts: Array<readonly [number, number, number]> = [
    [cx + 0.92, 3.05, cz - 0.32],
    [cx + 1.65, 3.32, cz - 0.72],
    [cx + 2.45, 2.86, cz - 0.88],
    [cx + 2.72, 2.25, cz - 0.56],
    [cx + 2.42, 1.98, cz - 0.32],
  ];
  for (let i = 0; i < redPts.length - 1; i++) {
    opaque.addSegmentCylinder(redPts[i], redPts[i + 1], 0.09, 0.09, 6, wireRed, TexId.SOLID, 0.14, false, false);
  }

  const yellowPts: Array<readonly [number, number, number]> = [
    [cx + 0.92, 3.02, cz + 0.28],
    [cx + 1.72, 3.16, cz + 0.72],
    [cx + 2.48, 2.55, cz + 0.45],
    [cx + 2.42, 1.98, cz - 0.18],
  ];
  for (let i = 0; i < yellowPts.length - 1; i++) {
    opaque.addSegmentCylinder(
      yellowPts[i],
      yellowPts[i + 1],
      0.085,
      0.085,
      6,
      wireYellow,
      TexId.SOLID,
      0.14,
      false,
      false
    );
  }
}
