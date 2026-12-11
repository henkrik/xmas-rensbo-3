import { NPC_UZI_RELOAD_SECONDS } from '../../../entities/npcCombat';
import {
  EquipmentId,
  KATANA_SWING_DURATION_SECONDS,
  PUNCH_DURATION_SECONDS,
  UZI_DROP_DURATION_SECONDS,
  UZI_EQUIP_DURATION_SECONDS,
} from '../../../entities/player';
import { TexId } from '../../textures3d';
import { Color4, darkenColor, lightenColor, MeshBuilder, rgb } from '../meshBuilder';
import { addBazookaGeometry3D } from '../weapons/bazooka';
import { addFlamethrowerGeometry3D } from '../weapons/flamethrower';
import { addKatanaGeometry3D } from '../weapons/katana';
import { addUziGeometry3D } from '../weapons/uzi';

export interface CharacterColors3D {
  coat: Color4;
  trim: Color4;
  pants: Color4;
  skin: Color4;
  hair: Color4;
  hat?: Color4;
  hasBeard?: boolean;
  holdingClub?: boolean;
  holdingBook?: boolean;
  holdingBazooka?: boolean;
  sitting?: boolean;
  hasPresentInLap?: boolean;
  equippedItem?: EquipmentId;
  punchTimer?: number;
  punchHand?: 'left' | 'right';
  uziEquipTimer?: number;
  uziDropTimer?: number;
  uziReloadTimer?: number;
  uziReloadDuration?: number;
  katanaSwingTimer?: number;
  wildKatanaSwing?: boolean;
  isCharred?: boolean;
  weaponVibrationTimer?: number;
  elapsedTime?: number;
  deadFallProgress?: number;
}

