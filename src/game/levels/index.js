import { LEVEL_1 } from './level1';

export const LEVELS = {
  level1: LEVEL_1,
  // Aquí registrarás futuros niveles:
  // level2: LEVEL_2,
  // level3: LEVEL_3,
};

export const DEFAULT_LEVEL_ID = 'level1';

export function getLevelData(levelId = DEFAULT_LEVEL_ID) {
  return LEVELS[levelId] || LEVELS[DEFAULT_LEVEL_ID];
}