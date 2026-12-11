/**
 * Next-Gen WebGPU 3D Renderer — Nintendo Switch 2 "Ocarina of Time Remake" Aesthetic.
 *
 * 6-Pass HDR Physically-Based & Atmospheric Rendering Pipeline:
 *  1. 2048x2048 Directional Shadow Map (depth32float, texel-snapped ortho frustum)
 *  2. Atmospheric Twilight Sky Dome + Giant Winter Moon + Stars + Aurora Borealis (4x MSAA HDR)
 *  3. Stylized PBR Opaque Pass (Cook-Torrance GGX, 24-layer Mipmapped Normal/RMAE Texture Arrays,
 *     9-tap Poisson PCF Soft Shadows, 8 Dynamic Point Lights, Snow Sparkles, SSS Wrap, Fresnel Rim)
 *  4. HDR Translucent & Volumetric FX Pass (Snowflakes, Flames, Sparks, Slash Arcs, Dust Motes)
 *  5. Multi-Mip Dual-Kawase HDR Bloom Pyramid (Prefilter -> 3 Downsamples -> 3 Upsamples)
 *  6. Cinematic Post-Process Composite (Volumetric Moonbeams, ACES Filmic Tonemap, Color Grading, Vignette)
 */

import { debugLog } from '../core/debugConsole';
import { GameState } from '../world/gameState';
import { LevelId } from '../world/levels/types';
import {
  Camera3D,
  Mat4,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Ortho,
  mat4Perspective,
  projectWorldToScreen,
} from './math3d';
import {
  buildDynamicSceneMeshes,
  FLOATS_PER_VERTEX,
  getStaticLevelMesh,
} from './models3d';
import {
  extractAtlasLayerMipChain,
  getProceduralTextureAtlas,
  TILE_COUNT,
  TILE_RES,
} from './textures3d';

const VERTEX_STRIDE_BYTES = FLOATS_PER_VERTEX * 4; // 56 bytes
const UNIFORM_BUFFER_SIZE = 576; // 144 floats
const MSAA_SAMPLE_COUNT = 4;
const SHADOW_MAP_SIZE = 2048;

