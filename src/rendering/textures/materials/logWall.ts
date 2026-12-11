import { MaterialTileDefinition, periodicFbm, TexId } from '../atlasCore';

export const logWallMaterial: MaterialTileDefinition = {
  id: TexId.LOG_WALL,
  normalStrength: 3.2,
  evalPixel: (_x, _y, u, v) => {
    const logs = 6;
    const logIdx = Math.floor(v * logs);
    const ly = (v * logs) % 1;
    const cy = (ly - 0.5) * 2;
    const cyl = Math.sqrt(Math.max(0, 1 - cy * cy));
    const grain = Math.sin(u * Math.PI * 6 + logIdx * 2.1 + periodicFbm(u, v, 8, 3, 505) * 3.5);
    const isChink = ly < 0.06 || ly > 0.94;
    const h = isChink ? 0.06 : 0.2 + cyl * 0.72 + grain * 0.04;
    const vCol = isChink ? 128 : 178 + cyl * 62 + grain * 10;
    return {
      r: vCol,
      g: vCol * 0.95,
      b: vCol * 0.88,
      h,
      rough: isChink ? 0.88 : 0.62 - cyl * 0.12,
      metal: 0,
      ao: isChink ? 0.44 : 0.68 + cyl * 0.32,
      emissive: 0,
    };
  },
};
