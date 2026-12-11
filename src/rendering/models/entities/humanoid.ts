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
  const bootColor: Color4 = isSanta ? rgb(28, 30, 38) : darkenColor(style.pants, 0.65);

  for (const side of [1, -1] as const) {
    const sSwing = style.sitting ? 0.9 : side * swing;
    const sDist = style.sitting ? 1.9 : side * legSwingDist;
    const lx = cx + rx * legSpread * side + fx * sDist;
    const lz = cz + rz * legSpread * side + fz * sDist;

    // Rounded boot sole & toe
    mb.addSphere(lx + fx * 0.5, y0 + 1.0, lz + fz * 0.5, 1.45, 1.05, 1.65, 6, 8, bootColor, TexId.SOLID, 0.6);
    if (isSanta) {
      // Fluffy white fur boot cuff
      mb.addTorus(lx, y0 + 2.1, lz, 1.15, 0.45, 8, 6, 'y', style.trim, TexId.SNOW, 0.4);
    }
    // Pant leg
    mb.addOrientedBox(lx, y0 + 2.8, lz, 2.3, 3.6, 2.3, yaw, sSwing, style.pants, TexId.SOLID, 0.65);
  }

  // 2. Sculpted Coat Skirt + Upper Torso + Scarf/Collar
  const coatTex = isSanta ? TexId.VELVET_FUR : TexId.FABRIC;
  mb.addCylinder(cx, y0 + 3.6, cz, 4.45, 3.65, 3.8, 14, style.coat, coatTex, 0.75);
  mb.addCylinder(cx, y0 + 6.8, cz, 3.65, 3.25, 3.8, 14, style.coat, coatTex, 0.75);

  if (isSanta) {
    // Plush white fur bottom coat hem, vertical center fur trim, leather belt, and gold frame buckle
    mb.addTorus(cx, y0 + 3.8, cz, 4.15, 0.7, 14, 8, 'y', style.trim, TexId.VELVET_FUR, 0.5);
    mb.addCylinder(cx, y0 + 5.8, cz, 4.05, 3.95, 1.35, 14, rgb(28, 30, 38), TexId.SOLID, 0.45);
    mb.addOrientedBox(
      cx + fx * 3.95,
      y0 + 6.45,
      cz + fz * 3.95,
      0.85,
      1.65,
      2.0,
      yaw,
      0,
      rgb(252, 214, 68),
      TexId.METAL_BRUSHED,
      0.35
    );
    // Plush white fur collar around Santa's shoulders
    mb.addTorus(cx, y0 + 10.2, cz, 3.0, 0.85, 12, 8, 'y', style.trim, TexId.VELVET_FUR, 0.5);
  } else {
    // Cozy knitted winter collar / scarf ring around NPC neck
    mb.addTorus(cx, y0 + 10.2, cz, 2.85, 0.75, 12, 8, 'y', style.trim, TexId.FABRIC, 0.45);
  }

  // 3. Articulated Shoulders, Arms & Rounded Mittens/Hands (Empty, Flailing Punch, Uzi, Drop, Flamethrower)
  const armSpread = 4.35;
  const mittenColor: Color4 = isSanta
    ? style.isCharred
      ? rgb(28, 28, 32)
      : rgb(224, 232, 245)
    : style.skin;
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
    const shoulderX = cx + rx * 3.7 * side;
    const shoulderY = y0 + 9.4;
    const shoulderZ = cz + rz * 3.7 * side;
    mb.addSphere(shoulderX, shoulderY, shoulderZ, 1.4, 1.4, 1.4, 6, 8, style.coat, coatTex, 0.5);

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

      mb.addOrientedBox(
        ax0 + dirX * 2.2,
        shoulderY + dirY * 2.2,
        az0 + dirZ * 2.2,
        2.0,
        4.4,
        2.0,
        yaw + Math.PI * 0.5,
        dropTheta,
        style.coat,
        coatTex,
        0.65
      );
      mb.addSphere(
        ax0 + dirX * 4.4,
        shoulderY + dirY * 4.4,
        az0 + dirZ * 4.4,
        1.15,
        1.15,
        1.15,
        6,
        8,
        mittenColor,
        TexId.SOLID,
        0.5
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
      mb.addOrientedBox(
        ax0 + fx * st * 2.2,
        syReload - ct * 2.2,
        az0 + fz * st * 2.2,
        2.0,
        4.4,
        2.0,
        yaw,
        reloadTheta,
        style.coat,
        coatTex,
        0.65
      );
      const lhx = ax0 + fx * st * 4.4;
      const lhy = syReload - ct * 4.4 + magLift * 0.55;
      const lhz = az0 + fz * st * 4.4;
      mb.addSphere(lhx, lhy, lhz, 1.15, 1.15, 1.15, 6, 8, mittenColor, TexId.SOLID, 0.5);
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

      mb.addOrientedBox(
        ax0 + dirX * 2.2,
        shoulderY + dirY * 2.2,
        az0 + dirZ * 2.2,
        2.0,
        4.4,
        2.0,
        syawK,
        theta,
        style.coat,
        coatTex,
        0.65
      );
      const hx = ax0 + dirX * 4.4;
      const hy = shoulderY + dirY * 4.4;
      const hz = az0 + dirZ * 4.4;
      mb.addSphere(hx, hy, hz, 1.15, 1.15, 1.15, 6, 8, mittenColor, TexId.SOLID, 0.5);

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
      mb.addOrientedBox(
        ax0 + fx * st * 2.2,
        shoulderY - ct * 2.2,
        az0 + fz * st * 2.2,
        2.0,
        4.4,
        2.0,
        yaw,
        theta,
        style.coat,
        TexId.FABRIC,
        0.65
      );
      mb.addSphere(
        ax0 + fx * st * 4.4,
        shoulderY - ct * 4.4,
        az0 + fz * st * 4.4,
        1.15,
        1.15,
        1.15,
        6,
        8,
        mittenColor,
        TexId.SOLID,
        0.5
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

      mb.addOrientedBox(
        ax0 + dirX * 2.2,
        syVibe + dirY * 2.2,
        az0 + dirZ * 2.2,
        2.0,
        4.4,
        2.0,
        yaw,
        theta,
        style.coat,
        coatTex,
        0.65
      );

      const hx = ax0 + dirX * 4.4;
      const hy = syVibe + dirY * 4.4;
      const hz = az0 + dirZ * 4.4;
      mb.addSphere(hx, hy, hz, 1.15, 1.15, 1.15, 6, 8, mittenColor, TexId.SOLID, 0.5);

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

      mb.addOrientedBox(
        ax0 + fx * sp * 2.2,
        shoulderY - cp * 2.2,
        az0 + fz * sp * 2.2,
        2.0,
        4.4,
        2.0,
        yaw,
        punchTheta,
        style.coat,
        coatTex,
        0.65
      );
      mb.addSphere(
        ax0 + fx * sp * 4.4,
        shoulderY - cp * 4.4,
        az0 + fz * sp * 4.4,
        1.25,
        1.25,
        1.25,
        6,
        8,
        mittenColor,
        TexId.SOLID,
        0.5
      );
      continue;
    }

    const aSwing = -side * swing * 0.9;
    const aDist = -side * legSwingDist * 0.72;
    const ax = cx + rx * armSpread * side + fx * aDist;
    const az = cz + rz * armSpread * side + fz * aDist;

    // Sleeve
    mb.addOrientedBox(ax, y0 + 7.5, az, 2.0, 4.4, 2.0, yaw, aSwing, style.coat, coatTex, 0.65);
    // Mitten / Hand sphere
    mb.addSphere(ax + fx * Math.sin(aSwing) * 1.4, y0 + 5.1, az + fz * Math.sin(aSwing) * 1.4, 1.15, 1.15, 1.15, 6, 8, mittenColor, TexId.SOLID, 0.5);
  }

  // 4. High-Fi Expressive Wind Waker HD Head, Ears, Nose, Cheeks & Eye Catchlights
  const headY = y0 + 13.3;
  mb.addSphere(cx, headY, cz, 3.75, 3.65, 3.75, 12, 16, style.skin, TexId.SOLID, 0.8);

  // 3D Ears on left and right sides of head
  mb.addSphere(cx + rx * 3.65, headY - 0.1, cz + rz * 3.65, 0.75, 1.05, 0.75, 6, 8, style.skin, TexId.SOLID, 0.45);
  mb.addSphere(cx - rx * 3.65, headY - 0.1, cz - rz * 3.65, 0.75, 1.05, 0.75, 6, 8, style.skin, TexId.SOLID, 0.45);

  // Sculpted 3D Button Nose & Rosy Winter Cheeks
  const noseColor = lightenColor(style.skin, -0.06);
  mb.addSphere(cx + fx * 3.75, headY - 0.15, cz + fz * 3.75, 0.72, 0.68, 0.72, 6, 8, noseColor, TexId.SOLID, 0.35);

  // Expressive Eyes: White Sclera + Dark Iris + Bright White Catchlight Shine + Eyebrows
  const eyeForward = 3.35;
  const eyeSpread = 1.35;
  for (const side of [1, -1] as const) {
    const ex = cx + fx * eyeForward + rx * eyeSpread * side;
    const ez = cz + fz * eyeForward + rz * eyeSpread * side;
    // White sclera base
    mb.addSphere(ex, headY + 0.45, ez, 0.78, 0.9, 0.65, 6, 8, rgb(252, 254, 255), TexId.SOLID, 0.15);
    // Dark pupil/iris
    mb.addSphere(ex + fx * 0.22, headY + 0.45, ez + fz * 0.22, 0.56, 0.72, 0.52, 6, 8, rgb(22, 26, 38), TexId.SOLID, 0.15);
    // Signature Wind Waker HD white eye catchlight dot
    mb.addSphere(ex + fx * 0.38 + rx * 0.18, headY + 0.68, ez + fz * 0.38 + rz * 0.18, 0.22, 0.22, 0.22, 4, 6, rgb(255, 255, 255), TexId.SOLID, 0);
    // Expressive eyebrow
    mb.addOrientedBox(ex + fx * 0.1, headY + 1.45, ez + fz * 0.1, 0.4, 0.32, 1.1, yaw, 0, style.hair, TexId.SOLID, 0.2);
  }

  if (style.hasBeard || isSanta) {
    // Full sculpted white Santa beard + curly mustache lobes (or charred soot when burned)
    const beardMain = style.isCharred ? rgb(26, 26, 30) : rgb(250, 252, 255);
    const beardTip = style.isCharred ? rgb(28, 28, 32) : rgb(252, 254, 255);
    const mustacheCol = style.isCharred ? rgb(30, 30, 34) : rgb(255, 255, 255);
    mb.addSphere(cx + fx * 2.35, headY - 1.65, cz + fz * 2.35, 3.25, 2.75, 2.95, 10, 12, beardMain, TexId.SNOW, 0.65);
    mb.addSphere(cx + fx * 3.1, headY - 2.9, cz + fz * 3.1, 2.1, 1.8, 2.1, 8, 10, beardTip, TexId.SNOW, 0.55);
    // Mustache
    mb.addSphere(cx + fx * 3.45 + rx * 0.95, headY - 0.65, cz + fz * 3.45 + rz * 0.95, 1.1, 0.65, 1.1, 6, 8, mustacheCol, TexId.SNOW, 0.35);
    mb.addSphere(cx + fx * 3.45 - rx * 0.95, headY - 0.65, cz + fz * 3.45 - rz * 0.95, 1.1, 0.65, 1.1, 6, 8, mustacheCol, TexId.SNOW, 0.35);
  }

  if (style.hat || isSanta) {
    const hatColor = style.isCharred ? rgb(22, 22, 26) : (style.hat ?? rgb(220, 36, 42));
    const pomColor = style.isCharred ? rgb(32, 32, 36) : rgb(252, 254, 255);
    // Plush torus fur hat brim
    mb.addTorus(cx, headY + 2.25, cz, 3.35, 0.85, 14, 8, 'y', style.trim, TexId.VELVET_FUR, 0.55);
    // Curved multi-segment drooping Santa/winter hat
    mb.addCylinder(cx - fx * 0.3, headY + 2.6, cz - fz * 0.3, 3.35, 2.3, 3.2, 12, hatColor, coatTex, 0.7);
    mb.addCone(cx - fx * 1.15, headY + 5.4, cz - fz * 1.15, 2.35, 4.2, 12, hatColor, coatTex, 0.7);
    // Fluffy white pom-pom at tip of hat
    mb.addSphere(
      cx - fx * 2.1,
      headY + 9.2 + bob * 0.3,
      cz - fz * 2.1,
      1.55,
      1.55,
      1.55,
      8,
      10,
      pomColor,
      TexId.VELVET_FUR,
      0.6
    );
  } else {
    // Sculpted multi-part Wind Waker HD hair (crown + bangs + side locks + back volume)
    mb.addSphere(cx - fx * 0.2, headY + 1.15, cz - fz * 0.2, 3.95, 3.05, 3.95, 10, 14, style.hair, TexId.SOLID, 0.7);
    mb.addSphere(cx + fx * 1.8, headY + 2.15, cz + fz * 1.8, 3.1, 1.45, 3.3, 8, 10, style.hair, TexId.SOLID, 0.5);
    mb.addSphere(cx - fx * 2.6, headY - 0.2, cz - fz * 2.6, 2.4, 2.4, 2.4, 8, 10, style.hair, TexId.SOLID, 0.55);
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