const WGSL_SHADER_SOURCE = /* wgsl */ `
const PI: f32 = 3.14159265;

struct SceneUniforms {
  viewProj: mat4x4<f32>,
  invViewProj: mat4x4<f32>,
  lightViewProj: mat4x4<f32>,
  cameraPosAndTime: vec4<f32>,
  sunDirAndAmbient: vec4<f32>,
  fogColorAndStart: vec4<f32>,
  fogEndAndFlags: vec4<f32>,
  sunColorAndIntensity: vec4<f32>,
  postParams: vec4<f32>,
  pointLightPosRad: array<vec4<f32>, 8>,
  pointLightColorInt: array<vec4<f32>, 8>,
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(0) @binding(1) var pbrSampler: sampler;
@group(0) @binding(2) var albedoArray: texture_2d_array<f32>;
@group(0) @binding(3) var normalArray: texture_2d_array<f32>;
@group(0) @binding(4) var materialArray: texture_2d_array<f32>;
@group(0) @binding(5) var shadowSampler: sampler_comparison;
@group(0) @binding(6) var shadowMap: texture_depth_2d;

struct VertexInput {
  @location(0) pos: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) color: vec4<f32>,
  @location(4) texAndOutline: vec2<f32>,
};

struct VertexOutput {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) color: vec4<f32>,
  @location(4) texId: f32,
  @location(5) outlineHint: f32,
};

struct ShadowVertexOutput {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
};

// ----------------------------------------------------------------------------
// Pass 1: Directional Shadow Map
// ----------------------------------------------------------------------------

@vertex
fn vs_shadow(in: VertexInput) -> ShadowVertexOutput {
  var out: ShadowVertexOutput;
  out.clipPos = scene.lightViewProj * vec4<f32>(in.pos, 1.0);
  out.worldPos = in.pos;
  out.worldNormal = in.normal;
  return out;
}

@fragment
fn fs_shadow(in: ShadowVertexOutput) {
  // Indoors: skip ceiling slabs so overhead key light casts interior shadows onto floors
  if (scene.fogEndAndFlags.z > 0.5 && in.worldPos.y > 30.2 && in.worldNormal.y < -0.5) {
    discard;
  }
}

// ----------------------------------------------------------------------------
// Pass 2: Atmospheric Twilight Sky Dome + Giant Winter Moon + Aurora Borealis
// ----------------------------------------------------------------------------

struct SkyOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) ndc: vec2<f32>,
};

@vertex
fn vs_sky(@builtin(vertex_index) vid: u32) -> SkyOut {
  var p = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0)
  );
  var out: SkyOut;
  let xy = p[vid];
  out.pos = vec4<f32>(xy, 0.9999, 1.0);
  out.ndc = xy;
  return out;
}

fn hashSky(p: vec2<f32>) -> f32 {
  let h = dot(p, vec2<f32>(127.1, 311.7));
  return fract(sin(h) * 43758.5453123);
}

fn noiseSky(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hashSky(i + vec2<f32>(0.0, 0.0)), hashSky(i + vec2<f32>(1.0, 0.0)), u.x),
    mix(hashSky(i + vec2<f32>(0.0, 1.0)), hashSky(i + vec2<f32>(1.0, 1.0)), u.x),
    u.y
  );
}

@fragment
fn fs_sky(in: SkyOut) -> @location(0) vec4<f32> {
  if (scene.fogEndAndFlags.w >= 0.999) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }
  if (scene.fogEndAndFlags.z > 0.5) {
    return vec4<f32>(0.015, 0.012, 0.024, 1.0);
  }

  let worldNear = scene.invViewProj * vec4<f32>(in.ndc, 0.0, 1.0);
  let worldFar = scene.invViewProj * vec4<f32>(in.ndc, 1.0, 1.0);
  let rayNear = worldNear.xyz / max(0.0001, worldNear.w);
  let rayFar = worldFar.xyz / max(0.0001, worldFar.w);
  let dir = normalize(rayFar - rayNear);
  let t = scene.cameraPosAndTime.w;

  // Nintendo Switch 2 Hyrule-winter twilight gradient
  let h = clamp(dir.y, -0.15, 1.0);
  let horizonCol = vec3<f32>(0.095, 0.145, 0.30);
  let midSkyCol = vec3<f32>(0.025, 0.062, 0.185);
  let zenithCol = vec3<f32>(0.007, 0.018, 0.065);
  var sky = mix(horizonCol, midSkyCol, smoothstep(-0.02, 0.24, h));
  sky = mix(sky, zenithCol, smoothstep(0.20, 0.72, h));

  // Subtle icy twilight horizon band
  let horizonGlow = exp(-abs(dir.y - 0.02) * 14.0);
  sky += vec3<f32>(0.06, 0.10, 0.22) * horizonGlow;

  // Giant Winter Moon framed right above the Villa & mountain peaks
  let moonDir = normalize(vec3<f32>(-0.30, 0.23, -0.925));
  let moonDot = dot(dir, moonDir);
  let moonDisc = smoothstep(0.9946, 0.9956, moonDot);
  let moonHaloInner = pow(max(0.0, moonDot), 42.0) * 0.44;
  let moonHaloOuter = pow(max(0.0, moonDot), 7.0) * 0.14;

  // Subtle lunar maria surface pattern on the moon disc
  let moonUp = normalize(vec3<f32>(0.0, 1.0, 0.0));
  let moonRight = normalize(cross(moonUp, moonDir));
  let moonOrthoUp = cross(moonDir, moonRight);
  let moonUV = vec2<f32>(dot(dir - moonDir, moonRight), dot(dir - moonDir, moonOrthoUp)) * 16.0;
  let maria = noiseSky(moonUV * 1.9 + vec2<f32>(3.1, 1.7));
  let crater = noiseSky(moonUV * 4.2 + vec2<f32>(7.3, 2.4));
  let moonSurface = mix(vec3<f32>(0.74, 0.82, 0.98), vec3<f32>(1.16, 1.13, 1.04), maria * 0.65 + crater * 0.35);
  sky += moonDisc * moonSurface * 2.55;
  sky += vec3<f32>(0.42, 0.62, 0.96) * moonHaloInner + vec3<f32>(0.16, 0.28, 0.56) * moonHaloOuter;

  // Twinkling Starfield (high sky, outside moon disc)
  let starVisible = smoothstep(0.04, 0.32, dir.y) * (1.0 - moonDisc);
  let starCell = floor(dir.xz / max(0.15, dir.y + 0.32) * 165.0);
  let starHash = hashSky(starCell);
  if (starHash > 0.985) {
    let twinkle = 0.55 + 0.45 * sin(t * (2.2 + starHash * 4.0) + starHash * 62.0);
    let starTint = mix(vec3<f32>(0.75, 0.88, 1.0), vec3<f32>(1.0, 0.92, 0.78), fract(starHash * 37.0));
    sky += starTint * (starVisible * twinkle * 1.35);
  }

  // Aurora Borealis Curtains shimmering across the northern winter sky
  let auroraBand = smoothstep(0.03, 0.20, dir.y) * (1.0 - smoothstep(0.28, 0.60, dir.y));
  let northFacing = smoothstep(-0.25, 0.55, -dir.z);
  let curUv = vec2<f32>(dir.x * 3.8 + t * 0.04, dir.z * 2.4 - t * 0.025);
  let ribbon1 = sin(curUv.x * 3.5 + noiseSky(curUv * 2.2) * 4.2 + t * 0.35);
  let ribbon2 = sin(curUv.x * 5.2 - noiseSky(curUv * 3.1 + 4.0) * 3.8 - t * 0.24);
  let curtain = pow(max(0.0, 0.5 + 0.5 * ribbon1), 3.0) * 0.75 + pow(max(0.0, 0.5 + 0.5 * ribbon2), 4.0) * 0.55;
  let auroraGreen = vec3<f32>(0.10, 0.92, 0.56);
  let auroraViolet = vec3<f32>(0.46, 0.26, 0.96);
  let auroraCol = mix(auroraGreen, auroraViolet, smoothstep(0.14, 0.42, dir.y));
  sky += auroraCol * (curtain * auroraBand * northFacing * 0.58);

  // Wispy Moonlit Cirrus Clouds
  if (dir.y > 0.02) {
    let cloudUv = dir.xz / (dir.y + 0.18) * 1.25 + vec2<f32>(t * 0.008, -t * 0.004);
    let c1 = noiseSky(cloudUv * 2.2);
    let c2 = noiseSky(cloudUv * 4.7 + 5.2);
    let cloudMask = smoothstep(0.56, 0.85, c1 * 0.65 + c2 * 0.35) * smoothstep(0.02, 0.18, dir.y);
    let cloudCol = mix(vec3<f32>(0.09, 0.14, 0.26), vec3<f32>(0.45, 0.55, 0.76), pow(max(0.0, moonDot), 4.0) * 0.7 + 0.15);
    sky = mix(sky, cloudCol, cloudMask * 0.38);
  }

  return vec4<f32>(sky * (1.0 - scene.fogEndAndFlags.w), 1.0);
}

// ----------------------------------------------------------------------------
// Pass 3: Stylized Next-Gen PBR Opaque Geometry
// ----------------------------------------------------------------------------

@vertex
fn vs_main(in: VertexInput) -> VertexOutput {
  var out: VertexOutput;
  out.clipPos = scene.viewProj * vec4<f32>(in.pos, 1.0);
  out.worldPos = in.pos;
  out.worldNormal = in.normal;
  out.uv = in.uv;
  out.color = in.color;
  out.texId = in.texAndOutline.x;
  out.outlineHint = in.texAndOutline.y;
  return out;
}

fn srgbToLinear(c: vec3<f32>) -> vec3<f32> {
  return pow(max(c, vec3<f32>(0.0)), vec3<f32>(2.2));
}

fn perturbNormal(N: vec3<f32>, worldPos: vec3<f32>, uv: vec2<f32>, mapN: vec3<f32>) -> vec3<f32> {
  let dp1 = dpdx(worldPos);
  let dp2 = dpdy(worldPos);
  let duv1 = dpdx(uv);
  let duv2 = dpdy(uv);
  let dp2perp = cross(dp2, N);
  let dp1perp = cross(N, dp1);
  let T = dp2perp * duv1.x + dp1perp * duv2.x;
  let B = dp2perp * duv1.y + dp1perp * duv2.y;
  let det = max(dot(T, T), dot(B, B));
  if (det < 1e-8) {
    return N;
  }
  let invmax = inverseSqrt(det);
  let TBN = mat3x3<f32>(T * invmax, B * invmax, N);
  return normalize(TBN * mapN);
}

fn distributionGGX(NdotH: f32, roughness: f32) -> f32 {
  let a = roughness * roughness;
  let a2 = a * a;
  let denom = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  return a2 / max(0.0001, PI * denom * denom);
}

fn geometrySchlickGGX(NdotV: f32, roughness: f32) -> f32 {
  let r = roughness + 1.0;
  let k = (r * r) * 0.125;
  return NdotV / max(0.0001, NdotV * (1.0 - k) + k);
}

fn geometrySmith(NdotV: f32, NdotL: f32, roughness: f32) -> f32 {
  return geometrySchlickGGX(NdotV, roughness) * geometrySchlickGGX(NdotL, roughness);
}

fn fresnelSchlick(cosTheta: f32, F0: vec3<f32>) -> vec3<f32> {
  return F0 + (vec3<f32>(1.0) - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

fn evalPBRLight(
  N: vec3<f32>,
  V: vec3<f32>,
  L: vec3<f32>,
  radiance: vec3<f32>,
  albedo: vec3<f32>,
  roughness: f32,
  metallic: f32,
  F0: vec3<f32>,
  wrapSoftness: f32
) -> vec3<f32> {
  let H = normalize(V + L);
  let NdotV = max(dot(N, V), 0.001);
  let rawNdotL = dot(N, L);
  let NdotL = max(rawNdotL, 0.0);
  // Stylized Nintendo SSS wrap for snow, foliage, skin, and velvet
  let wrappedNdotL = clamp((rawNdotL + wrapSoftness) / (1.0 + wrapSoftness), 0.0, 1.0);

  let NDF = distributionGGX(max(dot(N, H), 0.0), roughness);
  let G = geometrySmith(NdotV, max(NdotL, 0.01), roughness);
  let F = fresnelSchlick(max(dot(H, V), 0.0), F0);

  let kD = (vec3<f32>(1.0) - F) * (1.0 - metallic);
  let diffuse = (kD * albedo / PI) * wrappedNdotL;
  let specular = (NDF * G * F) / max(0.001, 4.0 * NdotV * max(NdotL, 0.05)) * smoothstep(-0.08, 0.25, rawNdotL);

  return (diffuse + specular) * radiance;
}

fn computeShadowPCF(worldPos: vec3<f32>, geomN: vec3<f32>) -> f32 {
  let biasedPos = worldPos + geomN * 0.55;
  let lightClip = scene.lightViewProj * vec4<f32>(biasedPos, 1.0);
  let proj = lightClip.xyz / max(0.0001, lightClip.w);
  let uv = vec2<f32>(proj.x * 0.5 + 0.5, 0.5 - proj.y * 0.5);
  let inRange = step(0.002, uv.x) * step(uv.x, 0.998) * step(0.002, uv.y) * step(uv.y, 0.998) * step(0.0, proj.z) * step(proj.z, 0.999);
  let clampedUv = clamp(uv, vec2<f32>(0.002), vec2<f32>(0.998));
  let compareDepth = clamp(proj.z - 0.0012, 0.0, 0.9999);

  let texel = 1.35 / f32(${SHADOW_MAP_SIZE}.0);
  let angle = fract(sin(dot(floor(worldPos.xz * 2.0), vec2<f32>(12.9898, 78.233))) * 43758.5453) * 6.28318;
  let ca = cos(angle);
  let sa = sin(angle);
  let rot = mat2x2<f32>(ca, -sa, sa, ca);

  let offsets = array<vec2<f32>, 9>(
    vec2<f32>(0.0, 0.0),
    vec2<f32>(0.95, 0.15),
    vec2<f32>(-0.92, -0.22),
    vec2<f32>(0.24, 0.94),
    vec2<f32>(-0.18, -0.96),
    vec2<f32>(0.68, -0.64),
    vec2<f32>(-0.64, 0.68),
    vec2<f32>(0.42, 0.45),
    vec2<f32>(-0.46, -0.40)
  );

  var shadowSum = 0.0;
  for (var i: i32 = 0; i < 9; i++) {
    let suv = clamp(clampedUv + (rot * offsets[i]) * texel, vec2<f32>(0.001), vec2<f32>(0.999));
    shadowSum += textureSampleCompare(shadowMap, shadowSampler, suv, compareDepth);
  }
  let pcf = shadowSum / 9.0;
  // Smoothly fade shadow edges near frustum boundary
  let edgeDist = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
  let fade = 1.0 - smoothstep(0.82, 1.0, edgeDist);
  return mix(1.0, pcf, inRange * fade);
}

@fragment
fn fs_pbr(in: VertexOutput) -> @location(0) vec4<f32> {
  let layer = clamp(i32(round(in.texId)), 0, ${TILE_COUNT - 1});
  // Unconditional texture & shadow sampling to preserve uniform control flow in WGSL
  let albedoSample = textureSample(albedoArray, pbrSampler, in.uv, layer);
  let normalSample = textureSample(normalArray, pbrSampler, in.uv, layer);
  let rmaeSample = textureSample(materialArray, pbrSampler, in.uv, layer);

  let geomN = normalize(in.worldNormal);
  let shadowVis = computeShadowPCF(in.worldPos, geomN);

  let fadeBlack = scene.fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }

  let linearBase = srgbToLinear(in.color.rgb) * srgbToLinear(albedoSample.rgb);
  let roughness = clamp(rmaeSample.r, 0.06, 0.98);
  let metallic = clamp(rmaeSample.g, 0.0, 0.98);
  let microAO = clamp(rmaeSample.b, 0.25, 1.0);
  let emissiveMask = rmaeSample.a;

  // Perturb normal via tangent-space normal map
  let mapN = normalSample.xyz * 2.0 - 1.0;
  let strength = select(0.75, 0.45, layer == 0);
  let scaledMapN = normalize(vec3<f32>(mapN.xy * strength, max(0.2, mapN.z)));
  let N = perturbNormal(geomN, in.worldPos, in.uv, scaledMapN);

  let V = normalize(scene.cameraPosAndTime.xyz - in.worldPos);
  let NdotV = max(dot(N, V), 0.001);
  let F0 = mix(vec3<f32>(0.04), linearBase, metallic);

  let isIndoor = scene.fogEndAndFlags.z > 0.5;
  let wrapSoftness = select(0.22, 0.42, layer == 1 || layer == 12 || layer == 23);

  // 1. Directional Sun / Moonlight + Real-Time Soft Shadow
  let sunDir = normalize(scene.sunDirAndAmbient.xyz);
  let sunRadiance = scene.sunColorAndIntensity.rgb * scene.sunColorAndIntensity.w;
  let directSun = evalPBRLight(N, V, sunDir, sunRadiance, linearBase, roughness, metallic, F0, wrapSoftness) * shadowVis;

  // 2. Dynamic PBR Point Lights (up to 8 simultaneous lights)
  var pointAccum = vec3<f32>(0.0);
  let pCount = i32(scene.fogEndAndFlags.y);
  for (var i: i32 = 0; i < 8; i++) {
    if (i >= pCount) {
      break;
    }
    let pPosRad = scene.pointLightPosRad[i];
    let pColInt = scene.pointLightColorInt[i];
    let toL = pPosRad.xyz - in.worldPos;
    let dist = length(toL);
    let rad = max(0.01, pPosRad.w);
    if (dist < rad && pColInt.w > 0.001) {
      let L = toL / max(0.001, dist);
      let normD = dist / rad;
      let atten = pow(max(0.0, 1.0 - normD * normD), 1.8) / (1.0 + normD * normD * 1.4);
      let plRad = pColInt.rgb * (pColInt.w * atten * 2.6);
      pointAccum += evalPBRLight(N, V, L, plRad, linearBase, roughness, metallic, F0, 0.22);
    }
  }

  // 3. Stylised Hemisphere Sky/Bounce IBL + Specular Environment Reflection
  let hemiT = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
  let skyFill = select(vec3<f32>(0.18, 0.30, 0.58), vec3<f32>(0.24, 0.21, 0.28), isIndoor);
  let groundFill = select(vec3<f32>(0.10, 0.14, 0.24), vec3<f32>(0.16, 0.10, 0.07), isIndoor);
  let ambientIrrad = mix(groundFill, skyFill, hemiT) * (0.85 + scene.sunDirAndAmbient.w * 2.2);
  let kS_ibl = fresnelSchlick(NdotV, F0);
  let kD_ibl = (vec3<f32>(1.0) - kS_ibl) * (1.0 - metallic);
  let diffuseIBL = kD_ibl * linearBase * ambientIrrad * microAO;

  let R = reflect(-V, N);
  let reflH = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
  let envTop = select(vec3<f32>(0.22, 0.42, 0.72), vec3<f32>(0.45, 0.34, 0.22), isIndoor);
  let envBot = select(vec3<f32>(0.08, 0.12, 0.20), vec3<f32>(0.12, 0.08, 0.05), isIndoor);
  let envSpec = mix(envBot, envTop, reflH) * kS_ibl * (1.0 - roughness * 0.88) * microAO * 0.85;

  // 4. Snow Crystal Micro-Sparkle (Ocarina / Switch 2 winter snow glitter)
  var sparkle = vec3<f32>(0.0);
  if (layer == 1) {
    let cell = floor(in.worldPos.xz * 2.6 + in.worldPos.y * 1.4);
    let h1 = fract(sin(dot(cell, vec2<f32>(12.9898, 78.233))) * 43758.5453);
    if (h1 > 0.962) {
      let randDir = normalize(vec3<f32>(
        fract(h1 * 17.3) - 0.5,
        0.65 + fract(h1 * 31.7) * 0.35,
        fract(h1 * 53.1) - 0.5
      ));
      let glint = pow(max(0.0, dot(reflect(-V, randDir), sunDir)), 44.0);
      sparkle = vec3<f32>(0.85, 0.95, 1.25) * glint * (0.65 + 1.8 * shadowVis);
    }
  }

  // 5. Soft Zelda Rim Light (replaces harsh cartoon ink outlines with Switch 2 edge sheen)
  let rimPower = pow(clamp(1.0 - NdotV, 0.0, 1.0), 3.4);
  let rimTint = select(vec3<f32>(0.32, 0.52, 0.88), vec3<f32>(0.72, 0.54, 0.34), isIndoor);
  let rimBoost = select(0.14, 0.30, in.outlineHint > 0.01);
  let rimLight = rimTint * (rimPower * rimBoost * (0.35 + 0.65 * shadowVis));

  // 6. HDR Emissive Glow (feeds directly into Bloom pyramid)
  let emissiveBoost = select(2.6, 3.8, layer == 20);
  let emissiveCol = linearBase * (emissiveMask * emissiveBoost);

  var color = directSun + pointAccum + diffuseIBL + envSpec + sparkle + rimLight + emissiveCol;

  // 7. Atmospheric Distance + Subtle Mie Forward-Scatter Fog
  let camDist = length(in.worldPos - scene.cameraPosAndTime.xyz);
  let fogStart = scene.fogColorAndStart.w;
  let fogEnd = scene.fogEndAndFlags.x;
  let fogT = clamp((camDist - fogStart) / max(1.0, fogEnd - fogStart), 0.0, 0.78);
  let moonDirFog = normalize(vec3<f32>(-0.30, 0.23, -0.925));
  let mie = pow(max(0.0, dot(-V, moonDirFog)), 7.0) * select(0.14, 0.02, isIndoor);
  let fogCol = scene.fogColorAndStart.rgb + vec3<f32>(0.18, 0.30, 0.56) * mie;
  color = mix(color, fogCol, fogT * fogT * (3.0 - 2.0 * fogT));
  color *= (1.0 - fadeBlack);

  return vec4<f32>(max(color, vec3<f32>(0.0)), in.color.a);
}

// ----------------------------------------------------------------------------
// Pass 4: HDR Translucent FX
// ----------------------------------------------------------------------------

@fragment
fn fs_translucent(in: VertexOutput) -> @location(0) vec4<f32> {
  let layer = clamp(i32(round(in.texId)), 0, ${TILE_COUNT - 1});
  let texSample = textureSample(albedoArray, pbrSampler, in.uv, layer);
  let rmaeSample = textureSample(materialArray, pbrSampler, in.uv, layer);

  let fadeBlack = scene.fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }

  let linearCol = srgbToLinear(in.color.rgb) * srgbToLinear(texSample.rgb);
  let lum = dot(linearCol, vec3<f32>(0.299, 0.587, 0.114));
  // Make fire, sparks, sword arcs, and glowing emitters radiate into HDR bloom
  let isHotFx = rmaeSample.a > 0.25 || (in.color.r > 0.85 && in.color.a > 0.55) || (in.color.b > 0.9 && in.color.g > 0.8);
  let hdrBoost = select(1.0, 2.35, isHotFx && lum > 0.25);

  return vec4<f32>(linearCol * hdrBoost * (1.0 - fadeBlack), in.color.a * texSample.a);
}

// ----------------------------------------------------------------------------
// Pass 5 & 6: Multi-Mip HDR Bloom + Volumetric Moonbeams + ACES Composite
// ----------------------------------------------------------------------------

struct FullscreenOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_fullscreen(@builtin(vertex_index) vid: u32) -> FullscreenOut {
  var p = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0)
  );
  var out: FullscreenOut;
  let xy = p[vid];
  out.pos = vec4<f32>(xy, 0.0, 1.0);
  out.uv = vec2<f32>(xy.x * 0.5 + 0.5, 0.5 - xy.y * 0.5);
  return out;
}

@group(0) @binding(0) var postSampler: sampler;
@group(0) @binding(1) var postSrcTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> bloomParams: vec4<f32>; // xy = texelSize, z = threshold/weight, w = knee

@fragment
fn fs_bloom_prefilter(in: FullscreenOut) -> @location(0) vec4<f32> {
  let texel = bloomParams.xy;
  let threshold = bloomParams.z;
  let knee = bloomParams.w;

  let c0 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-texel.x, -texel.y)).rgb;
  let c1 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( texel.x, -texel.y)).rgb;
  let c2 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-texel.x,  texel.y)).rgb;
  let c3 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( texel.x,  texel.y)).rgb;
  let c = (c0 + c1 + c2 + c3) * 0.25;

  let br = max(c.r, max(c.g, c.b));
  let soft = clamp(br - threshold + knee, 0.0, 2.0 * knee);
  let softContrib = (soft * soft) / max(0.0001, 4.0 * knee);
  let contrib = max(softContrib, br - threshold) / max(0.0001, br);
  return vec4<f32>(c * max(0.0, contrib), 1.0);
}

@fragment
fn fs_bloom_downsample(in: FullscreenOut) -> @location(0) vec4<f32> {
  let t = bloomParams.xy;
  let c = textureSample(postSrcTex, postSampler, in.uv).rgb * 4.0;
  let a = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-t.x, -t.y)).rgb;
  let b = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( t.x, -t.y)).rgb;
  let d = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-t.x,  t.y)).rgb;
  let e = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( t.x,  t.y)).rgb;
  return vec4<f32>((c + a + b + d + e) * 0.125, 1.0);
}

@fragment
fn fs_bloom_upsample(in: FullscreenOut) -> @location(0) vec4<f32> {
  let t = bloomParams.xy * 1.35;
  let s1 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-t.x, 0.0)).rgb * 2.0;
  let s2 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( t.x, 0.0)).rgb * 2.0;
  let s3 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(0.0, -t.y)).rgb * 2.0;
  let s4 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(0.0,  t.y)).rgb * 2.0;
  let s5 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-t.x, -t.y)).rgb;
  let s6 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( t.x, -t.y)).rgb;
  let s7 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>(-t.x,  t.y)).rgb;
  let s8 = textureSample(postSrcTex, postSampler, in.uv + vec2<f32>( t.x,  t.y)).rgb;
  return vec4<f32>((s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8) * (bloomParams.z / 12.0), 1.0);
}

@group(0) @binding(1) var compSampler: sampler;
@group(0) @binding(2) var compHdrTex: texture_2d<f32>;
@group(0) @binding(3) var compBloomTex: texture_2d<f32>;

fn acesFilmic(x: vec3<f32>) -> vec3<f32> {
  let a = 2.51;
  let b = 0.03;
  let c = 2.43;
  let d = 0.59;
  let e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fs_composite(in: FullscreenOut) -> @location(0) vec4<f32> {
  let hdr = textureSample(compHdrTex, compSampler, in.uv).rgb;
  let bloom = textureSample(compBloomTex, compSampler, in.uv).rgb;

  let fadeBlack = scene.fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }

  let isIndoor = scene.fogEndAndFlags.z > 0.5;
  var col = hdr + bloom * scene.postParams.x;

  // Screen-Space Volumetric Moonbeams (outdoors when moon is roughly forward)
  let moonUV = scene.postParams.zw;
  let moonVisible = select(0.0, 1.0, !isIndoor && moonUV.x >= -0.4 && moonUV.x <= 1.4 && moonUV.y >= -0.4 && moonUV.y <= 1.4);
  var rayAccum = vec3<f32>(0.0);
  let rayStep = (in.uv - moonUV) * 0.055;
  var ruv = in.uv;
  var weight = 1.0;
  for (var i: i32 = 0; i < 10; i++) {
    ruv -= rayStep;
    let clampedRuv = clamp(ruv, vec2<f32>(0.002), vec2<f32>(0.998));
    let s = textureSample(compBloomTex, compSampler, clampedRuv).rgb;
    rayAccum += s * weight;
    weight *= 0.84;
  }
  let moonDist = length(in.uv - moonUV);
  let rayFade = clamp(1.0 - moonDist * 0.9, 0.0, 1.0);
  col += rayAccum * (0.045 * moonVisible * rayFade);

  // Exposure + ACES Filmic Tonemap
  col = acesFilmic(col * scene.postParams.y);

  // Nintendo Switch 2 Color Grading: crisp sapphire shadows, luminous warm highlights
  let lum = dot(col, vec3<f32>(0.2126, 0.7152, 0.0722));
  let shadowGrade = vec3<f32>(0.95, 0.98, 1.06);
  let hiGrade = vec3<f32>(1.04, 1.01, 0.97);
  col *= mix(shadowGrade, hiGrade, smoothstep(0.15, 0.75, lum));

  // Subtle cinematic edge vignette
  let vigDist = length(in.uv - vec2<f32>(0.5));
  let vig = 1.0 - smoothstep(0.42, 0.85, vigDist) * 0.24;
  col *= vig * (1.0 - fadeBlack);

  // Gamma encode to sRGB output
  let srgb = pow(max(col, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2));
  return vec4<f32>(srgb, 1.0);
}
`;

