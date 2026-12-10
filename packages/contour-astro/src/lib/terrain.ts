// The terrain lines used by the pages: generated once per build from the design system's
// terrain generator (packages/contour/assets/Patterns/terrain.ts).
import { generateTerrain, PRESETS } from '@tristanrw/contour/assets/Patterns/terrain.ts';

export { PRESETS, terrainSvg } from '@tristanrw/contour/assets/Patterns/terrain.ts';
export type { Contour } from '@tristanrw/contour/assets/Patterns/terrain.ts';

export const HERO_TERRAIN = generateTerrain(PRESETS.hero);
export const PLATE_TERRAIN = generateTerrain(PRESETS['plate-1']);
