import { getRoomNpcs } from './physics';

export function updateNpcs(game) {
  const roomNpcs = getRoomNpcs(game);
  for (const npc of roomNpcs) {
    if (typeof npc.onUpdate === 'function') {
      npc.onUpdate(npc, game);
    }
  }
}