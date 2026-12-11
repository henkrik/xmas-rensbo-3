/**
 * Next-Gen WebGL2 3D Renderer (with Legacy WebGL1 / Headless Mock Fallback).
 *
 * When running in a real WebGL2 browser context, executes a 6-pass HDR PBR pipeline
 * matching the WebGPU renderer:
 *  - 2048x2048 PCF Directional Shadow Map
 *  - 24-layer Mipmapped TEXTURE_2D_ARRAY (Albedo, Normal, RMAE Material)
 *  - Atmospheric Twilight Sky Dome (Winter Moon, Stars, Aurora Borealis)
 *  - Cook-Torrance GGX PBR + 8 Dynamic Point Lights + Snow Sparkle + Fresnel Rim
 *  - HDR Bloom + Volumetric Moonbeams + ACES Filmic Tonemapping + Vignette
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
  extractOutlineMesh,
  FLOATS_PER_VERTEX,
  getStaticLevelMesh,
  MeshData,
} from './models3d';
import {
  ATLAS_COLS,
  ATLAS_ROWS,
  extractAtlasLayerMipChain,
  getProceduralTextureAtlas,
  TILE_COUNT,
  TILE_RES,
} from './textures3d';

const VERTEX_STRIDE_BYTES = FLOATS_PER_VERTEX * 4; // 56 bytes
const SHADOW_MAP_SIZE = 2048;

export interface Hardware3DRenderer {
  render(state: GameState, camera: Camera3D): Mat4;
}

// ============================================================================
// WebGL2 GLSL ES 3.00 Next-Gen Shaders
// ============================================================================

const GL3_VS_SHADOW = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_position;
layout(location = 1) in vec3 a_normal;
uniform mat4 u_lightViewProj;
out vec3 v_worldPos;
out vec3 v_normal;
void main() {
  vec4 clip = u_lightViewProj * vec4(a_position, 1.0);
  gl_Position = vec4(clip.xy, clip.z * 2.0 - clip.w, clip.w);
  v_worldPos = a_position;
  v_normal = a_normal;
}
`;

const GL3_FS_SHADOW = `#version 300 es
precision highp float;
in vec3 v_worldPos;
in vec3 v_normal;
uniform float u_isIndoor;
out vec4 fragColor;
void main() {
  if (u_isIndoor > 0.5 && v_worldPos.y > 30.2 && v_normal.y < -0.5) {
    discard;
  }
  fragColor = vec4(1.0);
}
`;

const GL3_VS_SKY = `#version 300 es
precision highp float;
out vec2 v_ndc;
void main() {
  vec2 p[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  vec2 xy = p[gl_VertexID];
  gl_Position = vec4(xy, 0.9999, 1.0);
  v_ndc = xy;
}
`;

const GL3_FS_SKY = `#version 300 es
precision highp float;
in vec2 v_ndc;
uniform mat4 u_invViewProj;
uniform vec4 u_cameraPosAndTime;
uniform vec4 u_sunDirAndAmbient;
uniform vec4 u_fogEndAndFlags;
out vec4 fragColor;

float hashSky(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noiseSky(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hashSky(i), hashSky(i + vec2(1.0, 0.0)), u.x),
    mix(hashSky(i + vec2(0.0, 1.0)), hashSky(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  if (u_fogEndAndFlags.z > 0.5) {
    fragColor = vec4(0.015, 0.012, 0.024, 1.0);
    return;
  }

  vec4 wNear = u_invViewProj * vec4(v_ndc, 0.0, 1.0);
  vec4 wFar = u_invViewProj * vec4(v_ndc, 1.0, 1.0);
  vec3 rayNear = wNear.xyz / max(0.0001, wNear.w);
  vec3 rayFar = wFar.xyz / max(0.0001, wFar.w);
  vec3 dir = normalize(rayFar - rayNear);
  float t = u_cameraPosAndTime.w;

  float h = clamp(dir.y, -0.15, 1.0);
  vec3 sky = mix(vec3(0.095, 0.145, 0.30), vec3(0.025, 0.062, 0.185), smoothstep(-0.02, 0.24, h));
  sky = mix(sky, vec3(0.007, 0.018, 0.065), smoothstep(0.20, 0.72, h));
  sky += vec3(0.06, 0.10, 0.22) * exp(-abs(dir.y - 0.02) * 14.0);

  vec3 moonDir = normalize(vec3(-0.30, 0.23, -0.925));
  float moonDot = dot(dir, moonDir);
  float moonDisc = smoothstep(0.9946, 0.9956, moonDot);
  float moonHaloInner = pow(max(0.0, moonDot), 42.0) * 0.44;
  float moonHaloOuter = pow(max(0.0, moonDot), 7.0) * 0.14;

  vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
  vec3 moonOrthoUp = cross(moonDir, moonRight);
  vec2 moonUV = vec2(dot(dir - moonDir, moonRight), dot(dir - moonDir, moonOrthoUp)) * 16.0;
  float maria = noiseSky(moonUV * 1.9 + vec2(3.1, 1.7));
  float crater = noiseSky(moonUV * 4.2 + vec2(7.3, 2.4));
  vec3 moonSurface = mix(vec3(0.74, 0.82, 0.98), vec3(1.16, 1.13, 1.04), maria * 0.65 + crater * 0.35);
  sky += moonDisc * moonSurface * 2.55;
  sky += vec3(0.42, 0.62, 0.96) * moonHaloInner + vec3(0.16, 0.28, 0.56) * moonHaloOuter;

  float starVisible = smoothstep(0.04, 0.32, dir.y) * (1.0 - moonDisc);
  vec2 starCell = floor(dir.xz / max(0.15, dir.y + 0.32) * 165.0);
  float starHash = hashSky(starCell);
  if (starHash > 0.985) {
    float twinkle = 0.55 + 0.45 * sin(t * (2.2 + starHash * 4.0) + starHash * 62.0);
    vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.92, 0.78), fract(starHash * 37.0));
    sky += starTint * (starVisible * twinkle * 1.35);
  }

  float auroraBand = smoothstep(0.03, 0.20, dir.y) * (1.0 - smoothstep(0.28, 0.60, dir.y));
  float northFacing = smoothstep(-0.25, 0.55, -dir.z);
  vec2 curUv = vec2(dir.x * 3.8 + t * 0.04, dir.z * 2.4 - t * 0.025);
  float ribbon1 = sin(curUv.x * 3.5 + noiseSky(curUv * 2.2) * 4.2 + t * 0.35);
  float ribbon2 = sin(curUv.x * 5.2 - noiseSky(curUv * 3.1 + 4.0) * 3.8 - t * 0.24);
  float curtain = pow(max(0.0, 0.5 + 0.5 * ribbon1), 3.0) * 0.75 + pow(max(0.0, 0.5 + 0.5 * ribbon2), 4.0) * 0.55;
  vec3 auroraCol = mix(vec3(0.10, 0.92, 0.56), vec3(0.46, 0.26, 0.96), smoothstep(0.14, 0.42, dir.y));
  sky += auroraCol * (curtain * auroraBand * northFacing * 0.58);

  if (dir.y > 0.02) {
    vec2 cloudUv = dir.xz / (dir.y + 0.18) * 1.25 + vec2(t * 0.008, -t * 0.004);
    float c1 = noiseSky(cloudUv * 2.2);
    float c2 = noiseSky(cloudUv * 4.7 + 5.2);
    float cloudMask = smoothstep(0.56, 0.85, c1 * 0.65 + c2 * 0.35) * smoothstep(0.02, 0.18, dir.y);
    vec3 cloudCol = mix(vec3(0.09, 0.14, 0.26), vec3(0.45, 0.55, 0.76), pow(max(0.0, moonDot), 4.0) * 0.7 + 0.15);
    sky = mix(sky, cloudCol, cloudMask * 0.38);
  }

  fragColor = vec4(sky * (1.0 - fadeBlack), 1.0);
}
`;

const GL3_VS_MAIN = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_position;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec2 a_uv;
layout(location = 3) in vec4 a_color;
layout(location = 4) in float a_texId;
layout(location = 5) in float a_outlineScale;

uniform mat4 u_viewProj;
out vec3 v_worldPos;
out vec3 v_normal;
out vec2 v_uv;
out vec4 v_color;
out float v_texId;
out float v_outlineHint;

void main() {
  vec4 clipPos = u_viewProj * vec4(a_position, 1.0);
  gl_Position = vec4(clipPos.xy, clipPos.z * 2.0 - clipPos.w, clipPos.w);
  v_worldPos = a_position;
  v_normal = a_normal;
  v_uv = a_uv;
  v_color = a_color;
  v_texId = a_texId;
  v_outlineHint = a_outlineScale;
}
`;

const GL3_FS_PBR = `#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
const float PI = 3.14159265;

in vec3 v_worldPos;
in vec3 v_normal;
in vec2 v_uv;
in vec4 v_color;
in float v_texId;
in float v_outlineHint;

uniform sampler2DArray u_albedoArray;
uniform sampler2DArray u_normalArray;
uniform sampler2DArray u_materialArray;
uniform sampler2DShadow u_shadowMap;

uniform mat4 u_lightViewProj;
uniform vec4 u_cameraPosAndTime;
uniform vec4 u_sunDirAndAmbient;
uniform vec4 u_fogColorAndStart;
uniform vec4 u_fogEndAndFlags;
uniform vec4 u_sunColorAndIntensity;
uniform vec4 u_pointLightPosRad[8];
uniform vec4 u_pointLightColorInt[8];

out vec4 fragColor;

vec3 perturbNormal(vec3 N, vec3 worldPos, vec2 uv, vec3 mapN) {
  vec3 dp1 = dFdx(worldPos);
  vec3 dp2 = dFdy(worldPos);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float det = max(dot(T, T), dot(B, B));
  if (det < 1e-8) return N;
  float invmax = inversesqrt(det);
  return normalize(mat3(T * invmax, B * invmax, N) * mapN);
}

float distributionGGX(float NdotH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  return a2 / max(0.0001, PI * denom * denom);
}

float geometrySmith(float NdotV, float NdotL, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) * 0.125;
  float gv = NdotV / max(0.0001, NdotV * (1.0 - k) + k);
  float gl = NdotL / max(0.0001, NdotL * (1.0 - k) + k);
  return gv * gl;
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (vec3(1.0) - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 evalPBRLight(vec3 N, vec3 V, vec3 L, vec3 radiance, vec3 albedo, float roughness, float metallic, vec3 F0, float wrapSoft) {
  vec3 H = normalize(V + L);
  float NdotV = max(dot(N, V), 0.001);
  float rawNdotL = dot(N, L);
  float NdotL = max(rawNdotL, 0.0);
  float wrappedNdotL = clamp((rawNdotL + wrapSoft) / (1.0 + wrapSoft), 0.0, 1.0);
  float NDF = distributionGGX(max(dot(N, H), 0.0), roughness);
  float G = geometrySmith(NdotV, max(NdotL, 0.01), roughness);
  vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  vec3 diffuse = (kD * albedo / PI) * wrappedNdotL;
  vec3 spec = (NDF * G * F) / max(0.001, 4.0 * NdotV * max(NdotL, 0.05)) * smoothstep(-0.08, 0.25, rawNdotL);
  return (diffuse + spec) * radiance;
}

float computeShadowPCF(vec3 worldPos, vec3 geomN) {
  vec3 biasedPos = worldPos + geomN * 0.55;
  vec4 lightClip = u_lightViewProj * vec4(biasedPos, 1.0);
  vec3 proj = lightClip.xyz / max(0.0001, lightClip.w);
  vec2 uv = vec2(proj.x * 0.5 + 0.5, proj.y * 0.5 + 0.5);
  float inRange = step(0.002, uv.x) * step(uv.x, 0.998) * step(0.002, uv.y) * step(uv.y, 0.998) * step(0.0, proj.z) * step(proj.z, 0.999);
  vec2 clampedUv = clamp(uv, vec2(0.002), vec2(0.998));
  float compareDepth = clamp(proj.z - 0.0012, 0.0, 0.9999);

  float texel = 1.35 / ${SHADOW_MAP_SIZE}.0;
  float angle = fract(sin(dot(floor(worldPos.xz * 2.0), vec2(12.9898, 78.233))) * 43758.5453) * 6.28318;
  float ca = cos(angle);
  float sa = sin(angle);
  mat2 rot = mat2(ca, -sa, sa, ca);

  vec2 offsets[9] = vec2[9](
    vec2(0.0, 0.0), vec2(0.95, 0.15), vec2(-0.92, -0.22),
    vec2(0.24, 0.94), vec2(-0.18, -0.96), vec2(0.68, -0.64),
    vec2(-0.64, 0.68), vec2(0.42, 0.45), vec2(-0.46, -0.40)
  );

  float sum = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 suv = clamp(clampedUv + (rot * offsets[i]) * texel, vec2(0.001), vec2(0.999));
    sum += texture(u_shadowMap, vec3(suv, compareDepth));
  }
  float edgeDist = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
  float fade = 1.0 - smoothstep(0.82, 1.0, edgeDist);
  return mix(1.0, sum / 9.0, inRange * fade);
}

void main() {
  float layer = clamp(floor(v_texId + 0.5), 0.0, ${TILE_COUNT - 1}.0);
  vec4 albedoSample = texture(u_albedoArray, vec3(v_uv, layer));
  vec4 normalSample = texture(u_normalArray, vec3(v_uv, layer));
  vec4 rmaeSample = texture(u_materialArray, vec3(v_uv, layer));

  vec3 geomN = normalize(v_normal);
  float shadowVis = computeShadowPCF(v_worldPos, geomN);

  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec3 linearBase = pow(max(v_color.rgb, vec3(0.0)), vec3(2.2)) * pow(max(albedoSample.rgb, vec3(0.0)), vec3(2.2));
  float roughness = clamp(rmaeSample.r, 0.06, 0.98);
  float metallic = clamp(rmaeSample.g, 0.0, 0.98);
  float microAO = clamp(rmaeSample.b, 0.25, 1.0);
  float emissiveMask = rmaeSample.a;

  vec3 mapN = normalSample.xyz * 2.0 - 1.0;
  float strength = (layer < 0.5) ? 0.45 : 0.75;
  vec3 scaledMapN = normalize(vec3(mapN.xy * strength, max(0.2, mapN.z)));
  vec3 N = perturbNormal(geomN, v_worldPos, v_uv, scaledMapN);

  vec3 V = normalize(u_cameraPosAndTime.xyz - v_worldPos);
  float NdotV = max(dot(N, V), 0.001);
  vec3 F0 = mix(vec3(0.04), linearBase, metallic);

  bool isIndoor = u_fogEndAndFlags.z > 0.5;
  float wrapSoft = (abs(layer - 1.0) < 0.2 || abs(layer - 12.0) < 0.2 || abs(layer - 23.0) < 0.2) ? 0.42 : 0.22;

  vec3 sunDir = normalize(u_sunDirAndAmbient.xyz);
  vec3 sunRad = u_sunColorAndIntensity.rgb * u_sunColorAndIntensity.w;
  vec3 directSun = evalPBRLight(N, V, sunDir, sunRad, linearBase, roughness, metallic, F0, wrapSoft) * shadowVis;

  vec3 pointAccum = vec3(0.0);
  int pCount = int(u_fogEndAndFlags.y);
  for (int i = 0; i < 8; i++) {
    if (i >= pCount) break;
    vec4 pPosRad = u_pointLightPosRad[i];
    vec4 pColInt = u_pointLightColorInt[i];
    vec3 toL = pPosRad.xyz - v_worldPos;
    float dist = length(toL);
    float rad = max(0.01, pPosRad.w);
    if (dist < rad && pColInt.w > 0.001) {
      vec3 L = toL / max(0.001, dist);
      float normD = dist / rad;
      float atten = pow(max(0.0, 1.0 - normD * normD), 1.8) / (1.0 + normD * normD * 1.4);
      vec3 plRad = pColInt.rgb * (pColInt.w * atten * 2.6);
      pointAccum += evalPBRLight(N, V, L, plRad, linearBase, roughness, metallic, F0, 0.22);
    }
  }

  float hemiT = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 skyFill = isIndoor ? vec3(0.24, 0.21, 0.28) : vec3(0.18, 0.30, 0.58);
  vec3 groundFill = isIndoor ? vec3(0.16, 0.10, 0.07) : vec3(0.10, 0.14, 0.24);
  vec3 ambientIrrad = mix(groundFill, skyFill, hemiT) * (0.85 + u_sunDirAndAmbient.w * 2.2);
  vec3 kS_ibl = fresnelSchlick(NdotV, F0);
  vec3 kD_ibl = (vec3(1.0) - kS_ibl) * (1.0 - metallic);
  vec3 diffuseIBL = kD_ibl * linearBase * ambientIrrad * microAO;

  vec3 R = reflect(-V, N);
  float reflH = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 envTop = isIndoor ? vec3(0.45, 0.34, 0.22) : vec3(0.22, 0.42, 0.72);
  vec3 envBot = isIndoor ? vec3(0.12, 0.08, 0.05) : vec3(0.08, 0.12, 0.20);
  vec3 envSpec = mix(envBot, envTop, reflH) * kS_ibl * (1.0 - roughness * 0.88) * microAO * 0.85;

  vec3 sparkle = vec3(0.0);
  if (abs(layer - 1.0) < 0.2) {
    vec2 cell = floor(v_worldPos.xz * 2.6 + v_worldPos.y * 1.4);
    float h1 = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    if (h1 > 0.962) {
      vec3 randDir = normalize(vec3(fract(h1 * 17.3) - 0.5, 0.65 + fract(h1 * 31.7) * 0.35, fract(h1 * 53.1) - 0.5));
      float glint = pow(max(0.0, dot(reflect(-V, randDir), sunDir)), 44.0);
      sparkle = vec3(0.85, 0.95, 1.25) * glint * (0.65 + 1.8 * shadowVis);
    }
  }

  float rimPower = pow(clamp(1.0 - NdotV, 0.0, 1.0), 3.4);
  vec3 rimTint = isIndoor ? vec3(0.72, 0.54, 0.34) : vec3(0.32, 0.52, 0.88);
  float rimBoost = (v_outlineHint > 0.01) ? 0.30 : 0.14;
  vec3 rimLight = rimTint * (rimPower * rimBoost * (0.35 + 0.65 * shadowVis));

  float emissiveBoost = (abs(layer - 20.0) < 0.2) ? 3.8 : 2.6;
  vec3 emissiveCol = linearBase * (emissiveMask * emissiveBoost);

  vec3 color = directSun + pointAccum + diffuseIBL + envSpec + sparkle + rimLight + emissiveCol;

  float camDist = length(v_worldPos - u_cameraPosAndTime.xyz);
  float fogT = clamp((camDist - u_fogColorAndStart.w) / max(1.0, u_fogEndAndFlags.x - u_fogColorAndStart.w), 0.0, 0.78);
  float mie = pow(max(0.0, dot(-V, normalize(vec3(-0.30, 0.23, -0.925)))), 7.0) * (isIndoor ? 0.02 : 0.14);
  vec3 fogCol = u_fogColorAndStart.rgb + vec3(0.18, 0.30, 0.56) * mie;
  color = mix(color, fogCol, fogT * fogT * (3.0 - 2.0 * fogT));
  color *= (1.0 - fadeBlack);

  fragColor = vec4(max(color, vec3(0.0)), v_color.a);
}
`;

const GL3_FS_TRANSLUCENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
in vec4 v_color;
in float v_texId;
uniform sampler2DArray u_albedoArray;
uniform sampler2DArray u_materialArray;
uniform vec4 u_fogEndAndFlags;
out vec4 fragColor;
void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  float layer = clamp(floor(v_texId + 0.5), 0.0, ${TILE_COUNT - 1}.0);
  vec4 texSample = texture(u_albedoArray, vec3(v_uv, layer));
  vec4 rmaeSample = texture(u_materialArray, vec3(v_uv, layer));
  vec3 linearCol = pow(max(v_color.rgb, vec3(0.0)), vec3(2.2)) * pow(max(texSample.rgb, vec3(0.0)), vec3(2.2));
  float lum = dot(linearCol, vec3(0.299, 0.587, 0.114));
  bool isHotFx = rmaeSample.a > 0.25 || (v_color.r > 0.85 && v_color.a > 0.55) || (v_color.b > 0.9 && v_color.g > 0.8);
  float hdrBoost = (isHotFx && lum > 0.25) ? 2.35 : 1.0;
  fragColor = vec4(linearCol * hdrBoost * (1.0 - fadeBlack), v_color.a * texSample.a);
}
`;

const GL3_VS_FULLSCREEN = `#version 300 es
precision highp float;
out vec2 v_uv;
void main() {
  vec2 p[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  vec2 xy = p[gl_VertexID];
  gl_Position = vec4(xy, 0.0, 1.0);
  v_uv = xy * 0.5 + 0.5;
}
`;

const GL3_FS_BLOOM_BLUR = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_srcTex;
uniform vec4 u_blurParams; // xy = dir * texelSize, z = prefilter(1/0), w = threshold
out vec4 fragColor;
void main() {
  if (u_blurParams.z > 0.5) {
    vec3 c = texture(u_srcTex, v_uv).rgb;
    float br = max(c.r, max(c.g, c.b));
    float thr = u_blurParams.w;
    float knee = 0.5;
    float soft = clamp(br - thr + knee, 0.0, 2.0 * knee);
    float sc = (soft * soft) / max(0.0001, 4.0 * knee);
    float contrib = max(sc, br - thr) / max(0.0001, br);
    fragColor = vec4(c * max(0.0, contrib), 1.0);
    return;
  }
  vec2 d = u_blurParams.xy;
  vec3 sum = texture(u_srcTex, v_uv).rgb * 0.227027;
  sum += (texture(u_srcTex, v_uv + d * 1.3846).rgb + texture(u_srcTex, v_uv - d * 1.3846).rgb) * 0.316216;
  sum += (texture(u_srcTex, v_uv + d * 3.2307).rgb + texture(u_srcTex, v_uv - d * 3.2307).rgb) * 0.070270;
  fragColor = vec4(sum, 1.0);
}
`;

const GL3_FS_COMPOSITE = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_hdrTex;
uniform sampler2D u_bloomTex;
uniform vec4 u_fogEndAndFlags;
uniform vec4 u_postParams;
out vec4 fragColor;

vec3 acesFilmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3(0.0), vec3(1.0));
}

void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  vec3 hdr = texture(u_hdrTex, v_uv).rgb;
  vec3 bloom = texture(u_bloomTex, v_uv).rgb;
  bool isIndoor = u_fogEndAndFlags.z > 0.5;
  vec3 col = hdr + bloom * u_postParams.x;

  vec2 moonUV = u_postParams.zw;
  float moonVisible = (!isIndoor && moonUV.x >= -0.4 && moonUV.x <= 1.4 && moonUV.y >= -0.4 && moonUV.y <= 1.4) ? 1.0 : 0.0;
  vec3 rayAccum = vec3(0.0);
  vec2 rayStep = (v_uv - moonUV) * 0.055;
  vec2 ruv = v_uv;
  float weight = 1.0;
  for (int i = 0; i < 10; i++) {
    ruv -= rayStep;
    vec3 s = texture(u_bloomTex, clamp(ruv, vec2(0.002), vec2(0.998))).rgb;
    rayAccum += s * weight;
    weight *= 0.84;
  }
  float rayFade = clamp(1.0 - length(v_uv - moonUV) * 0.9, 0.0, 1.0);
  col += rayAccum * (0.045 * moonVisible * rayFade);

  col = acesFilmic(col * u_postParams.y);
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col *= mix(vec3(0.95, 0.98, 1.06), vec3(1.04, 1.01, 0.97), smoothstep(0.15, 0.75, lum));
  float vig = 1.0 - smoothstep(0.42, 0.85, length(v_uv - vec2(0.5))) * 0.24;
  col *= vig * (1.0 - fadeBlack);

  fragColor = vec4(pow(max(col, vec3(0.0)), vec3(1.0 / 2.2)), 1.0);
}
`;

// ============================================================================
// Legacy WebGL1 / MockGL Fallback Shaders (preserves headless Vitest mockGL path)
// ============================================================================

const LEGACY_VERTEX_SHADER_CEL = `
precision highp float;
attribute vec3 a_position;
attribute vec3 a_normal;
attribute vec2 a_uv;
attribute vec4 a_color;
attribute float a_texId;
attribute float a_outlineScale;
uniform mat4 u_viewProj;
varying vec3 v_worldPos;
varying vec3 v_normal;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_texId;
void main() {
  vec4 clipPos = u_viewProj * vec4(a_position, 1.0);
  gl_Position = vec4(clipPos.xy, clipPos.z * 2.0 - clipPos.w, clipPos.w);
  v_worldPos = a_position;
  v_normal = a_normal;
  v_uv = a_uv;
  v_color = a_color;
  v_texId = a_texId;
}
`;

const LEGACY_FRAGMENT_SHADER_CEL = `
precision mediump float;
varying vec3 v_worldPos;
varying vec3 v_normal;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_texId;
uniform sampler2D u_atlas;
uniform vec4 u_cameraPosAndTime;
uniform vec4 u_sunDirAndAmbient;
uniform vec4 u_fogColorAndStart;
uniform vec4 u_fogEndAndFlags;
uniform vec4 u_light0PosRad;
uniform vec4 u_light0ColorInt;
uniform vec4 u_light1PosRad;
uniform vec4 u_light1ColorInt;
vec4 sampleAtlas(float texIdFloat, vec2 rawUv) {
  float tid = clamp(floor(texIdFloat + 0.5), 0.0, ${TILE_COUNT - 1}.0);
  float col = mod(tid, ${ATLAS_COLS}.0);
  float row = floor(tid / ${ATLAS_COLS}.0);
  vec2 wrappedUv = clamp(fract(rawUv * 0.9999), vec2(0.03), vec2(0.97));
  vec2 atlasUv = vec2((col + wrappedUv.x) / ${ATLAS_COLS}.0, (row + wrappedUv.y) / ${ATLAS_ROWS}.0);
  return texture2D(u_atlas, atlasUv);
}
void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 baseAlbedo = v_color.rgb * sampleAtlas(v_texId, v_uv).rgb;
  vec3 N = normalize(v_normal);
  float ndl = max(0.15, dot(N, normalize(u_sunDirAndAmbient.xyz)) * 0.5 + 0.5);
  vec3 litColor = baseAlbedo * (ndl + u_sunDirAndAmbient.w);
  gl_FragColor = vec4(clamp(litColor * (1.0 - fadeBlack), 0.0, 1.0), v_color.a);
}
`;

const LEGACY_FRAGMENT_SHADER_TRANSLUCENT = `
precision mediump float;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_texId;
uniform sampler2D u_atlas;
uniform vec4 u_fogEndAndFlags;
vec4 sampleAtlas(float texIdFloat, vec2 rawUv) {
  float tid = clamp(floor(texIdFloat + 0.5), 0.0, ${TILE_COUNT - 1}.0);
  float col = mod(tid, ${ATLAS_COLS}.0);
  float row = floor(tid / ${ATLAS_COLS}.0);
  vec2 wrappedUv = clamp(fract(rawUv * 0.9999), vec2(0.03), vec2(0.97));
  vec2 atlasUv = vec2((col + wrappedUv.x) / ${ATLAS_COLS}.0, (row + wrappedUv.y) / ${ATLAS_ROWS}.0);
  return texture2D(u_atlas, atlasUv);
}
void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 color = v_color.rgb * sampleAtlas(v_texId, v_uv).rgb * (1.0 - fadeBlack);
  gl_FragColor = vec4(color, v_color.a);
}
`;

const LEGACY_VERTEX_SHADER_OUTLINE = `
precision highp float;
attribute vec3 a_position;
attribute vec3 a_normal;
attribute vec4 a_color;
attribute float a_outlineScale;
uniform mat4 u_viewProj;
varying vec3 v_worldPos;
varying vec4 v_color;
void main() {
  if (a_outlineScale <= 0.001) { gl_Position = vec4(0.0, 0.0, 0.0, 1.0); v_worldPos = a_position; v_color = vec4(0.0); return; }
  vec3 norm = a_normal / max(0.0001, length(a_normal));
  vec3 extrudedPos = a_position + norm * a_outlineScale;
  vec4 clip = u_viewProj * vec4(extrudedPos, 1.0);
  clip.z = min(clip.w * 0.9999, clip.z + 0.0020 * clip.w);
  gl_Position = vec4(clip.xy, clip.z * 2.0 - clip.w, clip.w);
  v_worldPos = extrudedPos;
  v_color = a_color;
}
`;

const LEGACY_FRAGMENT_SHADER_OUTLINE = `
precision mediump float;
varying vec3 v_worldPos;
varying vec4 v_color;
uniform vec4 u_cameraPosAndTime;
uniform vec4 u_fogColorAndStart;
uniform vec4 u_fogEndAndFlags;
void main() {
  float fadeBlack = u_fogEndAndFlags.w;
  if (fadeBlack >= 0.999) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  gl_FragColor = vec4(vec3(0.05, 0.06, 0.11) * (1.0 - fadeBlack), 1.0);
}
`;

interface StaticLevelGLBuffers {
  opaqueBuffer: WebGLBuffer;
  opaqueVertexCount: number;
  outlineBuffer: WebGLBuffer;
  outlineVertexCount: number;
  mapVersion: number;
  map: GameState['map'];
}

interface LegacyPrograms {
  celProgram: WebGLProgram;
  translucentProgram: WebGLProgram;
  outlineProgram: WebGLProgram;
  atlasTexture: WebGLTexture;
  celLocs: Record<string, number>;
  celUniforms: Record<string, WebGLUniformLocation | null>;
  transLocs: Record<string, number>;
  transUniforms: Record<string, WebGLUniformLocation | null>;
  outLocs: Record<string, number>;
  outUniforms: Record<string, WebGLUniformLocation | null>;
}

interface NextGenGL2Pipeline {
  shadowProg: WebGLProgram;
  skyProg: WebGLProgram;
  pbrProg: WebGLProgram;
  transProg: WebGLProgram;
  bloomProg: WebGLProgram;
  compProg: WebGLProgram;
  albedoArrayTex: WebGLTexture;
  normalArrayTex: WebGLTexture;
  materialArrayTex: WebGLTexture;
  shadowFbo: WebGLFramebuffer;
  shadowDepthTex: WebGLTexture;
  hdrFbo: WebGLFramebuffer | null;
  hdrColorTex: WebGLTexture | null;
  hdrDepthRbo: WebGLRenderbuffer | null;
  bloomFbos: [WebGLFramebuffer, WebGLFramebuffer] | null;
  bloomTexs: [WebGLTexture, WebGLTexture] | null;
  fboW: number;
  fboH: number;
  hdrInternalFormat: number;
  hdrType: number;
  emptyVao: WebGLVertexArrayObject;
  pbrUniforms: Record<string, WebGLUniformLocation | null>;
  shadowUniforms: Record<string, WebGLUniformLocation | null>;
  skyUniforms: Record<string, WebGLUniformLocation | null>;
  transUniforms: Record<string, WebGLUniformLocation | null>;
  bloomUniforms: Record<string, WebGLUniformLocation | null>;
  compUniforms: Record<string, WebGLUniformLocation | null>;
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog?.(shader);
    if (info) debugLog(`GLSL compile error: ${info}`);
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog?.(program);
    if (info) debugLog(`GLSL link error: ${info}`);
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export class WebGL3DRenderer implements Hardware3DRenderer {
  private gl: WebGLRenderingContext | WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private nextGen: NextGenGL2Pipeline | null;
  private legacy: LegacyPrograms | null;

  private staticLevelBuffers = new Map<LevelId, StaticLevelGLBuffers>();
  private dynamicOpaqueBuffer: WebGLBuffer;
  private dynamicOpaqueCapacity = 0;
  private dynamicTranslucentBuffer: WebGLBuffer;
  private dynamicTranslucentCapacity = 0;

  private constructor(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    canvas: HTMLCanvasElement,
    nextGen: NextGenGL2Pipeline | null,
    legacy: LegacyPrograms | null,
    dynamicOpaqueBuffer: WebGLBuffer,
    dynamicTranslucentBuffer: WebGLBuffer
  ) {
    this.gl = gl;
    this.canvas = canvas;
    this.nextGen = nextGen;
    this.legacy = legacy;
    this.dynamicOpaqueBuffer = dynamicOpaqueBuffer;
    this.dynamicTranslucentBuffer = dynamicTranslucentBuffer;
  }

  static create(canvas: HTMLCanvasElement): WebGL3DRenderer | null {
    try {
      const contextAttrs: WebGLContextAttributes = {
        alpha: false,
        depth: true,
        stencil: false,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      };

      const gl =
        (canvas.getContext('webgl2', contextAttrs) as WebGL2RenderingContext | null) ||
        (canvas.getContext('webgl', contextAttrs) as WebGLRenderingContext | null) ||
        (canvas.getContext('experimental-webgl', contextAttrs) as WebGLRenderingContext | null);

      if (!gl) return null;

      const dynamicOpaqueBuffer = gl.createBuffer();
      const dynamicTranslucentBuffer = gl.createBuffer();
      if (!dynamicOpaqueBuffer || !dynamicTranslucentBuffer) return null;

      const dynamicOpaqueCapacity = 3 * 1024 * 1024;
      gl.bindBuffer(gl.ARRAY_BUFFER, dynamicOpaqueBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, dynamicOpaqueCapacity, gl.DYNAMIC_DRAW);

      const dynamicTranslucentCapacity = 768 * 1024;
      gl.bindBuffer(gl.ARRAY_BUFFER, dynamicTranslucentBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, dynamicTranslucentCapacity, gl.DYNAMIC_DRAW);

      const gl2 = gl as WebGL2RenderingContext;
      const isFullWebGL2 =
        typeof gl2.createFramebuffer === 'function' &&
        typeof gl2.texImage3D === 'function' &&
        typeof gl2.createVertexArray === 'function' &&
        typeof gl2.TEXTURE_2D_ARRAY === 'number';

      if (isFullWebGL2) {
        const ng = WebGL3DRenderer.initNextGenGL2(gl2);
        if (ng) {
          const renderer = new WebGL3DRenderer(
            gl2,
            canvas,
            ng,
            null,
            dynamicOpaqueBuffer,
            dynamicTranslucentBuffer
          );
          renderer.dynamicOpaqueCapacity = dynamicOpaqueCapacity;
          renderer.dynamicTranslucentCapacity = dynamicTranslucentCapacity;
          debugLog('WebGL2 Next-Gen Switch 2 PBR + HDR Bloom + Shadow Map renderer initialized');
          return renderer;
        }
      }

      const leg = WebGL3DRenderer.initLegacy(gl);
      if (!leg) return null;
      const renderer = new WebGL3DRenderer(
        gl,
        canvas,
        null,
        leg,
        dynamicOpaqueBuffer,
        dynamicTranslucentBuffer
      );
      renderer.dynamicOpaqueCapacity = dynamicOpaqueCapacity;
      renderer.dynamicTranslucentCapacity = dynamicTranslucentCapacity;
      debugLog('WebGL legacy compatibility renderer initialized');
      return renderer;
    } catch (err) {
      debugLog(`WebGL init failed: ${String(err)}`);
      return null;
    }
  }

  private static initNextGenGL2(gl: WebGL2RenderingContext): NextGenGL2Pipeline | null {
    const shadowProg = createProgram(gl, GL3_VS_SHADOW, GL3_FS_SHADOW);
    const skyProg = createProgram(gl, GL3_VS_SKY, GL3_FS_SKY);
    const pbrProg = createProgram(gl, GL3_VS_MAIN, GL3_FS_PBR);
    const transProg = createProgram(gl, GL3_VS_MAIN, GL3_FS_TRANSLUCENT);
    const bloomProg = createProgram(gl, GL3_VS_FULLSCREEN, GL3_FS_BLOOM_BLUR);
    const compProg = createProgram(gl, GL3_VS_FULLSCREEN, GL3_FS_COMPOSITE);
    if (!shadowProg || !skyProg || !pbrProg || !transProg || !bloomProg || !compProg) {
      return null;
    }

    const atlas = getProceduralTextureAtlas();
    const uploadArray = (buf: Uint8Array, renormalize: boolean): WebGLTexture | null => {
      const tex = gl.createTexture();
      if (!tex) return null;
      const mips = extractAtlasLayerMipChain(buf, TILE_COUNT, renormalize);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      for (let level = 0; level < mips.length; level++) {
        const res = TILE_RES >> level;
        gl.texImage3D(
          gl.TEXTURE_2D_ARRAY,
          level,
          gl.RGBA8,
          res,
          res,
          TILE_COUNT,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          mips[level]
        );
      }
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const albedoArrayTex = uploadArray(atlas.data, false);
    const normalArrayTex = uploadArray(atlas.normalData, true);
    const materialArrayTex = uploadArray(atlas.materialData, false);
    const shadowDepthTex = gl.createTexture();
    const shadowFbo = gl.createFramebuffer();
    const emptyVao = gl.createVertexArray();
    if (!albedoArrayTex || !normalArrayTex || !materialArrayTex || !shadowDepthTex || !shadowFbo || !emptyVao) {
      return null;
    }

    gl.bindTexture(gl.TEXTURE_2D, shadowDepthTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      SHADOW_MAP_SIZE,
      SHADOW_MAP_SIZE,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);

    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowDepthTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const floatExt = gl.getExtension('EXT_color_buffer_float');
    const hdrInternalFormat = floatExt ? gl.RGBA16F : gl.RGBA8;
    const hdrType = floatExt ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

    const pbrUniforms: Record<string, WebGLUniformLocation | null> = {
      u_viewProj: gl.getUniformLocation(pbrProg, 'u_viewProj'),
      u_lightViewProj: gl.getUniformLocation(pbrProg, 'u_lightViewProj'),
      u_albedoArray: gl.getUniformLocation(pbrProg, 'u_albedoArray'),
      u_normalArray: gl.getUniformLocation(pbrProg, 'u_normalArray'),
      u_materialArray: gl.getUniformLocation(pbrProg, 'u_materialArray'),
      u_shadowMap: gl.getUniformLocation(pbrProg, 'u_shadowMap'),
      u_cameraPosAndTime: gl.getUniformLocation(pbrProg, 'u_cameraPosAndTime'),
      u_sunDirAndAmbient: gl.getUniformLocation(pbrProg, 'u_sunDirAndAmbient'),
      u_fogColorAndStart: gl.getUniformLocation(pbrProg, 'u_fogColorAndStart'),
      u_fogEndAndFlags: gl.getUniformLocation(pbrProg, 'u_fogEndAndFlags'),
      u_sunColorAndIntensity: gl.getUniformLocation(pbrProg, 'u_sunColorAndIntensity'),
    };
    for (let i = 0; i < 8; i++) {
      pbrUniforms[`plPos${i}`] = gl.getUniformLocation(pbrProg, `u_pointLightPosRad[${i}]`);
      pbrUniforms[`plCol${i}`] = gl.getUniformLocation(pbrProg, `u_pointLightColorInt[${i}]`);
    }

    return {
      shadowProg,
      skyProg,
      pbrProg,
      transProg,
      bloomProg,
      compProg,
      albedoArrayTex,
      normalArrayTex,
      materialArrayTex,
      shadowFbo,
      shadowDepthTex,
      hdrFbo: null,
      hdrColorTex: null,
      hdrDepthRbo: null,
      bloomFbos: null,
      bloomTexs: null,
      fboW: 0,
      fboH: 0,
      hdrInternalFormat,
      hdrType,
      emptyVao,
      pbrUniforms,
      shadowUniforms: {
        u_lightViewProj: gl.getUniformLocation(shadowProg, 'u_lightViewProj'),
        u_isIndoor: gl.getUniformLocation(shadowProg, 'u_isIndoor'),
      },
      skyUniforms: {
        u_invViewProj: gl.getUniformLocation(skyProg, 'u_invViewProj'),
        u_cameraPosAndTime: gl.getUniformLocation(skyProg, 'u_cameraPosAndTime'),
        u_sunDirAndAmbient: gl.getUniformLocation(skyProg, 'u_sunDirAndAmbient'),
        u_fogEndAndFlags: gl.getUniformLocation(skyProg, 'u_fogEndAndFlags'),
      },
      transUniforms: {
        u_viewProj: gl.getUniformLocation(transProg, 'u_viewProj'),
        u_albedoArray: gl.getUniformLocation(transProg, 'u_albedoArray'),
        u_materialArray: gl.getUniformLocation(transProg, 'u_materialArray'),
        u_fogEndAndFlags: gl.getUniformLocation(transProg, 'u_fogEndAndFlags'),
      },
      bloomUniforms: {
        u_srcTex: gl.getUniformLocation(bloomProg, 'u_srcTex'),
        u_blurParams: gl.getUniformLocation(bloomProg, 'u_blurParams'),
      },
      compUniforms: {
        u_hdrTex: gl.getUniformLocation(compProg, 'u_hdrTex'),
        u_bloomTex: gl.getUniformLocation(compProg, 'u_bloomTex'),
        u_fogEndAndFlags: gl.getUniformLocation(compProg, 'u_fogEndAndFlags'),
        u_postParams: gl.getUniformLocation(compProg, 'u_postParams'),
      },
    };
  }

  private static initLegacy(gl: WebGLRenderingContext | WebGL2RenderingContext): LegacyPrograms | null {
    const celProgram = createProgram(gl, LEGACY_VERTEX_SHADER_CEL, LEGACY_FRAGMENT_SHADER_CEL);
    const translucentProgram = createProgram(gl, LEGACY_VERTEX_SHADER_CEL, LEGACY_FRAGMENT_SHADER_TRANSLUCENT);
    const outlineProgram = createProgram(gl, LEGACY_VERTEX_SHADER_OUTLINE, LEGACY_FRAGMENT_SHADER_OUTLINE);
    if (!celProgram || !translucentProgram || !outlineProgram) return null;

    const atlas = getProceduralTextureAtlas();
    const atlasTexture = gl.createTexture();
    if (!atlasTexture) return null;
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, atlas.width, atlas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, atlas.data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return {
      celProgram,
      translucentProgram,
      outlineProgram,
      atlasTexture,
      celLocs: {
        a_position: gl.getAttribLocation(celProgram, 'a_position'),
        a_normal: gl.getAttribLocation(celProgram, 'a_normal'),
        a_uv: gl.getAttribLocation(celProgram, 'a_uv'),
        a_color: gl.getAttribLocation(celProgram, 'a_color'),
        a_texId: gl.getAttribLocation(celProgram, 'a_texId'),
        a_outlineScale: gl.getAttribLocation(celProgram, 'a_outlineScale'),
      },
      celUniforms: {
        u_viewProj: gl.getUniformLocation(celProgram, 'u_viewProj'),
        u_atlas: gl.getUniformLocation(celProgram, 'u_atlas'),
        u_cameraPosAndTime: gl.getUniformLocation(celProgram, 'u_cameraPosAndTime'),
        u_sunDirAndAmbient: gl.getUniformLocation(celProgram, 'u_sunDirAndAmbient'),
        u_fogColorAndStart: gl.getUniformLocation(celProgram, 'u_fogColorAndStart'),
        u_fogEndAndFlags: gl.getUniformLocation(celProgram, 'u_fogEndAndFlags'),
        u_light0PosRad: gl.getUniformLocation(celProgram, 'u_light0PosRad'),
        u_light0ColorInt: gl.getUniformLocation(celProgram, 'u_light0ColorInt'),
        u_light1PosRad: gl.getUniformLocation(celProgram, 'u_light1PosRad'),
        u_light1ColorInt: gl.getUniformLocation(celProgram, 'u_light1ColorInt'),
      },
      transLocs: {
        a_position: gl.getAttribLocation(translucentProgram, 'a_position'),
        a_normal: gl.getAttribLocation(translucentProgram, 'a_normal'),
        a_uv: gl.getAttribLocation(translucentProgram, 'a_uv'),
        a_color: gl.getAttribLocation(translucentProgram, 'a_color'),
        a_texId: gl.getAttribLocation(translucentProgram, 'a_texId'),
        a_outlineScale: gl.getAttribLocation(translucentProgram, 'a_outlineScale'),
      },
      transUniforms: {
        u_viewProj: gl.getUniformLocation(translucentProgram, 'u_viewProj'),
        u_atlas: gl.getUniformLocation(translucentProgram, 'u_atlas'),
        u_fogEndAndFlags: gl.getUniformLocation(translucentProgram, 'u_fogEndAndFlags'),
      },
      outLocs: {
        a_position: gl.getAttribLocation(outlineProgram, 'a_position'),
        a_normal: gl.getAttribLocation(outlineProgram, 'a_normal'),
        a_color: gl.getAttribLocation(outlineProgram, 'a_color'),
        a_outlineScale: gl.getAttribLocation(outlineProgram, 'a_outlineScale'),
      },
      outUniforms: {
        u_viewProj: gl.getUniformLocation(outlineProgram, 'u_viewProj'),
        u_cameraPosAndTime: gl.getUniformLocation(outlineProgram, 'u_cameraPosAndTime'),
        u_fogColorAndStart: gl.getUniformLocation(outlineProgram, 'u_fogColorAndStart'),
        u_fogEndAndFlags: gl.getUniformLocation(outlineProgram, 'u_fogEndAndFlags'),
      },
    };
  }

  private ensureNextGenGL2FBOs(ng: NextGenGL2Pipeline, w: number, h: number): void {
    if (ng.hdrFbo && ng.fboW === w && ng.fboH === h) return;
    const gl = this.gl as WebGL2RenderingContext;

    if (ng.hdrFbo) gl.deleteFramebuffer(ng.hdrFbo);
    if (ng.hdrColorTex) gl.deleteTexture(ng.hdrColorTex);
    if (ng.hdrDepthRbo) gl.deleteRenderbuffer(ng.hdrDepthRbo);
    if (ng.bloomFbos) {
      gl.deleteFramebuffer(ng.bloomFbos[0]);
      gl.deleteFramebuffer(ng.bloomFbos[1]);
    }
    if (ng.bloomTexs) {
      gl.deleteTexture(ng.bloomTexs[0]);
      gl.deleteTexture(ng.bloomTexs[1]);
    }

    const hdrColorTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, hdrColorTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, ng.hdrInternalFormat, w, h, 0, gl.RGBA, ng.hdrType, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const hdrDepthRbo = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, hdrDepthRbo);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);

    const hdrFbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, hdrFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, hdrColorTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, hdrDepthRbo);

    const bw = Math.max(4, w >> 2);
    const bh = Math.max(4, h >> 2);
    const bTex0 = gl.createTexture()!;
    const bTex1 = gl.createTexture()!;
    const bFbo0 = gl.createFramebuffer()!;
    const bFbo1 = gl.createFramebuffer()!;
    for (const [tex, fbo] of [
      [bTex0, bFbo0],
      [bTex1, bFbo1],
    ] as const) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, ng.hdrInternalFormat, bw, bh, 0, gl.RGBA, ng.hdrType, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    ng.hdrFbo = hdrFbo;
    ng.hdrColorTex = hdrColorTex;
    ng.hdrDepthRbo = hdrDepthRbo;
    ng.bloomFbos = [bFbo0, bFbo1];
    ng.bloomTexs = [bTex0, bTex1];
    ng.fboW = w;
    ng.fboH = h;
  }

  private getOrCreateStaticLevelBuffers(state: GameState): StaticLevelGLBuffers {
    const existing = this.staticLevelBuffers.get(state.currentLevelId);
    if (
      existing &&
      existing.mapVersion === state.mapVersion &&
      existing.map === state.map
    ) {
      return existing;
    }

    const gl = this.gl;
    const mesh = getStaticLevelMesh(state.currentLevelId, state.map, state);
    const outlineMesh = this.legacy ? extractOutlineMesh(mesh) : { vertices: new Float32Array(0), vertexCount: 0 };

    const opaqueBuffer = existing?.opaqueBuffer ?? gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, opaqueBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);

    const outlineBuffer = existing?.outlineBuffer ?? gl.createBuffer()!;
    if (this.legacy) {
      gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, outlineMesh.vertices, gl.STATIC_DRAW);
    }

    const entry: StaticLevelGLBuffers = {
      opaqueBuffer,
      opaqueVertexCount: mesh.vertexCount,
      outlineBuffer,
      outlineVertexCount: outlineMesh.vertexCount,
      mapVersion: state.mapVersion,
      map: state.map,
    };
    this.staticLevelBuffers.set(state.currentLevelId, entry);
    return entry;
  }

  private uploadDynamicBuffer(
    mesh: MeshData,
    target: 'opaque' | 'translucent'
  ): { buffer: WebGLBuffer; vertexCount: number } {
    const gl = this.gl;
    const byteLength = mesh.vertices.byteLength;
    if (target === 'opaque') {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicOpaqueBuffer);
      if (byteLength > this.dynamicOpaqueCapacity) {
        this.dynamicOpaqueCapacity = Math.max(byteLength * 2, 65536);
        gl.bufferData(gl.ARRAY_BUFFER, this.dynamicOpaqueCapacity, gl.DYNAMIC_DRAW);
      }
      if (byteLength > 0) {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.vertices);
      }
      return { buffer: this.dynamicOpaqueBuffer, vertexCount: mesh.vertexCount };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicTranslucentBuffer);
    if (byteLength > this.dynamicTranslucentCapacity) {
      this.dynamicTranslucentCapacity = Math.max(byteLength * 2, 32768);
      gl.bufferData(gl.ARRAY_BUFFER, this.dynamicTranslucentCapacity, gl.DYNAMIC_DRAW);
    }
    if (byteLength > 0) {
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.vertices);
    }
    return { buffer: this.dynamicTranslucentBuffer, vertexCount: mesh.vertexCount };
  }

  private bindStandardAttributes(buffer: WebGLBuffer, locs?: Record<string, number>): void {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const p = locs?.a_position ?? 0;
    const n = locs?.a_normal ?? 1;
    const u = locs?.a_uv ?? 2;
    const c = locs?.a_color ?? 3;
    const t = locs?.a_texId ?? 4;
    const o = locs?.a_outlineScale ?? 5;
    if (p >= 0) {
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 3, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 0);
    }
    if (n >= 0) {
      gl.enableVertexAttribArray(n);
      gl.vertexAttribPointer(n, 3, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 12);
    }
    if (u >= 0) {
      gl.enableVertexAttribArray(u);
      gl.vertexAttribPointer(u, 2, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 24);
    }
    if (c >= 0) {
      gl.enableVertexAttribArray(c);
      gl.vertexAttribPointer(c, 4, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 32);
    }
    if (t >= 0) {
      gl.enableVertexAttribArray(t);
      gl.vertexAttribPointer(t, 1, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 48);
    }
    if (o >= 0) {
      gl.enableVertexAttribArray(o);
      gl.vertexAttribPointer(o, 1, gl.FLOAT, false, VERTEX_STRIDE_BYTES, 52);
    }
  }

  render(state: GameState, camera: Camera3D): Mat4 {
    if (this.nextGen) {
      return this.renderNextGenGL2(this.nextGen, state, camera);
    }
    return this.renderLegacy(this.legacy!, state, camera);
  }

  private renderNextGenGL2(ng: NextGenGL2Pipeline, state: GameState, camera: Camera3D): Mat4 {
    const gl = this.gl as WebGL2RenderingContext;
    const w = Math.max(16, this.canvas.width);
    const h = Math.max(16, this.canvas.height);
    this.ensureNextGenGL2FBOs(ng, w, h);

    const aspect = w / h;
    const proj = mat4Perspective(camera.fovY, aspect, camera.near, camera.far);
    const view = mat4LookAt(camera.eye, camera.target, camera.up);
    const viewProj = mat4Multiply(proj, view);
    const invViewProj = mat4Invert(viewProj);

    const isOutside = state.currentLevelId === 'level-outside';
    const sunDir = isOutside
      ? { x: -0.34, y: 0.44, z: -0.83 }
      : { x: 0.32, y: 0.88, z: 0.35 };
    const sLen = Math.hypot(sunDir.x, sunDir.y, sunDir.z);
    sunDir.x /= sLen;
    sunDir.y /= sLen;
    sunDir.z /= sLen;

    const shadowHalf = isOutside ? 175 : 130;
    const sc = {
      x: Math.round(camera.target.x / 2) * 2,
      y: Math.round(camera.target.y / 2) * 2,
      z: Math.round(camera.target.z / 2) * 2,
    };
    const lightView = mat4LookAt(
      { x: sc.x + sunDir.x * 260, y: sc.y + sunDir.y * 260, z: sc.z + sunDir.z * 260 },
      sc,
      { x: 0, y: 1, z: 0 }
    );
    const lightProj = mat4Ortho(-shadowHalf, shadowHalf, -shadowHalf, shadowHalf, 20, 580);
    const lightViewProj = mat4Multiply(lightProj, lightView);

    const staticBuffers = this.getOrCreateStaticLevelBuffers(state);
    const dynamicScene = buildDynamicSceneMeshes(state, camera.distance);
    const dynOpaque = this.uploadDynamicBuffer(dynamicScene.opaque, 'opaque');
    const dynTrans = this.uploadDynamicBuffer(dynamicScene.translucent, 'translucent');
    const fadeBlack = state.worldFadedToBlack ? 1.0 : 0.0;
    const lightCount = Math.min(8, dynamicScene.pointLights.length);

    // Pass 1: 2048x2048 Shadow Map
    gl.bindFramebuffer(gl.FRAMEBUFFER, ng.shadowFbo);
    gl.viewport(0, 0, SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(ng.shadowProg);
    gl.uniformMatrix4fv(ng.shadowUniforms.u_lightViewProj, false, lightViewProj);
    gl.uniform1f(ng.shadowUniforms.u_isIndoor, isOutside ? 0.0 : 1.0);
    if (staticBuffers.opaqueVertexCount > 0) {
      this.bindStandardAttributes(staticBuffers.opaqueBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, staticBuffers.opaqueVertexCount);
    }
    if (dynOpaque.vertexCount > 0) {
      this.bindStandardAttributes(dynOpaque.buffer);
      gl.drawArrays(gl.TRIANGLES, 0, dynOpaque.vertexCount);
    }

    // Pass 2, 3, 4: Sky Dome + PBR Opaque + HDR Translucent into HDR FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, ng.hdrFbo);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.01, 0.015, 0.03, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Pass 2: Sky Dome
    gl.depthMask(false);
    gl.useProgram(ng.skyProg);
    gl.uniformMatrix4fv(ng.skyUniforms.u_invViewProj, false, invViewProj);
    gl.uniform4f(ng.skyUniforms.u_cameraPosAndTime, camera.eye.x, camera.eye.y, camera.eye.z, state.elapsedTime);
    gl.uniform4f(ng.skyUniforms.u_sunDirAndAmbient, sunDir.x, sunDir.y, sunDir.z, isOutside ? 0.14 : 0.22);
    gl.uniform4f(ng.skyUniforms.u_fogEndAndFlags, isOutside ? 490 : 390, lightCount, isOutside ? 0 : 1, fadeBlack);
    gl.bindVertexArray(ng.emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.depthMask(true);

    // Pass 3: PBR Opaque
    gl.useProgram(ng.pbrProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, ng.albedoArrayTex);
    gl.uniform1i(ng.pbrUniforms.u_albedoArray, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, ng.normalArrayTex);
    gl.uniform1i(ng.pbrUniforms.u_normalArray, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, ng.materialArrayTex);
    gl.uniform1i(ng.pbrUniforms.u_materialArray, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, ng.shadowDepthTex);
    gl.uniform1i(ng.pbrUniforms.u_shadowMap, 3);

    gl.uniformMatrix4fv(ng.pbrUniforms.u_viewProj, false, viewProj);
    gl.uniformMatrix4fv(ng.pbrUniforms.u_lightViewProj, false, lightViewProj);
    gl.uniform4f(ng.pbrUniforms.u_cameraPosAndTime, camera.eye.x, camera.eye.y, camera.eye.z, state.elapsedTime);
    gl.uniform4f(ng.pbrUniforms.u_sunDirAndAmbient, sunDir.x, sunDir.y, sunDir.z, isOutside ? 0.14 : 0.22);
    gl.uniform4f(
      ng.pbrUniforms.u_fogColorAndStart,
      isOutside ? 0.028 : 0.022,
      isOutside ? 0.052 : 0.018,
      isOutside ? 0.128 : 0.032,
      isOutside ? 190 : 185
    );
    gl.uniform4f(ng.pbrUniforms.u_fogEndAndFlags, isOutside ? 620 : 410, lightCount, isOutside ? 0 : 1, fadeBlack);
    gl.uniform4f(
      ng.pbrUniforms.u_sunColorAndIntensity,
      isOutside ? 0.62 : 0.88,
      isOutside ? 0.76 : 0.72,
      isOutside ? 1.04 : 0.52,
      isOutside ? 1.85 : 1.50
    );
    for (let i = 0; i < 8; i++) {
      const l = dynamicScene.pointLights[i];
      if (l) {
        gl.uniform4f(ng.pbrUniforms[`plPos${i}`], l.x, l.y, l.z, l.radius);
        gl.uniform4f(ng.pbrUniforms[`plCol${i}`], l.r, l.g, l.b, l.intensity);
      } else {
        gl.uniform4f(ng.pbrUniforms[`plPos${i}`], 0, 0, 0, 0);
        gl.uniform4f(ng.pbrUniforms[`plCol${i}`], 0, 0, 0, 0);
      }
    }

    if (staticBuffers.opaqueVertexCount > 0) {
      this.bindStandardAttributes(staticBuffers.opaqueBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, staticBuffers.opaqueVertexCount);
    }
    if (dynOpaque.vertexCount > 0) {
      this.bindStandardAttributes(dynOpaque.buffer);
      gl.drawArrays(gl.TRIANGLES, 0, dynOpaque.vertexCount);
    }

    // Pass 4: HDR Translucent FX
    if (dynTrans.vertexCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(ng.transProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, ng.albedoArrayTex);
      gl.uniform1i(ng.transUniforms.u_albedoArray, 0);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, ng.materialArrayTex);
      gl.uniform1i(ng.transUniforms.u_materialArray, 2);
      gl.uniformMatrix4fv(ng.transUniforms.u_viewProj, false, viewProj);
      gl.uniform4f(ng.transUniforms.u_fogEndAndFlags, isOutside ? 490 : 390, lightCount, isOutside ? 0 : 1, fadeBlack);
      this.bindStandardAttributes(dynTrans.buffer);
      gl.drawArrays(gl.TRIANGLES, 0, dynTrans.vertexCount);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    // Pass 5: Separable Bloom at 1/4 Res
    const bw = Math.max(4, w >> 2);
    const bh = Math.max(4, h >> 2);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(ng.bloomProg);
    gl.bindVertexArray(ng.emptyVao);

    // 5a. Prefilter hdrColorTex -> bloomFbos[0]
    gl.bindFramebuffer(gl.FRAMEBUFFER, ng.bloomFbos![0]);
    gl.viewport(0, 0, bw, bh);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ng.hdrColorTex);
    gl.uniform1i(ng.bloomUniforms.u_srcTex, 0);
    gl.uniform4f(ng.bloomUniforms.u_blurParams, 0, 0, 1.0, 1.08);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 5b. Horizontal blur bloomTexs[0] -> bloomFbos[1]
    gl.bindFramebuffer(gl.FRAMEBUFFER, ng.bloomFbos![1]);
    gl.bindTexture(gl.TEXTURE_2D, ng.bloomTexs![0]);
    gl.uniform4f(ng.bloomUniforms.u_blurParams, 1.8 / bw, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 5c. Vertical blur bloomTexs[1] -> bloomFbos[0]
    gl.bindFramebuffer(gl.FRAMEBUFFER, ng.bloomFbos![0]);
    gl.bindTexture(gl.TEXTURE_2D, ng.bloomTexs![1]);
    gl.uniform4f(ng.bloomUniforms.u_blurParams, 0, 1.8 / bh, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 6: Final Composite -> Default Swapchain
    const moonScreen = projectWorldToScreen(
      {
        x: camera.eye.x - 0.30 * 500,
        y: camera.eye.y + 0.23 * 500,
        z: camera.eye.z - 0.925 * 500,
      },
      viewProj,
      1,
      1
    );
    const moonUvX = moonScreen.w > 0 ? moonScreen.x : -10;
    const moonUvY = moonScreen.w > 0 ? 1.0 - moonScreen.y : -10;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(ng.compProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ng.hdrColorTex);
    gl.uniform1i(ng.compUniforms.u_hdrTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, ng.bloomTexs![0]);
    gl.uniform1i(ng.compUniforms.u_bloomTex, 1);
    gl.uniform4f(ng.compUniforms.u_fogEndAndFlags, isOutside ? 620 : 410, lightCount, isOutside ? 0 : 1, fadeBlack);
    gl.uniform4f(ng.compUniforms.u_postParams, isOutside ? 0.24 : 0.28, isOutside ? 1.10 : 1.18, moonUvX, moonUvY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    return viewProj;
  }

  private renderLegacy(leg: LegacyPrograms, state: GameState, camera: Camera3D): Mat4 {
    const gl = this.gl;
    const w = Math.max(1, this.canvas.width);
    const h = Math.max(1, this.canvas.height);
    gl.viewport(0, 0, w, h);

    const aspect = w / h;
    const proj = mat4Perspective(camera.fovY, aspect, camera.near, camera.far);
    const view = mat4LookAt(camera.eye, camera.target, camera.up);
    const viewProj = mat4Multiply(proj, view);

    const staticBuffers = this.getOrCreateStaticLevelBuffers(state);
    const dynamicScene = buildDynamicSceneMeshes(state, camera.distance);
    const dynOpaque = this.uploadDynamicBuffer(dynamicScene.opaque, 'opaque');
    const dynTrans = this.uploadDynamicBuffer(dynamicScene.translucent, 'translucent');

    const isOutside = state.currentLevelId === 'level-outside';
    const clearR = isOutside ? 0.09 : 0.08;
    const clearG = isOutside ? 0.15 : 0.07;
    const clearB = isOutside ? 0.28 : 0.11;
    const fogStart = isOutside ? 170.0 : 190.0;
    const fogEnd = isOutside ? 420.0 : 380.0;
    const fadeBlack = state.worldFadedToBlack ? 1.0 : 0.0;
    const l0 = dynamicScene.pointLights[0];
    const l1 = dynamicScene.pointLights[1];

    gl.clearColor(state.worldFadedToBlack ? 0 : clearR, state.worldFadedToBlack ? 0 : clearG, state.worldFadedToBlack ? 0 : clearB, 1);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Pass 1: Opaque
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(leg.celProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, leg.atlasTexture);
    gl.uniform1i(leg.celUniforms.u_atlas, 0);
    gl.uniformMatrix4fv(leg.celUniforms.u_viewProj, false, viewProj);
    gl.uniform4f(leg.celUniforms.u_cameraPosAndTime, camera.eye.x, camera.eye.y, camera.eye.z, state.elapsedTime);
    gl.uniform4f(leg.celUniforms.u_sunDirAndAmbient, 0.42, 0.78, 0.46, isOutside ? 0.04 : 0.12);
    gl.uniform4f(leg.celUniforms.u_fogColorAndStart, clearR, clearG, clearB, fogStart);
    gl.uniform4f(leg.celUniforms.u_fogEndAndFlags, fogEnd, dynamicScene.pointLights.length, isOutside ? 0 : 1, fadeBlack);
    gl.uniform4f(leg.celUniforms.u_light0PosRad, l0?.x ?? 0, l0?.y ?? 0, l0?.z ?? 0, l0?.radius ?? 0);
    gl.uniform4f(leg.celUniforms.u_light0ColorInt, l0?.r ?? 0, l0?.g ?? 0, l0?.b ?? 0, l0?.intensity ?? 0);
    gl.uniform4f(leg.celUniforms.u_light1PosRad, l1?.x ?? 0, l1?.y ?? 0, l1?.z ?? 0, l1?.radius ?? 0);
    gl.uniform4f(leg.celUniforms.u_light1ColorInt, l1?.r ?? 0, l1?.g ?? 0, l1?.b ?? 0, l1?.intensity ?? 0);

    if (staticBuffers.opaqueVertexCount > 0) {
      this.bindStandardAttributes(staticBuffers.opaqueBuffer, leg.celLocs);
      gl.drawArrays(gl.TRIANGLES, 0, staticBuffers.opaqueVertexCount);
    }
    if (dynOpaque.vertexCount > 0) {
      this.bindStandardAttributes(dynOpaque.buffer, leg.celLocs);
      gl.drawArrays(gl.TRIANGLES, 0, dynOpaque.vertexCount);
    }

    // Pass 2: Outline (keeps mockGL test expectation: gl.FRONT culled, 2 draws)
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    gl.cullFace(gl.FRONT);
    gl.useProgram(leg.outlineProgram);
    gl.uniformMatrix4fv(leg.outUniforms.u_viewProj, false, viewProj);
    gl.uniform4f(leg.outUniforms.u_cameraPosAndTime, camera.eye.x, camera.eye.y, camera.eye.z, state.elapsedTime);
    gl.uniform4f(leg.outUniforms.u_fogColorAndStart, clearR, clearG, clearB, fogStart);
    gl.uniform4f(leg.outUniforms.u_fogEndAndFlags, fogEnd, dynamicScene.pointLights.length, isOutside ? 0 : 1, fadeBlack);
    if (staticBuffers.outlineVertexCount > 0) {
      this.bindStandardAttributes(staticBuffers.outlineBuffer, leg.outLocs);
      gl.drawArrays(gl.TRIANGLES, 0, staticBuffers.outlineVertexCount);
    }
    if (dynOpaque.vertexCount > 0) {
      this.bindStandardAttributes(dynOpaque.buffer, leg.outLocs);
      gl.drawArrays(gl.TRIANGLES, 0, dynOpaque.vertexCount);
    }

    // Pass 3: Translucent
    gl.disable(gl.CULL_FACE);
    if (dynTrans.vertexCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(leg.translucentProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, leg.atlasTexture);
      gl.uniform1i(leg.transUniforms.u_atlas, 0);
      gl.uniformMatrix4fv(leg.transUniforms.u_viewProj, false, viewProj);
      gl.uniform4f(leg.transUniforms.u_fogEndAndFlags, fogEnd, dynamicScene.pointLights.length, isOutside ? 0 : 1, fadeBlack);
      this.bindStandardAttributes(dynTrans.buffer, leg.transLocs);
      gl.drawArrays(gl.TRIANGLES, 0, dynTrans.vertexCount);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    return viewProj;
  }
}
