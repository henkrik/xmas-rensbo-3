import { ROOF_RUDOLPH_BOUNDS } from '../../../world/tilemap';
import { getMainHouseRoofElevation } from '../../math3d';
import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

export function addRudolphCorpse3D(mb: MeshBuilder): void {
  const rx = ROOF_RUDOLPH_BOUNDS.x + ROOF_RUDOLPH_BOUNDS.width * 0.5;
  const rz = ROOF_RUDOLPH_BOUNDS.y + ROOF_RUDOLPH_BOUNDS.height * 0.5;
  const ry = getMainHouseRoofElevation(rx, rz);

  // 1. Dark comedic murder-mystery crimson pool: single smooth organic multi-lobe fan flush on roof (zero z-fighting)
  const bloodPool = rgb(118, 10, 18);
  const puddleSegs = 22;
  const centerX = rx + 0.2;
  const centerZ = rz + 0.5;
  const centerPt: [number, number, number] = [centerX, getMainHouseRoofElevation(centerX, centerZ) + 0.2, centerZ];
  const puddleRing: Array<[number, number, number]> = [];
  for (let i = 0; i < puddleSegs; i++) {
    const theta = (i / puddleSegs) * Math.PI * 2;
    const lobe =
      1.0 +
      0.22 * Math.sin(3 * theta + 0.5) +
      0.14 * Math.cos(5 * theta - 0.4) +
      0.09 * Math.sin(2 * theta + 1.1);
    const px = centerX + Math.cos(theta) * 7.4 * lobe;
    const pz = centerZ + Math.sin(theta) * 5.6 * lobe;
    const py = getMainHouseRoofElevation(px, pz) + 0.2;
    puddleRing.push([px, py, pz]);
  }
  for (let i = 0; i < puddleSegs; i++) {
    const p1 = puddleRing[i];
    const p2 = puddleRing[(i + 1) % puddleSegs];
    mb.addTriangle(centerPt, p2, p1, bloodPool, TexId.SOLID, 0);
  }

  // Sculpted Switch 2 reindeer palette
  const furMain = rgb(142, 86, 48);
  const furDeep = rgb(114, 66, 36);
  const furBelly = rgb(222, 194, 154);
  const earInner = rgb(196, 154, 126);
  const hoofDark = rgb(28, 24, 22);
  const antlerBone = rgb(218, 192, 144);
  const harnessRed = rgb(172, 26, 34);
  const brassBell = rgb(246, 202, 68);
  const noseGlow = rgb(255, 28, 28);

  // 2. Sculpted Reindeer Torso (Ribcage, Bridging Loin, Muscular Haunches, Belly & Chest Ruff)
  // Broad ribcage lying on its side along East-West axis
  mb.addOrientedEllipsoid(rx + 0.4, ry + 2.05, rz - 0.1, 3.3, 2.05, 2.8, 0.06, 0, 6, 10, furMain, TexId.VELVET_FUR, 0.28);
  // Smooth bridging loin/waist
  mb.addOrientedEllipsoid(rx + 2.4, ry + 1.95, rz + 0.05, 2.7, 1.85, 2.5, -0.04, 0, 5, 8, furMain, TexId.VELVET_FUR, 0.26);
  // Muscular haunches / rump
  mb.addOrientedEllipsoid(rx + 4.4, ry + 1.9, rz - 0.1, 2.5, 1.9, 2.55, -0.1, 0, 6, 10, furDeep, TexId.VELVET_FUR, 0.28);
  // Soft cream underbelly
  mb.addOrientedEllipsoid(rx + 1.3, ry + 1.7, rz + 1.35, 3.4, 1.35, 1.5, 0.04, 0, 5, 8, furBelly, TexId.VELVET_FUR, 0.24);
  // Fluffy cream chest ruff
  mb.addOrientedEllipsoid(rx - 1.9, ry + 1.85, rz + 0.35, 1.75, 1.65, 1.85, 0.18, 0, 5, 8, furBelly, TexId.VELVET_FUR, 0.26);
  // Short white-tipped reindeer tail tuft
  mb.addOrientedEllipsoid(rx + 6.9, ry + 2.05, rz - 0.35, 1.25, 0.8, 0.95, -0.2, 0.1, 5, 8, furBelly, TexId.VELVET_FUR, 0.24);

  // 3. Festive Red Leather Sleigh Harness & Brass Sleigh Bells
  // Chest collar strap
  mb.addSegmentCylinder(
    [rx - 2.35, ry + 1.9, rz + 0.25],
    [rx - 1.55, ry + 1.95, rz + 0.1],
    2.02,
    2.12,
    10,
    harnessRed,
    TexId.FABRIC,
    0.24,
    true,
    true
  );
  // Girth strap behind front legs
  mb.addSegmentCylinder(
    [rx + 0.95, ry + 2.0, rz - 0.05],
    [rx + 1.65, ry + 1.98, rz - 0.02],
    2.25,
    2.22,
    10,
    harnessRed,
    TexId.FABRIC,
    0.24,
    true,
    true
  );
  // 4 gleaming brass sleigh bells along the harness
  const bellPositions: ReadonlyArray<[number, number, number]> = [
    [rx - 1.95, ry + 3.85, rz + 0.15],
    [rx - 2.0, ry + 2.65, rz + 1.95],
    [rx + 1.3, ry + 4.05, rz - 0.15],
    [rx + 1.35, ry + 2.85, rz + 1.85],
  ];
  for (const [bx, by, bz] of bellPositions) {
    mb.addSphere(bx, by, bz, 0.44, 0.44, 0.44, 4, 6, brassBell, TexId.METAL_BRUSHED, 0.2);
  }

  // 4. Four Jointed Folded/Splayed Reindeer Legs & Cloven Hooves
  const legSpecs: ReadonlyArray<{
    hip: [number, number, number];
    knee: [number, number, number];
    hoof: [number, number, number];
    col: Color4;
  }> = [
    // Front lower leg (splayed forward-south)
    {
      hip: [rx - 1.1, ry + 1.4, rz + 1.6],
      knee: [rx - 1.8, ry + 0.95, rz + 3.4],
      hoof: [rx - 1.1, ry + 0.48, rz + 5.1],
      col: furMain,
    },
    // Front upper leg (bent limp)
    {
      hip: [rx - 0.4, ry + 2.5, rz + 1.5],
      knee: [rx + 0.5, ry + 1.55, rz + 3.5],
      hoof: [rx - 0.2, ry + 0.65, rz + 5.2],
      col: furMain,
    },
    // Rear lower leg
    {
      hip: [rx + 3.8, ry + 1.4, rz + 1.4],
      knee: [rx + 4.4, ry + 0.92, rz + 3.3],
      hoof: [rx + 3.9, ry + 0.45, rz + 4.9],
      col: furDeep,
    },
    // Rear upper leg
    {
      hip: [rx + 4.8, ry + 2.45, rz + 1.1],
      knee: [rx + 5.7, ry + 1.45, rz + 2.8],
      hoof: [rx + 5.2, ry + 0.62, rz + 4.5],
      col: furDeep,
    },
  ];

  for (const leg of legSpecs) {
    const kY = getMainHouseRoofElevation(leg.knee[0], leg.knee[2]) + (leg.knee[1] - ry);
    const hY = getMainHouseRoofElevation(leg.hoof[0], leg.hoof[2]) + 0.52;
    const pHip: [number, number, number] = [leg.hip[0], getMainHouseRoofElevation(leg.hip[0], leg.hip[2]) + (leg.hip[1] - ry), leg.hip[2]];
    const pKnee: [number, number, number] = [leg.knee[0], kY, leg.knee[2]];
    const pHoof: [number, number, number] = [leg.hoof[0], hY, leg.hoof[2]];

    // Upper thigh/shoulder -> knee joint -> slender lower cannon bone
    mb.addSegmentCylinder(pHip, pKnee, 0.82, 0.52, 7, leg.col, TexId.VELVET_FUR, 0.24, true, true);
    mb.addSphere(pKnee[0], pKnee[1], pKnee[2], 0.54, 0.54, 0.54, 4, 6, leg.col, TexId.VELVET_FUR, 0.22);
    mb.addSegmentCylinder(pKnee, pHoof, 0.48, 0.36, 7, leg.col, TexId.VELVET_FUR, 0.24, true, true);
    // Cloven dark hoof
    mb.addOrientedEllipsoid(pHoof[0], pHoof[1] - 0.08, pHoof[2] + 0.22, 0.58, 0.42, 0.52, 0.2, 0, 4, 6, hoofDark, TexId.SOLID, 0.22);
  }

  // 5. Tapered Neck, Expressive Slumped Head, Ears, Lifeless X-Eye & Glowing Red Nose
  const hx = rx - 4.7;
  const hz = rz + 0.4;
  const hy = getMainHouseRoofElevation(hx, hz);

  // Muscular neck bridging chest to head
  mb.addSegmentCylinder(
    [rx - 2.1, ry + 1.9, rz + 0.2],
    [hx + 0.6, hy + 1.85, hz],
    1.55,
    1.22,
    8,
    furMain,
    TexId.VELVET_FUR,
    0.26,
    false,
    false
  );

  // Sculpted cranium
  mb.addOrientedEllipsoid(hx, hy + 1.85, hz, 2.25, 1.65, 2.0, 0.08, 0, 6, 10, furMain, TexId.VELVET_FUR, 0.28);
  // Tapered muzzle / snout + lower jaw
  mb.addOrientedEllipsoid(hx - 2.1, hy + 1.52, hz + 0.14, 1.65, 1.05, 1.2, 0.05, -0.05, 5, 8, furBelly, TexId.VELVET_FUR, 0.26);
  mb.addOrientedEllipsoid(hx - 1.8, hy + 0.95, hz + 0.2, 1.25, 0.5, 0.88, 0.05, -0.1, 4, 6, furBelly, TexId.VELVET_FUR, 0.24);

  // Signature glowing red nose + bright specular highlight
  mb.addSphere(hx - 3.65, hy + 1.62, hz + 0.16, 0.98, 0.95, 0.98, 6, 8, noseGlow, TexId.EMISSIVE_GLOW, 0.24);
  mb.addSphere(hx - 4.15, hy + 2.05, hz + 0.35, 0.24, 0.2, 0.24, 4, 5, rgb(255, 220, 220), TexId.SOLID, 0);

  // Cartoon lifeless "X" closed eye on upper side of slumped head
  const ex = hx - 0.75;
  const ey = hy + 3.22;
  const ez = hz + 0.72;
  mb.addOrientedBox(ex, ey, ez, 1.05, 0.2, 0.2, 0.75, 0, rgb(24, 18, 20), TexId.SOLID, 0);
  mb.addOrientedBox(ex, ey, ez, 1.05, 0.2, 0.2, -0.75, 0, rgb(24, 18, 20), TexId.SOLID, 0);

  // Sculpted reindeer ears (outer fur + soft inner ear)
  for (const sideZ of [-1, 1] as const) {
    const earX = hx + 1.15;
    const earZ = hz + sideZ * 1.65;
    const earY = hy + (sideZ === 1 ? 2.45 : 1.55);
    mb.addOrientedEllipsoid(earX, earY, earZ, 1.15, 0.48, 0.62, sideZ * 0.55, 0.15, 4, 6, furMain, TexId.VELVET_FUR, 0.24);
    mb.addOrientedEllipsoid(earX - 0.1, earY + 0.12, earZ, 0.78, 0.25, 0.38, sideZ * 0.55, 0.15, 4, 5, earInner, TexId.VELVET_FUR, 0);
  }

  // 6. Branched Sculpted Antlers Splayed Across the Roof
  for (const sideZ of [-1, 1] as const) {
    const aBase: [number, number, number] = [hx + 0.45, hy + 2.35, hz - 0.3 + sideZ * 0.95];
    const aMid: [number, number, number] = [
      hx + 1.85,
      getMainHouseRoofElevation(hx + 1.85, hz - 0.8 + sideZ * 2.1) + 1.95,
      hz - 0.8 + sideZ * 2.1,
    ];
    const aTip: [number, number, number] = [
      hx + 3.45,
      getMainHouseRoofElevation(hx + 3.45, hz - 1.0 + sideZ * 3.1) + 1.75,
      hz - 1.0 + sideZ * 3.1,
    ];
    // Main curved antler beam
    mb.addSegmentCylinder(aBase, aMid, 0.34, 0.26, 6, antlerBone, TexId.WOOD_GRAIN, 0.24, true, true);
    mb.addSegmentCylinder(aMid, aTip, 0.26, 0.14, 6, antlerBone, TexId.WOOD_GRAIN, 0.22, false, true);
    // Brow tine
    mb.addSegmentCylinder(
      [aBase[0] + 0.4, aBase[1] - 0.05, aBase[2] + sideZ * 0.3],
      [aBase[0] - 0.35, aBase[1] + 0.55, aBase[2] + sideZ * 1.45],
      0.22,
      0.1,
      6,
      antlerBone,
      TexId.WOOD_GRAIN,
      0.22,
      false,
      true
    );
    // Mid bez tine
    mb.addSegmentCylinder(
      aMid,
      [aMid[0] + 0.55, aMid[1] + 0.85, aMid[2] + sideZ * 1.15],
      0.2,
      0.09,
      6,
      antlerBone,
      TexId.WOOD_GRAIN,
      0.22,
      false,
      true
    );
    // Upper crown tine
    mb.addSegmentCylinder(
      [aMid[0] + 0.85, aMid[1] - 0.1, aMid[2] + sideZ * 0.55],
      [aMid[0] + 1.55, aMid[1] + 0.7, aMid[2] + sideZ * 1.4],
      0.18,
      0.08,
      6,
      antlerBone,
      TexId.WOOD_GRAIN,
      0.22,
      false,
      true
    );
  }

  // 7. Murder-Mystery Dagger Visibly Sticking Out of Rudolph's Chest
  const kx = rx - 0.35;
  const kz = rz - 0.1;
  const ky = getMainHouseRoofElevation(kx, kz);
  // Crimson wound ring
  mb.addSphere(kx, ky + 3.65, kz, 1.55, 0.4, 1.55, 5, 8, rgb(168, 12, 20), TexId.SOLID, 0);
  // Gleaming brushed steel blade plunged into torso
  mb.addOrientedBox(kx + 0.12, ky + 4.95, kz, 0.38, 3.6, 1.15, 0.3, 0.24, rgb(222, 230, 242), TexId.METAL_BRUSHED, 0.24);
  // Ornate brass crossguard
  mb.addOrientedBox(kx - 0.32, ky + 6.65, kz, 0.78, 0.52, 2.65, 0.3, 0.24, brassBell, TexId.METAL_BRUSHED, 0.24);
  // Dark leather-wrapped handle grip + brass pommel
  mb.addOrientedBox(kx - 0.82, ky + 8.15, kz, 0.82, 2.85, 0.82, 0.3, 0.24, rgb(48, 30, 22), TexId.WOOD_GRAIN, 0.24);
  mb.addSphere(kx - 1.18, ky + 9.65, kz, 0.52, 0.48, 0.52, 4, 6, brassBell, TexId.METAL_BRUSHED, 0.22);
}
