import { Cat } from '../../../entities/cat';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addCat3D(mb: MeshBuilder, translucentMb: MeshBuilder, cat: Cat, elapsedTime = 0): void {
  const cx = cat.x + cat.width * 0.5;
  const cz = cat.y + cat.height * 0.5;
  const baseY = cat.jumpZ ?? 0;
  const shadowScale = Math.max(0.55, 1 - baseY * 0.025);
  translucentMb.addShadowDisc(cx, 0, cz, 4.4 * shadowScale, 4.0 * shadowScale, 0.34 * shadowScale);

  const speed = Math.hypot(cat.vx, cat.vy);
  const isHostile = cat.mode === 'hostile' || cat.mode === 'latched';
  const isDead = cat.mode === 'dead';
  const isRunning = cat.mode === 'flee' || isHostile || speed > 1.5;
  const yaw =
    typeof cat.yaw === 'number'
      ? cat.yaw
      : speed > 0.5
        ? Math.atan2(cat.vy, cat.vx)
        : Math.PI / 2;
  const fx = Math.cos(yaw);
  const fz = Math.sin(yaw);
  const rx = -fz;
  const rz = fx;

  const blinkClock = cat.blinkRedTimer > 0 ? cat.blinkRedTimer : elapsedTime;
  const isRedBlink = isHostile && Math.floor(blinkClock * 10) % 2 === 0;

  // Rich midnight-feline palette with subtle fur value separation
  const coatMain = isRedBlink ? rgb(232, 38, 38) : rgb(34, 36, 48);
  const coatDeep = isRedBlink ? rgb(192, 24, 28) : rgb(22, 24, 34);
  const coatChest = isRedBlink ? rgb(248, 86, 76) : rgb(62, 66, 84);
  const pawWhite = isRedBlink ? rgb(255, 226, 222) : rgb(244, 246, 252);
  const earInner = isRedBlink ? rgb(255, 118, 112) : rgb(216, 124, 146);
  const nosePink = isRedBlink ? rgb(255, 152, 142) : rgb(242, 134, 158);
  const armorSteel = isRedBlink ? rgb(244, 72, 62) : rgb(78, 86, 108);
  const collarRed = rgb(206, 36, 48);
  const goldBell = rgb(246, 204, 68);
  const whiskerCol = rgb(222, 226, 238);

  if (isDead) {
    // Fallen feline in crimson puddle
    mb.addCylinder(cx, 0.06, cz, 5.4, 5.4, 0.14, 12, rgb(138, 12, 18), TexId.SOLID, 0);
    mb.addOrientedEllipsoid(cx, 1.05, cz, 2.9, 1.05, 1.75, yaw, 0, 5, 8, coatMain, TexId.VELVET_FUR, 0.26);
    mb.addOrientedEllipsoid(cx + fx * 2.85, 1.2, cz + fz * 2.85, 1.75, 1.15, 1.65, yaw, 0, 5, 8, coatMain, TexId.VELVET_FUR, 0.26);
    for (const side of [1, -1] as const) {
      mb.addCone(cx + fx * 2.4 + rx * side * 1.1, 1.8, cz + fz * 2.4 + rz * side * 1.1, 0.58, 1.45, 6, coatDeep, TexId.VELVET_FUR, 0.24);
    }
    return;
  }

  const runStride = isRunning ? Math.sin(elapsedTime * 18) * 1.35 : 0;

  if (isHostile) {
    // 1A. Hostile Arched-Back Headcrab-Pouncing Feline with Dark-Iron Dorsal & Shoulder Armor
    // Front ribcage rising steeply into arched spine
    mb.addOrientedEllipsoid(
      cx + fx * 1.35,
      baseY + 4.3,
      cz + fz * 1.35,
      2.15,
      1.65,
      1.62,
      yaw,
      -0.44,
      6,
      10,
      coatMain,
      TexId.VELVET_FUR,
      0.28
    );
    // High crooked dorsal peak
    mb.addOrientedEllipsoid(
      cx - fx * 0.1,
      baseY + 5.55,
      cz - fz * 0.1,
      2.05,
      1.85,
      1.55,
      yaw,
      0.04,
      6,
      10,
      coatMain,
      TexId.VELVET_FUR,
      0.28
    );
    // Rear haunches sloping steeply down behind the arch
    mb.addOrientedEllipsoid(
      cx - fx * 1.65,
      baseY + 4.15,
      cz - fz * 1.65,
      2.1,
      1.72,
      1.68,
      yaw,
      0.48,
      6,
      10,
      coatDeep,
      TexId.VELVET_FUR,
      0.28
    );
    // Puffed dorsal hackles & dark-steel spine armor plates
    mb.addOrientedBox(cx + fx * 0.1, baseY + 6.95, cz + fz * 0.1, 1.6, 0.65, 1.3, yaw, -0.1, armorSteel, TexId.METAL_BRUSHED, 0.24);
    mb.addCone(cx + fx * 0.35, baseY + 7.1, cz + fz * 0.35, 0.65, 1.75, 6, armorSteel, TexId.METAL_BRUSHED, 0.24);
    mb.addCone(cx - fx * 0.85, baseY + 6.75, cz - fz * 0.85, 0.58, 1.55, 6, coatDeep, TexId.VELVET_FUR, 0.24);
    mb.addCone(cx - fx * 1.85, baseY + 5.95, cz - fz * 1.85, 0.48, 1.25, 6, coatDeep, TexId.VELVET_FUR, 0.22);

    // Outstretched articulated headcrab-pouncing legs & splayed white claws
    for (const [fSign, rSign] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const pounceSpread = cat.mode === 'latched' ? 1.52 : 1.18;
      const isFront = fSign === 1;
      const hipFwd = isFront ? 1.85 : -1.95;
      const hipY = baseY + (isFront ? 4.0 : 3.9);
      const kneeFwd = fSign * (2.35 + runStride * 0.35);
      const pawFwd = fSign * (2.65 + runStride * 0.55);
      const pHip: [number, number, number] = [cx + fx * hipFwd + rx * rSign * 1.1, hipY, cz + fz * hipFwd + rz * rSign * 1.1];
      const pKnee: [number, number, number] = [
        cx + fx * kneeFwd + rx * rSign * (1.42 * pounceSpread),
        baseY + 2.15,
        cz + fz * kneeFwd + rz * rSign * (1.42 * pounceSpread),
      ];
      const pPaw: [number, number, number] = [
        cx + fx * pawFwd + rx * rSign * (1.35 * pounceSpread),
        baseY + 0.42,
        cz + fz * pawFwd + rz * rSign * (1.35 * pounceSpread),
      ];
      mb.addSegmentCylinder(pHip, pKnee, 0.68, 0.52, 6, coatMain, TexId.VELVET_FUR, 0.24, true, true);
      mb.addSphere(pKnee[0], pKnee[1], pKnee[2], 0.52, 0.52, 0.52, 4, 6, coatMain, TexId.VELVET_FUR, 0.22);
      mb.addSegmentCylinder(pKnee, pPaw, 0.5, 0.42, 6, coatDeep, TexId.VELVET_FUR, 0.24, true, true);
      mb.addOrientedEllipsoid(
        pPaw[0] + fx * 0.28,
        pPaw[1] - 0.05,
        pPaw[2] + fz * 0.28,
        0.72,
        0.4,
        0.58,
        yaw,
        0,
        4,
        6,
        pawWhite,
        TexId.SOLID,
        0.22
      );
    }
  } else if (isRunning) {
    // 1B. Sleek Stretched Running Feline Torso & Articulated Striding Legs
    mb.addOrientedEllipsoid(cx + fx * 1.35, baseY + 3.45, cz + fz * 1.35, 2.25, 1.55, 1.48, yaw, 0.08, 6, 10, coatMain, TexId.VELVET_FUR, 0.28);
    mb.addOrientedEllipsoid(cx - fx * 0.35, baseY + 3.35, cz - fz * 0.35, 2.0, 1.32, 1.28, yaw, -0.02, 5, 8, coatMain, TexId.VELVET_FUR, 0.26);
    mb.addOrientedEllipsoid(cx - fx * 1.95, baseY + 3.4, cz - fz * 1.95, 1.95, 1.5, 1.45, yaw, -0.1, 6, 10, coatDeep, TexId.VELVET_FUR, 0.28);
    mb.addOrientedEllipsoid(cx + fx * 2.55, baseY + 3.25, cz + fz * 2.55, 1.15, 1.22, 1.12, yaw, 0.22, 4, 6, coatChest, TexId.VELVET_FUR, 0.24);

    for (const [fSign, rSign] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const isFront = fSign === 1;
      const strideFwd = fSign * runStride * 0.65;
      const strideLift = Math.max(0, fSign * runStride * 0.35);
      const pHip: [number, number, number] = [
        cx + fx * (isFront ? 1.9 : -1.95) + rx * rSign * 1.05,
        baseY + 3.25,
        cz + fz * (isFront ? 1.9 : -1.95) + rz * rSign * 1.05,
      ];
      const pKnee: [number, number, number] = [
        cx + fx * ((isFront ? 1.8 : -2.25) + strideFwd * 0.5) + rx * rSign * 1.15,
        baseY + 1.75 + strideLift * 0.5,
        cz + fz * ((isFront ? 1.8 : -2.25) + strideFwd * 0.5) + rz * rSign * 1.15,
      ];
      const pPaw: [number, number, number] = [
        cx + fx * ((isFront ? 2.15 : -2.05) + strideFwd) + rx * rSign * 1.12,
        baseY + 0.38 + strideLift,
        cz + fz * ((isFront ? 2.15 : -2.05) + strideFwd) + rz * rSign * 1.12,
      ];
      const limbCol = isFront ? coatMain : coatDeep;
      mb.addSegmentCylinder(pHip, pKnee, 0.68, 0.5, 6, limbCol, TexId.VELVET_FUR, 0.24, true, true);
      mb.addSphere(pKnee[0], pKnee[1], pKnee[2], 0.5, 0.5, 0.5, 4, 6, limbCol, TexId.VELVET_FUR, 0.22);
      mb.addSegmentCylinder(pKnee, pPaw, 0.48, 0.4, 6, limbCol, TexId.VELVET_FUR, 0.24, true, true);
      mb.addOrientedEllipsoid(
        pPaw[0] + fx * 0.24,
        pPaw[1] - 0.04,
        pPaw[2] + fz * 0.24,
        0.7,
        0.38,
        0.54,
        yaw,
        0,
        4,
        6,
        pawWhite,
        TexId.VELVET_FUR,
        0.22
      );
    }
  } else {
    // 1C. Lithe Seated Feline Silhouette: Sculpted Haunches, Upright Chest, Tucked Thighs & Neat White Paws
    // Rounded seated rump/haunches
    mb.addOrientedEllipsoid(cx - fx * 0.45, baseY + 1.95, cz - fz * 0.45, 2.25, 1.95, 2.15, yaw, 0.14, 6, 10, coatDeep, TexId.VELVET_FUR, 0.28);
    // Tapered upright feline chest
    mb.addSegmentCylinder(
      [cx - fx * 0.1, baseY + 2.0, cz - fz * 0.1],
      [cx + fx * 0.72, baseY + 5.1, cz + fz * 0.72],
      2.05,
      1.42,
      10,
      coatMain,
      TexId.VELVET_FUR,
      0.28,
      true,
      true
    );
    // Soft lighter-charcoal chest ruff
    mb.addOrientedEllipsoid(cx + fx * 1.38, baseY + 3.9, cz + fz * 1.38, 1.1, 1.45, 1.15, yaw, -0.18, 4, 6, coatChest, TexId.VELVET_FUR, 0.24);
    // Tucked hind thighs on left & right
    for (const side of [1, -1] as const) {
      mb.addOrientedEllipsoid(
        cx - fx * 0.35 + rx * side * 1.55,
        baseY + 1.35,
        cz - fz * 0.35 + rz * side * 1.55,
        1.45,
        1.2,
        0.85,
        yaw,
        0.25,
        4,
        6,
        coatDeep,
        TexId.VELVET_FUR,
        0.25
      );
      // Straight front legs & neat white paws
      const pTop: [number, number, number] = [cx + fx * 1.35 + rx * side * 0.92, baseY + 3.8, cz + fz * 1.35 + rz * side * 0.92];
      const pBot: [number, number, number] = [cx + fx * 1.85 + rx * side * 0.88, baseY + 0.42, cz + fz * 1.85 + rz * side * 0.88];
      mb.addSegmentCylinder(pTop, pBot, 0.62, 0.46, 6, coatMain, TexId.VELVET_FUR, 0.24, true, true);
      mb.addOrientedEllipsoid(
        pBot[0] + fx * 0.35,
        baseY + 0.42,
        pBot[2] + fz * 0.35,
        0.78,
        0.42,
        0.58,
        yaw,
        0,
        4,
        6,
        pawWhite,
        TexId.VELVET_FUR,
        0.22
      );
    }
  }

  // 2. Neck & Festive Collar (or Spiked Armor Collar when Hostile)
  const headDist = isHostile ? 3.45 : isRunning ? 3.25 : 1.05;
  const headY = baseY + (isHostile ? 4.7 : isRunning ? 4.95 : 6.45);
  const hx = cx + fx * headDist;
  const hz = cz + fz * headDist;

  const neckP0: [number, number, number] = [
    cx + fx * (headDist - (isHostile ? 1.5 : isRunning ? 1.45 : 0.4)),
    headY - (isHostile ? 0.55 : isRunning ? 1.2 : 1.65),
    cz + fz * (headDist - (isHostile ? 1.5 : isRunning ? 1.45 : 0.4)),
  ];
  const neckP1: [number, number, number] = [hx - fx * 0.35, headY - 0.5, hz - fz * 0.35];
  mb.addSegmentCylinder(neckP0, neckP1, 1.32, 1.1, 8, coatMain, TexId.VELVET_FUR, 0.25, false, false);

  const collarMid: [number, number, number] = [
    (neckP0[0] + neckP1[0]) * 0.5,
    (neckP0[1] + neckP1[1]) * 0.5,
    (neckP0[2] + neckP1[2]) * 0.5,
  ];
  mb.addTorus(
    collarMid[0],
    collarMid[1],
    collarMid[2],
    1.28,
    0.26,
    10,
    5,
    'y',
    isHostile ? armorSteel : collarRed,
    isHostile ? TexId.METAL_BRUSHED : TexId.VELVET_FUR,
    0.22
  );
  if (!isHostile) {
    mb.addSphere(collarMid[0] + fx * 1.45, collarMid[1] - 0.32, collarMid[2] + fz * 1.45, 0.38, 0.38, 0.38, 4, 6, goldBell, TexId.METAL_BRUSHED, 0);
  }

  // 3. Sculpted Switch 2 Feline Head: Cranium, Cheek Ruffs, Muzzle, Pink Nose, Slanted Glowing Eyes, Pointed Ears & Whiskers
  mb.addOrientedEllipsoid(hx, headY, hz, 2.05, 1.82, 2.08, yaw, 0.06, 6, 10, coatMain, TexId.VELVET_FUR, 0.28);

  // Cheek ruffs
  for (const side of [1, -1] as const) {
    mb.addOrientedEllipsoid(
      hx + fx * 0.35 + rx * side * 1.52,
      headY - 0.42,
      hz + fz * 0.35 + rz * side * 1.52,
      0.92,
      0.74,
      0.78,
      yaw,
      -0.1,
      4,
      6,
      coatChest,
      TexId.VELVET_FUR,
      0.24
    );
  }

  // Tapered feline muzzle & chin
  mb.addOrientedEllipsoid(hx + fx * 1.68, headY - 0.42, hz + fz * 1.68, 1.02, 0.72, 0.92, yaw, -0.08, 4, 6, coatChest, TexId.VELVET_FUR, 0.22);
  mb.addOrientedEllipsoid(hx + fx * 1.48, headY - 0.92, hz + fz * 1.48, 0.72, 0.36, 0.62, yaw, -0.12, 4, 6, pawWhite, TexId.VELVET_FUR, 0);

  // Cute pink feline nose (zero outline)
  mb.addOrientedEllipsoid(hx + fx * 2.52, headY - 0.22, hz + fz * 2.52, 0.32, 0.26, 0.38, yaw, 0, 4, 6, nosePink, TexId.SOLID, 0);

  // Expressive slanted glowing feline eyes + vertical slit pupils + catchlights + brow ridge
  const eyeColor = isHostile ? rgb(255, 62, 38) : rgb(92, 248, 118);
  const browTilt = isHostile ? -0.26 : 0.14;
  for (const side of [1, -1] as const) {
    const ex = hx + fx * 1.58 + rx * side * 0.86;
    const ey = headY + 0.28;
    const ez = hz + fz * 1.58 + rz * side * 0.86;

    // Glowing almond sclera/iris
    mb.addOrientedEllipsoid(ex, ey, ez, 0.28, 0.44, 0.48, yaw, 0, 4, 6, eyeColor, TexId.EMISSIVE_GLOW, 0);
    // Vertical feline slit pupil
    mb.addOrientedBox(ex + fx * 0.2, ey, ez + fz * 0.2, 0.18, 0.56, 0.14, yaw, 0, rgb(16, 18, 24), TexId.SOLID, 0);
    // Tiny specular catchlight
    mb.addOrientedBox(ex + fx * 0.28 + rx * 0.12, ey + 0.15, ez + fz * 0.28 + rz * 0.12, 0.12, 0.12, 0.12, yaw, 0, rgb(255, 255, 255), TexId.SOLID, 0);

    // Sculpted brow ridge (angry V-angle when hostile)
    mb.addSegmentCylinder(
      [ex + fx * 0.12 - rx * side * 0.38, ey + 0.58 + browTilt, ez + fz * 0.12 - rz * side * 0.38],
      [ex - fx * 0.04 + rx * side * 0.42, ey + 0.66 - browTilt * 0.5, ez - fz * 0.04 + rz * side * 0.42],
      0.18,
      0.14,
      5,
      isHostile ? armorSteel : coatDeep,
      isHostile ? TexId.METAL_BRUSHED : TexId.VELVET_FUR,
      0
    );

    // Pointed feline ears with pink inner-ear detail
    const earBaseX = hx - fx * 0.1 + rx * side * 1.22;
    const earBaseY = headY + 1.35;
    const earBaseZ = hz - fz * 0.1 + rz * side * 1.22;
    const earTipX = hx - fx * 0.15 + rx * side * 1.62;
    const earTipY = headY + 3.25;
    const earTipZ = hz - fz * 0.15 + rz * side * 1.62;
    mb.addSegmentCylinder([earBaseX, earBaseY, earBaseZ], [earTipX, earTipY, earTipZ], 0.82, 0.1, 6, coatDeep, TexId.VELVET_FUR, 0.26, true, true);
    mb.addSegmentCylinder(
      [earBaseX + fx * 0.32, earBaseY + 0.18, earBaseZ + fz * 0.32],
      [earTipX + fx * 0.18, earTipY - 0.42, earTipZ + fz * 0.18],
      0.46,
      0.06,
      5,
      earInner,
      TexId.SOLID,
      0,
      false,
      false
    );

    // 2 delicate whiskers per cheek (zero outline)
    for (const wIdx of [-1, 1] as const) {
      mb.addSegmentCylinder(
        [hx + fx * 1.95 + rx * side * 0.72, headY - 0.42 + wIdx * 0.16, hz + fz * 1.95 + rz * side * 0.72],
        [hx + fx * 1.8 + rx * side * 2.35, headY - 0.48 + wIdx * 0.34, hz + fz * 1.8 + rz * side * 2.35],
        0.06,
        0.03,
        5,
        whiskerCol,
        TexId.SOLID,
        0,
        false,
        false
      );
    }
  }

  // 4. Curved S-Tail (Bristled vertical bottle-brush S-tail when hostile, graceful swishing S-tail when calm)
  if (isHostile) {
    const twitch = Math.sin(elapsedTime * 16) * 0.48;
    const t0: [number, number, number] = [cx - fx * 2.95, baseY + 4.3, cz - fz * 2.95];
    const t1: [number, number, number] = [cx - fx * 3.7 + rx * twitch * 0.4, baseY + 6.1, cz - fz * 3.7 + rz * twitch * 0.4];
    const t2: [number, number, number] = [cx - fx * 3.2 + rx * twitch * 0.85, baseY + 7.9, cz - fz * 3.2 + rz * twitch * 0.85];
    const t3: [number, number, number] = [cx - fx * 3.65 + rx * twitch * 1.2, baseY + 9.2, cz - fz * 3.65 + rz * twitch * 1.2];
    mb.addSegmentCylinder(t0, t1, 0.72, 0.85, 6, coatMain, TexId.VELVET_FUR, 0.26, true, true);
    mb.addSphere(t1[0], t1[1], t1[2], 0.85, 0.85, 0.85, 4, 6, coatMain, TexId.VELVET_FUR, 0.24);
    mb.addSegmentCylinder(t1, t2, 0.85, 0.78, 6, coatDeep, TexId.VELVET_FUR, 0.26, true, true);
    mb.addSphere(t2[0], t2[1], t2[2], 0.78, 0.78, 0.78, 4, 6, coatDeep, TexId.VELVET_FUR, 0.24);
    mb.addSegmentCylinder(t2, t3, 0.78, 0.48, 6, coatDeep, TexId.VELVET_FUR, 0.24, true, true);
    mb.addSphere(t3[0], t3[1], t3[2], 0.5, 0.5, 0.5, 4, 6, pawWhite, TexId.VELVET_FUR, 0.22);
  } else {
    const swish = Math.sin(elapsedTime * 5) * 0.95;
    const tBaseY = baseY + (isRunning ? 3.55 : 1.55);
    const t0: [number, number, number] = [cx - fx * (isRunning ? 3.15 : 2.0), tBaseY, cz - fz * (isRunning ? 3.15 : 2.0)];
    const t1: [number, number, number] = [
      t0[0] - fx * 1.35 + rx * swish * 0.4,
      tBaseY + (isRunning ? 1.1 : 1.45),
      t0[2] - fz * 1.35 + rz * swish * 0.4,
    ];
    const t2: [number, number, number] = [
      t1[0] - fx * 0.85 + rx * swish * 0.85,
      t1[1] + 1.55,
      t1[2] - fz * 0.85 + rz * swish * 0.85,
    ];
    const t3: [number, number, number] = [
      t2[0] + fx * 0.35 + rx * swish * 1.15,
      t2[1] + 1.15,
      t2[2] + fz * 0.35 + rz * swish * 1.15,
    ];
    mb.addSegmentCylinder(t0, t1, 0.54, 0.46, 6, coatDeep, TexId.VELVET_FUR, 0.25, true, true);
    mb.addSphere(t1[0], t1[1], t1[2], 0.46, 0.46, 0.46, 4, 6, coatDeep, TexId.VELVET_FUR, 0.22);
    mb.addSegmentCylinder(t1, t2, 0.46, 0.4, 6, coatMain, TexId.VELVET_FUR, 0.25, true, true);
    mb.addSphere(t2[0], t2[1], t2[2], 0.4, 0.4, 0.4, 4, 6, coatMain, TexId.VELVET_FUR, 0.22);
    mb.addSegmentCylinder(t2, t3, 0.4, 0.26, 6, pawWhite, TexId.VELVET_FUR, 0.22, true, true);
    mb.addSphere(t3[0], t3[1], t3[2], 0.3, 0.3, 0.3, 4, 6, pawWhite, TexId.VELVET_FUR, 0.2);
  }
}
