import { DRAW_SIZE, DRAW_H } from './constants';
import { getLevelData } from './levels';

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

export function getPlayerFootBox(px, py) {
  return {
    x: px + 18,
    y: py + DRAW_H - 22,
    w: DRAW_SIZE - 36,
    h: 18,
  };
}

export function getRoomHitboxMask(game, roomKey = game.room) {
  return game.assets?.hitboxMasks?.[`${game.currentLevel}:${roomKey}`] || null;
}

export function getMaskZoneRect(game, colorName, roomKey = game.room) {
  const mask = getRoomHitboxMask(game, roomKey);
  const z = mask?.zones?.[colorName];
  if (!z) return null;
  return {
    x: Math.round(z.nx * game.width),
    y: Math.round(z.ny * game.height),
    w: Math.max(24, Math.round(z.nw * game.width)),
    h: Math.max(24, Math.round(z.nh * game.height)),
  };
}

export function hitsColorMask(game, px, py, colorName) {
  const mask = getRoomHitboxMask(game);
  if (!mask) return false;

  const targetCode = mask.colorNames.indexOf(colorName) + 1;
  if (targetCode <= 0) return false;

  const foot = getPlayerFootBox(px, py);
  const x0 = Math.max(0, Math.floor((foot.x / game.width) * mask.width));
  const y0 = Math.max(0, Math.floor((foot.y / game.height) * mask.height));
  const x1 = Math.min(mask.width - 1, Math.floor(((foot.x + foot.w) / game.width) * mask.width));
  const y1 = Math.min(mask.height - 1, Math.floor(((foot.y + foot.h) / game.height) * mask.height));

  for (let y = y0; y <= y1; y += 2) {
    const rowOffset = y * mask.width;
    for (let x = x0; x <= x1; x += 2) {
      if (mask.grid[rowOffset + x] === targetCode) {
        return true;
      }
    }
  }
  return false;
}
export function touchesColorMask(game, px, py, colorName, padX = 6, padY = 6) {
  const mask = getRoomHitboxMask(game);
  if (!mask) return false;

  const targetCode = mask.colorNames.indexOf(colorName) + 1;
  if (targetCode <= 0) return false;

  const foot = getPlayerFootBox(px, py);
  const x0 = Math.max(0, Math.floor(((foot.x - padX) / game.width) * mask.width));
  const y0 = Math.max(0, Math.floor(((foot.y - padY) / game.height) * mask.height));
  const x1 = Math.min(mask.width - 1, Math.floor(((foot.x + foot.w + padX) / game.width) * mask.width));
  const y1 = Math.min(mask.height - 1, Math.floor(((foot.y + foot.h + padY) / game.height) * mask.height));

  for (let y = y0; y <= y1; y += 1) {
    const rowOffset = y * mask.width;
    for (let x = x0; x <= x1; x += 1) {
      if (mask.grid[rowOffset + x] === targetCode) {
        return true;
      }
    }
  }
  return false;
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
  if (door.lockedFuture) return false;
  if (door.requiresFlag && !game.flags?.[door.requiresFlag]) return false;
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
  // 1. Siempre bloquear el color 'red' (#ff0000)
  if (hitsColorMask(game, px, py, 'red')) return true;

  // 2. Bloquear cualquier zona de color configurada como `solid: true` en la sala
  const levelData = getLevelData(game.currentLevel);
  const maskZones = levelData.rooms[game.room]?.maskZones || {};
  for (const [colorName, cfg] of Object.entries(maskZones)) {
    if (cfg.solid && hitsColorMask(game, px, py, colorName)) {
      return true;
    }
  }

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