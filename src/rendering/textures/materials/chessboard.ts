import { MaterialTileDefinition, TexId } from '../atlasCore';

export const chessboardMaterial: MaterialTileDefinition = {
  id: TexId.CHESSBOARD,
  normalStrength: 1.4,
  evalPixel: (_x, _y, u, v) => {
    const cx = Math.floor(u * 8);
    const cy = Math.floor(v * 8);
    const tx = (u * 8) % 1;
    const ty = (v * 8) % 1;
    const isLight = (cx + cy) % 2 === 0;
    const seam = tx < 0.04 || ty < 0.04;
    const grain = Math.sin(u * 64 + cy) * 5;
    if (isLight) {
      return {
        r: 244 + grain,
        g: 232 + grain,
        b: 204 + grain,
        h: seam ? 0.35 : 0.5,
        rough: 0.26,
        metal: 0,
        ao: seam ? 0.75 : 0.96,
        emissive: 0,
      };
    }
    return {
      r: 86 + grain,
      g: 50 + grain,
      b: 30 + grain,
      h: seam ? 0.35 : 0.48,
      rough: 0.26,
      metal: 0,
      ao: seam ? 0.75 : 0.96,
      emissive: 0,
    };
  },
};
