import { TexId } from '../../textures3d';
import { Color4, MeshBuilder, rgb } from '../meshBuilder';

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
    rgb(255, 224, 118),
    rgb(255, 86, 72),
    rgb(92, 245, 148),
    rgb(255, 198, 78),
    rgb(112, 206, 255),
  ];
  for (let i = 0; i <= count; i++) {
    const t = i / Math.max(1, count);
    const x = x0 + (x1 - x0) * t;
    const z = z0 + (z1 - z0) * t;
    const drop = Math.sin(t * Math.PI) * sag;
    const y = y0 + (y1 - y0) * t - drop;
    mb.addSphere(x, y, z, 0.55, 0.65, 0.55, 5, 6, palette[i % palette.length], TexId.EMISSIVE_GLOW, 0);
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
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const z = z0 + (z1 - z0) * t;
    const len = 1.8 + ((i * 7) % 5) * 0.45;
    mb.addCone(x, y - len, z, 0.42, len, 5, rgb(216, 240, 255), TexId.ICE_CRYSTAL, 0);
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
  // Outer wooden window frame & stone sill
  mb.addBox(cx, cy - 0.8, cz + 0.3, w + 2.4, 1.2, 2.2, rgb(238, 240, 246), TexId.SOLID, 0.4);
  mb.addBox(cx, cy + 0.2, cz, w, h, 1.4, rgb(255, 232, 142), TexId.WINDOW_GLOW, 0.45);
  // Left & Right louvered shutters
  const sw = Math.max(2.6, w * 0.22);
  mb.addBox(cx - w * 0.5 - sw * 0.55, cy + 0.2, cz + 0.2, sw, h, 1.2, shutterColor, TexId.WOOD_GRAIN, 0.45);
  mb.addBox(cx + w * 0.5 + sw * 0.55, cy + 0.2, cz + 0.2, sw, h, 1.2, shutterColor, TexId.WOOD_GRAIN, 0.45);
  // Snow cap on window header
  mb.addBox(cx, cy + h + 0.2, cz + 0.3, w + 2.0, 1.0, 1.8, rgb(246, 250, 255), TexId.SNOW, 0.3);
}