export class WebGPURenderer {
  private device: GPUDevice;
  private context: GPUCanvasContext;
  private canvas: HTMLCanvasElement;

  private shadowPipeline: GPURenderPipeline;
  private skyPipeline: GPURenderPipeline;
  private pbrOpaquePipeline: GPURenderPipeline;
  private translucentPipeline: GPURenderPipeline;
  private bloomPrefilterPipeline: GPURenderPipeline;
  private bloomDownsamplePipeline: GPURenderPipeline;
  private bloomUpsamplePipeline: GPURenderPipeline;
  private compositePipeline: GPURenderPipeline;

  private uniformBuffer: GPUBuffer;
  private shadowBindGroup: GPUBindGroup;
  private sceneBindGroup: GPUBindGroup;
  private postSampler: GPUSampler;
  private bloomBindGroupLayout: GPUBindGroupLayout;
  private compositeBindGroupLayout: GPUBindGroupLayout;

  private shadowDepthView: GPUTextureView;

  private msaaHdrTexture: GPUTexture | null = null;
  private hdrResolvedTexture: GPUTexture | null = null;
  private sceneDepthTexture: GPUTexture | null = null;
  private bloomTextures: GPUTexture[] = [];
  private bloomViews: GPUTextureView[] = [];
  private bloomParamBuffers: GPUBuffer[] = [];
  private bloomDownBindGroups: GPUBindGroup[] = [];
  private bloomUpBindGroups: GPUBindGroup[] = [];
  private compositeBindGroup: GPUBindGroup | null = null;
  private attachmentWidth = 0;
  private attachmentHeight = 0;

