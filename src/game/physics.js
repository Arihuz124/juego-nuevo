import { DRAW_SIZE, DRAW_H } from './constants';

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function getPlayerBox(game, px = game.x, py = game.y) {
  return {
    x: px + 14,
    y: py + 16,
    w: DRAW_SIZE - 28,
    h: DRAW_H - 22,
  };
}

export function getEntityBox(entity) {
  if (entity.hitbox) {
    return {
      x: entity.x + (entity.hitbox.offsetX || 0),
      y: entity.y + (entity.hitbox.offsetY || 0),
      w: entity.hitbox.w ?? entity.w,
      h: entity.hitbox.h ?? entity.h,
    };
  }
  return {
    x: entity.x,
    y: entity.y,
    w: entity.w,
    h: entity.h,
  };
}

export function getNpcBox(npc) {
  if (npc.hitbox) return getEntityBox(npc);
  return {
    x: npc.x + 14,
    y: npc.y + 16,
    w: npc.w - 28,
    h: npc.h - 22,
  };
}

export function getRoomEnemies(game) {
  return (game.enemies || []).filter((e) => e.room === game.room && e.hp > 0);
}

export function getRoomNpcs(game) {
  return (game.npcs || []).filter((n) => n.room === game.room);
}

export function getRoomObjects(game) {
  return (game.objects || []).filter((o) => o.room === game.room);
}

export function isDoorUnlocked(game, door) {
  if (door.lockedFuture) {
    return false;
  }
  if (door.requiresFlag && !game.flags?.[door.requiresFlag]) {
    return false;
  }
  return true;
}

export function isNear(a, b, margin = 36) {
  return rectsOverlap(a, {
    x: b.x - margin,
    y: b.y - margin,
    w: b.w + margin * 2,
    h: b.h + margin * 2,
  });
}

export function hitsRoomObstacle(game, px, py) {
  const pBox = getPlayerBox(game, px, py);

  for (const enemy of getRoomEnemies(game)) {
    if (rectsOverlap(pBox, getEntityBox(enemy))) return true;
  }

  for (const obj of getRoomObjects(game)) {
    if (obj.solid && rectsOverlap(pBox, getEntityBox(obj))) return true;
  }

  for (const npc of getRoomNpcs(game)) {
    if (npc.solid !== false && rectsOverlap(pBox, getNpcBox(npc))) return true;
  }

  return false;
}

export function getSwordHitbox(game) {
  const p = getPlayerBox(game);
  const reach = 36;
  if (game.lastCardinal === 'up') {
    return { x: p.x - 6, y: p.y - reach, w: p.w + 12, h: reach };
  }
  if (game.lastCardinal === 'down') {
    return { x: p.x - 6, y: p.y + p.h, w: p.w + 12, h: reach };
  }
  if (game.lastCardinal === 'left') {
    return { x: p.x - reach, y: p.y - 4, w: reach, h: p.h + 8 };
  }
  return { x: p.x + p.w, y: p.y - 4, w: reach, h: p.h + 8 };
}