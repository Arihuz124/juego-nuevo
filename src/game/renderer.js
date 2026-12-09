import {
  DRAW_SIZE,
  DRAW_H,
  MAX_PLAYER_HEARTS,
  MAX_PLAYER_MANA,
  ATTACK_COOLDOWN_FRAMES,
  MAGIC_COOLDOWN_FRAMES,
  HEAL_HOLD_FRAMES,
  COLS,
  ROWS,
  WALK_ANIMS,
  ATTACK_ANIMS,
  getMenuButtons,
} from './constants';
import { getLevelData } from './levels';
import { readSavedGame } from './state';
import { isDoorUnlocked, getRoomEnemies, getRoomObjects, getRoomNpcs } from './physics';

function drawPixelHeart(ctx, x, y, filled) {
  const pattern = [
    '01100110',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00011000',
  ];
  const pixelSize = 3;

  ctx.fillStyle = '#111111';
  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      if (pattern[r][c] === '1') {
        ctx.fillRect(
          x + c * pixelSize - 1,
          y + r * pixelSize - 1,
          pixelSize + 2,
          pixelSize + 2
        );
      }
    }
  }

  ctx.fillStyle = filled ? '#ff2e4c' : '#3a3a3a';
  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      if (pattern[r][c] === '1') {
        ctx.fillRect(x + c * pixelSize, y + r * pixelSize, pixelSize, pixelSize);
      }
    }
  }

  if (filled) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 2 * pixelSize, y + 1 * pixelSize, pixelSize, pixelSize);
  }
}

function drawStartMenu(ctx, game) {
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, game.width, game.height);

  const hasSave = Boolean(readSavedGame());
  const menuButtons = getMenuButtons(game.width, game.height);

  const drawButton = (btn, index, enabled) => {
    const isActive =
      enabled &&
      ((index === 0 && (game.menuHovered === 'newGame' || game.menuSelected === 0)) ||
        (index === 1 && (game.menuHovered === 'loadGame' || game.menuSelected === 1)));

    ctx.fillStyle = !enabled
      ? '#1e1e24'
      : isActive
      ? '#d63031'
      : '#25252d';
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);

    ctx.strokeStyle = !enabled
      ? '#3a3a44'
      : isActive
      ? '#ffffff'
      : '#777788';
    ctx.lineWidth = 3;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

    ctx.fillStyle = !enabled ? '#555562' : '#ffffff';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
  };

  drawButton(menuButtons.newGame, 0, true);
  drawButton(menuButtons.loadGame, 1, hasSave);
}

function drawMapOverlay(ctx, game, levelData) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.fillRect(0, 0, game.width, game.height);

  const { rooms: mapRooms, connectors: mapConnectors } = levelData.getMapLayout(
    game.width,
    game.height
  );

  const activeMapRoom = levelData.rooms[game.room]?.mapRoom || game.room;

  mapConnectors.forEach((conn) => {
    const isRevealed = Boolean(game.visitedConnectors?.[conn.id]);
    ctx.fillStyle = isRevealed ? '#3d3d3d' : '#000000';
    ctx.fillRect(conn.x, conn.y, conn.w, conn.h);
  });

  for (const [roomKey, rect] of Object.entries(mapRooms)) {
    const isVisited = Boolean(game.visitedRooms?.[roomKey]);

    if (!isVisited) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      continue;
    }

    const isCurrent = activeMapRoom === roomKey;
    const isHovered = game.hoveredMapRoom === roomKey;

    ctx.fillStyle = '#5c0d0d';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    ctx.fillStyle = isHovered ? '#b82525' : '#8e1b1b';
    ctx.fillRect(rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12);

    if (isCurrent) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(rect.x + 1.5, rect.y + 1.5, rect.w - 3, rect.h - 3);
    }
  }
}

function drawDialogueBox(ctx, game, assets) {
  const boxW = Math.min(760, game.width - 32);
  const boxX = Math.round((game.width - boxW) / 2);
  const boxY = game.height - 144;
  const boxH = 128;

  ctx.fillStyle = '#000000';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const speakerSprite = game.dialogue.speakerSprite;
  const hasPortrait = Boolean(speakerSprite && assets.cleanSheet);

  if (hasPortrait) {
    ctx.imageSmoothingEnabled = false;
    const frameW = assets.cleanSheet.width / COLS;
    const frameH = assets.cleanSheet.height / ROWS;
    const [r, c] = speakerSprite;
    ctx.drawImage(
      assets.cleanSheet,
      c * frameW,
      r * frameH,
      frameW,
      frameH,
      boxX + 14,
      boxY + 14,
      76,
      Math.round(76 * (frameH / frameW))
    );
  }

  const currentLine = game.dialogue.lines[game.dialogue.lineIndex] || '';
  const visibleText = currentLine.slice(0, game.dialogue.charIndex);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const textX = hasPortrait ? boxX + 106 : boxX + 20;
  const maxTextW = hasPortrait ? boxW - 124 : boxW - 40;
  const words = visibleText.split(' ');
  let line = '';
  let lineY = boxY + 22;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxTextW && i > 0) {
      ctx.fillText(line.trim(), textX, lineY);
      line = words[i] + ' ';
      lineY += 24;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), textX, lineY);
}

