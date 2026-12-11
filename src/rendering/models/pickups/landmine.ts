import { BASEMENT_MINE_FUSE_SECONDS } from '../../../world/levels/levelBasement';
import { TexId } from '../../textures3d';
import { MeshBuilder, PointLight3D, rgb } from '../meshBuilder';

export function addLandmine3D(
  opaque: MeshBuilder,
  translucent: MeshBuilder,
  pointLights: PointLight3D[],
  mineX: number,
  mineZ: number,
  mineState: string,
  mineTimer: number,
  elapsedTime: number
): void {
  if (mineState === 'exploded') return;
  translucent.addShadowDisc(mineX, 0.02, mineZ, 5.2, 5.2, 0.28);

  const skirtDark = rgb(52, 60, 46);
  const casingOlive = rgb(72, 82, 60);
  const gunmetal = rgb(58, 64, 70);
  const plateSteel = rgb(94, 102, 86);
  const hazardYellow = rgb(232, 182, 34);
  const hazardBlack = rgb(32, 34, 38);
  const brass = rgb(206, 164, 68);

  // Heavy beveled mine casing (flared base skirt + main hull + chamfered shoulder)
  opaque.addCylinder(mineX, 0, mineZ, 4.75, 4.55, 0.55, 12, skirtDark, TexId.METAL_BRUSHED, 0.26);
  opaque.addCylinder(mineX, 0.55, mineZ, 4.55, 4.15, 0.72, 12, casingOlive, TexId.METAL_BRUSHED, 0.26);
  opaque.addCylinder(mineX, 1.27, mineZ, 4.15, 3.25, 0.35, 12, gunmetal, TexId.METAL_BRUSHED, 0.24);

  // 8 radial ribbed armor skirt buttresses
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = mineX + Math.cos(ang) * 4.32;
    const rz = mineZ + Math.sin(ang) * 4.32;
    opaque.addOrientedBox(rx, 0.68, rz, 0.88, 1.15, 0.58, ang, 0.16, skirtDark, TexId.METAL_BRUSHED, 0.22);
  }

  // Hazard warning stripe collar (dark ring + 8 alternating yellow chevrons)
  opaque.addCylinder(mineX, 1.56, mineZ, 3.16, 3.04, 0.24, 12, hazardBlack, TexId.SOLID, 0.2);
  for (let i = 0; i < 8; i++) {
    const ang = ((i + 0.5) / 8) * Math.PI * 2;
    const hx = mineX + Math.cos(ang) * 2.98;
    const hz = mineZ + Math.sin(ang) * 2.98;
    opaque.addOrientedBox(hx, 1.7, hz, 0.42, 0.2, 0.92, ang, 0, hazardYellow, TexId.SOLID, 0.16);
  }

  // Raised pressure plate + 4 brass pressure prongs
  opaque.addCylinder(mineX, 1.72, mineZ, 2.52, 2.34, 0.3, 10, plateSteel, TexId.METAL_BRUSHED, 0.24);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const px = mineX + Math.cos(ang) * 1.78;
    const pz = mineZ + Math.sin(ang) * 1.78;
    opaque.addCylinder(px, 1.98, pz, 0.26, 0.18, 0.62, 6, brass, TexId.METAL_BRUSHED, 0.2);
  }

  // Steel bezel ring around central beacon dome
  opaque.addTorus(mineX, 2.04, mineZ, 1.02, 0.18, 12, 6, 'y', gunmetal, TexId.METAL_BRUSHED, 0.22);

  // Pulsing central beacon dome (preserves blinking & fuse state)
  const isBlinking = mineState === 'blinking';
  const fuseProgress = isBlinking
    ? 1 - Math.max(0, Math.min(1, mineTimer / BASEMENT_MINE_FUSE_SECONDS))
    : 0;
  const ledOn = isBlinking
    ? Math.sin(elapsedTime * (12 + fuseProgress * 26)) > 0
    : Math.sin(elapsedTime * 3.5) > 0.4;
  opaque.addSphere(
    mineX,
    2.22,
    mineZ,
    0.86,
    0.72,
    0.86,
    7,
    10,
    ledOn ? rgb(255, 42, 36) : rgb(86, 18, 18),
    ledOn ? TexId.EMISSIVE_GLOW : TexId.SOLID,
    0.2
  );
  if (isBlinking && ledOn && pointLights.length < 8) {
    pointLights.push({
      x: mineX,
      y: 4,
      z: mineZ,
      r: 1.0,
      g: 0.18,
      b: 0.14,
      radius: 65,
      intensity: 0.95,
    });
  }
}
