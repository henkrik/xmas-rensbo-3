/**
 * Core 3D MeshBuilder, vertex format, color utilities, and outline extractor.
 *
 * Vertex layout (14 floats = 56 bytes per vertex):
 *  [0..2]  x, y, z          (3D world position; X = 2D x, Y = elevation up, Z = 2D y)
 *  [3..5]  nx, ny, nz       (3D surface normal; blended at box corners for gap-free outlines)
 *  [6..7]  u, v             (texture tile UV coordinates [0..1])
 *  [8..11] r, g, b, a       (vertex color [0..1])
 *  [12]    texId            (procedural texture atlas tile index)
 *  [13]    outlineScale     (inverted-hull contour thickness in world units; 0 disables outline)
 */

import { TexId } from '../textures3d';

export const FLOATS_PER_VERTEX = 14;

export type Color4 = readonly [number, number, number, number];

export interface MeshData {
  vertices: Float32Array;
  vertexCount: number;
}

export interface PointLight3D {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  radius: number;
  intensity: number;
}

export interface DynamicSceneMeshes {
  opaque: MeshData;
  translucent: MeshData;
  pointLights: PointLight3D[];
}

export function rgb(r: number, g: number, b: number, a = 1): Color4 {
  return [r / 255, g / 255, b / 255, a];
}

export function hexToColor4(hex: string, a = 1): Color4 {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return [r / 255, g / 255, b / 255, a];
}

export function darkenColor(c: Color4, factor: number): Color4 {
  return [c[0] * factor, c[1] * factor, c[2] * factor, c[3]];
}

export function lightenColor(c: Color4, boost: number): Color4 {
  return [
    Math.min(1, c[0] + boost),
    Math.min(1, c[1] + boost),
    Math.min(1, c[2] + boost),
    c[3],
  ];
}

export class MeshBuilder {
  private buf: Float32Array = new Float32Array(4096 * FLOATS_PER_VERTEX);
  private floatCount = 0;
  private triVertexStep = 0;

  get vertexCount(): number {
    return this.floatCount / FLOATS_PER_VERTEX;
  }

  private ensureCapacity(extraFloats: number): void {
    const needed = this.floatCount + extraFloats;
    if (needed <= this.buf.length) return;
    let nextLen = this.buf.length * 2;
    while (nextLen < needed) nextLen *= 2;
    const next = new Float32Array(nextLen);
    next.set(this.buf.subarray(0, this.floatCount));
    this.buf = next;
  }

  scaleAlphaRange(startVertex: number, alphaScale: number): void {
    const startFloat = startVertex * FLOATS_PER_VERTEX;
    const out = this.buf;
    for (let i = startFloat + 11; i < this.floatCount; i += FLOATS_PER_VERTEX) {
      out[i] *= alphaScale;
    }
  }

  pushVertex(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
    color: Color4,
    texId: number,
    outlineScale: number
  ): void {
    this.ensureCapacity(FLOATS_PER_VERTEX);
    const out = this.buf;
    let idx = this.floatCount;
    out[idx++] = x;
    out[idx++] = y;
    out[idx++] = z;
    out[idx++] = nx;
    out[idx++] = ny;
    out[idx++] = nz;
    out[idx++] = u;
    out[idx++] = v;
    out[idx++] = color[0];
    out[idx++] = color[1];
    out[idx++] = color[2];
    out[idx++] = color[3];
    out[idx++] = texId;
    out[idx++] = outlineScale;
    this.floatCount = idx;

    this.triVertexStep++;
    if (this.triVertexStep === 3) {
      this.triVertexStep = 0;
      const v0 = idx - 3 * FLOATS_PER_VERTEX;
      const v1 = v0 + FLOATS_PER_VERTEX;
      const v2 = v1 + FLOATS_PER_VERTEX;
      const ux = out[v1] - out[v0];
      const uy = out[v1 + 1] - out[v0 + 1];
      const uz = out[v1 + 2] - out[v0 + 2];
      const vx = out[v2] - out[v0];
      const vy = out[v2 + 1] - out[v0 + 1];
      const vz = out[v2 + 2] - out[v0 + 2];
      const cx = uy * vz - uz * vy;
      const cy = uz * vx - ux * vz;
      const cz = ux * vy - uy * vx;
      const anx = out[v0 + 3] + out[v1 + 3] + out[v2 + 3];
      const any = out[v0 + 4] + out[v1 + 4] + out[v2 + 4];
      const anz = out[v0 + 5] + out[v1 + 5] + out[v2 + 5];
      if (cx * anx + cy * any + cz * anz < 0) {
        for (let k = 0; k < FLOATS_PER_VERTEX; k++) {
          const tmp = out[v1 + k];
          out[v1 + k] = out[v2 + k];
          out[v2 + k] = tmp;
        }
      }
    }
  }

