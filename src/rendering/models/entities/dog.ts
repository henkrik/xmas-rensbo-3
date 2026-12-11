import { Dog } from '../../../entities/dog';
import { directionToYaw, getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addDog3D(
  mb: MeshBuilder,
  translucentMb: MeshBuilder,
  dog: Dog,
  elapsedTime: number
): void {
  const cx = dog.x + dog.width * 0.5;
  const cz = dog.y + dog.height * 0.5;
  const baseY = getTerrainHeight(cx, cz, 'level-outside');
  translucentMb.addShadowDisc(cx, baseY, cz, 5.8, 4.4, 0.35);

  const yaw = typeof dog.yaw === 'number' ? dog.yaw : directionToYaw(dog.facing);
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const fx = cyaw;
  const fz = syaw;
  const rx = -syaw;
  const rz = cyaw;

  const isRunning = dog.mode === 'chasing' || Math.hypot(dog.vx, dog.vy) > 2;
  const legBounce = isRunning ? Math.sin(elapsedTime * 16) * 1.2 : 0;

  // Warm golden-retriever / hero companion palette
  const coatMain = rgb(212, 148, 76);
  const coatDeep = rgb(184, 118, 54);
  const coatCream = rgb(244, 212, 158);
  const earColor = rgb(132, 76, 36);
  const noseColor = rgb(24, 24, 30);
  const collarRed = rgb(216, 34, 42);
  const goldBrass = rgb(248, 206, 68);
  const tonguePink = rgb(244, 112, 138);
  const padDark = rgb(62, 46, 40);

  if (dog.mode === 'dead') {
    // Fallen-over dog in a crimson pool of blood
    mb.addCylinder(cx, baseY + 0.08, cz, 7.2, 7.2, 0.16, 14, rgb(138, 12, 18), TexId.SOLID, 0);
    mb.addOrientedEllipsoid(cx, baseY + 1.3, cz, 3.8, 1.35, 2.2, yaw, 0, 6, 10, coatMain, TexId.VELVET_FUR, 0.3);
    mb.addOrientedEllipsoid(
      cx + fx * 3.8,
      baseY + 1.5,
      cz + fz * 3.8,
      2.2,
      1.45,
      2.0,
      yaw,
      0,
      6,
      8,
      coatMain,
      TexId.VELVET_FUR,
      0.3
    );
    mb.addOrientedEllipsoid(
      cx + fx * 3.2 + rx * 1.4,
      baseY + 1.1,
      cz + fz * 3.2 + rz * 1.4,
      1.2,
      0.55,
      1.5,
      yaw,
      0,
      5,
      8,
      earColor,
      TexId.VELVET_FUR,
      0.28
    );
    return;
  }

  // 1. Sculpted Organic Torso: Broad Ribcage, Smooth Connecting Loin/Belly, Muscular Haunches & Fluffy Chest
  mb.addOrientedEllipsoid(
    cx + fx * 1.55,
    baseY + 4.75,
    cz + fz * 1.55,
    2.9,
    2.38,
    2.22,
    yaw,
    0.1,
    6,
    10,
    coatMain,
    TexId.VELVET_FUR,
    0.3
  );
  // Smooth bridging belly/loin ellipsoid eliminating any waist pinch
  mb.addOrientedEllipsoid(
    cx - fx * 0.4,
    baseY + 4.62,
    cz - fz * 0.4,
    2.85,
    2.12,
    2.02,
    yaw,
    -0.04,
    5,
    8,
    coatMain,
    TexId.VELVET_FUR,
    0.28
  );
  mb.addOrientedEllipsoid(
    cx - fx * 2.2,
    baseY + 4.62,
    cz - fz * 2.2,
    2.5,
    2.18,
    2.08,
    yaw,
    -0.12,
    6,
    10,
    coatDeep,
    TexId.VELVET_FUR,
    0.3
  );
  // Fluffy cream chest ruff
  mb.addOrientedEllipsoid(
    cx + fx * 3.25,
    baseY + 4.55,
    cz + fz * 3.25,
    1.85,
    2.0,
    1.85,
    yaw,
    0.24,
    5,
    8,
    coatCream,
    TexId.VELVET_FUR,
    0.28
  );

  // Tapered muscular neck connecting chest to head
  const neckStart: [number, number, number] = [cx + fx * 2.75, baseY + 5.15, cz + fz * 2.75];
  const neckEnd: [number, number, number] = [cx + fx * 4.45, baseY + 6.95, cz + fz * 4.45];
  mb.addSegmentCylinder(neckStart, neckEnd, 1.9, 1.55, 8, coatMain, TexId.VELVET_FUR, 0.28, false, false);

  // 2. Festive Red Velvet Collar + Golden Brass Bell & Buckle
  const collarP0: [number, number, number] = [cx + fx * 3.3, baseY + 5.75, cz + fz * 3.3];
  const collarP1: [number, number, number] = [cx + fx * 3.9, baseY + 6.38, cz + fz * 3.9];
  mb.addSegmentCylinder(collarP0, collarP1, 2.04, 1.92, 12, collarRed, TexId.VELVET_FUR, 0.26, true, true);
  // Brass buckle clasp on upper collar
  mb.addOrientedBox(
    cx + fx * 2.95,
    baseY + 7.45,
    cz + fz * 2.95,
    0.55,
    0.32,
    0.85,
    yaw,
    0.45,
    goldBrass,
    TexId.METAL_BRUSHED,
    0.22
  );
  // Hanging golden brass bell + dark acoustic slit at front of collar
  const bellX = cx + fx * 5.25;
  const bellY = baseY + 4.95;
  const bellZ = cz + fz * 5.25;
  mb.addSphere(bellX, bellY, bellZ, 0.62, 0.62, 0.62, 5, 8, goldBrass, TexId.METAL_BRUSHED, 0.22);
  mb.addSphere(bellX + fx * 0.28, bellY - 0.36, bellZ + fz * 0.28, 0.22, 0.14, 0.36, 4, 6, noseColor, TexId.SOLID, 0);

  // 3. 4 Articulated Legs (Upper Limb, Tapered Lower Limb, Rounded Paws & Toe Pads)
  for (const [fSign, rSign] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const) {
    const isFront = fSign === 1;
    const strideLift = Math.max(0, fSign * legBounce * 0.45);
    const strideFwd = isRunning ? fSign * legBounce * 0.38 : 0;

    const hipFwd = isFront ? 2.45 : -2.35;
    const hipRight = rSign * (isFront ? 1.42 : 1.45);
    const hipY = baseY + (isFront ? 4.55 : 4.65);

    const kneeFwd = (isFront ? 2.25 : -2.85) + strideFwd * 0.5;
    const kneeRight = rSign * 1.65;
    const kneeY = baseY + 2.35 + strideLift * 0.55;

    const pawFwd = (isFront ? 2.85 : -2.6) + strideFwd;
    const pawRight = rSign * 1.7;
    const pawY = baseY + 0.52 + strideLift;

    const pHip: [number, number, number] = [cx + fx * hipFwd + rx * hipRight, hipY, cz + fz * hipFwd + rz * hipRight];
    const pKnee: [number, number, number] = [cx + fx * kneeFwd + rx * kneeRight, kneeY, cz + fz * kneeFwd + rz * kneeRight];
    const pAnkle: [number, number, number] = [cx + fx * pawFwd + rx * pawRight, pawY + 0.08, cz + fz * pawFwd + rz * pawRight];

    const limbCol = isFront ? coatMain : coatDeep;
    // Extend upper/lower segments slightly past joints & bridge knee with a smooth joint sphere to prevent any seam gaps
    mb.addSegmentCylinder(pHip, pKnee, isFront ? 1.15 : 1.28, 0.82, 7, limbCol, TexId.VELVET_FUR, 0.26, true, true);
    mb.addSphere(pKnee[0], pKnee[1], pKnee[2], 0.82, 0.82, 0.82, 4, 6, limbCol, TexId.VELVET_FUR, 0.24);
    mb.addSegmentCylinder(pKnee, pAnkle, 0.8, 0.66, 7, limbCol, TexId.VELVET_FUR, 0.26, true, true);

    // Sculpted rounded paw
    const px = cx + fx * (pawFwd + 0.32) + rx * pawRight;
    const pz = cz + fz * (pawFwd + 0.32) + rz * pawRight;
    mb.addOrientedEllipsoid(px, pawY, pz, 1.05, 0.55, 0.85, yaw, 0, 4, 6, coatCream, TexId.VELVET_FUR, 0.25);

    // 3 crisp toe pads at front of paw (zero outline for clean micro-detail)
    for (const toeSide of [-1, 0, 1] as const) {
      const toeFwdOff = toeSide === 0 ? 0.92 : 0.78;
      const toeRightOff = toeSide * 0.42;
      mb.addOrientedBox(
        px + fx * toeFwdOff + rx * toeRightOff,
        pawY - 0.16,
        pz + fz * toeFwdOff + rz * toeRightOff,
        0.34,
        0.28,
        0.28,
        yaw,
        0,
        padDark,
        TexId.SOLID,
        0
      );
    }
  }

  // 4. Expressive Head, Cheek Fluff, Brow Ridge, Snout, Wet Dark Nose, Tongue, Layered Eyes & Floppy Ears
  const hx = cx + fx * 4.95;
  const hz = cz + fz * 4.95;
  const hy = baseY + 7.45;

  // Cranium
  mb.addOrientedEllipsoid(hx, hy, hz, 2.45, 2.25, 2.35, yaw, 0.08, 7, 10, coatMain, TexId.VELVET_FUR, 0.3);

  // Soft cheek fluff on both sides
  for (const side of [1, -1] as const) {
    mb.addOrientedEllipsoid(
      hx + fx * 0.45 + rx * side * 1.82,
      hy - 0.58,
      hz + fz * 0.45 + rz * side * 1.82,
      1.1,
      0.88,
      0.82,
      yaw,
      -0.12,
      4,
      6,
      coatCream,
      TexId.VELVET_FUR,
      0.26
    );
  }

  // Tapered snout / muzzle + lower jaw
  mb.addOrientedEllipsoid(
    hx + fx * 2.2,
    hy - 0.5,
    hz + fz * 2.2,
    1.78,
    1.12,
    1.28,
    yaw,
    -0.08,
    5,
    8,
    coatCream,
    TexId.VELVET_FUR,
    0.28
  );
  mb.addOrientedEllipsoid(
    hx + fx * 1.92,
    hy - 1.24,
    hz + fz * 1.92,
    1.35,
    0.52,
    0.92,
    yaw,
    -0.16,
    4,
    6,
    coatCream,
    TexId.VELVET_FUR,
    0.25
  );

  // Happy pink tongue tucked snugly into mouth underside
  mb.addOrientedEllipsoid(
    hx + fx * 2.48,
    hy - 1.28,
    hz + fz * 2.48,
    0.64,
    0.25,
    0.44,
    yaw,
    -0.46,
    4,
    6,
    tonguePink,
    TexId.SOLID,
    0
  );

  // Wet dark nose button + specular shine dot (zero outline)
  mb.addOrientedEllipsoid(
    hx + fx * 3.74,
    hy - 0.14,
    hz + fz * 3.74,
    0.58,
    0.46,
    0.68,
    yaw,
    0,
    5,
    8,
    noseColor,
    TexId.SOLID,
    0
  );
  mb.addSphere(
    hx + fx * 4.02 + rx * 0.16,
    hy + 0.1,
    hz + fz * 4.02 + rz * 0.16,
    0.16,
    0.12,
    0.18,
    4,
    6,
    rgb(192, 204, 224),
    TexId.SOLID,
    0
  );

  // Layered Expressive Eyes (recessed cleanly under brow ridge) + Sculpted Brow Ridge
  for (const side of [1, -1] as const) {
    const ex = hx + fx * 1.76 + rx * 1.06 * side;
    const ey = hy + 0.42;
    const ez = hz + fz * 1.76 + rz * 1.06 * side;

    // White sclera
    mb.addOrientedEllipsoid(ex, ey, ez, 0.28, 0.5, 0.48, yaw, 0, 4, 6, rgb(252, 254, 255), TexId.SOLID, 0);
    // Warm amber-brown iris
    mb.addOrientedEllipsoid(
      ex + fx * 0.12,
      ey - 0.02,
      ez + fz * 0.12,
      0.22,
      0.4,
      0.38,
      yaw,
      0,
      4,
      6,
      rgb(114, 62, 26),
      TexId.SOLID,
      0
    );
    // Deep dark pupil
    mb.addSphere(ex + fx * 0.23, ey - 0.02, ez + fz * 0.23, 0.2, 0.24, 0.2, 4, 6, rgb(18, 20, 28), TexId.SOLID, 0);
    // Crisp white specular catchlight
    mb.addSphere(
      ex + fx * 0.35 + rx * 0.12,
      ey + 0.16,
      ez + fz * 0.35 + rz * 0.12,
      0.12,
      0.12,
      0.12,
      4,
      6,
      rgb(255, 255, 255),
      TexId.SOLID,
      0
    );

    // Distinct arched brow ridge above each eye
    mb.addSegmentCylinder(
      [ex + fx * 0.12 - rx * 0.42 * side, ey + 0.66, ez + fz * 0.12 - rz * 0.42 * side],
      [ex - fx * 0.06 + rx * 0.46 * side, ey + 0.78, ez - fz * 0.06 + rz * 0.46 * side],
      0.24,
      0.18,
      6,
      coatCream,
      TexId.VELVET_FUR,
      0
    );

    // Expressive Floppy Ears (upper folded crest + soft drooping ear flap)
    mb.addOrientedEllipsoid(
      hx - fx * 0.35 + rx * side * 2.15,
      hy + 1.05,
      hz - fz * 0.35 + rz * side * 2.15,
      0.92,
      0.85,
      0.72,
      yaw,
      -0.25,
      4,
      6,
      earColor,
      TexId.VELVET_FUR,
      0.28
    );
    mb.addOrientedEllipsoid(
      hx - fx * 0.45 + rx * side * 2.58,
      hy - 0.48,
      hz - fz * 0.45 + rz * side * 2.58,
      0.95,
      1.85,
      0.62,
      yaw,
      0.18,
      5,
      8,
      earColor,
      TexId.VELVET_FUR,
      0.28
    );
  }

  // 5. Curved Wagging Bushy Tail with Seamless Joint Spheres & Cream Tip
  const wag = Math.sin(elapsedTime * 18) * 1.5;
  const tailP0: [number, number, number] = [cx - fx * 3.9, baseY + 5.1, cz - fz * 3.9];
  const tailP1: [number, number, number] = [
    cx - fx * 5.2 + rx * wag * 0.42,
    baseY + 6.25,
    cz - fz * 5.2 + rz * wag * 0.42,
  ];
  const tailP2: [number, number, number] = [
    cx - fx * 6.0 + rx * wag * 0.85,
    baseY + 7.55,
    cz - fz * 6.0 + rz * wag * 0.85,
  ];
  const tailP3: [number, number, number] = [
    cx - fx * 6.2 + rx * wag * 1.25,
    baseY + 8.65,
    cz - fz * 6.2 + rz * wag * 1.25,
  ];
  mb.addSegmentCylinder(tailP0, tailP1, 0.74, 0.64, 7, coatDeep, TexId.VELVET_FUR, 0.26, true, true);
  mb.addSphere(tailP1[0], tailP1[1], tailP1[2], 0.64, 0.64, 0.64, 4, 6, coatDeep, TexId.VELVET_FUR, 0.24);
  mb.addSegmentCylinder(tailP1, tailP2, 0.64, 0.56, 7, coatDeep, TexId.VELVET_FUR, 0.26, true, true);
  mb.addSphere(tailP2[0], tailP2[1], tailP2[2], 0.56, 0.56, 0.56, 4, 6, coatCream, TexId.VELVET_FUR, 0.24);
  mb.addSegmentCylinder(tailP2, tailP3, 0.56, 0.34, 7, coatCream, TexId.VELVET_FUR, 0.25, true, true);
  mb.addSphere(tailP3[0], tailP3[1], tailP3[2], 0.42, 0.42, 0.42, 4, 6, coatCream, TexId.VELVET_FUR, 0.24);

  // 6. Floating 3D Puffy Heart when dog is chasing
  if (dog.mode === 'chasing' || dog.hearts.length > 0) {
    const heartY = baseY + 13.0 + Math.sin(elapsedTime * 6) * 1.2;
    translucentMb.addSphere(cx - 1.15, heartY, cz, 1.55, 1.55, 1.25, 8, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
    translucentMb.addSphere(cx + 1.15, heartY, cz, 1.55, 1.55, 1.25, 8, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
    translucentMb.addCone(cx, heartY - 2.4, cz, 2.25, 2.6, 10, rgb(248, 48, 82, 0.94), TexId.SOLID, 0.45);
  }
}
