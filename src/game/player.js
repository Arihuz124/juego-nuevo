import {
  DRAW_SIZE,
  DRAW_H,
  SPEED,
  WALK_ANIMS,
  ATTACK_ANIMS,
  SPECIAL_ANIMS,
  MAX_PLAYER_HP,
  HEAL_HOLD_FRAMES,
  
  SFX,
} from './constants';
import { getLevelData } from './levels';
import {
  rectsOverlap,
  hitsRoomObstacle,
  getSwordHitbox,
  getEntityBox,
  getRoomEnemies,
  getPlayerBox,
  touchesColorMask,
  isDoorUnlocked,
  hitsColorMask,
} from './physics';
import { saveCheckpoint, startAutoWalk, startActionAnim, enterRoomAtMaskZone } from './state';
import { openDialogue } from './interactions';


export function updatePlayer(game, audio) {
  if (game.attackCooldown > 0) game.attackCooldown -= 1;
  if (game.magicCooldown > 0) game.magicCooldown -= 1;

  if (game.actionAnim?.active) {
    const anim = game.actionAnim;
    anim.timer += 1;
    if (anim.timer >= anim.frameDuration) {
      anim.timer = 0;
      if (anim.frameIndex < anim.frames.length - 1) {
        anim.frameIndex += 1;
      } else if (anim.holdLastFrame > 0) {
        anim.holdLastFrame -= 1;
      } else {
        anim.active = false;
        const cb = anim.onComplete;
        anim.onComplete = null;
        if (typeof cb === 'function') cb(game);
      }
    }
    if (anim.lockMovement) return;
  }

  if (game.qIsHeld) {
    if (game.playerMana > 0 && game.playerHp < MAX_PLAYER_HP) {
      game.qHoldFrames += 1;
      if (game.qHoldFrames >= HEAL_HOLD_FRAMES) {
        game.playerMana -= 1;
        game.playerHp = Math.min(MAX_PLAYER_HP, game.playerHp + 2);
        game.qHoldFrames = 0;
        game.qDidHeal = true;
        audio?.playSfx(SFX.heal, { volume: 0.7 });

        if (SPECIAL_ANIMS.heal) {
          startActionAnim(game, {
            frames: SPECIAL_ANIMS.heal,
            frameDuration: 5,
            lockMovement: false,
          });
        }
      }
    } else {
      game.qHoldFrames = 0;
    }
  }

  if (game.isAttacking) {
    const frames = ATTACK_ANIMS[game.lastCardinal] || ATTACK_ANIMS.down;
    game.attackTimer += 1;

    if (!game.attackHasHit) {
      const swordBox = getSwordHitbox(game);
      for (const enemy of getRoomEnemies(game)) {
        if (rectsOverlap(swordBox, getEntityBox(enemy))) {
          game.attackHasHit = true;
          enemy.hp = Math.max(0, enemy.hp - 1);
          enemy.hitFlash = 10;
          break;
        }
      }

      if (game.attackHasHit && getRoomEnemies(game).length === 0) {
        game.bullets = [];
        game.activeBossMusic = null;
      }
    }

    if (game.attackTimer >= 5) {
      game.attackTimer = 0;
      game.attackFrame += 1;
      if (game.attackFrame >= frames.length) {
        game.isAttacking = false;
        game.attackFrame = 0;
      }
    }
  }

  let dx = 0;
  let dy = 0;

  if (game.autoWalk?.active) {
    dx = game.autoWalk.dx;
    dy = game.autoWalk.dy;
    game.autoWalk.frames -= 1;
    if (game.autoWalk.frames <= 0) {
      game.autoWalk.active = false;
    }
  } else {
    if (game.keys['arrowup'] || game.keys['w']) dy -= 1;
    if (game.keys['arrowdown'] || game.keys['s']) dy += 1;
    if (game.keys['arrowleft'] || game.keys['a']) dx -= 1;
    if (game.keys['arrowright'] || game.keys['d']) dx += 1;
  }

  game.isMoving = dx !== 0 || dy !== 0;

  if (game.isMoving && !game.isAttacking) {
    const key = `${dx},${dy}`;
    if (WALK_ANIMS[key]) {
      game.dirKey = key;
    }

    if (dy < 0) game.lastCardinal = 'up';
    else if (dy > 0) game.lastCardinal = 'down';
    else if (dx < 0) game.lastCardinal = 'left';
    else if (dx > 0) game.lastCardinal = 'right';

    const len = Math.hypot(dx, dy);
    const vx = (dx / len) * SPEED;
    const vy = (dy / len) * SPEED;

    const prevX = game.x;
    game.x += vx;
    if (hitsRoomObstacle(game, game.x, game.y)) {
      game.x = prevX;
    }

    const prevY = game.y;
    game.y += vy;
    if (hitsRoomObstacle(game, game.x, game.y)) {
      game.y = prevY;
    }

    game.animTimer += 1;
    if (game.animTimer >= 8) {
      game.animTimer = 0;
      game.animIndex = (game.animIndex + 1) % 3;
      if (game.animIndex !== 1) {
        audio?.playSfx(SFX.step, { volume: 0.3, pitchRange: 0.12 });
      }
    }
  } else if (!game.isAttacking) {
    game.animIndex = 1;
    game.animTimer = 0;
  }

  const maxPosX = game.width - DRAW_SIZE;
  const maxPosY = game.height - DRAW_H;

  if (game.x < 0) game.x = 0;
  if (game.x > maxPosX) game.x = maxPosX;
  if (game.y < 0) game.y = 0;
  if (game.y > maxPosY) game.y = maxPosY;

  if (game.autoWalk?.active) return;

  const levelData = getLevelData(game.currentLevel);
  const pBox = getPlayerBox(game);

  // 1. Entrada o salida de casa (cuadro negro)
  const housePortal = levelData.getHousePortal(game.room, game.width, game.height);
  if (housePortal && rectsOverlap(pBox, housePortal)) {
    const targetRoom = housePortal.targetRoom;
    const targetData = levelData.rooms[targetRoom];

    if (housePortal.type === 'enter' && targetData?.entrySpawn) {
      enterRoomAtMaskZone(game, targetRoom, targetData.entrySpawn);
      return;
    }

    game.room = targetRoom;
    game.bullets = [];
    game.playerBullets = [];
    game.activeBossMusic = null;

    const destPortal = levelData.getHousePortal(targetRoom, game.width, game.height);
    if (housePortal.type === 'enter' && destPortal) {
      game.x = Math.round(destPortal.x + destPortal.w / 2 - DRAW_SIZE / 2);
      game.y = destPortal.y - DRAW_H - 12;
      startAutoWalk(game, 0, -1, 14);
    } else if (housePortal.type === 'exit' && destPortal) {
      game.x = Math.round(destPortal.x + destPortal.w / 2 - DRAW_SIZE / 2);
      game.y = destPortal.y + destPortal.h + 12;
      startAutoWalk(game, 0, 1, 14);
    }
    return;
  }

  // 1.5 Zonas de máscara automáticas al pisar (trigger: 'step', ej. escaleras)
  const maskZones = levelData.rooms[game.room]?.maskZones || {};
  for (const [colorName, cfg] of Object.entries(maskZones)) {
    
    if (cfg.trigger === 'step' && touchesColorMask(game, game.x, game.y, colorName)) {
      if (cfg.requiresFlag && !game.flags?.[cfg.requiresFlag]) {
        game.x -= dx * 10;
        game.y -= dy * 10;
        openDialogue(game, {
          lines: [cfg.lockedMessage || 'Este paso está bloqueado.'],
        });
        return;
      }
      if (cfg.targetRoom) {
        game.visitedRooms[cfg.targetRoom] = true;
        enterRoomAtMaskZone(game, cfg.targetRoom, {
          spawnColor: cfg.spawnColor,
          spawnSide: cfg.spawnSide,
          walkDir: cfg.walkDir || [0, 1],
          saveReturnPoint: Boolean(cfg.saveReturnPoint),
        });
        return;
      }
    }
  }

  // 2. Puertas entre cuartos exteriores del nivel
  const doors = levelData.getRoomDoors(game.room, game.width, game.height);
  for (const door of doors) {
    if (rectsOverlap(pBox, door) && isDoorUnlocked(game, door)) {
      game.room = door.targetRoom;
      game.bullets = [];
      game.playerBullets = [];
      game.activeBossMusic = null;
      game.visitedRooms[door.targetRoom] = true;
      if (door.connectorId) {
        game.visitedConnectors[door.connectorId] = true;
      }

      if (door.side === 'right') {
        game.x = 34;
        game.y = Math.round(game.height / 2 - DRAW_H / 2);
      } else if (door.side === 'left') {
        game.x = maxPosX - 34;
        game.y = Math.round(game.height / 2 - DRAW_H / 2);
      } else if (door.side === 'top') {
        game.x = Math.round(game.width / 2 - DRAW_SIZE / 2);
        game.y = maxPosY - 34;
      } else if (door.side === 'bottom') {
        game.x = Math.round(game.width / 2 - DRAW_SIZE / 2);
        game.y = 34;
      }

      if (door.targetRoom === levelData.checkpointRoom) {
        saveCheckpoint(game);
      }

      startAutoWalk(game, door.walkDir[0], door.walkDir[1], 14);
      return;
    }
  }
}