function drawCooldownHud(ctx, game, assets) {
  const slotSize = 52;
  const gap = 10;
  const startX = 16;
  const startY = game.height - slotSize - 16;

  const slots = [
    {
      icon: assets.cooldownIcons?.attack,
      label: 'ATK',
      cooldown: game.attackCooldown || 0,
      maxCooldown: ATTACK_COOLDOWN_FRAMES,
    },
    {
      icon: assets.cooldownIcons?.magic,
      label: 'MAG',
      cooldown: game.magicCooldown || 0,
      maxCooldown: MAGIC_COOLDOWN_FRAMES,
    },
  ];

  slots.forEach((slot, idx) => {
    const sx = startX + idx * (slotSize + gap);
    const ratio = Math.max(0, Math.min(1, slot.cooldown / slot.maxCooldown));
    const innerPad = 6;
    const innerSize = slotSize - innerPad * 2;

    ctx.fillStyle = 'rgba(20, 20, 24, 0.85)';
    ctx.fillRect(sx + 3, startY + 3, slotSize - 6, slotSize - 6);

    if (slot.icon) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(slot.icon, sx + innerPad, startY + innerPad, innerSize, innerSize);
    } else {
      ctx.fillStyle = ratio > 0 ? 'rgba(255, 255, 255, 0.45)' : '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slot.label, sx + slotSize / 2, startY + slotSize / 2);
    }

    if (ratio > 0) {
      const darkH = Math.round(innerSize * ratio);
      ctx.fillStyle = 'rgba(15, 15, 22, 0.72)';
      ctx.fillRect(sx + innerPad, startY + innerPad, innerSize, darkH);

      ctx.fillStyle = '#74b9ff';
      ctx.fillRect(sx + innerPad, startY + innerPad + darkH - 1, innerSize, 2);
    }

    if (assets.slotFrame) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.slotFrame, sx, startY, slotSize, slotSize);
    } else {
      ctx.strokeStyle = ratio > 0 ? 'rgba(180, 180, 190, 0.85)' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, startY, slotSize, slotSize);
    }
  });
}

function drawControlsOverlay(ctx, game) {
  if (!game.showControlsGuide) return;

  const boxW = 264;
  const boxH = 250;
  const boxX = game.width - boxW - 16;
  const boxY = 86;

  ctx.fillStyle = 'rgba(20, 20, 24, 0.88)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#fdcb6e';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('CONTROLES (H para cerrar)', boxX + 12, boxY + 12);

  const lines = [
    'W / A / S / D - Moverse',
    'E - Interactuar',
    'Clic izq - Atacar (1s CD)',
    'Q - Disparar / Mantener: Curar',
    'Tab - Mapa',
    'M - Mutear audio',
    'H - Mostrar/Ocultar guía',
  ];

  ctx.fillStyle = '#ffffff';
  lines.forEach((txt, i) => {
    ctx.fillText(txt, boxX + 12, boxY + 40 + i * 26);
  });
}

