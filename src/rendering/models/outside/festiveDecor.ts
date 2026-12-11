import { TexId } from '../../textures3d';
import { Color4, darkenColor, MeshBuilder, rgb } from '../meshBuilder';

export function addFairyLightGarland3D(
  mb: MeshBuilder,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  count: number,
  sag = 1.6
): void {
  const palette: Color4[] = [
    rgb(255, 224, 124),
    rgb(255, 92, 74),
    rgb(98, 242, 152),
    rgb(255, 196, 84),
    rgb(118, 210, 255),
  ];
  const wireColor: Color4 = rgb(34, 42, 48);
  const socketColor: Color4 = rgb(44, 62, 48);
  const steps = Math.max(1, count);

  let prevPt: [number, number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const z = z0 + (z1 - z0) * t;
    const drop = Math.sin(t * Math.PI) * sag;
    const y = y0 + (y1 - y0) * t - drop;
    const currPt: [number, number, number] = [x, y, z];

    // Dark catenary wire connecting bulbs (outlineScale = 0)
    if (prevPt) {
      mb.addSegmentCylinder(prevPt, currPt, 0.14, 0.14, 5, wireColor, TexId.SOLID, 0, false, false);
    }
    prevPt = currPt;

    // Socket cap + warm glowing festive bulb (thin 0.20 outline on bulbs)
    mb.addCylinder(x, y - 0.32, z, 0.22, 0.18, 0.34, 6, socketColor, TexId.SOLID, 0);
    mb.addSphere(
      x,
      y - 0.72,
      z,
      0.52,
      0.66,
      0.52,
      6,
      8,
      palette[i % palette.length],
      TexId.EMISSIVE_GLOW,
      0.2
    );
  }
}

export function addIcicleRow3D(
  mb: MeshBuilder,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  count: number
): void {
  const iceTop: Color4 = rgb(228, 246, 255);
  const iceTip: Color4 = rgb(196, 234, 255);

  // Continuous frosted ice ledge along eave (outlineScale = 0)
  mb.addSegmentCylinder([x0, y0, z0], [x1, y1, z1], 0.32, 0.32, 5, iceTop, TexId.ICE_CRYSTAL, 0, false, false);

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const z = z0 + (z1 - z0) * t;
    const len = 1.9 + ((i * 7) % 5) * 0.48;
    const rad = 0.36 + ((i * 3) % 3) * 0.08;
    // Faceted crystal icicle tapering downward (inverted cone via addCylinder)
    mb.addCylinder(x, y - len, z, 0.03, rad, len, 6, i % 2 === 0 ? iceTop : iceTip, TexId.ICE_CRYSTAL, 0);
  }
}

export function addWindowWithShutters3D(
  mb: MeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  shutterColor: Color4
): void {
  const frameColor: Color4 = rgb(236, 240, 248);
  const darkShutter = darkenColor(shutterColor, 0.78);
  const ironColor: Color4 = rgb(44, 48, 58);

  // Stone/wooden sill & outer window casing
  mb.addBox(cx, cy - 0.85, cz + 0.35, w + 2.6, 1.25, 2.3, frameColor, TexId.SOLID, 0.25);
  mb.addBox(cx, cy + 0.15, cz + 0.05, w + 1.1, h + 0.9, 1.35, frameColor, TexId.WOOD_GRAIN, 0.25);

  // Warm glowing window pane
  mb.addBox(cx, cy + 0.35, cz + 0.22, w - 0.3, h - 0.3, 1.25, rgb(255, 232, 146), TexId.WINDOW_GLOW, 0);

  // 4-pane Nordic cross muntin bars
  mb.addBox(cx, cy + 0.35, cz + 0.86, 0.55, h - 0.2, 0.35, frameColor, TexId.SOLID, 0);
  mb.addBox(cx, cy + h * 0.52, cz + 0.86, w - 0.2, 0.55, 0.35, frameColor, TexId.SOLID, 0);

  // Left & Right louvered shutters with horizontal slat rails & iron hinges
  const sw = Math.max(2.6, w * 0.22);
  for (const side of [-1, 1] as const) {
    const sx = cx + side * (w * 0.5 + sw * 0.58);
    mb.addBox(sx, cy + 0.2, cz + 0.25, sw, h, 1.15, shutterColor, TexId.WOOD_GRAIN, 0.25);
    // Louvered horizontal rails
    const slatCount = 3;
    for (let s = 0; s < slatCount; s++) {
      const sy = cy + 0.2 + ((s + 1) / (slatCount + 1)) * h;
      mb.addBox(sx, sy, cz + 0.84, sw * 0.78, 0.42, 0.24, darkShutter, TexId.WOOD_GRAIN, 0);
    }
    // Iron hinge straps
    mb.addBox(sx - side * sw * 0.35, cy + h * 0.22, cz + 0.86, 0.75, 0.35, 0.2, ironColor, TexId.SOLID, 0);
    mb.addBox(sx - side * sw * 0.35, cy + h * 0.78, cz + 0.86, 0.75, 0.35, 0.2, ironColor, TexId.SOLID, 0);
  }

  // Sculpted snow pillow on window header & light dusting on sill (outlineScale = 0)
  mb.addSphere(cx, cy + h + 0.85, cz + 0.4, w * 0.56 + 1.0, 0.95, 1.35, 5, 8, rgb(244, 250, 255), TexId.SNOW, 0);
  mb.addSphere(cx, cy + 0.3, cz + 0.95, w * 0.48 + 0.8, 0.45, 0.85, 4, 7, rgb(238, 246, 255), TexId.SNOW, 0);

  // Festive pine wreath with warm red ornaments on wider windows
  if (w >= 10) {
    const wy = cy + h * 0.58;
    const wz = cz + 1.05;
    mb.addTorus(cx, wy, wz, 1.65, 0.48, 12, 6, 'z', rgb(34, 114, 56), TexId.PINE_FOLIAGE, 0);
    // Red ribbon bow at bottom of wreath
    mb.addSphere(cx, wy - 1.55, wz + 0.35, 0.55, 0.42, 0.38, 5, 6, rgb(214, 38, 42), TexId.SOLID, 0.2);
    // Warm golden & red mini ornaments
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + 0.4;
      const ox = cx + Math.cos(ang) * 1.65;
      const oy = wy + Math.sin(ang) * 1.65;
      const c = k % 2 === 0 ? rgb(255, 214, 96) : rgb(224, 48, 52);
      mb.addSphere(ox, oy, wz + 0.32, 0.28, 0.28, 0.28, 5, 6, c, TexId.EMISSIVE_GLOW, 0.2);
    }
  }
}