  private staticBuffers = new Map<
    LevelId,
    {
      buffer: GPUBuffer;
      vertexCount: number;
      mapVersion: number;
      map: GameState['map'];
    }
  >();
  private dynamicOpaqueBuffer: GPUBuffer;
  private dynamicOpaqueCapacityBytes: number;
  private dynamicTranslucentBuffer: GPUBuffer;
  private dynamicTranslucentCapacityBytes: number;

  private uniformScratch = new Float32Array(UNIFORM_BUFFER_SIZE / 4);

  private constructor(
    canvas: HTMLCanvasElement,
    device: GPUDevice,
    context: GPUCanvasContext,
    _format: GPUTextureFormat,
    shadowPipeline: GPURenderPipeline,
    skyPipeline: GPURenderPipeline,
    pbrOpaquePipeline: GPURenderPipeline,
    translucentPipeline: GPURenderPipeline,
    bloomPrefilterPipeline: GPURenderPipeline,
    bloomDownsamplePipeline: GPURenderPipeline,
    bloomUpsamplePipeline: GPURenderPipeline,
    compositePipeline: GPURenderPipeline,
    uniformBuffer: GPUBuffer,
    shadowBindGroup: GPUBindGroup,
    sceneBindGroup: GPUBindGroup,
    postSampler: GPUSampler,
    bloomBindGroupLayout: GPUBindGroupLayout,
    compositeBindGroupLayout: GPUBindGroupLayout,
    _shadowDepthTexture: GPUTexture,
    shadowDepthView: GPUTextureView
  ) {
    this.canvas = canvas;
    this.device = device;
    this.context = context;
    this.shadowPipeline = shadowPipeline;
    this.skyPipeline = skyPipeline;
    this.pbrOpaquePipeline = pbrOpaquePipeline;
    this.translucentPipeline = translucentPipeline;
    this.bloomPrefilterPipeline = bloomPrefilterPipeline;
    this.bloomDownsamplePipeline = bloomDownsamplePipeline;
    this.bloomUpsamplePipeline = bloomUpsamplePipeline;
    this.compositePipeline = compositePipeline;
    this.uniformBuffer = uniformBuffer;
    this.shadowBindGroup = shadowBindGroup;
    this.sceneBindGroup = sceneBindGroup;
    this.postSampler = postSampler;
    this.bloomBindGroupLayout = bloomBindGroupLayout;
    this.compositeBindGroupLayout = compositeBindGroupLayout;
    this.shadowDepthView = shadowDepthView;

    this.dynamicOpaqueCapacityBytes = 3 * 1024 * 1024;
    this.dynamicOpaqueBuffer = this.device.createBuffer({
      size: this.dynamicOpaqueCapacityBytes,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });

    this.dynamicTranslucentCapacityBytes = 768 * 1024;
    this.dynamicTranslucentBuffer = this.device.createBuffer({
      size: this.dynamicTranslucentCapacityBytes,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });

    // Pre-allocate 6 param buffers for bloom downsample (prefilter + 3 down) & upsample (3 up)
    for (let i = 0; i < 7; i++) {
      this.bloomParamBuffers.push(
        this.device.createBuffer({
          size: 16,
          usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        })
      );
    }
  }