export function drawGame(ctx, game, assets) {
  if (game.screen === 'menu') {
    drawStartMenu(ctx, game);
    return;
  }

  const levelData = getLevelData(game.currentLevel);
  const currentRoomData = levelData.rooms[game.room];
  const roomKey = `${game.currentLevel}:${game.room}`;

  const bgImg = assets.backgrounds?.[roomKey];
  if (bgImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, 0, 0, game.width, game.height);
  } else {
    ctx.fillStyle = currentRoomData?.color || '#141418';
    ctx.fillRect(0, 0, game.width, game.height);
  }

  // 1. Puertas entre cuartos
  const doors = levelData.getRoomDoors(game.room, game.width, game.height);
  for (const door of doors) {
    const unlocked = isDoorUnlocked(game, door);
    ctx.fillStyle = unlocked ? '#111111' : '#2d3436';
    ctx.fillRect(door.x, door.y, door.w, door.h);

    ctx.strokeStyle = unlocked ? '#55efc4' : '#ff4757';
    ctx.lineWidth = 3;
    ctx.strokeRect(door.x + 1.5, door.y + 1.5, door.w - 3, door.h - 3);
  }

  // 2. Cuadro negro de entrada/salida de casa
  const housePortal = levelData.getHousePortal(game.room, game.width, game.height);
  if (housePortal) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(housePortal.x, housePortal.y, housePortal.w, housePortal.h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(housePortal.x, housePortal.y, housePortal.w, housePortal.h);
  }

  // 3. Objetos interactuables / decoración de la sala actual
  const roomObjects = getRoomObjects(game);
  for (const obj of roomObjects) {
    if (obj.abovePlayer) continue;
    drawRoomObject(ctx, game, assets, obj);
  }
  

  // 4. Enemigos y jefes activos de la sala actual
  for (const enemy of getRoomEnemies(game)) {
    ctx.fillStyle = enemy.hitFlash > 0 ? '#ffffff' : (enemy.color || '#000000');
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);

    const barW = enemy.w;
    const barH = 7;
    const barY = enemy.y - 12;
    ctx.fillStyle = '#111111';
    ctx.fillRect(enemy.x - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(
      enemy.x,
      barY,
      Math.round((enemy.hp / (enemy.maxHp || 1)) * barW),
      barH
    );
  }

  // 5. Proyectiles enemigos en pantalla
  if (game.bullets.length > 0) {
    ctx.fillStyle = '#000000';
    game.bullets.forEach((b) => {
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
    });
  }

  // 6. NPCs de la sala actual
  for (const npc of getRoomNpcs(game)) {
    if (npc.sprite && assets.cleanSheet) {
      ctx.imageSmoothingEnabled = false;
      const frameW = assets.cleanSheet.width / COLS;
      const frameH = assets.cleanSheet.height / ROWS;
      const [r, col] = npc.sprite;
      ctx.drawImage(
        assets.cleanSheet,
        col * frameW,
        r * frameH,
        frameW,
        frameH,
        npc.x,
        npc.y,
        npc.w,
        npc.h
      );
    } else {
      ctx.fillStyle = npc.color || '#dfe6e9';
      ctx.fillRect(npc.x, npc.y, npc.w, npc.h);
    }
  }

  // 7. Proyectiles blancos del jugador (Q)
  if (game.playerBullets?.length > 0) {
    game.playerBullets.forEach((pb) => {
      ctx.fillStyle = '#111111';
      ctx.fillRect(Math.round(pb.x) - 1, Math.round(pb.y) - 1, pb.size + 2, pb.size + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(pb.x), Math.round(pb.y), pb.size, pb.size);
    });
  }

  // Barra de progreso sobre el personaje mientras mantiene Q para curarse
  if (game.qIsHeld && game.qHoldFrames > 0) {
    const barW = DRAW_SIZE;
    const barH = 6;
    const barX = Math.round(game.x);
    const barY = Math.round(game.y) - 12;
    const progress = Math.min(1, game.qHoldFrames / HEAL_HOLD_FRAMES);

    ctx.fillStyle = '#111111';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#55efc4';
    ctx.fillRect(barX, barY, Math.round(barW * progress), barH);
  }

  // 8. Jugador (prioriza actionAnim -> ataque -> caminata)
  const skipFrameForFlash =
    game.playerHitFlash > 0 && Math.floor(game.playerHitFlash / 2) % 2 === 0;

  if (!skipFrameForFlash) {
    if (assets.cleanSheet) {
      ctx.imageSmoothingEnabled = false;

      const frameW = assets.cleanSheet.width / COLS;
      const frameH = assets.cleanSheet.height / ROWS;

      let spriteCoord;
      if (game.actionAnim?.active && game.actionAnim.frames.length > 0) {
        const idx = Math.min(game.actionAnim.frameIndex, game.actionAnim.frames.length - 1);
        spriteCoord = game.actionAnim.frames[idx];
      } else if (game.isAttacking) {
        const attackFrames = ATTACK_ANIMS[game.lastCardinal] || ATTACK_ANIMS.down;
        const safeAttackIdx = Math.min(game.attackFrame, attackFrames.length - 1);
        spriteCoord = attackFrames[safeAttackIdx];
      } else {
        const walkFrames = WALK_ANIMS[game.dirKey] || WALK_ANIMS['0,1'];
        spriteCoord = walkFrames[game.animIndex % walkFrames.length];
      }

      const [row, col] = spriteCoord;
      ctx.drawImage(
        assets.cleanSheet,
        col * frameW,
        row * frameH,
        frameW,
        frameH,
        Math.round(game.x),
        Math.round(game.y),
        DRAW_SIZE,
        DRAW_H
      );
    } else {
      ctx.fillStyle = '#000000';
      ctx.fillRect(game.x, game.y, DRAW_SIZE, DRAW_H);
    }
  }

  // 8.5 Objetos de primer plano (encima del jugador para pasar por detrás)
  for (const obj of roomObjects) {
    if (!obj.abovePlayer) continue;
    drawRoomObject(ctx, game, assets, obj);
  }

  // 9. Capa PNG de primer plano (encima del personaje, debajo del HUD/diálogos/mapa)
  const overlayImg = assets?.overlays?.[roomKey] || assets?.foregrounds?.[roomKey] || null;
  if (overlayImg && currentRoomData?.overlayAboveAll !== false) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(overlayImg, 0, 0, game.width, game.height);
    ctx.restore();
  }

  // 10. HUD superior derecho (7 corazones + 7 cuadros de maná)
  const heartSize = 26;
  const heartGap = 6;
  const startHeartsX =
    game.width - 16 - (MAX_PLAYER_HEARTS * heartSize + (MAX_PLAYER_HEARTS - 1) * heartGap);

  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < MAX_PLAYER_HEARTS; i++) {
    const hx = startHeartsX + i * (heartSize + heartGap);
    const hy = 16;

    const fullThreshold = (i + 1) * 2;
    const halfThreshold = i * 2 + 1;

    let heartImg = assets.heartEmpty;
    if (game.playerHp >= fullThreshold) {
      heartImg = assets.heartFull;
    } else if (game.playerHp === halfThreshold) {
      heartImg = assets.heartHalf;
    }

    if (heartImg) {
      ctx.drawImage(heartImg, hx, hy, heartSize, heartSize);
    } else {
      drawPixelHeart(ctx, hx, hy, game.playerHp >= halfThreshold);
    }
  }

  const manaY = 16 + heartSize + 6;
  for (let i = 0; i < MAX_PLAYER_MANA; i++) {
    const mx = startHeartsX + i * (heartSize + heartGap);
    const hasMana = i < (game.playerMana ?? 0);

    const manaImg = hasMana ? assets.manaFull : assets.manaEmpty;
    if (manaImg) {
      const manaSize = 34;
      const offset = Math.round((manaSize - heartSize) / 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(manaImg, mx - offset, manaY - offset + 2, manaSize, manaSize);
    } else {
      ctx.fillStyle = '#111111';
      ctx.fillRect(mx - 1, manaY - 1, heartSize + 2, heartSize + 2);

      ctx.fillStyle = hasMana ? '#0984e3' : '#000000';
      ctx.fillRect(mx, manaY, heartSize, heartSize);

      ctx.strokeStyle = hasMana ? '#74b9ff' : '#3a3a44';
      ctx.lineWidth = 2;
      ctx.strokeRect(mx + 1, manaY + 1, heartSize - 2, heartSize - 2);
    }
  }

  if (game.saveNoticeTimer > 0) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(64, 16, 152, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Partida guardada', 74, 33);
  }
  
  drawCooldownHud(ctx, game, assets);
  drawControlsOverlay(ctx, game);

  if (game.dialogue.active) {
    drawDialogueBox(ctx, game, assets);
  }

  if (game.isMapOpen) {
    drawMapOverlay(ctx, game, levelData);
  }
}
//aqui empieza el cambio
//aqui empieza el cambio
function drawRoomObject(ctx, game, assets, obj) {
  if (obj.invisible) return;

  if (obj.spriteKey) {
    const spriteImg = assets?.objects?.[obj.spriteKey];
    if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spriteImg, Math.round(obj.x), Math.round(obj.y), obj.w, obj.h);
    }
    return;
  }

  ctx.fillStyle = '#111111';
  ctx.fillRect(obj.x - 2, obj.y - 2, obj.w + 4, obj.h + 4);

  if (obj.type === 'chest') {
    ctx.fillStyle = obj.isOpen ? '#2ecc71' : '#8B4513';
  } else if (obj.type === 'switch') {
    const pressed = Boolean(game.flags?.[obj.flagKey]);
    ctx.fillStyle = pressed ? '#00b894' : '#d63031';
  } else {
    ctx.fillStyle = obj.color || '#636e72';
  }
  ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
}
//aqui termina el cambio
//aqui termina el cambio