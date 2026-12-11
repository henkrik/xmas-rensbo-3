import { MotorcycleState } from '../../../world/gameState';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addMotorcycle3D(
  mb: MeshBuilder,
  translucentMb: MeshBuilder,
  motorcycle: MotorcycleState,
  elapsedTime: number
): void {
  const cx = motorcycle.x + motorcycle.width * 0.5;
  const cz = motorcycle.y + motorcycle.height * 0.5;
  const baseY = getTerrainHeight(cx, cz, 'level-outside');
  translucentMb.addShadowDisc(cx, baseY, cz, 11.2, 5.6, 0.36);

  // Stylized black cruiser palette
  const blackGloss = rgb(28, 32, 42);
  const blackFrame = rgb(20, 24, 32);
  const rubber = rgb(20, 22, 28);
  const chrome = rgb(218, 226, 238);
  const brushedMetal = rgb(144, 154, 170);
  const engineDark = rgb(52, 58, 70);
  const leather = rgb(52, 34, 24);
  const leatherDark = rgb(34, 24, 18);
  const leatherHighlight = rgb(68, 46, 32);
  const headlampGlow = rgb(255, 246, 178);
  const taillightGlow = rgb(240, 38, 48);
  const amberGlow = rgb(255, 178, 46);

  if (motorcycle.status === 'crashed') {
    mb.addOrientedBox(cx, baseY + 2.4, cz, 16.5, 3.2, 6.2, 0.4, 1.1, blackGloss, TexId.METAL_BRUSHED, 0.28);
    mb.addTorus(cx - 5.2, baseY + 1.6, cz - 1.4, 2.4, 0.95, 10, 6, 'y', rubber, TexId.SOLID, 0.26);
    mb.addTorus(cx + 5.2, baseY + 1.8, cz + 1.8, 2.4, 0.95, 10, 6, 'y', rubber, TexId.SOLID, 0.26);
    for (let i = 0; i < 4; i++) {
      const p = (elapsedTime * 0.9 + i * 0.25) % 1;
      translucentMb.addSphere(
        cx + Math.sin(elapsedTime * 3 + i) * 2.5,
        baseY + 5 + p * 15,
        cz,
        2.0 + p * 2.6,
        1.8 + p * 2.2,
        2.0 + p * 2.6,
        8,
        10,
        rgb(176, 184, 196, (1 - p) * 0.65),
        TexId.SOLID,
        0
      );
    }
    return;
  }

  // 1. Front (+6.8) & Rear (-6.8) Wheels: Rubber Tires, Chrome Rims, Brake Rotors & Spokes
  for (const wx of [-6.8, 6.8] as const) {
    const wheelX = cx + wx;
    const wheelY = baseY + 3.4;

    // Rubber tire torus
    mb.addTorus(wheelX, wheelY, cz, 2.5, 0.98, 12, 6, 'z', rubber, TexId.SOLID, 0.28);
    // Chrome outer rim ring
    mb.addTorus(wheelX, wheelY, cz, 1.78, 0.2, 10, 4, 'z', chrome, TexId.METAL_BRUSHED, 0);
    // Center hub axle
    mb.addSegmentCylinder(
      [wheelX, wheelY, cz - 1.15],
      [wheelX, wheelY, cz + 1.15],
      0.52,
      0.52,
      8,
      chrome,
      TexId.METAL_BRUSHED,
      0
    );
    // Brushed-metal brake rotor disc (right side)
    mb.addSegmentCylinder(
      [wheelX, wheelY, cz + 0.55],
      [wheelX, wheelY, cz + 0.72],
      1.32,
      1.32,
      10,
      brushedMetal,
      TexId.METAL_BRUSHED,
      0
    );
    // 6 thin chrome spokes (outline 0)
    for (let s = 0; s < 6; s++) {
      const ang = (s / 6) * Math.PI * 2;
      const sx = Math.cos(ang);
      const sy = Math.sin(ang);
      mb.addSegmentCylinder(
        [wheelX + sx * 0.42, wheelY + sy * 0.42, cz],
        [wheelX + sx * 1.72, wheelY + sy * 1.72, cz],
        0.1,
        0.1,
        5,
        chrome,
        TexId.METAL_BRUSHED,
        0,
        false,
        false
      );
    }
  }

  // 2. Tubular Cruiser Frame, Rear Swingarm & V-Twin Engine Block with Cooling Fins
  // Rear swingarm tubes (both sides)
  for (const side of [-1, 1] as const) {
    mb.addSegmentCylinder(
      [cx - 6.8, baseY + 3.4, cz + side * 1.25],
      [cx - 1.6, baseY + 3.3, cz + side * 1.15],
      0.28,
      0.32,
      6,
      blackFrame,
      TexId.SOLID,
      0.24
    );
    // Angled rear shock absorbers (chrome springs)
    mb.addSegmentCylinder(
      [cx - 6.2, baseY + 3.7, cz + side * 1.35],
      [cx - 4.0, baseY + 5.7, cz + side * 1.25],
      0.26,
      0.26,
      6,
      chrome,
      TexId.METAL_BRUSHED,
      0
    );
    // Front frame downtubes
    mb.addSegmentCylinder(
      [cx + 3.9, baseY + 7.4, cz + side * 0.55],
      [cx + 2.4, baseY + 2.4, cz + side * 1.05],
      0.28,
      0.28,
      6,
      blackFrame,
      TexId.SOLID,
      0.24
    );
    // Lower cradle rails
    mb.addSegmentCylinder(
      [cx + 2.4, baseY + 2.4, cz + side * 1.05],
      [cx - 2.2, baseY + 2.4, cz + side * 1.05],
      0.28,
      0.28,
      6,
      blackFrame,
      TexId.SOLID,
      0.24
    );
  }

  // Lower crankcase & transmission housing with brushed-metal cooling fin strips
  mb.addBeveledBox(cx - 0.2, baseY + 2.2, cz, 5.4, 2.2, 3.2, 0.4, engineDark, TexId.METAL_BRUSHED, 0.26);
  for (const finY of [2.55, 3.0, 3.45, 3.9]) {
    mb.addBox(cx - 0.2, baseY + finY, cz, 5.75, 0.16, 3.55, brushedMetal, TexId.METAL_BRUSHED, 0);
  }
  // V-Twin angled cylinder jugs + brushed-metal cooling fins
  for (const [ox, pitch] of [
    [1.1, -0.32],
    [-1.1, 0.32],
  ] as const) {
    mb.addOrientedBox(cx + ox, baseY + 4.4, cz, 2.0, 2.5, 2.5, 0, pitch, engineDark, TexId.METAL_BRUSHED, 0.24);
    for (const fy of [-0.65, 0, 0.65]) {
      mb.addOrientedBox(
        cx + ox - fy * Math.sin(pitch),
        baseY + 4.4 + fy * Math.cos(pitch),
        cz,
        2.35,
        0.2,
        2.85,
        0,
        pitch,
        brushedMetal,
        TexId.METAL_BRUSHED,
        0
      );
    }
    // Chrome rocker head cap
    mb.addOrientedBox(
      cx + ox - 1.25 * Math.sin(pitch),
      baseY + 4.4 + 1.25 * Math.cos(pitch),
      cz,
      2.1,
      0.42,
      2.6,
      0,
      pitch,
      chrome,
      TexId.METAL_BRUSHED,
      0
    );
  }
  // Round chrome air-cleaner cover on right side
  mb.addSegmentCylinder(
    [cx + 0.1, baseY + 4.5, cz + 1.35],
    [cx + 0.1, baseY + 4.5, cz + 2.05],
    1.05,
    0.95,
    10,
    chrome,
    TexId.METAL_BRUSHED,
    0
  );
  // Rider footpegs
  for (const side of [-1, 1] as const) {
    mb.addSegmentCylinder(
      [cx + 2.0, baseY + 2.4, cz + side * 1.1],
      [cx + 2.0, baseY + 2.35, cz + side * 2.55],
      0.2,
      0.24,
      6,
      chrome,
      TexId.METAL_BRUSHED,
      0
    );
  }

  // 3. Chrome Twin Exhaust Pipes (swept dual shotgun pipes on right side)
  for (const [py, zOff] of [
    [baseY + 2.15, 2.0],
    [baseY + 3.05, 2.15],
  ] as const) {
    // Header curve from V-twin cylinder
    mb.addSegmentCylinder(
      [cx + 1.3, py + 1.5, cz + 1.15],
      [cx + 0.6, py, cz + zOff],
      0.34,
      0.36,
      6,
      chrome,
      TexId.METAL_BRUSHED,
      0.22
    );
    // Main straight cruiser muffler pipe
    mb.addSegmentCylinder(
      [cx + 0.6, py, cz + zOff],
      [cx - 8.2, py + 0.35, cz + zOff],
      0.38,
      0.52,
      7,
      chrome,
      TexId.METAL_BRUSHED,
      0.24
    );
    // Dark inner exhaust bore
    mb.addSegmentCylinder(
      [cx - 8.15, py + 0.35, cz + zOff],
      [cx - 8.32, py + 0.35, cz + zOff],
      0.34,
      0.34,
      6,
      blackFrame,
      TexId.SOLID,
      0
    );
  }

  // 4. Sculpted Teardrop Fuel Tank & Stepped Leather Saddle
  mb.addOrientedEllipsoid(cx + 2.1, baseY + 6.55, cz, 3.55, 1.65, 1.95, 0, 0.16, 7, 10, blackGloss, TexId.METAL_BRUSHED, 0.28);
  // Chrome fuel cap & subtle center tank console strip
  mb.addCylinder(cx + 2.4, baseY + 8.05, cz, 0.55, 0.5, 0.35, 8, chrome, TexId.METAL_BRUSHED, 0);
  mb.addOrientedBox(cx + 1.4, baseY + 7.85, cz, 3.2, 0.22, 0.65, 0, 0.16, brushedMetal, TexId.METAL_BRUSHED, 0);

  // Stepped smooth dark-leather cruiser saddle (rider bucket + raised rear pillion pad)
  mb.addOrientedEllipsoid(cx - 2.3, baseY + 5.7, cz, 2.7, 0.95, 1.82, 0, -0.06, 7, 10, leather, TexId.SOLID, 0.26);
  mb.addOrientedEllipsoid(cx - 2.2, baseY + 6.18, cz, 2.1, 0.35, 1.38, 0, -0.06, 5, 8, leatherHighlight, TexId.SOLID, 0);
  mb.addOrientedEllipsoid(cx - 5.1, baseY + 6.3, cz, 1.9, 0.82, 1.42, 0, 0.08, 7, 10, leatherDark, TexId.SOLID, 0.24);
  mb.addOrientedEllipsoid(cx - 5.05, baseY + 6.68, cz, 1.4, 0.3, 1.05, 0, 0.08, 5, 8, leather, TexId.SOLID, 0);

  // 5. Sculpted Rear & Front Fenders + Crimson Taillight
  // Rear fender hugging rear tire
  mb.addOrientedBox(cx - 6.8, baseY + 6.15, cz, 3.8, 0.55, 2.35, 0, -0.08, blackGloss, TexId.METAL_BRUSHED, 0.26);
  mb.addOrientedBox(cx - 9.0, baseY + 5.15, cz, 2.6, 0.5, 2.25, 0, 0.65, blackGloss, TexId.METAL_BRUSHED, 0.26);
  // Crimson rear taillight + plate bracket
  mb.addBox(cx - 9.85, baseY + 5.0, cz, 0.6, 0.9, 1.25, taillightGlow, TexId.EMISSIVE_GLOW, 0);
  // Front fender hugging front tire
  mb.addOrientedBox(cx + 6.8, baseY + 6.05, cz, 3.4, 0.45, 2.15, 0, 0.12, blackGloss, TexId.METAL_BRUSHED, 0.24);
  mb.addOrientedBox(cx + 4.8, baseY + 5.2, cz, 2.1, 0.42, 2.05, 0, 0.72, blackGloss, TexId.METAL_BRUSHED, 0);

  // 6. Angled Front Forks, Wide Handlebars, Grips, Mirrors & Round Glowing Headlamp
  for (const side of [-1, 1] as const) {
    // Twin angled chrome fork tubes from front axle up to triple tree
    mb.addSegmentCylinder(
      [cx + 6.8, baseY + 3.4, cz + side * 1.28],
      [cx + 4.2, baseY + 8.65, cz + side * 1.22],
      0.3,
      0.34,
      7,
      chrome,
      TexId.METAL_BRUSHED,
      0.26
    );
  }
  // Upper & lower triple-tree clamps
  mb.addOrientedBox(cx + 4.45, baseY + 8.15, cz, 1.0, 0.55, 2.9, 0, -0.45, blackFrame, TexId.SOLID, 0);
  mb.addOrientedBox(cx + 5.25, baseY + 6.55, cz, 1.0, 0.55, 2.9, 0, -0.45, blackFrame, TexId.SOLID, 0);

  // Wide swept cruiser handlebars + dark rubber grips + chrome mirrors
  mb.addSegmentCylinder(
    [cx + 4.1, baseY + 8.8, cz - 1.5],
    [cx + 4.1, baseY + 8.8, cz + 1.5],
    0.26,
    0.26,
    6,
    chrome,
    TexId.METAL_BRUSHED,
    0.24
  );
  for (const side of [-1, 1] as const) {
    // Swept bar arms
    mb.addSegmentCylinder(
      [cx + 4.1, baseY + 8.8, cz + side * 1.45],
      [cx + 3.3, baseY + 9.25, cz + side * 3.1],
      0.24,
      0.24,
      6,
      chrome,
      TexId.METAL_BRUSHED,
      0.24
    );
    // Rubber handlebar grips
    mb.addSegmentCylinder(
      [cx + 3.3, baseY + 9.25, cz + side * 3.05],
      [cx + 2.95, baseY + 9.3, cz + side * 4.25],
      0.32,
      0.32,
      6,
      rubber,
      TexId.SOLID,
      0
    );
    // Chrome mirror stalks & heads
    mb.addSegmentCylinder(
      [cx + 3.55, baseY + 9.15, cz + side * 2.55],
      [cx + 3.85, baseY + 10.35, cz + side * 3.05],
      0.1,
      0.1,
      5,
      chrome,
      TexId.METAL_BRUSHED,
      0
    );
    mb.addBox(cx + 3.85, baseY + 10.15, cz + side * 3.15, 0.45, 0.72, 1.15, chrome, TexId.METAL_BRUSHED, 0);
  }

  // Round chrome headlamp bucket + glowing LED lens + twin amber turn signals
  mb.addSegmentCylinder(
    [cx + 5.1, baseY + 7.45, cz],
    [cx + 6.45, baseY + 7.45, cz],
    1.05,
    1.25,
    10,
    chrome,
    TexId.METAL_BRUSHED,
    0.26
  );
  mb.addSegmentCylinder(
    [cx + 6.4, baseY + 7.45, cz],
    [cx + 6.68, baseY + 7.45, cz],
    1.08,
    0.96,
    10,
    headlampGlow,
    TexId.EMISSIVE_GLOW,
    0
  );
  for (const side of [-1, 1] as const) {
    mb.addSphere(cx + 5.6, baseY + 6.65, cz + side * 1.9, 0.42, 0.42, 0.42, 5, 6, amberGlow, TexId.EMISSIVE_GLOW, 0);
  }
}
