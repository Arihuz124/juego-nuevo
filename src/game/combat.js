import { DRAW_SIZE, DRAW_H, MAGIC_PROJECTILE_DAMAGE, SFX } from './constants';
import { rectsOverlap, getPlayerBox, getEntityBox, getRoomEnemies } from './physics';
import { respawnAtLastCheckpoint } from './state';

export function updateCombat(game, audio) {
  const activeEnemies = getRoomEnemies(game);

  // 1. Actualizar proyectiles blancos lanzados por el jugador con Q
  if (game.playerBullets?.length > 0) {
    const remainingPlayerBullets = [];
    for (const pb of game.playerBullets) {
      pb.x += pb.vx;
      pb.y += pb.vy;

      const pbBox = { x: pb.x, y: pb.y, w: pb.size, h: pb.size };
      let hitEnemy = false;

      for (const enemy of activeEnemies) {
        if (rectsOverlap(pbBox, getEntityBox(enemy))) {
          enemy.hp = Math.max(0, enemy.hp - MAGIC_PROJECTILE_DAMAGE);
          enemy.hitFlash = 10;
          hitEnemy = true;
          break;
        }
      }

      if (hitEnemy) {
        if (getRoomEnemies(game).length === 0) {
          game.bullets = [];
          game.activeBossMusic = null;
        }
        continue;
      }

      if (
        pb.x > -pb.size &&
        pb.x < game.width &&
        pb.y > -pb.size &&
        pb.y < game.height
      ) {
        remainingPlayerBullets.push(pb);
      }
    }
    game.playerBullets = remainingPlayerBullets;
  }

  // 2. Actualizar disparos/patrones de enemigos y jefes activos en la sala actual
  for (const enemy of activeEnemies) {
    if (enemy.active === false) continue;

    if (typeof enemy.onAttackPattern === 'function') {
      enemy.onAttackPattern(enemy, game);
      continue;
    }

    const interval = enemy.shootInterval ?? 70;
    enemy.shootTimer = (enemy.shootTimer || 0) + 1;

    if (enemy.shootTimer >= interval) {
      enemy.shootTimer = 0;
      const bulletSize = enemy.bulletSize ?? 20;
      const startX = enemy.x + enemy.w / 2 - bulletSize / 2;
      const startY = enemy.y + enemy.h / 2 - bulletSize / 2;

      const targetX = game.x + DRAW_SIZE / 2 - bulletSize / 2;
      const targetY = game.y + DRAW_H / 2 - bulletSize / 2;
      const angle = Math.atan2(targetY - startY, targetX - startX);
      const bulletSpeed = enemy.bulletSpeed ?? 5;

      game.bullets.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * bulletSpeed,
        vy: Math.sin(angle) * bulletSpeed,
        size: bulletSize,
        damage: enemy.damage ?? 1,
      });
    }
  }

  // 3. Colisión de proyectiles enemigos contra el jugador
  if (game.bullets.length === 0) return;

  const pBox = getPlayerBox(game);
  const remainingBullets = [];

  for (const b of game.bullets) {
    b.x += b.vx;
    b.y += b.vy;

    const bBox = { x: b.x, y: b.y, w: b.size, h: b.size };

    if (rectsOverlap(pBox, bBox)) {
      game.playerHp -= b.damage ?? 1;
      game.playerHitFlash = 14;
      audio?.playSfx(SFX.playerHurt, { volume: 0.7 });

      if (game.playerHp <= 0) {
        respawnAtLastCheckpoint(game);
        return;
      }
    } else if (
      b.x > -b.size &&
      b.x < game.width &&
      b.y > -b.size &&
      b.y < game.height
    ) {
      remainingBullets.push(b);
    }
  }

  game.bullets = remainingBullets;
}