import { DAMAGED_WIRE_HAZARD } from '../../../world/tilemap';
import { getTerrainHeight } from '../../math3d';
import { TexId } from '../../textures3d';
import { MeshBuilder, rgb } from '../meshBuilder';

export function addElectricCarAndCable3D(mb: MeshBuilder, ts: number): void {
  const carX = 18.5 * ts; // 296
  const carZ = 22 * ts; // 352
  const baseY = getTerrainHeight(carX, carZ, 'level-outside');

  // Palette: Nordic glacial teal-blue metallic EV + matte obsidian cladding + brushed alloy
  const bodyMain = rgb(36, 134, 158);
  const bodyHighlight = rgb(52, 156, 180);
  const bodyDark = rgb(22, 88, 108);
  const cladding = rgb(26, 32, 42);
  const rubber = rgb(22, 24, 30);
  const alloy = rgb(218, 226, 238);
  const alloyDark = rgb(58, 66, 80);
  const glass = rgb(30, 54, 82);
  const pillar = rgb(20, 26, 36);
  const snow = rgb(244, 250, 255);
  const headlightGlow = rgb(255, 250, 214);
  const taillightGlow = rgb(244, 36, 48);
  const amberGlow = rgb(255, 178, 48);
  const chargeGlow = rgb(64, 240, 176);
  const plateWhite = rgb(238, 242, 248);
  const plateBlue = rgb(38, 86, 178);

  // Ground contact shadow under EV
  mb.addShadowDisc(carX, baseY, carZ, 24.5, 13.5, 0.38);

  // 1. Four Wheels: Beveled Rubber Tires + Recessed Brake Rotors + Multi-Spoke Brushed Alloy Rims
  for (const [wx, wz] of [
    [-14, -9.8],
    [14, -9.8],
    [-14, 9.8],
    [14, 9.8],
  ] as const) {
    const cx = carX + wx;
    const cy = baseY + 3.6;
    const cz = carZ + wz;
    const side = wz < 0 ? -1 : 1;

    // Rubber tire torus
    mb.addTorus(cx, cy, cz, 2.65, 1.15, 12, 6, 'z', rubber, TexId.SOLID, 0.28);
    // Dark inner brake rotor / wheel well backing
    mb.addSegmentCylinder(
      [cx, cy, cz - side * 0.4],
      [cx, cy, cz + side * 0.35],
      1.95,
      1.95,
      10,
      alloyDark,
      TexId.METAL_BRUSHED,
      0
    );
    // Brushed alloy outer rim lip
    mb.addTorus(cx, cy, cz + side * 0.55, 1.85, 0.24, 10, 4, 'z', alloy, TexId.METAL_BRUSHED, 0);
    // Center alloy hubcap
    mb.addSegmentCylinder(
      [cx, cy, cz + side * 0.2],
      [cx, cy, cz + side * 0.85],
      0.55,
      0.48,
      8,
      alloy,
      TexId.METAL_BRUSHED,
      0
    );
    // 5-spoke brushed alloy star
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2 + 0.25;
      const sx = Math.cos(ang);
      const sy = Math.sin(ang);
      mb.addSegmentCylinder(
        [cx + sx * 0.42, cy + sy * 0.42, cz + side * 0.58],
        [cx + sx * 1.78, cy + sy * 1.78, cz + side * 0.55],
        0.22,
        0.16,
        5,
        alloy,
        TexId.METAL_BRUSHED,
        0,
        false,
        false
      );
    }
  }

  // 2. Lower Chassis, Rocker Panels, Front Splitter & Rear Diffuser
  mb.addBeveledBox(carX, baseY + 1.8, carZ, 45.2, 2.2, 20.0, 0.6, cladding, TexId.SOLID, 0.26);
  // Front lower aero splitter (West, -X)
  mb.addBeveledBox(carX - 22.8, baseY + 1.7, carZ, 2.2, 1.2, 19.2, 0.35, cladding, TexId.SOLID, 0.24);
  // Rear lower diffuser (East, +X) with vertical aero fins
  mb.addBeveledBox(carX + 22.6, baseY + 1.8, carZ, 2.0, 1.8, 19.2, 0.35, cladding, TexId.SOLID, 0.24);
  for (const fz of [-5.2, -1.8, 1.8, 5.2]) {
    mb.addBox(carX + 23.4, baseY + 1.9, carZ + fz, 0.6, 1.4, 0.45, alloyDark, TexId.METAL_BRUSHED, 0);
  }

  // 3. Sculpted Metallic Body, Tapered Hood, Wheel Arch Flares & Door Accents
  // Main lower-to-beltline sculpted body
  mb.addBeveledBox(carX + 0.5, baseY + 3.6, carZ, 43.8, 5.1, 20.6, 1.2, bodyMain, TexId.METAL_BRUSHED, 0.28);
  // Sculpted tapered front nose & hood sloping down toward West (-X)
  mb.addOrientedBox(carX - 15.8, baseY + 7.9, carZ, 13.8, 1.7, 18.6, 0, 0.14, bodyHighlight, TexId.METAL_BRUSHED, 0.26);
  // Center hood power-dome crease
  mb.addOrientedBox(carX - 15.4, baseY + 8.7, carZ, 11.2, 0.45, 9.6, 0, 0.14, bodyMain, TexId.METAL_BRUSHED, 0);
  // Front nose vertical fascia cap
  mb.addBeveledBox(carX - 22.2, baseY + 3.4, carZ, 2.2, 4.4, 19.4, 0.6, bodyMain, TexId.METAL_BRUSHED, 0.26);
  // Rear tailgate upper deck & subtle lip spoiler
  mb.addBeveledBox(carX + 19.4, baseY + 8.2, carZ, 6.2, 1.4, 18.4, 0.5, bodyHighlight, TexId.METAL_BRUSHED, 0.26);
  mb.addBox(carX + 22.0, baseY + 9.4, carZ, 1.4, 0.55, 17.6, cladding, TexId.SOLID, 0);

  // Beveled wheel arch fender flares (4 arches)
  for (const wx of [-14, 14] as const) {
    for (const side of [-1, 1] as const) {
      const fz = carZ + side * 10.25;
      mb.addBox(carX + wx, baseY + 7.1, fz, 5.2, 1.1, 0.9, cladding, TexId.SOLID, 0.24);
      mb.addOrientedBox(carX + wx - 3.2, baseY + 6.1, fz, 3.0, 0.95, 0.85, 0, 0.72, cladding, TexId.SOLID, 0);
      mb.addOrientedBox(carX + wx + 3.2, baseY + 6.1, fz, 3.0, 0.95, 0.85, 0, -0.72, cladding, TexId.SOLID, 0);
    }
  }

  // Side shoulder character crease & flush brushed-alloy EV door handles
  for (const side of [-1, 1] as const) {
    const sz = carZ + side * 10.35;
    mb.addBox(carX, baseY + 7.2, sz, 21.0, 0.55, 0.25, bodyDark, TexId.METAL_BRUSHED, 0);
    mb.addBox(carX - 3.5, baseY + 7.6, sz + side * 0.08, 2.2, 0.42, 0.22, alloy, TexId.METAL_BRUSHED, 0);
    mb.addBox(carX + 6.8, baseY + 7.6, sz + side * 0.08, 2.2, 0.42, 0.22, alloy, TexId.METAL_BRUSHED, 0);
  }

  // 4. Sculpted Cabin Greenhouse, Tinted Glass, Pillars, Roof & Snow Drift
  // Core tinted glasshouse
  mb.addBeveledBox(carX + 1.2, baseY + 8.5, carZ, 23.2, 5.0, 17.4, 1.3, glass, TexId.ICE_CRYSTAL, 0.24);
  // Sloped front windshield (raked back toward +X)
  mb.addOrientedBox(carX - 10.2, baseY + 11.1, carZ, 6.8, 0.85, 16.4, 0, 0.62, glass, TexId.ICE_CRYSTAL, 0.24);
  // Sloped rear fastback glass (raked toward -X)
  mb.addOrientedBox(carX + 13.6, baseY + 11.1, carZ, 6.2, 0.85, 16.2, 0, -0.58, glass, TexId.ICE_CRYSTAL, 0.24);

  // Dark A-pillars, B-pillars, C-pillars framing the greenhouse
  for (const side of [-1, 1] as const) {
    const pz = carZ + side * 8.45;
    // A-pillar
    mb.addOrientedBox(carX - 9.8, baseY + 11.2, pz, 6.6, 0.75, 0.65, 0, 0.62, pillar, TexId.SOLID, 0);
    // B-pillar (vertical center divider)
    mb.addBox(carX + 1.0, baseY + 8.7, pz + side * 0.28, 1.2, 4.7, 0.4, pillar, TexId.SOLID, 0);
    // C-pillar
    mb.addOrientedBox(carX + 13.0, baseY + 11.2, pz, 5.8, 0.95, 0.7, 0, -0.58, bodyMain, TexId.METAL_BRUSHED, 0);
  }

  // Sleek metallic roof cap + dark panoramic glass inset + brushed roof rails
  mb.addBeveledBox(carX + 1.5, baseY + 13.3, carZ, 19.6, 1.2, 15.6, 0.45, bodyHighlight, TexId.METAL_BRUSHED, 0.26);
  mb.addBox(carX + 1.2, baseY + 14.3, carZ, 13.5, 0.25, 11.4, glass, TexId.ICE_CRYSTAL, 0);
  for (const side of [-1, 1] as const) {
    mb.addBox(carX + 1.5, baseY + 14.3, carZ + side * 6.8, 17.0, 0.45, 0.5, alloy, TexId.METAL_BRUSHED, 0);
  }

  // Snow drifts resting on roof and front hood
  mb.addBeveledBox(carX + 1.8, baseY + 14.4, carZ, 15.8, 1.15, 12.6, 0.45, snow, TexId.SNOW, 0.24);
  mb.addOrientedBox(carX - 15.2, baseY + 9.0, carZ, 8.8, 0.7, 13.2, 0, 0.14, snow, TexId.SNOW, 0);

  // 5. Aerodynamic Side Mirrors (with stalks & amber turn indicators)
  for (const side of [-1, 1] as const) {
    mb.addSegmentCylinder(
      [carX - 8.2, baseY + 8.7, carZ + side * 9.3],
      [carX - 8.6, baseY + 9.2, carZ + side * 10.6],
      0.32,
      0.26,
      6,
      cladding,
      TexId.SOLID,
      0
    );
    mb.addBeveledBox(carX - 8.6, baseY + 8.9, carZ + side * 11.1, 2.0, 1.25, 2.2, 0.35, bodyMain, TexId.METAL_BRUSHED, 0.24);
    mb.addBox(carX - 9.6, baseY + 9.35, carZ + side * 11.1, 0.25, 0.3, 1.5, amberGlow, TexId.EMISSIVE_GLOW, 0);
  }

  // 6. Recessed Glowing LED Headlights, Crimson Taillights & License Plates
  // Front recessed dark sensor fascia
  mb.addBox(carX - 23.2, baseY + 4.4, carZ, 0.4, 2.2, 16.8, cladding, TexId.SOLID, 0);
  // Full-width thin LED DRL bar + bright Nordic headlight pods
  mb.addBox(carX - 23.35, baseY + 5.9, carZ, 0.45, 0.55, 16.4, headlightGlow, TexId.EMISSIVE_GLOW, 0);
  for (const side of [-1, 1] as const) {
    mb.addBox(carX - 23.4, baseY + 5.5, carZ + side * 6.8, 0.55, 1.35, 3.4, headlightGlow, TexId.EMISSIVE_GLOW, 0);
  }
  // Front license plate
  mb.addBox(carX - 23.45, baseY + 3.1, carZ, 0.3, 1.25, 5.0, plateWhite, TexId.SOLID, 0);
  mb.addBox(carX - 23.5, baseY + 3.1, carZ - 2.1, 0.32, 1.25, 0.8, plateBlue, TexId.SOLID, 0);

  // Rear recessed dark taillight housing + full-width crimson LED bar + corner brake pods
  mb.addBox(carX + 22.8, baseY + 5.6, carZ, 0.45, 1.9, 17.6, cladding, TexId.SOLID, 0);
  mb.addBox(carX + 23.0, baseY + 6.2, carZ, 0.5, 0.65, 16.8, taillightGlow, TexId.EMISSIVE_GLOW, 0);
  for (const side of [-1, 1] as const) {
    mb.addBox(carX + 23.05, baseY + 5.7, carZ + side * 7.0, 0.55, 1.5, 3.2, taillightGlow, TexId.EMISSIVE_GLOW, 0);
  }
  // Rear license plate
  mb.addBox(carX + 23.1, baseY + 3.7, carZ, 0.3, 1.25, 5.0, plateWhite, TexId.SOLID, 0);
  mb.addBox(carX + 23.15, baseY + 3.7, carZ + 2.1, 0.32, 1.25, 0.8, plateBlue, TexId.SOLID, 0);

  // 7. Open Charge Port (Front-South Fender) & Smooth Curved Charging Cable
  const portX = carX - 22.0; // 274
  const portY = baseY + 5.4;
  const portZ = carZ + 6.0; // 358
  // Recessed charge socket & glowing status ring
  mb.addBox(portX - 1.1, portY - 0.8, portZ, 0.6, 1.6, 1.8, cladding, TexId.SOLID, 0);
  mb.addBox(portX - 1.35, portY - 0.55, portZ, 0.25, 1.1, 1.3, chargeGlow, TexId.EMISSIVE_GLOW, 0);
  // Open hinged charge port flap
  mb.addOrientedBox(portX - 1.7, portY + 0.9, portZ + 0.8, 1.6, 1.5, 0.22, 0.55, 0, bodyHighlight, TexId.METAL_BRUSHED, 0);
  // Charging plug handle inserted into socket
  mb.addSegmentCylinder(
    [portX - 1.3, portY, portZ],
    [portX - 3.0, portY - 0.6, portZ],
    0.58,
    0.46,
    6,
    cladding,
    TexId.SOLID,
    0.22
  );

  // Smooth curved charging cable running along row 22 (z = 358) from Wallbox (x = 128) to Car port (x = 274)
  const cablePts: [number, number, number][] = [];
  const startX = 128;
  const endX = portX - 3.0; // 271
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t;
    // Gentle organic S-curve along z = 358, staying centered at the hazard
    const zWave = Math.sin(t * Math.PI * 3) * 0.9 * Math.sin(t * Math.PI);
    const z = 358 + zWave;
    const groundY = getTerrainHeight(x, z, 'level-outside') + 0.55;
    // Smoothly lift up into the charge port on the final 2 segments
    const liftT = Math.max(0, (t - 0.86) / 0.14);
    const y = groundY + (portY - 0.6 - groundY) * (liftT * liftT);
    cablePts.push([x, y, z]);
  }
  for (let i = 0; i < cablePts.length - 1; i++) {
    mb.addSegmentCylinder(
      cablePts[i],
      cablePts[i + 1],
      0.58,
      0.58,
      6,
      cladding,
      TexId.SOLID,
      0.22,
      i === 0,
      i === cablePts.length - 2
    );
  }

  // Exposed frayed copper core at exact DAMAGED_WIRE_HAZARD coordinates
  const hx = DAMAGED_WIRE_HAZARD.x + DAMAGED_WIRE_HAZARD.width * 0.5;
  const hz = DAMAGED_WIRE_HAZARD.y + DAMAGED_WIRE_HAZARD.height * 0.5;
  const hy = getTerrainHeight(hx, hz, 'level-outside');
  const copper = rgb(242, 138, 42);
  const sparkGlow = rgb(156, 236, 255);
  // Torn insulation cuffs flanking the damage
  mb.addSegmentCylinder([hx - 4.4, hy + 0.7, hz], [hx - 2.6, hy + 0.75, hz], 0.72, 0.82, 6, cladding, TexId.SOLID, 0.22);
  mb.addSegmentCylinder([hx + 2.6, hy + 0.75, hz], [hx + 4.4, hy + 0.7, hz], 0.82, 0.72, 6, cladding, TexId.SOLID, 0.22);
  // Exposed twisted copper core
  mb.addBeveledBox(hx, hy + 0.35, hz, 5.4, 1.35, 2.2, 0.35, copper, TexId.METAL_BRUSHED, 0.24);
  // Tiny electric spark accents (outline 0)
  mb.addOrientedBox(hx - 1.2, hy + 1.85, hz + 0.5, 1.4, 0.32, 0.32, 0.4, 0.5, sparkGlow, TexId.EMISSIVE_GLOW, 0);
  mb.addOrientedBox(hx + 1.1, hy + 1.95, hz - 0.4, 1.3, 0.3, 0.3, -0.5, -0.45, sparkGlow, TexId.EMISSIVE_GLOW, 0);
}