  static async create(canvas: HTMLCanvasElement): Promise<WebGPURenderer | null> {
    if (typeof navigator === 'undefined' || !navigator.gpu) {
      debugLog('WebGPU not available in navigator; falling back');
      return null;
    }

    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) {
        debugLog('No WebGPU adapter found; falling back');
        return null;
      }

      const device = await adapter.requestDevice();
      const context = canvas.getContext('webgpu') as unknown as GPUCanvasContext | null;
      if (!context) {
        debugLog('Could not acquire webgpu context on canvas');
        return null;
      }

      const format = navigator.gpu.getPreferredCanvasFormat();
      context.configure({
        device,
        format,
        alphaMode: 'opaque',
      });

      const shaderModule = device.createShaderModule({
        code: WGSL_SHADER_SOURCE,
      });

      const vertexBufferLayout: GPUVertexBufferLayout = {
        arrayStride: VERTEX_STRIDE_BYTES,
        stepMode: 'vertex',
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' }, // pos
          { shaderLocation: 1, offset: 12, format: 'float32x3' }, // normal
          { shaderLocation: 2, offset: 24, format: 'float32x2' }, // uv
          { shaderLocation: 3, offset: 32, format: 'float32x4' }, // color
          { shaderLocation: 4, offset: 48, format: 'float32x2' }, // texId, outlineHint
        ],
      };

      const shadowBindGroupLayout = device.createBindGroupLayout({
        entries: [
          {
            binding: 0,
            visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
            buffer: { type: 'uniform' },
          },
        ],
      });

      const sceneBindGroupLayout = device.createBindGroupLayout({
        entries: [
          {
            binding: 0,
            visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
            buffer: { type: 'uniform' },
          },
          {
            binding: 1,
            visibility: GPUShaderStage.FRAGMENT,
            sampler: { type: 'filtering' },
          },
          {
            binding: 2,
            visibility: GPUShaderStage.FRAGMENT,
            texture: { sampleType: 'float', viewDimension: '2d-array' },
          },
          {
            binding: 3,
            visibility: GPUShaderStage.FRAGMENT,
            texture: { sampleType: 'float', viewDimension: '2d-array' },
          },
          {
            binding: 4,
            visibility: GPUShaderStage.FRAGMENT,
            texture: { sampleType: 'float', viewDimension: '2d-array' },
          },
          {
            binding: 5,
            visibility: GPUShaderStage.FRAGMENT,
            sampler: { type: 'comparison' },
          },
          {
            binding: 6,
            visibility: GPUShaderStage.FRAGMENT,
            texture: { sampleType: 'depth', viewDimension: '2d' },
          },
        ],
      });

      const bloomBindGroupLayout = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
          { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
          { binding: 2, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
        ],
      });

      const compositeBindGroupLayout = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
          { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
          { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
        ],
      });

      const shadowPipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [shadowBindGroupLayout],
      });
      const scenePipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [sceneBindGroupLayout],
      });
      const bloomPipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [bloomBindGroupLayout],
      });
      const compositePipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [compositeBindGroupLayout],
      });

      const shadowPipeline = device.createRenderPipeline({
        layout: shadowPipelineLayout,
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_shadow',
          buffers: [vertexBufferLayout],
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_shadow',
          targets: [],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: {
          format: 'depth32float',
          depthWriteEnabled: true,
          depthCompare: 'less',
          depthBias: 2,
          depthBiasSlopeScale: 1.5,
        },
      });

      const skyPipeline = device.createRenderPipeline({
        layout: scenePipelineLayout,
        vertex: { module: shaderModule, entryPoint: 'vs_sky' },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_sky',
          targets: [{ format: 'rgba16float' }],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: {
          format: 'depth24plus',
          depthWriteEnabled: false,
          depthCompare: 'less-equal',
        },
        multisample: { count: MSAA_SAMPLE_COUNT },
      });

      const pbrOpaquePipeline = device.createRenderPipeline({
        layout: scenePipelineLayout,
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_main',
          buffers: [vertexBufferLayout],
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_pbr',
          targets: [{ format: 'rgba16float' }],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: {
          format: 'depth24plus',
          depthWriteEnabled: true,
          depthCompare: 'less',
        },
        multisample: { count: MSAA_SAMPLE_COUNT },
      });

      const translucentPipeline = device.createRenderPipeline({
        layout: scenePipelineLayout,
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_main',
          buffers: [vertexBufferLayout],
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_translucent',
          targets: [
            {
              format: 'rgba16float',
              blend: {
                color: {
                  srcFactor: 'src-alpha',
                  dstFactor: 'one-minus-src-alpha',
                  operation: 'add',
                },
                alpha: {
                  srcFactor: 'one',
                  dstFactor: 'one-minus-src-alpha',
                  operation: 'add',
                },
              },
            },
          ],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: {
          format: 'depth24plus',
          depthWriteEnabled: false,
          depthCompare: 'less-equal',
        },
        multisample: { count: MSAA_SAMPLE_COUNT },
      });

      const bloomPrefilterPipeline = device.createRenderPipeline({
        layout: bloomPipelineLayout,
        vertex: { module: shaderModule, entryPoint: 'vs_fullscreen' },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_bloom_prefilter',
          targets: [{ format: 'rgba16float' }],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
      });

      const bloomDownsamplePipeline = device.createRenderPipeline({
        layout: bloomPipelineLayout,
        vertex: { module: shaderModule, entryPoint: 'vs_fullscreen' },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_bloom_downsample',
          targets: [{ format: 'rgba16float' }],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
      });

      const bloomUpsamplePipeline = device.createRenderPipeline({
        layout: bloomPipelineLayout,
        vertex: { module: shaderModule, entryPoint: 'vs_fullscreen' },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_bloom_upsample',
          targets: [
            {
              format: 'rgba16float',
              blend: {
                color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
              },
            },
          ],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
      });

      const compositePipeline = device.createRenderPipeline({
        layout: compositePipelineLayout,
        vertex: { module: shaderModule, entryPoint: 'vs_fullscreen' },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_composite',
          targets: [{ format }],
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
      });

      // Upload Mipmapped 2D Texture Arrays (Albedo, Normal, RMAE)
      const atlas = getProceduralTextureAtlas();
      const uploadTextureArray = (buf: Uint8Array, renormalize: boolean): GPUTexture => {
        const mips = extractAtlasLayerMipChain(buf, TILE_COUNT, renormalize);
        const tex = device.createTexture({
          size: { width: TILE_RES, height: TILE_RES, depthOrArrayLayers: TILE_COUNT },
          mipLevelCount: mips.length,
          format: 'rgba8unorm',
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
        });
        for (let level = 0; level < mips.length; level++) {
          const mipRes = TILE_RES >> level;
          const mipData = mips[level];
          device.queue.writeTexture(
            { texture: tex, mipLevel: level },
            mipData.buffer,
            {
              offset: mipData.byteOffset,
              bytesPerRow: mipRes * 4,
              rowsPerImage: mipRes,
            },
            { width: mipRes, height: mipRes, depthOrArrayLayers: TILE_COUNT }
          );
        }
        return tex;
      };

      const albedoArrayTex = uploadTextureArray(atlas.data, false);
      const normalArrayTex = uploadTextureArray(atlas.normalData, true);
      const materialArrayTex = uploadTextureArray(atlas.materialData, false);

      const pbrSampler = device.createSampler({
        magFilter: 'linear',
        minFilter: 'linear',
        mipmapFilter: 'linear',
        addressModeU: 'repeat',
        addressModeV: 'repeat',
        maxAnisotropy: 8,
      });

      const shadowSampler = device.createSampler({
        magFilter: 'linear',
        minFilter: 'linear',
        compare: 'less',
      });

      const postSampler = device.createSampler({
        magFilter: 'linear',
        minFilter: 'linear',
        addressModeU: 'clamp-to-edge',
        addressModeV: 'clamp-to-edge',
      });

      const shadowDepthTexture = device.createTexture({
        size: { width: SHADOW_MAP_SIZE, height: SHADOW_MAP_SIZE, depthOrArrayLayers: 1 },
        format: 'depth32float',
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
      });
      const shadowDepthView = shadowDepthTexture.createView();

      const uniformBuffer = device.createBuffer({
        size: UNIFORM_BUFFER_SIZE,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      const shadowBindGroup = device.createBindGroup({
        layout: shadowBindGroupLayout,
        entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
      });

      const sceneBindGroup = device.createBindGroup({
        layout: sceneBindGroupLayout,
        entries: [
          { binding: 0, resource: { buffer: uniformBuffer } },
          { binding: 1, resource: pbrSampler },
          { binding: 2, resource: albedoArrayTex.createView({ dimension: '2d-array' }) },
          { binding: 3, resource: normalArrayTex.createView({ dimension: '2d-array' }) },
          { binding: 4, resource: materialArrayTex.createView({ dimension: '2d-array' }) },
          { binding: 5, resource: shadowSampler },
          { binding: 6, resource: shadowDepthView },
        ],
      });

      debugLog('WebGPU Next-Gen Switch 2 PBR + HDR Bloom + Shadow Map renderer initialized');
      return new WebGPURenderer(
        canvas,
        device,
        context,
        format,
        shadowPipeline,
        skyPipeline,
        pbrOpaquePipeline,
        translucentPipeline,
        bloomPrefilterPipeline,
        bloomDownsamplePipeline,
        bloomUpsamplePipeline,
        compositePipeline,
        uniformBuffer,
        shadowBindGroup,
        sceneBindGroup,
        postSampler,
        bloomBindGroupLayout,
        compositeBindGroupLayout,
        shadowDepthTexture,
        shadowDepthView
      );
    } catch (err) {
      debugLog(`WebGPU init failed: ${String(err)}`);
      return null;
    }
  }

  private ensureAttachments(): {
    msaaHdrView: GPUTextureView;
    hdrResolvedView: GPUTextureView;
    depthView: GPUTextureView;
  } {
    const w = Math.max(16, this.canvas.width);
    const h = Math.max(16, this.canvas.height);
    if (
      !this.msaaHdrTexture ||
      !this.hdrResolvedTexture ||
      !this.sceneDepthTexture ||
      this.attachmentWidth !== w ||
      this.attachmentHeight !== h
    ) {
      this.msaaHdrTexture?.destroy();
      this.hdrResolvedTexture?.destroy();
      this.sceneDepthTexture?.destroy();
      for (const tex of this.bloomTextures) tex.destroy();
      this.bloomTextures = [];
      this.bloomViews = [];
      this.bloomDownBindGroups = [];
      this.bloomUpBindGroups = [];

      this.msaaHdrTexture = this.device.createTexture({
        size: { width: w, height: h, depthOrArrayLayers: 1 },
        sampleCount: MSAA_SAMPLE_COUNT,
        format: 'rgba16float',
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });

      this.hdrResolvedTexture = this.device.createTexture({
        size: { width: w, height: h, depthOrArrayLayers: 1 },
        format: 'rgba16float',
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
      });

      this.sceneDepthTexture = this.device.createTexture({
        size: { width: w, height: h, depthOrArrayLayers: 1 },
        sampleCount: MSAA_SAMPLE_COUNT,
        format: 'depth24plus',
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });

      // Bloom pyramid: 1/2, 1/4, 1/8, 1/16
      const bloomDims: [number, number][] = [];
      for (let mip = 1; mip <= 4; mip++) {
        const bw = Math.max(2, w >> mip);
        const bh = Math.max(2, h >> mip);
        bloomDims.push([bw, bh]);
        const bTex = this.device.createTexture({
          size: { width: bw, height: bh, depthOrArrayLayers: 1 },
          format: 'rgba16float',
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        });
        this.bloomTextures.push(bTex);
        this.bloomViews.push(bTex.createView());
      }

      const hdrView = this.hdrResolvedTexture.createView();

      // Downsample bind groups:
      // 0: hdrResolved -> bloom[0] (prefilter)
      // 1: bloom[0] -> bloom[1]
      // 2: bloom[1] -> bloom[2]
      // 3: bloom[2] -> bloom[3]
      const downSources = [
        { view: hdrView, w, h, z: 1.08, wParam: 0.48 },
        { view: this.bloomViews[0], w: bloomDims[0][0], h: bloomDims[0][1], z: 1, wParam: 0 },
        { view: this.bloomViews[1], w: bloomDims[1][0], h: bloomDims[1][1], z: 1, wParam: 0 },
        { view: this.bloomViews[2], w: bloomDims[2][0], h: bloomDims[2][1], z: 1, wParam: 0 },
      ];
      for (let i = 0; i < 4; i++) {
        const src = downSources[i];
        const params = new Float32Array([1 / src.w, 1 / src.h, src.z, src.wParam]);
        this.device.queue.writeBuffer(this.bloomParamBuffers[i], 0, params);
        this.bloomDownBindGroups.push(
          this.device.createBindGroup({
            layout: this.bloomBindGroupLayout,
            entries: [
              { binding: 0, resource: this.postSampler },
              { binding: 1, resource: src.view },
              { binding: 2, resource: { buffer: this.bloomParamBuffers[i] } },
            ],
          })
        );
      }

      // Upsample bind groups (additive tent blend):
      // 0: bloom[3] -> bloom[2]
      // 1: bloom[2] -> bloom[1]
      // 2: bloom[1] -> bloom[0]
      const upWeights = [0.65, 0.72, 0.82];
      for (let i = 0; i < 3; i++) {
        const srcIdx = 3 - i;
        const [sw, sh] = bloomDims[srcIdx];
        const params = new Float32Array([1 / sw, 1 / sh, upWeights[i], 0]);
        this.device.queue.writeBuffer(this.bloomParamBuffers[4 + i], 0, params);
        this.bloomUpBindGroups.push(
          this.device.createBindGroup({
            layout: this.bloomBindGroupLayout,
            entries: [
              { binding: 0, resource: this.postSampler },
              { binding: 1, resource: this.bloomViews[srcIdx] },
              { binding: 2, resource: { buffer: this.bloomParamBuffers[4 + i] } },
            ],
          })
        );
      }

      this.compositeBindGroup = this.device.createBindGroup({
        layout: this.compositeBindGroupLayout,
        entries: [
          { binding: 0, resource: { buffer: this.uniformBuffer } },
          { binding: 1, resource: this.postSampler },
          { binding: 2, resource: hdrView },
          { binding: 3, resource: this.bloomViews[0] },
        ],
      });

      this.attachmentWidth = w;
      this.attachmentHeight = h;
    }

    return {
      msaaHdrView: this.msaaHdrTexture.createView(),
      hdrResolvedView: this.hdrResolvedTexture.createView(),
      depthView: this.sceneDepthTexture.createView(),
    };
  }

  private getOrUploadStaticLevelBuffer(
    state: GameState
  ): {
    buffer: GPUBuffer;
    vertexCount: number;
  } {
    const existing = this.staticBuffers.get(state.currentLevelId);
    if (
      existing &&
      existing.mapVersion === state.mapVersion &&
      existing.map === state.map
    ) {
      return existing;
    }
    if (existing) {
      existing.buffer.destroy();
    }
    const mesh = getStaticLevelMesh(state.currentLevelId, state.map, state);
    const byteLength = Math.max(64, mesh.vertices.byteLength);
    const buffer = this.device.createBuffer({
      size: byteLength,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });
    if (mesh.vertices.byteLength > 0) {
      this.device.queue.writeBuffer(
        buffer,
        0,
        mesh.vertices.buffer,
        mesh.vertices.byteOffset,
        mesh.vertices.byteLength
      );
    }

    const entry = {
      buffer,
      vertexCount: mesh.vertexCount,
      mapVersion: state.mapVersion,
      map: state.map,
    };
    this.staticBuffers.set(state.currentLevelId, entry);
    return entry;
  }

  render(state: GameState, camera: Camera3D): Mat4 {
    const w = Math.max(16, this.canvas.width);
    const h = Math.max(16, this.canvas.height);
    const aspect = w / h;

    const proj = mat4Perspective(camera.fovY, aspect, camera.near, camera.far);
    const view = mat4LookAt(camera.eye, camera.target, camera.up);
    const viewProj = mat4Multiply(proj, view);
    const invViewProj = mat4Invert(viewProj);

    const isOutside = state.currentLevelId === 'level-outside';

    // Directional key light: Outdoors aligned with elevated northern winter moon; indoors warm overhead key
    const sunDir = isOutside
      ? { x: -0.34, y: 0.44, z: -0.83 }
      : { x: 0.32, y: 0.88, z: 0.35 };
    const sLen = Math.hypot(sunDir.x, sunDir.y, sunDir.z);
    sunDir.x /= sLen;
    sunDir.y /= sLen;
    sunDir.z /= sLen;

    // Texel-snapped orthographic shadow camera centered on target
    const shadowHalfExtent = isOutside ? 175 : 130;
    const shadowCamCenter = {
      x: Math.round(camera.target.x / 2) * 2,
      y: Math.round(camera.target.y / 2) * 2,
      z: Math.round(camera.target.z / 2) * 2,
    };
    const shadowEye = {
      x: shadowCamCenter.x + sunDir.x * 260,
      y: shadowCamCenter.y + sunDir.y * 260,
      z: shadowCamCenter.z + sunDir.z * 260,
    };
    const lightView = mat4LookAt(shadowEye, shadowCamCenter, { x: 0, y: 1, z: 0 });
    const lightProj = mat4Ortho(
      -shadowHalfExtent,
      shadowHalfExtent,
      -shadowHalfExtent,
      shadowHalfExtent,
      20,
      580
    );
    const lightViewProj = mat4Multiply(lightProj, lightView);

    const staticEntry = this.getOrUploadStaticLevelBuffer(state);
    const dynamicScene = buildDynamicSceneMeshes(state, camera.distance);

    if (dynamicScene.opaque.vertices.byteLength > this.dynamicOpaqueCapacityBytes) {
      this.dynamicOpaqueBuffer.destroy();
      this.dynamicOpaqueCapacityBytes = dynamicScene.opaque.vertices.byteLength * 2;
      this.dynamicOpaqueBuffer = this.device.createBuffer({
        size: this.dynamicOpaqueCapacityBytes,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
    }
    if (dynamicScene.opaque.vertices.byteLength > 0) {
      this.device.queue.writeBuffer(
        this.dynamicOpaqueBuffer,
        0,
        dynamicScene.opaque.vertices.buffer,
        dynamicScene.opaque.vertices.byteOffset,
        dynamicScene.opaque.vertices.byteLength
      );
    }

    if (dynamicScene.translucent.vertices.byteLength > this.dynamicTranslucentCapacityBytes) {
      this.dynamicTranslucentBuffer.destroy();
      this.dynamicTranslucentCapacityBytes = dynamicScene.translucent.vertices.byteLength * 2;
      this.dynamicTranslucentBuffer = this.device.createBuffer({
        size: this.dynamicTranslucentCapacityBytes,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
    }
    if (dynamicScene.translucent.vertices.byteLength > 0) {
      this.device.queue.writeBuffer(
        this.dynamicTranslucentBuffer,
        0,
        dynamicScene.translucent.vertices.buffer,
        dynamicScene.translucent.vertices.byteOffset,
        dynamicScene.translucent.vertices.byteLength
      );
    }

    // Project distant moon position into screen [0..1] UV for volumetric moonbeams
    const moonFarWorld = {
      x: camera.eye.x - 0.30 * 500,
      y: camera.eye.y + 0.23 * 500,
      z: camera.eye.z - 0.925 * 500,
    };
    const moonScreen = projectWorldToScreen(moonFarWorld, viewProj, 1, 1);
    const moonUvX = moonScreen.w > 0 ? moonScreen.x : -10;
    const moonUvY = moonScreen.w > 0 ? moonScreen.y : -10;

    // Populate SceneUniforms
    const u = this.uniformScratch;
    u.fill(0);
    u.set(viewProj, 0);
    u.set(invViewProj, 16);
    u.set(lightViewProj, 32);

    u[48] = camera.eye.x;
    u[49] = camera.eye.y;
    u[50] = camera.eye.z;
    u[51] = state.elapsedTime;

    u[52] = sunDir.x;
    u[53] = sunDir.y;
    u[54] = sunDir.z;
    u[55] = isOutside ? 0.14 : 0.22; // ambient boost

    // Linear atmospheric fog color
    u[56] = isOutside ? 0.028 : 0.022;
    u[57] = isOutside ? 0.052 : 0.018;
    u[58] = isOutside ? 0.128 : 0.032;
    u[59] = isOutside ? 190.0 : 185.0; // fogStart

    const lightCount = Math.min(8, dynamicScene.pointLights.length);
    u[60] = isOutside ? 620.0 : 410.0; // fogEnd
    u[61] = lightCount;
    u[62] = isOutside ? 0.0 : 1.0;
    u[63] = state.worldFadedToBlack ? 1.0 : 0.0;

    // Sun/moon linear radiance
    u[64] = isOutside ? 0.62 : 0.88;
    u[65] = isOutside ? 0.76 : 0.72;
    u[66] = isOutside ? 1.04 : 0.52;
    u[67] = isOutside ? 1.85 : 1.50;

    // Post-process params: bloomStrength, exposure, moonUV
    u[68] = isOutside ? 0.24 : 0.28;
    u[69] = isOutside ? 1.10 : 1.18;
    u[70] = moonUvX;
    u[71] = moonUvY;

    for (let i = 0; i < lightCount; i++) {
      const l = dynamicScene.pointLights[i];
      u[72 + i * 4 + 0] = l.x;
      u[72 + i * 4 + 1] = l.y;
      u[72 + i * 4 + 2] = l.z;
      u[72 + i * 4 + 3] = l.radius;
      u[104 + i * 4 + 0] = l.r;
      u[104 + i * 4 + 1] = l.g;
      u[104 + i * 4 + 2] = l.b;
      u[104 + i * 4 + 3] = l.intensity;
    }

    this.device.queue.writeBuffer(this.uniformBuffer, 0, u.buffer, u.byteOffset, u.byteLength);

    const { msaaHdrView, hdrResolvedView, depthView } = this.ensureAttachments();
    const colorView = this.context.getCurrentTexture().createView();
    const encoder = this.device.createCommandEncoder();

    // Pass 1: 2048x2048 Shadow Map
    {
      const shadowPass = encoder.beginRenderPass({
        colorAttachments: [],
        depthStencilAttachment: {
          view: this.shadowDepthView,
          depthClearValue: 1.0,
          depthLoadOp: 'clear',
          depthStoreOp: 'store',
        },
      });
      shadowPass.setBindGroup(0, this.shadowBindGroup);
      shadowPass.setPipeline(this.shadowPipeline);
      if (staticEntry.vertexCount > 0) {
        shadowPass.setVertexBuffer(0, staticEntry.buffer);
        shadowPass.draw(staticEntry.vertexCount);
      }
      if (dynamicScene.opaque.vertexCount > 0) {
        shadowPass.setVertexBuffer(0, this.dynamicOpaqueBuffer);
        shadowPass.draw(dynamicScene.opaque.vertexCount);
      }
      shadowPass.end();
    }

    // Passes 2, 3, 4: Sky Dome + PBR Opaque + HDR Translucent FX into 4x MSAA HDR target
    {
      const scenePass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: msaaHdrView,
            resolveTarget: hdrResolvedView,
            clearValue: { r: 0.01, g: 0.015, b: 0.03, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
        depthStencilAttachment: {
          view: depthView,
          depthClearValue: 1.0,
          depthLoadOp: 'clear',
          depthStoreOp: 'store',
        },
      });
      scenePass.setBindGroup(0, this.sceneBindGroup);

      // Pass 2: Sky Dome (Moon, Stars, Aurora Borealis)
      scenePass.setPipeline(this.skyPipeline);
      scenePass.draw(3);

      // Pass 3: Stylized PBR Opaque Geometry
      scenePass.setPipeline(this.pbrOpaquePipeline);
      if (staticEntry.vertexCount > 0) {
        scenePass.setVertexBuffer(0, staticEntry.buffer);
        scenePass.draw(staticEntry.vertexCount);
      }
      if (dynamicScene.opaque.vertexCount > 0) {
        scenePass.setVertexBuffer(0, this.dynamicOpaqueBuffer);
        scenePass.draw(dynamicScene.opaque.vertexCount);
      }

      // Pass 4: HDR Translucent FX
      if (dynamicScene.translucent.vertexCount > 0) {
        scenePass.setPipeline(this.translucentPipeline);
        scenePass.setVertexBuffer(0, this.dynamicTranslucentBuffer);
        scenePass.draw(dynamicScene.translucent.vertexCount);
      }

      scenePass.end();
    }

    // Pass 5: Multi-Mip HDR Bloom Pyramid
    for (let i = 0; i < 4; i++) {
      const p = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: this.bloomViews[i],
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      p.setPipeline(i === 0 ? this.bloomPrefilterPipeline : this.bloomDownsamplePipeline);
      p.setBindGroup(0, this.bloomDownBindGroups[i]);
      p.draw(3);
      p.end();
    }

    for (let i = 0; i < 3; i++) {
      const dstIdx = 2 - i;
      const p = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: this.bloomViews[dstIdx],
            loadOp: 'load',
            storeOp: 'store',
          },
        ],
      });
      p.setPipeline(this.bloomUpsamplePipeline);
      p.setBindGroup(0, this.bloomUpBindGroups[i]);
      p.draw(3);
      p.end();
    }

    // Pass 6: Final Cinematic Composite (Bloom + Volumetric Moonbeams + ACES Tonemap + Vignette)
    if (this.compositeBindGroup) {
      const compPass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: colorView,
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      compPass.setPipeline(this.compositePipeline);
      compPass.setBindGroup(0, this.compositeBindGroup);
      compPass.draw(3);
      compPass.end();
    }

    this.device.queue.submit([encoder.finish()]);
    return viewProj;
  }
}