export function addHumanoid3D(
  mb: MeshBuilder,
  cx: number,
  baseY: number,
  cz: number,
  yaw: number,
  walkPhase: number,
  isMoving: boolean,
  style: CharacterColors3D,
  isSanta = false,
  carryingLadder = false,
  translucentMb?: MeshBuilder,
  shadowGroundY: number = baseY
): void {
  if (translucentMb) {
    translucentMb.addShadowDisc(cx, shadowGroundY, cz, 5.6, 5.6, 0.36);
  }

  if (style.isCharred) {
    style = {
      ...style,
      coat: rgb(22, 22, 26),
      trim: rgb(32, 32, 36),
      pants: rgb(18, 18, 22),
      skin: rgb(30, 26, 26),
      hair: rgb(14, 14, 16),
      hat: style.hat ? rgb(22, 22, 26) : undefined,
    };
  }

  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const fx = cyaw;
  const fz = syaw;
  const rx = -syaw;
  const rz = cyaw;

  const deadT = Math.max(0, Math.min(1, style.deadFallProgress ?? 0));
  if (deadT > 0) {
    // Fallen-over dead pose in a crimson pool of blood
    const fallPitch = deadT * (Math.PI * 0.48);
    const sinF = Math.sin(fallPitch);
    const cosF = Math.cos(fallPitch);
    const poolR = 3.5 + 5.5 * deadT;
    mb.addCylinder(
      cx - fx * 3.5 * deadT,
      baseY + 0.08,
      cz - fz * 3.5 * deadT,
      poolR,
      poolR,
      0.16,
      14,
      rgb(138, 12, 18),
      TexId.SOLID,
      0
    );
    const torsoOff = 5.5 * sinF;
    const torsoY = baseY + 1.8 + 4.5 * cosF;
    mb.addOrientedBox(
      cx - fx * torsoOff,
      torsoY,
      cz - fz * torsoOff,
      4.4,
      6.8,
      5.2,
      yaw,
      -fallPitch,
      style.coat,
      TexId.FABRIC,
      0.65
    );
    const legsOff = 1.2 * sinF;
    const legsY = baseY + 1.2 + 1.8 * cosF;
    for (const side of [1, -1] as const) {
      mb.addOrientedBox(
        cx - fx * legsOff + rx * 1.6 * side,
        legsY,
        cz - fz * legsOff + rz * 1.6 * side,
        2.1,
        4.4,
        2.1,
        yaw,
        -fallPitch,
        style.pants,
        TexId.SOLID,
        0.5
      );
    }
    const headOff = 10.2 * sinF;
    const headY = baseY + 2.0 + 9.2 * cosF;
    mb.addSphere(
      cx - fx * headOff,
      headY,
      cz - fz * headOff,
      2.65,
      2.65,
      2.65,
      8,
      10,
      style.skin,
      TexId.SOLID,
      0.55
    );
    mb.addSphere(
      cx - fx * (headOff + 0.6),
      headY + 0.8 * cosF,
      cz - fz * (headOff + 0.6),
      2.75,
      1.8,
      2.75,
      8,
      8,
      style.hair,
      TexId.SOLID,
      0.45
    );
    return;
  }

  const swing = isMoving ? Math.sin(walkPhase * 11) * 0.58 : 0;
  const bob = isMoving ? Math.abs(Math.sin(walkPhase * 11)) * 0.85 : 0;
  const y0 = baseY + bob;

  // 1. Articulated Legs + Rounded Boots + Boot Cuffs
  const legSpread = 1.75;
  const legSwingDist = style.sitting ? 1.9 : Math.sin(swing) * 1.9;
  const bootColor: Color4 = isSanta ? rgb(30, 32, 42) : darkenColor(style.pants, 0.65);

  for (const side of [1, -1] as const) {
    const sSwing = style.sitting ? 0.9 : side * swing;
    const sDist = style.sitting ? 1.9 : side * legSwingDist;
    const lx = cx + rx * legSpread * side + fx * sDist;
    const lz = cz + rz * legSpread * side + fz * sDist;

    if (isSanta) {
      // Sculpted leather winter boots with brass strap + plush fur cuff
      mb.addOrientedEllipsoid(lx + fx * 0.55, y0 + 0.95, lz + fz * 0.55, 1.65, 0.95, 1.25, yaw, 0, 6, 8, bootColor, TexId.SOLID, 0.55);
      mb.addCylinder(lx, y0 + 0.85, lz, 1.2, 1.15, 1.5, 8, bootColor, TexId.SOLID, 0.5);
      mb.addTorus(lx, y0 + 2.25, lz, 1.18, 0.44, 10, 6, 'y', style.trim, TexId.VELVET_FUR, 0.4);
      mb.addOrientedBox(lx, y0 + 3.05, lz, 2.05, 3.3, 2.05, yaw, sSwing, style.pants, TexId.SOLID, 0.55);
    } else {
      // Sculpted Switch 2 Zelda winter boots + boot cuff + tapered pant leg
      const hipY = y0 + 4.4;
      const ankleY = y0 + 1.45;
      const pHip: [number, number, number] = [cx + rx * legSpread * side, hipY, cz + rz * legSpread * side];
      const pAnkle: [number, number, number] = [lx, ankleY, lz];
      mb.addOrientedEllipsoid(lx + fx * 0.48, y0 + 0.88, lz + fz * 0.48, 1.48, 0.86, 1.12, yaw, 0, 4, 6, bootColor, TexId.SOLID, 0.4);
      mb.addSegmentCylinder(
        [lx, y0 + 1.15, lz],
        [lx, y0 + 2.05, lz],
        1.08,
        1.14,
        6,
        style.trim,
        TexId.FABRIC,
        0.32,
        false,
        false
      );
      mb.addSegmentCylinder(pHip, pAnkle, 1.15, 0.96, 6, style.pants, TexId.FABRIC, 0.42, false, false);
    }
  }

  // 2. Sculpted Coat Skirt + Upper Torso + Mantle/Collar
  const coatTex = isSanta ? TexId.VELVET_FUR : TexId.FABRIC;
  if (isSanta) {
    // Athletic Zelda hero tunic proportions: flared skirt, tailored waist, broad shoulder mantle
    mb.addCylinder(cx, y0 + 3.4, cz, 4.15, 3.25, 3.5, 16, style.coat, coatTex, 0.7);
    mb.addCylinder(cx, y0 + 6.7, cz, 3.25, 3.6, 3.7, 16, style.coat, coatTex, 0.7);
    // Plush fur bottom coat hem
    mb.addTorus(cx, y0 + 3.55, cz, 3.9, 0.62, 16, 8, 'y', style.trim, TexId.VELVET_FUR, 0.48);
    // Vertical plush fur front placket down center coat
    mb.addOrientedBox(
      cx + fx * 3.32,
      y0 + 7.25,
      cz + fz * 3.32,
      0.72,
      5.2,
      1.32,
      yaw,
      -0.06,
      style.trim,
      TexId.VELVET_FUR,
      0.32
    );
    // Cinch dark leather belt
    mb.addCylinder(cx, y0 + 6.0, cz, 3.62, 3.56, 1.25, 16, rgb(30, 30, 38), TexId.SOLID, 0.45);
    // Open 4-bar brushed gold belt buckle frame
    const goldBuckle = style.isCharred ? rgb(46, 46, 52) : rgb(246, 206, 72);
    const bx = cx + fx * 3.55;
    const bz = cz + fz * 3.55;
    mb.addOrientedBox(bx, y0 + 7.22, bz, 0.38, 0.32, 1.9, yaw, 0, goldBuckle, TexId.METAL_BRUSHED, 0.2);
    mb.addOrientedBox(bx, y0 + 6.02, bz, 0.38, 0.32, 1.9, yaw, 0, goldBuckle, TexId.METAL_BRUSHED, 0.2);
    mb.addOrientedBox(bx + rx * 0.8, y0 + 6.62, bz + rz * 0.8, 0.38, 1.4, 0.32, yaw, 0, goldBuckle, TexId.METAL_BRUSHED, 0.2);
    mb.addOrientedBox(bx - rx * 0.8, y0 + 6.62, bz - rz * 0.8, 0.38, 1.4, 0.32, yaw, 0, goldBuckle, TexId.METAL_BRUSHED, 0.2);
    // Explorer belt pouch on left hip
    mb.addOrientedBox(cx - rx * 3.55, y0 + 6.2, cz - rz * 3.55, 1.3, 1.55, 1.1, yaw, 0, style.isCharred ? rgb(26, 26, 30) : rgb(108, 66, 36), TexId.WOOD_GRAIN, 0.35);
    // Flared velvet shoulder mantle + plush fur collar
    mb.addCylinder(cx, y0 + 9.45, cz, 4.35, 2.95, 1.2, 16, darkenColor(style.coat, 0.9), coatTex, 0.58);
    mb.addTorus(cx, y0 + 10.6, cz, 2.75, 0.72, 14, 8, 'y', style.trim, TexId.VELVET_FUR, 0.45);
  } else {
    // Tailored Switch 2 Zelda winter coat: flared skirt, tapered waist, hem, belt, lapels & buttons
    mb.addCylinder(cx, y0 + 3.55, cz, 3.95, 3.1, 3.45, 8, style.coat, coatTex, 0.5);
    mb.addCylinder(cx, y0 + 6.75, cz, 3.1, 3.42, 3.55, 8, style.coat, coatTex, 0.5);
    // Coat hem trim
    mb.addCylinder(cx, y0 + 3.45, cz, 4.02, 3.92, 0.65, 8, style.trim, TexId.FABRIC, 0.35);
    // Cinch leather belt + brass buckle
    const npcBeltCol = style.isCharred ? rgb(20, 20, 24) : darkenColor(style.pants, 0.52);
    const npcBuckleCol = style.isCharred ? rgb(42, 42, 48) : rgb(236, 198, 78);
    mb.addCylinder(cx, y0 + 6.15, cz, 3.36, 3.32, 0.95, 8, npcBeltCol, TexId.SOLID, 0.32);
    mb.addOrientedBox(cx + fx * 3.3, y0 + 6.62, cz + fz * 3.3, 0.42, 1.05, 1.25, yaw, 0, npcBuckleCol, TexId.METAL_BRUSHED, 0.15);
    // Front coat placket & 2 brass/trim buttons
    mb.addOrientedBox(cx + fx * 3.18, y0 + 8.3, cz + fz * 3.18, 0.52, 3.3, 0.95, yaw, -0.06, darkenColor(style.coat, 0.84), TexId.FABRIC, 0.25);
    mb.addOrientedBox(cx + fx * 3.46, y0 + 9.0, cz + fz * 3.46, 0.24, 0.38, 0.38, yaw, 0, npcBuckleCol, TexId.METAL_BRUSHED, 0);
    mb.addOrientedBox(cx + fx * 3.42, y0 + 7.85, cz + fz * 3.42, 0.24, 0.38, 0.38, yaw, 0, npcBuckleCol, TexId.METAL_BRUSHED, 0);
    // Cozy knitted winter collar / scarf ring around NPC neck
    mb.addTorus(cx, y0 + 10.3, cz, 2.42, 0.54, 8, 4, 'y', style.trim, TexId.FABRIC, 0.36);
  }

  // 3. Articulated Shoulders, Arms & Rounded Mittens/Hands (Empty, Flailing Punch, Uzi, Drop, Flamethrower)
  const armSpread = isSanta ? 3.88 : 3.82;
  const gloveColor: Color4 = isSanta
    ? style.isCharred
      ? rgb(24, 24, 28)
      : rgb(36, 38, 48)
    : style.skin;
  const drawLimb = (
    pShoulder: readonly [number, number, number],
    pHand: readonly [number, number, number],
    _armMid: readonly [number, number, number],
    _yawArm: number,
    _thetaArm: number,
    handRadius = 1.15
  ): void => {
    if (isSanta) {
      const dx = pHand[0] - pShoulder[0];
      const dy = pHand[1] - pShoulder[1];
      const dz = pHand[2] - pShoulder[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const cuffStartRatio = Math.max(0.55, (len - 1.1) / len);
      const cuffP: [number, number, number] = [
        pShoulder[0] + dx * cuffStartRatio,
        pShoulder[1] + dy * cuffStartRatio,
        pShoulder[2] + dz * cuffStartRatio,
      ];
      mb.addSegmentCylinder(pShoulder, cuffP, 1.12, 0.9, 10, style.coat, coatTex, 0.55);
      mb.addSegmentCylinder(cuffP, pHand, 1.24, 1.24, 10, style.trim, TexId.VELVET_FUR, 0.42);
      mb.addSphere(pHand[0], pHand[1], pHand[2], handRadius, handRadius, handRadius, 6, 8, gloveColor, TexId.SOLID, 0.45);
    } else {
      const dx = pHand[0] - pShoulder[0];
      const dy = pHand[1] - pShoulder[1];
      const dz = pHand[2] - pShoulder[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const cuffStartRatio = Math.max(0.6, (len - 0.95) / len);
      const cuffP: [number, number, number] = [
        pShoulder[0] + dx * cuffStartRatio,
        pShoulder[1] + dy * cuffStartRatio,
        pShoulder[2] + dz * cuffStartRatio,
      ];
      mb.addSegmentCylinder(pShoulder, cuffP, 1.02, 0.82, 6, style.coat, coatTex, 0.42, false, false);
      mb.addSegmentCylinder(cuffP, pHand, 0.98, 0.98, 6, style.trim, TexId.FABRIC, 0.34, false, false);
      mb.addSphere(pHand[0], pHand[1], pHand[2], handRadius * 0.92, handRadius * 0.92, handRadius * 0.92, 4, 6, gloveColor, TexId.SOLID, 0.35);
    }
  };
  const equippedItem: EquipmentId = style.equippedItem ?? 'empty';
  const isUnarmedPunch =
    equippedItem === 'unarmed' &&
    (style.punchTimer ?? 0) > 0;
  const punchProgress = isUnarmedPunch
    ? 1 - Math.max(0, Math.min(1, (style.punchTimer ?? 0) / PUNCH_DURATION_SECONDS))
    : 0;
  const activePunchSide = style.punchHand === 'left' ? -1 : 1;
  const isHoldingUzi = equippedItem === 'uzi';
  const isHoldingFlamethrower = equippedItem === 'flamethrower';
  const isHoldingKatana = equippedItem === 'katana';
  const isReloadingUzi = isHoldingUzi && (style.uziReloadTimer ?? 0) > 0;
  const reloadDuration = style.uziReloadDuration ?? NPC_UZI_RELOAD_SECONDS;
  const reloadProgress = isReloadingUzi
    ? 1 - Math.max(0, Math.min(1, (style.uziReloadTimer ?? 0) / reloadDuration))
    : 0;
  const isDroppingUzi =
    (style.uziDropTimer ?? 0) > 0 && !isHoldingUzi && !isHoldingFlamethrower;
  const vibeActive =
    (isHoldingUzi || isHoldingFlamethrower) && (style.weaponVibrationTimer ?? 0) > 0;
  const vibeTime = style.elapsedTime ?? walkPhase;
  const vibeFwd = vibeActive ? Math.sin(vibeTime * 78) * 0.24 : 0;
  const vibeSide = vibeActive ? Math.cos(vibeTime * 92) * 0.18 : 0;
  const vibeUp = vibeActive ? Math.sin(vibeTime * 106) * 0.18 : 0;

  for (const side of [1, -1] as const) {
    // Shoulder cap
    const shoulderX = cx + rx * (isSanta ? 3.7 : 3.55) * side;
    const shoulderY = y0 + 9.4;
    const shoulderZ = cz + rz * (isSanta ? 3.7 : 3.55) * side;
    if (isSanta) {
      mb.addSphere(shoulderX, shoulderY, shoulderZ, 1.4, 1.4, 1.4, 6, 8, style.coat, coatTex, 0.5);
    } else {
      mb.addSphere(shoulderX, shoulderY, shoulderZ, 1.28, 1.28, 1.28, 4, 6, style.coat, coatTex, 0.4);
    }

    if (isDroppingUzi && side === 1) {
      // Out-of-ammo animation: extend right arm out to the right and drop the Uzi
      const dropProgress =
        1 - Math.max(0, Math.min(1, (style.uziDropTimer ?? 0) / UZI_DROP_DURATION_SECONDS));
      const extFactor =
        dropProgress < 0.4
          ? dropProgress / 0.4
          : dropProgress < 0.72
            ? 1
            : Math.max(0, 1 - (dropProgress - 0.72) / 0.28);
      const dropTheta = extFactor * (Math.PI * 0.52);
      const sd = Math.sin(dropTheta);
      const cd = Math.cos(dropTheta);
      const dirX = rx * sd;
      const dirY = -cd;
      const dirZ = rz * sd;
      const ax0 = cx + rx * armSpread;
      const az0 = cz + rz * armSpread;

      drawLimb(
        [ax0, shoulderY, az0],
        [ax0 + dirX * 4.4, shoulderY + dirY * 4.4, az0 + dirZ * 4.4],
        [ax0 + dirX * 2.2, shoulderY + dirY * 2.2, az0 + dirZ * 2.2],
        yaw + Math.PI * 0.5,
        dropTheta,
        1.15
      );
      continue;
    }

    if (isReloadingUzi && side === -1) {
      // Left arm reload animation: pull old mag down -> lift fresh mag into grip -> rack bolt
      const env = Math.sin(reloadProgress * Math.PI);
      const reachAcross = env * 3.8;
      let magLift = 0;
      let showSpareMag = false;
      if (reloadProgress < 0.35) {
        magLift = -(reloadProgress / 0.35) * 2.4;
        showSpareMag = true;
      } else if (reloadProgress < 0.75) {
        const tIns = (reloadProgress - 0.35) / 0.4;
        magLift = -2.4 + tIns * 2.6;
        showSpareMag = true;
      } else {
        const tBolt = (reloadProgress - 0.75) / 0.25;
        magLift = 0.8 + Math.sin(tBolt * Math.PI) * 1.1;
      }
      const reloadTheta = Math.PI * 0.5 * env;
      const st = Math.sin(reloadTheta);
      const ct = Math.cos(reloadTheta);
      const ax0 = cx + rx * (armSpread * side + reachAcross);
      const az0 = cz + rz * (armSpread * side + reachAcross);
      const syReload = shoulderY + magLift * 0.45;
      const lhx = ax0 + fx * st * 4.4;
      const lhy = syReload - ct * 4.4 + magLift * 0.55;
      const lhz = az0 + fz * st * 4.4;
      drawLimb(
        [ax0, syReload, az0],
        [lhx, lhy, lhz],
        [ax0 + fx * st * 2.2, syReload - ct * 2.2, az0 + fz * st * 2.2],
        yaw,
        reloadTheta,
        1.15
      );
      if (showSpareMag) {
        mb.addOrientedBox(
          lhx + fx * 0.6,
          lhy - 0.8,
          lhz + fz * 0.6,
          0.9,
          2.6,
          0.7,
          yaw,
          0,
          rgb(28, 32, 40),
          TexId.SOLID,
          0.35
        );
      }
      continue;
    }

    if (isHoldingKatana && side === 1) {
      // Right arm holding katana: steady combat stance, player slash, or Anne-Marie's wild hostile slashing
      let swingYawOffset = -0.35;
      let theta = Math.PI * 0.42;
      if (style.wildKatanaSwing) {
        const wt = style.elapsedTime ?? walkPhase;
        swingYawOffset = Math.sin(wt * 18) * 1.15;
        theta = Math.PI * 0.52 + Math.cos(wt * 14) * 0.42;
      } else if ((style.katanaSwingTimer ?? 0) > 0) {
        const p =
          1 -
          Math.max(
            0,
            Math.min(1, (style.katanaSwingTimer ?? 0) / KATANA_SWING_DURATION_SECONDS)
          );
        swingYawOffset = -1.1 + p * 2.2;
        theta = Math.PI * 0.55 + Math.sin(p * Math.PI) * 0.25;
      }
      const syawK = yaw + swingYawOffset;
      const kfx = Math.cos(syawK);
      const kfz = Math.sin(syawK);
      const st = Math.sin(theta);
      const ct = Math.cos(theta);
      const dirX = st * kfx;
      const dirY = -ct;
      const dirZ = st * kfz;
      const ax0 = cx + rx * (armSpread * side);
      const az0 = cz + rz * (armSpread * side);

      const hx = ax0 + dirX * 4.4;
      const hy = shoulderY + dirY * 4.4;
      const hz = az0 + dirZ * 4.4;
      drawLimb(
        [ax0, shoulderY, az0],
        [hx, hy, hz],
        [ax0 + dirX * 2.2, shoulderY + dirY * 2.2, az0 + dirZ * 2.2],
        syawK,
        theta,
        1.15
      );

      const bladePitch = theta - Math.PI * 0.5;
      addKatanaGeometry3D(
        mb,
        hx,
        hy,
        hz,
        dirX,
        dirY,
        dirZ,
        ct * kfx,
        st,
        ct * kfz,
        syawK,
        bladePitch,
        1
      );
      if (translucentMb && ((style.katanaSwingTimer ?? 0) > 0 || style.wildKatanaSwing)) {
        // Luminous Switch 2 Zelda-style crescent katana slash arc
        const slashCol = style.wildKatanaSwing
          ? rgb(255, 124, 96, 0.58)
          : rgb(164, 232, 255, 0.62);
        translucentMb.addTorus(cx + fx * 4.5, y0 + 9.2, cz + fz * 4.5, 12.2, 0.9, 14, 5, 'y', slashCol, TexId.EMISSIVE_GLOW, 0);
      }
      continue;
    }

    if (style.holdingBazooka && side === 1) {
      // Right arm raised to hold shoulder-mounted bazooka grip
      const theta = Math.PI * 0.56;
      const st = Math.sin(theta);
      const ct = Math.cos(theta);
      const ax0 = cx + rx * (armSpread * side);
      const az0 = cz + rz * (armSpread * side);
      drawLimb(
        [ax0, shoulderY, az0],
        [ax0 + fx * st * 4.4, shoulderY - ct * 4.4, az0 + fz * st * 4.4],
        [ax0 + fx * st * 2.2, shoulderY - ct * 2.2, az0 + fz * st * 2.2],
        yaw,
        theta,
        1.15
      );
      addBazookaGeometry3D(mb, cx, shoulderY, cz, fx, fz, rx, rz, yaw, 1);
      continue;
    }

    if ((isHoldingUzi || isHoldingFlamethrower) && side === 1) {
      // Right arm holding Uzi or Flamethrower: rotates forward, tilts during reload, and vibrates when firing
      const equipTimer = isHoldingUzi ? Math.max(0, style.uziEquipTimer ?? 0) : 0;
      const tEquip =
        equipTimer > 0
          ? 1 - Math.min(1, equipTimer / UZI_EQUIP_DURATION_SECONDS)
          : 1;
      const reloadTilt = isReloadingUzi ? Math.sin(reloadProgress * Math.PI) * 0.42 : 0;
      const reloadInward = isReloadingUzi ? -Math.sin(reloadProgress * Math.PI) * 1.35 : 0;
      const theta = Math.PI - tEquip * (Math.PI * 0.5) + reloadTilt;
      const st = Math.sin(theta);
      const ct = Math.cos(theta);
      const dirX = st * fx;
      const dirY = -ct;
      const dirZ = st * fz;
      const ax0 = cx + rx * (armSpread * side + reloadInward + vibeSide) + fx * vibeFwd;
      const az0 = cz + rz * (armSpread * side + reloadInward + vibeSide) + fz * vibeFwd;
      const syVibe = shoulderY + vibeUp;

      const hx = ax0 + dirX * 4.4;
      const hy = syVibe + dirY * 4.4;
      const hz = az0 + dirZ * 4.4;
      drawLimb(
        [ax0, syVibe, az0],
        [hx, hy, hz],
        [ax0 + dirX * 2.2, syVibe + dirY * 2.2, az0 + dirZ * 2.2],
        yaw,
        theta,
        1.15
      );

      const gunPitch = theta - Math.PI * 0.5;
      const upGX = ct * fx;
      const upGY = st;
      const upGZ = ct * fz;
      if (isHoldingFlamethrower) {
        addFlamethrowerGeometry3D(
          mb,
          hx,
          hy,
          hz,
          dirX,
          dirY,
          dirZ,
          upGX,
          upGY,
          upGZ,
          rx,
          rz,
          yaw,
          gunPitch,
          1
        );
      } else {
        addUziGeometry3D(
          mb,
          hx,
          hy,
          hz,
          dirX,
          dirY,
          dirZ,
          upGX,
          upGY,
          upGZ,
          yaw,
          gunPitch,
          1
        );
      }
      continue;
    }

    if (isUnarmedPunch) {
      // Unarmed punching animation: flail both arms forward and side-to-side (25% slower cadence)
      const flailPhase = punchProgress * Math.PI * 4.5;
      const sideSign = side === activePunchSide ? 1 : -1;
      const envelope = Math.sin(punchProgress * Math.PI);
      const flailSin = Math.sin(flailPhase) * sideSign;
      const punchTheta = envelope * (Math.PI * 0.56 + flailSin * 0.44);
      const reachExtra = envelope * (1.5 + Math.max(0, flailSin) * 2.3);
      const lateralSway = Math.cos(flailPhase) * sideSign * envelope * 0.9;
      const sp = Math.sin(punchTheta);
      const cp = Math.cos(punchTheta);
      const ax0 = cx + rx * (armSpread * side + lateralSway) + fx * reachExtra;
      const az0 = cz + rz * (armSpread * side + lateralSway) + fz * reachExtra;

      drawLimb(
        [ax0, shoulderY, az0],
        [ax0 + fx * sp * 4.4, shoulderY - cp * 4.4, az0 + fz * sp * 4.4],
        [ax0 + fx * sp * 2.2, shoulderY - cp * 2.2, az0 + fz * sp * 2.2],
        yaw,
        punchTheta,
        1.25
      );
      continue;
    }

    const aSwing = -side * swing * 0.9;
    const aDist = -side * legSwingDist * 0.72;
    const ax = cx + rx * armSpread * side + fx * aDist;
    const az = cz + rz * armSpread * side + fz * aDist;

    drawLimb(
      [cx + rx * armSpread * side, shoulderY, cz + rz * armSpread * side],
      [ax + fx * Math.sin(aSwing) * 1.4, y0 + 5.1, az + fz * Math.sin(aSwing) * 1.4],
      [ax, y0 + 7.5, az],
      yaw,
      aSwing,
      1.15
    );
  }

  if (isSanta) {
    // 4. Sculpted Switch 2 Zelda-Style Santa Head, Flowing White Hair, Layered Sage Beard & Curved Cap
    const headY = y0 + 13.7;
    const hairWhite = style.isCharred ? rgb(24, 24, 28) : rgb(248, 250, 255);
    const hairSilver = style.isCharred ? rgb(32, 32, 38) : rgb(224, 232, 244);
    const noseColor = style.isCharred ? rgb(32, 26, 26) : lightenColor(style.skin, -0.07);
    const cheekColor = style.isCharred ? rgb(30, 26, 26) : lightenColor(style.skin, -0.05);

    // Neck connecting tunic mantle cleanly to jawline
    mb.addCylinder(cx, y0 + 10.4, cz, 1.25, 1.1, 2.2, 10, darkenColor(style.skin, 0.92), TexId.SOLID, 0.35);

    // Sculpted cranium + tapered jaw + brow ridge + rosy winter cheekbones
    mb.addOrientedEllipsoid(cx - fx * 0.15, headY + 0.45, cz - fz * 0.15, 2.5, 2.35, 2.3, yaw, -0.08, 10, 14, style.skin, TexId.SOLID, 0.65);
    mb.addOrientedEllipsoid(cx + fx * 0.42, headY - 0.65, cz + fz * 0.42, 2.0, 1.65, 1.72, yaw, 0.15, 8, 12, style.skin, TexId.SOLID, 0.55);
    mb.addSegmentCylinder(
      [cx + fx * 1.82 - rx * 1.5, headY + 1.02, cz + fz * 1.82 - rz * 1.5],
      [cx + fx * 1.82 + rx * 1.5, headY + 1.02, cz + fz * 1.82 + rz * 1.5],
      0.42,
      0.42,
      8,
      style.skin,
      TexId.SOLID,
      0.2
    );

    for (const side of [1, -1] as const) {
      // Warm rosy winter cheekbone
      mb.addOrientedEllipsoid(
        cx + fx * 1.72 + rx * side * 1.22,
        headY - 0.25,
        cz + fz * 1.72 + rz * side * 1.22,
        0.62,
        0.52,
        0.68,
        yaw,
        0,
        6,
        8,
        cheekColor,
        TexId.SOLID,
        0
      );
      // Stylized gently swept ear
      mb.addOrientedEllipsoid(
        cx - fx * 0.1 + rx * side * 2.26,
        headY + 0.05,
        cz - fz * 0.1 + rz * side * 2.26,
        0.7,
        0.82,
        0.4,
        yaw,
        -0.35,
        6,
        8,
        style.skin,
        TexId.SOLID,
        0.35
      );
    }

    // Sculpted prominent nose bridge + rounded tip
    mb.addSegmentCylinder(
      [cx + fx * 2.05, headY + 0.58, cz + fz * 2.05],
      [cx + fx * 2.74, headY - 0.16, cz + fz * 2.74],
      0.28,
      0.42,
      8,
      style.skin,
      TexId.SOLID,
      0.22
    );
    mb.addSphere(cx + fx * 2.78, headY - 0.22, cz + fz * 2.78, 0.48, 0.42, 0.48, 6, 8, noseColor, TexId.SOLID, 0.3);

    // Expressive Zelda Eyes (almond sclera + sapphire iris + navy pupil + catchlights + dark lash + curved bushy white brow)
    const eyeFwd = 2.04;
    const eyeSpread = 0.9;
    const eyeY = headY + 0.34;
    for (const side of [1, -1] as const) {
      const ex = cx + fx * eyeFwd + rx * eyeSpread * side;
      const ez = cz + fz * eyeFwd + rz * eyeSpread * side;
      mb.addOrientedEllipsoid(ex, eyeY, ez, 0.28, 0.46, 0.56, yaw, 0, 6, 8, rgb(252, 254, 255), TexId.SOLID, 0.1);
      mb.addOrientedEllipsoid(ex + fx * 0.13, eyeY - 0.02, ez + fz * 0.13, 0.22, 0.38, 0.38, yaw, 0, 6, 8, rgb(44, 132, 224), TexId.SOLID, 0);
      mb.addSphere(ex + fx * 0.24, eyeY - 0.02, ez + fz * 0.24, 0.22, 0.25, 0.22, 6, 6, rgb(18, 24, 42), TexId.SOLID, 0);
      mb.addSphere(ex + fx * 0.36 + rx * 0.14, eyeY + 0.16, ez + fz * 0.36 + rz * 0.14, 0.13, 0.13, 0.13, 4, 6, rgb(255, 255, 255), TexId.SOLID, 0);
      // Curved dark upper eyelash line
      mb.addSegmentCylinder(
        [ex + fx * 0.12 - rx * 0.48 * side, eyeY + 0.36, ez + fz * 0.12 - rz * 0.48 * side],
        [ex + fx * 0.02 + rx * 0.48 * side, eyeY + 0.38, ez + fz * 0.02 + rz * 0.48 * side],
        0.1,
        0.09,
        6,
        rgb(24, 22, 28),
        TexId.SOLID,
        0
      );
      // Sculpted bushy arched white eyebrow
      mb.addSegmentCylinder(
        [ex + fx * 0.14 - rx * 0.55 * side, eyeY + 0.8, ez + fz * 0.14 - rz * 0.55 * side],
        [ex + fx * 0.02 + rx * 0.62 * side, eyeY + 0.94, ez + fz * 0.02 + rz * 0.62 * side],
        0.25,
        0.18,
        8,
        hairWhite,
        TexId.VELVET_FUR,
        0.2
      );
    }

    // Curled handlebar mustache framing lower nose & leaving upper lip / rosy cheeks sculpted
    for (const side of [1, -1] as const) {
      const m0: [number, number, number] = [cx + fx * 2.46, headY - 0.66, cz + fz * 2.46];
      const m1: [number, number, number] = [
        cx + fx * 2.22 + rx * side * 1.08,
        headY - 0.86,
        cz + fz * 2.22 + rz * side * 1.08,
      ];
      const m2: [number, number, number] = [
        cx + fx * 1.82 + rx * side * 1.76,
        headY - 0.66,
        cz + fz * 1.82 + rz * side * 1.76,
      ];
      mb.addSegmentCylinder(m0, m1, 0.48, 0.54, 8, hairWhite, TexId.VELVET_FUR, 0.28);
      mb.addSegmentCylinder(m1, m2, 0.54, 0.2, 8, hairWhite, TexId.VELVET_FUR, 0.25);
    }

    // Layered 5-lock Zelda sage beard tapering cleanly down onto the fur collar
    mb.addOrientedEllipsoid(cx + fx * 1.68, headY - 1.52, cz + fz * 1.68, 1.15, 0.98, 1.55, yaw, 0.25, 8, 10, hairSilver, TexId.VELVET_FUR, 0.42);
    mb.addSegmentCylinder(
      [cx + fx * 2.15, headY - 1.4, cz + fz * 2.15],
      [cx + fx * 2.38, headY - 4.7, cz + fz * 2.38],
      1.32,
      0.32,
      10,
      hairWhite,
      TexId.VELVET_FUR,
      0.45
    );
    for (const side of [1, -1] as const) {
      mb.addSegmentCylinder(
        [cx + fx * 1.82 + rx * side * 0.92, headY - 1.3, cz + fz * 1.82 + rz * side * 0.92],
        [cx + fx * 1.92 + rx * side * 0.78, headY - 4.05, cz + fz * 1.92 + rz * side * 0.78],
        0.94,
        0.26,
        8,
        hairSilver,
        TexId.VELVET_FUR,
        0.38
      );
      mb.addSegmentCylinder(
        [cx + fx * 1.15 + rx * side * 1.62, headY - 0.95, cz + fz * 1.15 + rz * side * 1.62],
        [cx + fx * 1.38 + rx * side * 1.24, headY - 3.3, cz + fz * 1.38 + rz * side * 1.24],
        0.72,
        0.2,
        8,
        hairWhite,
        TexId.VELVET_FUR,
        0.32
      );
      // Curved tapered sideburns hugging jawline seamlessly into the beard
      mb.addSegmentCylinder(
        [cx + fx * 0.25 + rx * side * 2.1, headY + 1.1, cz + fz * 0.25 + rz * side * 2.1],
        [cx + fx * 1.05 + rx * side * 1.68, headY - 1.15, cz + fz * 1.05 + rz * side * 1.68],
        0.62,
        0.32,
        8,
        hairWhite,
        TexId.VELVET_FUR,
        0.28
      );
    }

    // Solid sculpted back-of-head hair shell + 13 overlapping outer sage locks (eliminates gaps from behind)
    mb.addOrientedEllipsoid(
      cx - fx * 0.58,
      headY - 0.15,
      cz - fz * 0.58,
      2.42,
      2.48,
      2.45,
      yaw,
      0.15,
      10,
      14,
      hairSilver,
      TexId.VELVET_FUR,
      0.52
    );
    mb.addCylinder(cx - fx * 0.52, headY - 2.35, cz - fz * 0.52, 2.72, 2.32, 2.4, 14, hairSilver, TexId.VELVET_FUR, 0.45);
    const lockCount = 13;
    for (let i = 0; i < lockCount; i++) {
      const frac = i / (lockCount - 1); // 0..1 spanning left temple -> nape -> right temple
      const phi = (frac - 0.5) * Math.PI * 1.28; // -115° .. +115° centered behind head
      const dirBackX = -fx * Math.cos(phi) + rx * Math.sin(phi);
      const dirBackZ = -fz * Math.cos(phi) + rz * Math.sin(phi);
      const isCenter = Math.abs(frac - 0.5) < 0.28;
      const topR = isCenter ? 2.28 : 2.18;
      const botR = isCenter ? 3.05 : 2.7;
      const lenDrop = isCenter ? 2.65 : 2.25;
      const lockCol = i % 2 === 0 ? hairWhite : hairSilver;
      mb.addSegmentCylinder(
        [cx + dirBackX * topR, headY + 1.42, cz + dirBackZ * topR],
        [cx + dirBackX * botR, headY - lenDrop, cz + dirBackZ * botR],
        0.88,
        0.44,
        8,
        lockCol,
        TexId.VELVET_FUR,
        0.38
      );
    }

    // Sweeping 5-segment curved Zelda cloth Santa cap + fur brim + dangling pom-pom
    const hatColor = style.isCharred ? rgb(22, 22, 26) : (style.hat ?? rgb(220, 36, 42));
    const pomColor = style.isCharred ? rgb(32, 32, 36) : rgb(252, 254, 255);
    const goldBand = style.isCharred ? rgb(46, 46, 52) : rgb(246, 206, 72);

    mb.addTorus(cx - fx * 0.2, headY + 1.65, cz - fz * 0.2, 2.32, 0.58, 16, 8, 'y', style.trim, TexId.VELVET_FUR, 0.5);
    mb.addTorus(cx - fx * 0.28, headY + 2.15, cz - fz * 0.28, 2.18, 0.16, 16, 6, 'y', goldBand, TexId.METAL_BRUSHED, 0.15);

    const capPts: Array<[number, number, number]> = [
      [cx - fx * 0.25, headY + 1.75, cz - fz * 0.25],
      [cx - fx * 0.85 + rx * 0.25, headY + 3.45, cz - fz * 0.85 + rz * 0.25],
      [cx - fx * 2.15 + rx * 0.75, headY + 4.55, cz - fz * 2.15 + rz * 0.75],
      [cx - fx * 3.55 + rx * 1.45, headY + 4.35, cz - fz * 3.55 + rz * 1.45],
      [cx - fx * 4.45 + rx * 2.05, headY + 3.05 + bob * 0.25, cz - fz * 4.45 + rz * 2.05],
    ];
    const capRadii = [2.36, 2.02, 1.5, 0.96, 0.44];
    for (let s = 0; s < capPts.length - 1; s++) {
      mb.addSegmentCylinder(
        capPts[s],
        capPts[s + 1],
        capRadii[s],
        capRadii[s + 1],
        14,
        hatColor,
        coatTex,
        0.6,
        s === 0,
        s === capPts.length - 2
      );
      if (s < capPts.length - 2) {
        mb.addSphere(capPts[s + 1][0], capPts[s + 1][1], capPts[s + 1][2], capRadii[s + 1], capRadii[s + 1], capRadii[s + 1], 8, 10, hatColor, coatTex, 0.45);
      }
    }
    const tip = capPts[capPts.length - 1];
    mb.addSphere(tip[0], tip[1], tip[2], 1.05, 1.05, 1.05, 8, 10, pomColor, TexId.VELVET_FUR, 0.55);
  } else {
    // 4. Sculpted Switch 2 Zelda-Style NPC Head, Jaw, Ears, Nose, Expressive Eyes & Stylized Hair/Hat
    const headY = y0 + 13.55;
    const noseColor = style.isCharred ? rgb(32, 26, 26) : lightenColor(style.skin, -0.06);

    // Neck connecting collar cleanly to jawline
    mb.addCylinder(cx, y0 + 10.35, cz, 1.15, 1.02, 2.1, 6, darkenColor(style.skin, 0.92), TexId.SOLID, 0.28);

    // Sculpted cranium + tapered jaw/chin
    mb.addOrientedEllipsoid(cx - fx * 0.12, headY + 0.42, cz - fz * 0.12, 2.52, 2.38, 2.34, yaw, -0.06, 5, 8, style.skin, TexId.SOLID, 0.48);
    mb.addOrientedEllipsoid(cx + fx * 0.4, headY - 0.68, cz + fz * 0.4, 1.96, 1.56, 1.66, yaw, 0.14, 4, 6, style.skin, TexId.SOLID, 0.42);

    // Stylized ears
    for (const side of [1, -1] as const) {
      mb.addOrientedEllipsoid(
        cx - fx * 0.08 + rx * side * 2.24,
        headY + 0.02,
        cz - fz * 0.08 + rz * side * 2.24,
        0.64,
        0.78,
        0.38,
        yaw,
        -0.3,
        4,
        6,
        style.skin,
        TexId.SOLID,
        0.26
      );
    }

    // Sculpted nose bridge & tip
    mb.addSegmentCylinder(
      [cx + fx * 2.02, headY + 0.48, cz + fz * 2.02],
      [cx + fx * 2.68, headY - 0.18, cz + fz * 2.68],
      0.26,
      0.38,
      5,
      noseColor,
      TexId.SOLID,
      0.18
    );

    // Expressive Zelda Eyes: Almond Sclera + Colored Iris + Crisp Catchlight + Arched Eyebrows
    const eyeFwd = 2.04;
    const eyeSpread = 0.88;
    const eyeY = headY + 0.34;
    const irisColor = style.isCharred ? rgb(20, 20, 24) : rgb(34, 68, 128);
    for (const side of [1, -1] as const) {
      const ex = cx + fx * eyeFwd + rx * eyeSpread * side;
      const ez = cz + fz * eyeFwd + rz * eyeSpread * side;
      mb.addOrientedEllipsoid(ex, eyeY, ez, 0.26, 0.44, 0.52, yaw, 0, 4, 6, rgb(252, 254, 255), TexId.SOLID, 0);
      mb.addOrientedEllipsoid(ex + fx * 0.14, eyeY - 0.02, ez + fz * 0.14, 0.22, 0.36, 0.34, yaw, 0, 4, 6, irisColor, TexId.SOLID, 0);
      mb.addOrientedBox(ex + fx * 0.32 + rx * 0.12, eyeY + 0.15, ez + fz * 0.32 + rz * 0.12, 0.14, 0.16, 0.16, yaw, 0, rgb(255, 255, 255), TexId.SOLID, 0);
      mb.addSegmentCylinder(
        [ex + fx * 0.12 - rx * 0.48 * side, eyeY + 0.72, ez + fz * 0.12 - rz * 0.48 * side],
        [ex + fx * 0.02 + rx * 0.52 * side, eyeY + 0.82, ez + fz * 0.02 + rz * 0.52 * side],
        0.18,
        0.14,
        5,
        style.hair,
        TexId.SOLID,
        0,
        false,
        false
      );
    }

    if (style.hasBeard) {
      const beardMain = style.isCharred ? rgb(26, 26, 30) : lightenColor(style.hair, 0.08);
      const mustacheCol = style.isCharred ? rgb(30, 30, 34) : style.hair;
      mb.addSegmentCylinder(
        [cx + fx * 1.92, headY - 1.22, cz + fz * 1.92],
        [cx + fx * 2.1, headY - 3.65, cz + fz * 2.1],
        1.25,
        0.38,
        7,
        beardMain,
        TexId.VELVET_FUR,
        0.34
      );
      for (const side of [1, -1] as const) {
        mb.addSegmentCylinder(
          [cx + fx * 2.28, headY - 0.62, cz + fz * 2.28],
          [cx + fx * 1.85 + rx * side * 1.35, headY - 0.72, cz + fz * 1.85 + rz * side * 1.35],
          0.38,
          0.22,
          5,
          mustacheCol,
          TexId.VELVET_FUR,
          0.2,
          false,
          false
        );
      }
    }

    if (style.hat) {
      const hatColor = style.isCharred ? rgb(22, 22, 26) : style.hat;
      const pomColor = style.isCharred ? rgb(32, 32, 36) : rgb(252, 254, 255);
      // Knit/fur winter cap brim + 2-segment curved hat crown + pom-pom
      mb.addTorus(cx - fx * 0.15, headY + 1.62, cz - fz * 0.15, 2.34, 0.5, 8, 4, 'y', style.trim, TexId.VELVET_FUR, 0.38);
      const h0: [number, number, number] = [cx - fx * 0.2, headY + 1.75, cz - fz * 0.2];
      const h1: [number, number, number] = [cx - fx * 0.95, headY + 3.75, cz - fz * 0.95];
      const h2: [number, number, number] = [cx - fx * 2.35, headY + 4.35 + bob * 0.22, cz - fz * 2.35];
      mb.addSegmentCylinder(h0, h1, 2.28, 1.55, 8, hatColor, coatTex, 0.45, true, false);
      mb.addSegmentCylinder(h1, h2, 1.55, 0.45, 7, hatColor, coatTex, 0.45, false, true);
      mb.addSphere(h2[0], h2[1], h2[2], 0.92, 0.92, 0.92, 4, 6, pomColor, TexId.VELVET_FUR, 0.38);
    } else {
      // Stylized layered Zelda hair: sculpted crown + swept bangs + back volume
      const hairHighlight = style.isCharred ? rgb(18, 18, 22) : lightenColor(style.hair, 0.06);
      mb.addOrientedEllipsoid(cx - fx * 0.24, headY + 0.92, cz - fz * 0.24, 2.74, 2.15, 2.66, yaw, -0.1, 5, 8, style.hair, TexId.SOLID, 0.45);
      mb.addOrientedEllipsoid(cx + fx * 1.18, headY + 1.65, cz + fz * 1.18, 1.85, 0.92, 2.15, yaw, 0.22, 4, 6, hairHighlight, TexId.SOLID, 0.35);
      mb.addOrientedEllipsoid(cx - fx * 1.65, headY - 0.15, cz - fz * 1.65, 1.75, 2.05, 2.1, yaw, 0.18, 4, 6, style.hair, TexId.SOLID, 0.4);
    }
  }

  // 5. Held High-Fi Props
  if (style.holdingClub) {
    const gx = cx + fx * 4.5 + rx * 2.5;
    const gz = cz + fz * 4.5 + rz * 2.5;
    mb.addOrientedBox(gx, y0 + 4.5, gz, 0.65, 9.2, 0.65, yaw, 0.35, rgb(216, 222, 234), TexId.SOLID, 0.45);
    mb.addBox(gx + fx * 1.6, y0 + 0.6, gz + fz * 1.6, 1.6, 1.1, 2.8, rgb(180, 190, 206), TexId.SOLID, 0.45);
    mb.addSphere(gx + fx * 3.4, y0 + 0.6, gz + fz * 3.4, 0.7, 0.7, 0.7, 6, 8, rgb(252, 254, 255), TexId.SOLID, 0.3);
  }

  if (style.holdingBook) {
    mb.addOrientedBox(cx + fx * 4.2, y0 + 7.2, cz + fz * 4.2, 3.2, 2.5, 4.0, yaw, 0.4, rgb(192, 48, 52), TexId.BOOKSHELF, 0.5);
    mb.addOrientedBox(cx + fx * 4.0, y0 + 7.45, cz + fz * 4.0, 2.9, 2.2, 3.6, yaw, 0.4, rgb(250, 246, 236), TexId.SOLID, 0.3);
  }

  if (style.hasPresentInLap) {
    const gx = cx + fx * 4.2;
    const gz = cz + fz * 4.2;
    mb.addBeveledBox(gx, y0 + 4.8, gz, 5.4, 4.8, 5.4, 0.45, rgb(220, 42, 48), TexId.GIFT_WRAP, 0.6);
    mb.addTorus(gx, y0 + 9.8, gz, 1.2, 0.4, 8, 6, 'z', rgb(255, 218, 72), TexId.SOLID, 0.35);
  }

  if (carryingLadder) {
    mb.addOrientedBox(cx - fx * 3.3, y0 + 8.5, cz - fz * 3.3, 1.4, 12.5, 5.4, yaw, 0.2, rgb(168, 112, 58), TexId.WOOD_GRAIN, 0.6);
  }
}