  addTriangle(
    p0: readonly [number, number, number],
    p1: readonly [number, number, number],
    p2: readonly [number, number, number],
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65,
    customNormal?: readonly [number, number, number]
  ): void {
    let nx = 0;
    let ny = 1;
    let nz = 0;
    if (customNormal) {
      [nx, ny, nz] = customNormal;
    } else {
      const ux = p1[0] - p0[0];
      const uy = p1[1] - p0[1];
      const uz = p1[2] - p0[2];
      const vx = p2[0] - p0[0];
      const vy = p2[1] - p0[1];
      const vz = p2[2] - p0[2];
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
    }
    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, 0, color, texId, outlineScale);
    this.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, 1, 0, color, texId, outlineScale);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, 1, 1, color, texId, outlineScale);
  }

  addQuad(
    p0: readonly [number, number, number],
    p1: readonly [number, number, number],
    p2: readonly [number, number, number],
    p3: readonly [number, number, number],
    normal: readonly [number, number, number],
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65,
    uvScaleU = 1,
    uvScaleV = 1
  ): void {
    const [nx, ny, nz] = normal;
    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, uvScaleV, color, texId, outlineScale);
    this.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, uvScaleU, uvScaleV, color, texId, outlineScale);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvScaleU, 0, color, texId, outlineScale);

    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, uvScaleV, color, texId, outlineScale);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvScaleU, 0, color, texId, outlineScale);
    this.pushVertex(p3[0], p3[1], p3[2], nx, ny, nz, 0, 0, color, texId, outlineScale);
  }

  addBox(
    cx: number,
    baseY: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65
  ): void {
    const hx = w * 0.5;
    const hy = h * 0.5;
    const hz = d * 0.5;
    const cy = baseY + hy;

    const pushCornerQuad = (
      c0: [number, number, number],
      c1: [number, number, number],
      c2: [number, number, number],
      c3: [number, number, number],
      fn: [number, number, number]
    ) => {
      const blendNormal = (pt: [number, number, number]): [number, number, number] => {
        const dx = (pt[0] - cx) / (hx || 1);
        const dy = (pt[1] - cy) / (hy || 1);
        const dz = (pt[2] - cz) / (hz || 1);
        const clen = Math.hypot(dx, dy, dz) || 1;
        const bnx = fn[0] * 0.68 + (dx / clen) * 0.32;
        const bny = fn[1] * 0.68 + (dy / clen) * 0.32;
        const bnz = fn[2] * 0.68 + (dz / clen) * 0.32;
        const nlen = Math.hypot(bnx, bny, bnz) || 1;
        return [bnx / nlen, bny / nlen, bnz / nlen];
      };

      const n0 = blendNormal(c0);
      const n1 = blendNormal(c1);
      const n2 = blendNormal(c2);
      const n3 = blendNormal(c3);

      this.pushVertex(c0[0], c0[1], c0[2], n0[0], n0[1], n0[2], 0, 1, color, texId, outlineScale);
      this.pushVertex(c1[0], c1[1], c1[2], n1[0], n1[1], n1[2], 1, 1, color, texId, outlineScale);
      this.pushVertex(c2[0], c2[1], c2[2], n2[0], n2[1], n2[2], 1, 0, color, texId, outlineScale);

      this.pushVertex(c0[0], c0[1], c0[2], n0[0], n0[1], n0[2], 0, 1, color, texId, outlineScale);
      this.pushVertex(c2[0], c2[1], c2[2], n2[0], n2[1], n2[2], 1, 0, color, texId, outlineScale);
      this.pushVertex(c3[0], c3[1], c3[2], n3[0], n3[1], n3[2], 0, 0, color, texId, outlineScale);
    };

    const x0 = cx - hx;
    const x1 = cx + hx;
    const y0 = baseY;
    const y1 = baseY + h;
    const z0 = cz - hz;
    const z1 = cz + hz;

    pushCornerQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    pushCornerQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    pushCornerQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    pushCornerQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    pushCornerQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    pushCornerQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  }

  /**
   * Adds a chamfered/beveled 3D box whose top and side edges are beveled to catch
   * Wind Waker HD specular & rim highlights.
   */
  addBeveledBox(
    cx: number,
    baseY: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    bevel: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65
  ): void {
    const b = Math.min(bevel, w * 0.25, h * 0.35, d * 0.25);
    const bodyH = Math.max(0.2, h - b);
    this.addBox(cx, baseY, cz, w, bodyH, d, color, texId, outlineScale);
    // Chamfered top cap
    const topColor = lightenColor(color, 0.04);
    this.addBox(cx, baseY + bodyH - 0.05, cz, w - b * 1.4, b + 0.05, d - b * 1.4, topColor, texId, outlineScale * 0.8);
  }

  addOrientedBox(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    yaw: number,
    pitch: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.6
  ): void {
    const hx = w * 0.5;
    const hy = h * 0.5;
    const hz = d * 0.5;
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const xform = (lx: number, ly: number, lz: number): [number, number, number] => {
      const px = lx * cp - ly * sp;
      const py = lx * sp + ly * cp;
      const pz = lz;
      const wx = px * cyaw - pz * syaw;
      const wy = py;
      const wz = px * syaw + pz * cyaw;
      return [cx + wx, cy + wy, cz + wz];
    };

    const rotN = (nx: number, ny: number, nz: number): [number, number, number] => {
      const px = nx * cp - ny * sp;
      const py = nx * sp + ny * cp;
      const pz = nz;
      return [px * cyaw - pz * syaw, py, px * syaw + pz * cyaw];
    };

    const faces: Array<{
      corners: [[number, number, number], [number, number, number], [number, number, number], [number, number, number]];
      n: [number, number, number];
    }> = [
      { corners: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]], n: [0, 0, 1] },
      { corners: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]], n: [0, 0, -1] },
      { corners: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]], n: [1, 0, 0] },
      { corners: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]], n: [-1, 0, 0] },
      { corners: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]], n: [0, 1, 0] },
      { corners: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]], n: [0, -1, 0] },
    ];

    for (const f of faces) {
      const p0 = xform(...f.corners[0]);
      const p1 = xform(...f.corners[1]);
      const p2 = xform(...f.corners[2]);
      const p3 = xform(...f.corners[3]);
      const wn = rotN(...f.n);
      this.addQuad(p0, p1, p2, p3, wn, color, texId, outlineScale);
    }
  }

  addCylinder(
    cx: number,
    baseY: number,
    cz: number,
    radiusBottom: number,
    radiusTop: number,
    height: number,
    segments: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65
  ): void {
    const segs = Math.max(5, segments);
    const topY = baseY + height;
    const slopeY = (radiusBottom - radiusTop) / (height || 1);

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const n0Len = Math.hypot(c0, slopeY, s0) || 1;
      const n1Len = Math.hypot(c1, slopeY, s1) || 1;
      const n0: [number, number, number] = [c0 / n0Len, slopeY / n0Len, s0 / n0Len];
      const n1: [number, number, number] = [c1 / n1Len, slopeY / n1Len, s1 / n1Len];

      const b0: [number, number, number] = [cx + c0 * radiusBottom, baseY, cz + s0 * radiusBottom];
      const b1: [number, number, number] = [cx + c1 * radiusBottom, baseY, cz + s1 * radiusBottom];
      const t1: [number, number, number] = [cx + c1 * radiusTop, topY, cz + s1 * radiusTop];
      const t0: [number, number, number] = [cx + c0 * radiusTop, topY, cz + s0 * radiusTop];

      const u0 = i / segs;
      const u1 = (i + 1) / segs;

      this.pushVertex(b0[0], b0[1], b0[2], n0[0], n0[1], n0[2], u0, 1, color, texId, outlineScale);
      this.pushVertex(t1[0], t1[1], t1[2], n1[0], n1[1], n1[2], u1, 0, color, texId, outlineScale);
      this.pushVertex(b1[0], b1[1], b1[2], n1[0], n1[1], n1[2], u1, 1, color, texId, outlineScale);

      this.pushVertex(b0[0], b0[1], b0[2], n0[0], n0[1], n0[2], u0, 1, color, texId, outlineScale);
      this.pushVertex(t0[0], t0[1], t0[2], n0[0], n0[1], n0[2], u0, 0, color, texId, outlineScale);
      this.pushVertex(t1[0], t1[1], t1[2], n1[0], n1[1], n1[2], u1, 0, color, texId, outlineScale);

      if (radiusTop > 0.05) {
        this.pushVertex(cx, topY, cz, 0, 1, 0, 0.5, 0.5, color, texId, outlineScale);
        this.pushVertex(t1[0], t1[1], t1[2], n1[0], 0.8, n1[2], 0.5 + c1 * 0.5, 0.5 + s1 * 0.5, color, texId, outlineScale);
        this.pushVertex(t0[0], t0[1], t0[2], n0[0], 0.8, n0[2], 0.5 + c0 * 0.5, 0.5 + s0 * 0.5, color, texId, outlineScale);
      }
      if (radiusBottom > 0.05) {
        this.pushVertex(cx, baseY, cz, 0, -1, 0, 0.5, 0.5, color, texId, outlineScale);
        this.pushVertex(b0[0], b0[1], b0[2], n0[0], -0.8, n0[2], 0.5 + c0 * 0.5, 0.5 + s0 * 0.5, color, texId, outlineScale);
        this.pushVertex(b1[0], b1[1], b1[2], n1[0], -0.8, n1[2], 0.5 + c1 * 0.5, 0.5 + s1 * 0.5, color, texId, outlineScale);
      }
    }
  }

  addCone(
    cx: number,
    baseY: number,
    cz: number,
    radius: number,
    height: number,
    segments: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65
  ): void {
    this.addCylinder(cx, baseY, cz, radius, 0.02, height, Math.max(5, segments), color, texId, outlineScale);
  }

  /**
   * Adds a smooth high-segment ellipsoid / sphere centered at `(cx, cy, cz)`.
   */
  addSphere(
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    latBands: number,
    lonBands: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.65
  ): void {
    const lats = Math.max(4, latBands);
    const lons = Math.max(6, lonBands);
    for (let lat = 0; lat < lats; lat++) {
      const theta0 = (lat / lats) * Math.PI;
      const theta1 = ((lat + 1) / lats) * Math.PI;
      const sinT0 = Math.sin(theta0);
      const cosT0 = Math.cos(theta0);
      const sinT1 = Math.sin(theta1);
      const cosT1 = Math.cos(theta1);

      for (let lon = 0; lon < lons; lon++) {
        const phi0 = (lon / lons) * Math.PI * 2;
        const phi1 = ((lon + 1) / lons) * Math.PI * 2;
        const cosP0 = Math.cos(phi0);
        const sinP0 = Math.sin(phi0);
        const cosP1 = Math.cos(phi1);
        const sinP1 = Math.sin(phi1);

        const n00: [number, number, number] = [sinT0 * cosP0, cosT0, sinT0 * sinP0];
        const n10: [number, number, number] = [sinT1 * cosP0, cosT1, sinT1 * sinP0];
        const n11: [number, number, number] = [sinT1 * cosP1, cosT1, sinT1 * sinP1];
        const n01: [number, number, number] = [sinT0 * cosP1, cosT0, sinT0 * sinP1];

        const p00: [number, number, number] = [cx + n00[0] * rx, cy + n00[1] * ry, cz + n00[2] * rz];
        const p10: [number, number, number] = [cx + n10[0] * rx, cy + n10[1] * ry, cz + n10[2] * rz];
        const p11: [number, number, number] = [cx + n11[0] * rx, cy + n11[1] * ry, cz + n11[2] * rz];
        const p01: [number, number, number] = [cx + n01[0] * rx, cy + n01[1] * ry, cz + n01[2] * rz];

        const u0 = lon / lons;
        const u1 = (lon + 1) / lons;
        const v0 = lat / lats;
        const v1 = (lat + 1) / lats;

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], u0, v0, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], u1, v1, color, texId, outlineScale);
        this.pushVertex(p10[0], p10[1], p10[2], n10[0], n10[1], n10[2], u0, v1, color, texId, outlineScale);

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], u0, v0, color, texId, outlineScale);
        this.pushVertex(p01[0], p01[1], p01[2], n01[0], n01[1], n01[2], u1, v0, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], u1, v1, color, texId, outlineScale);
      }
    }
  }

  /**
   * Adds a 3D torus (donut ring) centered at `(cx, cy, cz)`, oriented around `'x'`, `'y'`, or `'z'`.
   * Used for scarves, wreaths, rubber tires, cushions, collars, and halo rings.
   */
  addTorus(
    cx: number,
    cy: number,
    cz: number,
    majorR: number,
    minorR: number,
    ringSegs: number,
    tubeSegs: number,
    axis: 'x' | 'y' | 'z',
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.55
  ): void {
    const mapAxis = (x: number, y: number, z: number): [number, number, number] => {
      if (axis === 'y') return [x, y, z];
      if (axis === 'x') return [y, x, z];
      return [x, z, y];
    };

    for (let i = 0; i < ringSegs; i++) {
      const u0 = (i / ringSegs) * Math.PI * 2;
      const u1 = ((i + 1) / ringSegs) * Math.PI * 2;
      const cu0 = Math.cos(u0);
      const su0 = Math.sin(u0);
      const cu1 = Math.cos(u1);
      const su1 = Math.sin(u1);

      for (let j = 0; j < tubeSegs; j++) {
        const v0 = (j / tubeSegs) * Math.PI * 2;
        const v1 = ((j + 1) / tubeSegs) * Math.PI * 2;
        const cv0 = Math.cos(v0);
        const sv0 = Math.sin(v0);
        const cv1 = Math.cos(v1);
        const sv1 = Math.sin(v1);

        const pt = (cu: number, su: number, cv: number, sv: number): [number, number, number] => {
          const r = majorR + minorR * cv;
          const [lx, ly, lz] = mapAxis(r * cu, minorR * sv, r * su);
          return [cx + lx, cy + ly, cz + lz];
        };

        const nm = (cu: number, su: number, cv: number, sv: number): [number, number, number] => {
          return mapAxis(cv * cu, sv, cv * su);
        };

        const p00 = pt(cu0, su0, cv0, sv0);
        const p10 = pt(cu1, su1, cv0, sv0);
        const p11 = pt(cu1, su1, cv1, sv1);
        const p01 = pt(cu0, su0, cv1, sv1);

        const n00 = nm(cu0, su0, cv0, sv0);
        const n10 = nm(cu1, su1, cv0, sv0);
        const n11 = nm(cu1, su1, cv1, sv1);
        const n01 = nm(cu0, su0, cv1, sv1);

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], 0, 0, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], 1, 1, color, texId, outlineScale);
        this.pushVertex(p10[0], p10[1], p10[2], n10[0], n10[1], n10[2], 1, 0, color, texId, outlineScale);

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], 0, 0, color, texId, outlineScale);
        this.pushVertex(p01[0], p01[1], p01[2], n01[0], n01[1], n01[2], 0, 1, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], 1, 1, color, texId, outlineScale);
      }
    }
  }

  /**
   * Adds a soft dark-blue contact shadow disc on the floor/snow to ground characters and props.
   */
  addShadowDisc(
    cx: number,
    y: number,
    cz: number,
    rx: number,
    rz: number,
    alpha = 0.32
  ): void {
    const segs = 12;
    const centerColor: Color4 = [0.04, 0.06, 0.14, alpha];
    const edgeColor: Color4 = [0.04, 0.06, 0.14, 0.02];
    const sy = y + 0.12;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      this.pushVertex(cx, sy, cz, 0, 1, 0, 0.5, 0.5, centerColor, TexId.SOLID, 0);
      this.pushVertex(cx + Math.cos(a1) * rx, sy, cz + Math.sin(a1) * rz, 0, 1, 0, 1, 1, edgeColor, TexId.SOLID, 0);
      this.pushVertex(cx + Math.cos(a0) * rx, sy, cz + Math.sin(a0) * rz, 0, 1, 0, 0, 1, edgeColor, TexId.SOLID, 0);
    }
  }

  /**
   * Adds a pitched gable roof with overhang eaves, fascia trim, snow ridge cap, and optional icicles.
   */
  addGableRoof(
    cx: number,
    baseY: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    ridgeAlongX: boolean,
    roofColor: Color4,
    gableColor: Color4,
    texId: number = TexId.ROOF_SLATE,
    outlineScale = 0.75,
    withIcicles = true
  ): void {
    const hx = w * 0.5;
    const hz = d * 0.5;
    const topY = baseY + h;

    if (ridgeAlongX) {
      const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
      const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
      const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
      const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
      const rW: [number, number, number] = [cx - hx, topY, cz];
      const rE: [number, number, number] = [cx + hx, topY, cz];

      const nlen = Math.hypot(h, hz) || 1;
      this.addQuad(swL, seL, rE, rW, [0, hz / nlen, h / nlen], roofColor, texId, outlineScale);
      this.addQuad(neL, nwL, rW, rE, [0, hz / nlen, -h / nlen], roofColor, texId, outlineScale);
      this.addTriangle(nwL, swL, rW, gableColor, TexId.HOUSE_SIDING, outlineScale, [-1, 0, 0]);
      this.addTriangle(seL, neL, rE, gableColor, TexId.HOUSE_SIDING, outlineScale, [1, 0, 0]);
      this.addQuad(nwL, neL, seL, swL, [0, -1, 0], gableColor, TexId.SOLID, 0);
      // Sculpted rounded snow ridge cap
      this.addBox(cx, topY - 1.5, cz, w + 1.8, 2.4, 5.2, rgb(246, 250, 255), TexId.SNOW, 0.45);
      // Snow eaves strips & hanging icicles along South and North eaves
      this.addBox(cx, baseY - 0.4, cz + hz, w + 1.0, 1.4, 2.2, rgb(244, 249, 255), TexId.SNOW, 0.4);
      this.addBox(cx, baseY - 0.4, cz - hz, w + 1.0, 1.4, 2.2, rgb(244, 249, 255), TexId.SNOW, 0.4);
      if (withIcicles) {
        const icicleCount = Math.max(3, Math.floor(w / 14));
        for (let i = 0; i < icicleCount; i++) {
          const ix = cx - hx + 6 + (i / Math.max(1, icicleCount - 1)) * (w - 12);
          const ih = 2.6 + ((i * 7) % 3) * 0.9;
          this.addCone(ix, baseY - ih, cz + hz, 0.65, ih, 6, rgb(212, 238, 255), TexId.SOLID, 0.25);
        }
      }
    } else {
      const swL: [number, number, number] = [cx - hx, baseY, cz + hz];
      const seL: [number, number, number] = [cx + hx, baseY, cz + hz];
      const nwL: [number, number, number] = [cx - hx, baseY, cz - hz];
      const neL: [number, number, number] = [cx + hx, baseY, cz - hz];
      const rN: [number, number, number] = [cx, topY, cz - hz];
      const rS: [number, number, number] = [cx, topY, cz + hz];

      const nlen = Math.hypot(h, hx) || 1;
      this.addQuad(nwL, swL, rS, rN, [-h / nlen, hx / nlen, 0], roofColor, texId, outlineScale);
      this.addQuad(seL, neL, rN, rS, [h / nlen, hx / nlen, 0], roofColor, texId, outlineScale);
      this.addTriangle(swL, seL, rS, gableColor, TexId.HOUSE_SIDING, outlineScale, [0, 0, 1]);
      this.addTriangle(neL, nwL, rN, gableColor, TexId.HOUSE_SIDING, outlineScale, [0, 0, -1]);
      this.addQuad(nwL, neL, seL, swL, [0, -1, 0], gableColor, TexId.SOLID, 0);
      this.addBox(cx, topY - 1.5, cz, 5.2, 2.4, d + 1.8, rgb(246, 250, 255), TexId.SNOW, 0.45);
    }
  }

  /**
   * Adds an oriented tapered cylinder/cone frustum along the arbitrary segment `p0 -> p1`.
   */
  addSegmentCylinder(
    p0: readonly [number, number, number],
    p1: readonly [number, number, number],
    r0: number,
    r1: number,
    segments: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.55,
    capStart = true,
    capEnd = true
  ): void {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-5) return;

    const ax = dx / len;
    const ay = dy / len;
    const az = dz / len;

    // Pick reference axis non-collinear with `a`
    const rx = Math.abs(ay) < 0.92 ? 0 : 1;
    const ry = Math.abs(ay) < 0.92 ? 1 : 0;
    const rz = 0;

    let ux = ry * az - rz * ay;
    let uy = rz * ax - rx * az;
    let uz = rx * ay - ry * ax;
    const uLen = Math.hypot(ux, uy, uz) || 1;
    ux /= uLen;
    uy /= uLen;
    uz /= uLen;

    const vx = ay * uz - az * uy;
    const vy = az * ux - ax * uz;
    const vz = ax * uy - ay * ux;

    const segs = Math.max(5, segments);
    const slope = (r0 - r1) / len;

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const dir0x = c0 * ux + s0 * vx;
      const dir0y = c0 * uy + s0 * vy;
      const dir0z = c0 * uz + s0 * vz;

      const dir1x = c1 * ux + s1 * vx;
      const dir1y = c1 * uy + s1 * vy;
      const dir1z = c1 * uz + s1 * vz;

      let n0x = dir0x + ax * slope;
      let n0y = dir0y + ay * slope;
      let n0z = dir0z + az * slope;
      const n0Len = Math.hypot(n0x, n0y, n0z) || 1;
      n0x /= n0Len;
      n0y /= n0Len;
      n0z /= n0Len;

      let n1x = dir1x + ax * slope;
      let n1y = dir1y + ay * slope;
      let n1z = dir1z + az * slope;
      const n1Len = Math.hypot(n1x, n1y, n1z) || 1;
      n1x /= n1Len;
      n1y /= n1Len;
      n1z /= n1Len;

      const b0: [number, number, number] = [p0[0] + dir0x * r0, p0[1] + dir0y * r0, p0[2] + dir0z * r0];
      const b1: [number, number, number] = [p0[0] + dir1x * r0, p0[1] + dir1y * r0, p0[2] + dir1z * r0];
      const t0: [number, number, number] = [p1[0] + dir0x * r1, p1[1] + dir0y * r1, p1[2] + dir0z * r1];
      const t1: [number, number, number] = [p1[0] + dir1x * r1, p1[1] + dir1y * r1, p1[2] + dir1z * r1];

      const u0 = i / segs;
      const u1 = (i + 1) / segs;

      this.pushVertex(b0[0], b0[1], b0[2], n0x, n0y, n0z, u0, 1, color, texId, outlineScale);
      this.pushVertex(t1[0], t1[1], t1[2], n1x, n1y, n1z, u1, 0, color, texId, outlineScale);
      this.pushVertex(b1[0], b1[1], b1[2], n1x, n1y, n1z, u1, 1, color, texId, outlineScale);

      this.pushVertex(b0[0], b0[1], b0[2], n0x, n0y, n0z, u0, 1, color, texId, outlineScale);
      this.pushVertex(t0[0], t0[1], t0[2], n0x, n0y, n0z, u0, 0, color, texId, outlineScale);
      this.pushVertex(t1[0], t1[1], t1[2], n1x, n1y, n1z, u1, 0, color, texId, outlineScale);

      if (capEnd && r1 > 0.05) {
        this.pushVertex(p1[0], p1[1], p1[2], ax, ay, az, 0.5, 0.5, color, texId, outlineScale);
        this.pushVertex(t1[0], t1[1], t1[2], ax, ay, az, 0.5 + c1 * 0.5, 0.5 + s1 * 0.5, color, texId, outlineScale);
        this.pushVertex(t0[0], t0[1], t0[2], ax, ay, az, 0.5 + c0 * 0.5, 0.5 + s0 * 0.5, color, texId, outlineScale);
      }
      if (capStart && r0 > 0.05) {
        this.pushVertex(p0[0], p0[1], p0[2], -ax, -ay, -az, 0.5, 0.5, color, texId, outlineScale);
        this.pushVertex(b0[0], b0[1], b0[2], -ax, -ay, -az, 0.5 + c0 * 0.5, 0.5 + s0 * 0.5, color, texId, outlineScale);
        this.pushVertex(b1[0], b1[1], b1[2], -ax, -ay, -az, 0.5 + c1 * 0.5, 0.5 + s1 * 0.5, color, texId, outlineScale);
      }
    }
  }

  /**
   * Adds an oriented ellipsoid aligned with `(yaw, pitch)` using `addOrientedBox` axes
   * (`+fwd` = `cos(yaw), sin(yaw)`, `+right` = `-sin(yaw), cos(yaw)`).
   */
  addOrientedEllipsoid(
    cx: number,
    cy: number,
    cz: number,
    radFwd: number,
    radUp: number,
    radRight: number,
    yaw: number,
    pitch: number,
    latBands: number,
    lonBands: number,
    color: Color4,
    texId: number = TexId.SOLID,
    outlineScale = 0.55
  ): void {
    const lats = Math.max(4, latBands);
    const lons = Math.max(6, lonBands);
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const xformPt = (lx: number, ly: number, lz: number): [number, number, number] => {
      const px = lx * cp - ly * sp;
      const py = lx * sp + ly * cp;
      return [cx + px * cyaw - lz * syaw, cy + py, cz + px * syaw + lz * cyaw];
    };

    const xformNrm = (nx: number, ny: number, nz: number): [number, number, number] => {
      const px = nx * cp - ny * sp;
      const py = nx * sp + ny * cp;
      const wx = px * cyaw - nz * syaw;
      const wy = py;
      const wz = px * syaw + nz * cyaw;
      const len = Math.hypot(wx, wy, wz) || 1;
      return [wx / len, wy / len, wz / len];
    };

    for (let lat = 0; lat < lats; lat++) {
      const theta0 = (lat / lats) * Math.PI;
      const theta1 = ((lat + 1) / lats) * Math.PI;
      const sinT0 = Math.sin(theta0);
      const cosT0 = Math.cos(theta0);
      const sinT1 = Math.sin(theta1);
      const cosT1 = Math.cos(theta1);

      for (let lon = 0; lon < lons; lon++) {
        const phi0 = (lon / lons) * Math.PI * 2;
        const phi1 = ((lon + 1) / lons) * Math.PI * 2;
        const cosP0 = Math.cos(phi0);
        const sinP0 = Math.sin(phi0);
        const cosP1 = Math.cos(phi1);
        const sinP1 = Math.sin(phi1);

        const p00 = xformPt(sinT0 * cosP0 * radFwd, cosT0 * radUp, sinT0 * sinP0 * radRight);
        const p10 = xformPt(sinT1 * cosP0 * radFwd, cosT1 * radUp, sinT1 * sinP0 * radRight);
        const p11 = xformPt(sinT1 * cosP1 * radFwd, cosT1 * radUp, sinT1 * sinP1 * radRight);
        const p01 = xformPt(sinT0 * cosP1 * radFwd, cosT0 * radUp, sinT0 * sinP1 * radRight);

        const n00 = xformNrm(sinT0 * cosP0 / (radFwd || 1), cosT0 / (radUp || 1), sinT0 * sinP0 / (radRight || 1));
        const n10 = xformNrm(sinT1 * cosP0 / (radFwd || 1), cosT1 / (radUp || 1), sinT1 * sinP0 / (radRight || 1));
        const n11 = xformNrm(sinT1 * cosP1 / (radFwd || 1), cosT1 / (radUp || 1), sinT1 * sinP1 / (radRight || 1));
        const n01 = xformNrm(sinT0 * cosP1 / (radFwd || 1), cosT0 / (radUp || 1), sinT0 * sinP1 / (radRight || 1));

        const u0 = lon / lons;
        const u1 = (lon + 1) / lons;
        const v0 = lat / lats;
        const v1 = (lat + 1) / lats;

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], u0, v0, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], u1, v1, color, texId, outlineScale);
        this.pushVertex(p10[0], p10[1], p10[2], n10[0], n10[1], n10[2], u0, v1, color, texId, outlineScale);

        this.pushVertex(p00[0], p00[1], p00[2], n00[0], n00[1], n00[2], u0, v0, color, texId, outlineScale);
        this.pushVertex(p01[0], p01[1], p01[2], n01[0], n01[1], n01[2], u1, v0, color, texId, outlineScale);
        this.pushVertex(p11[0], p11[1], p11[2], n11[0], n11[1], n11[2], u1, v1, color, texId, outlineScale);
      }
    }
  }

  build(): MeshData {
    const arr = this.buf.slice(0, this.floatCount);
    return {
      vertices: arr,
      vertexCount: this.floatCount / FLOATS_PER_VERTEX,
    };
  }
}

/**
 * Extracts only triangles that have `outlineScale > 0.001` so Pass 2 (inverted-hull
 * contour pass) skips all non-outlined floor, ground, and ceiling geometry.
 */
export function extractOutlineMesh(mesh: MeshData): MeshData {
  const src = mesh.vertices;
  const triStride = FLOATS_PER_VERTEX * 3;
  let outlineFloats = 0;
  for (let i = 0; i < src.length; i += triStride) {
    if (src[i + 13] > 0.001 || src[i + FLOATS_PER_VERTEX + 13] > 0.001 || src[i + FLOATS_PER_VERTEX * 2 + 13] > 0.001) {
      outlineFloats += triStride;
    }
  }
  const out = new Float32Array(outlineFloats);
  let dstIdx = 0;
  for (let i = 0; i < src.length; i += triStride) {
    if (src[i + 13] > 0.001 || src[i + FLOATS_PER_VERTEX + 13] > 0.001 || src[i + FLOATS_PER_VERTEX * 2 + 13] > 0.001) {
      out.set(src.subarray(i, i + triStride), dstIdx);
      dstIdx += triStride;
    }
  }
  return {
    vertices: out,
    vertexCount: outlineFloats / FLOATS_PER_VERTEX,
  };
}
