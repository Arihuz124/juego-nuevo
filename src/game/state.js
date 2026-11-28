import {
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  DRAW_SIZE,
  DRAW_H,
  MAX_PLAYER_HP,
  MAX_PLAYER_MANA,
  MAX_ENEMY_HP,
  SAVE_KEY,
  ROOMS,
  getMapLayout,
  getRoomDoors,
  getHousePortal,
} from './constants';

export function getCenterSpawn(width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT) {
  return {
    x: Math.round(width / 2 - DRAW_SIZE / 2),
    y: Math.round(height / 2 - DRAW_H / 2),
  };
}

export function readSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.room === 'string') return parsed;
  } catch {
    return null;
  }
  return null;
}

export function writeSavedGame(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignorar si el navegador bloquea almacenamiento local
  }
}

export function createInitialGameState() {
  const spawn = getCenterSpawn(DEFAULT_WIDTH, DEFAULT_HEIGHT);

  return {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    showControlsGuide: true,

    screen: 'menu', // 'menu' | 'playing'
    menuHovered: null,
    menuSelected: 0,
    saveNoticeTimer: 0,

    room: 'left',
    x: spawn.x,
    y: spawn.y,
    playerHp: MAX_PLAYER_HP,
    playerMana: MAX_PLAYER_MANA,
    attackCooldown: 0,
    magicCooldown: 0,
    qIsHeld: false,
    qHoldFrames: 0,
    qDidHeal: false,
    playerBullets: [],
    playerHitFlash: 0,

    visitedRooms: { left: true },
    visitedConnectors: {},
    rightSwitchPressed: false,
    autoWalk: {
      active: false,
      dx: 0,
      dy: 0,
      frames: 0,
    },

    checkpoint: {
      room: 'left',
      x: spawn.x,
      y: spawn.y,
      northEnemyHp: MAX_ENEMY_HP,
      rightSwitchPressed: false,
    },

    isMapOpen: false,
    hoveredMapRoom: null,
    keys: {},
    dirKey: '0,1',
    lastCardinal: 'down',
    animIndex: 1,
    animTimer: 0,
    isMoving: false,
    isAttacking: false,
    attackHasHit: false,
    attackFrame: 0,
    attackTimer: 0,

    northEnemy: {
      x: Math.round(DEFAULT_WIDTH / 2 - DRAW_SIZE / 2),
      y: 55,
      size: DRAW_SIZE,
      hp: MAX_ENEMY_HP,
      hitFlash: 0,
      shootTimer: 0,
    },
    bullets: [],

    eastChest: {
      x: Math.round(DEFAULT_WIDTH * 0.68),
      y: Math.round(DEFAULT_HEIGHT / 2 - 24),
      size: 48,
      isOpen: false,
    },

    rightSwitch: {
      x: Math.round(DEFAULT_WIDTH * 0.52),
      y: Math.round(DEFAULT_HEIGHT * 0.28),
      size: 36,
    },

    westNpc: {
      x: Math.round(DEFAULT_WIDTH * 0.22),
      y: Math.round(DEFAULT_HEIGHT / 2 - DRAW_H / 2),
      w: DRAW_SIZE,
      h: DRAW_H,
      sprite: [4, 0],
    },

    dialogue: {
      active: false,
      lines: [],
      lineIndex: 0,
      charIndex: 0,
      timer: 0,
    },

    // aquí para futuros implementos de estado de bloques empujables para puzzles
    // aquí para futuros implementos de estado de interfaz pequeña para ver detalles de cosas
  };
}

export function startAutoWalk(game, dx, dy, frames = 16) {
  game.keys = {};
  game.isMoving = true;
  game.autoWalk = {
    active: true,
    dx,
    dy,
    frames,
  };
}

export function saveCheckpointAtSouth(game) {
  const saveData = {
    room: 'bottom',
    x: game.x,
    y: game.y,
    northEnemyHp: game.northEnemy.hp,
    rightSwitchPressed: game.rightSwitchPressed,
    visitedRooms: { ...game.visitedRooms },
    visitedConnectors: { ...game.visitedConnectors },
  };
  writeSavedGame(saveData);
  game.checkpoint = { ...saveData };
  game.saveNoticeTimer = 90;
}

export function startNewGame(game, setIsPlaying) {
  const spawn = getCenterSpawn(game.width, game.height);
  game.room = 'left';
  game.x = spawn.x;
  game.y = spawn.y;
  game.playerHp = MAX_PLAYER_HP;
  game.playerMana = MAX_PLAYER_MANA;
  game.attackCooldown = 0;
  game.magicCooldown = 0;
  game.qIsHeld = false;
  game.qHoldFrames = 0;
  game.qDidHeal = false;
  game.playerBullets = [];
  game.playerHitFlash = 0;
  game.dirKey = '1,0';
  game.lastCardinal = 'right';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];
  game.northEnemy.hp = MAX_ENEMY_HP;
  game.northEnemy.hitFlash = 0;
  game.northEnemy.shootTimer = 0;
  game.eastChest.isOpen = false;
  game.rightSwitchPressed = false;
  game.visitedRooms = { left: true };
  game.visitedConnectors = {};
  game.checkpoint = {
    room: 'left',
    x: spawn.x,
    y: spawn.y,
    northEnemyHp: MAX_ENEMY_HP,
    rightSwitchPressed: false,
  };
  game.screen = 'playing';
  setIsPlaying(true);
  startAutoWalk(game, 1, 0, 14);
}

export function loadSavedGame(game, setIsPlaying) {
  const saved = readSavedGame();
  if (!saved) return;

  const spawn = getCenterSpawn(game.width, game.height);
  game.room = saved.room;
  game.x = Math.min(saved.x ?? spawn.x, Math.max(0, game.width - DRAW_SIZE));
  game.y = Math.min(saved.y ?? spawn.y, Math.max(0, game.height - DRAW_H));
  game.playerHp = MAX_PLAYER_HP;
  game.playerMana = MAX_PLAYER_MANA;
  game.attackCooldown = 0;
  game.magicCooldown = 0;
  game.qIsHeld = false;
  game.qHoldFrames = 0;
  game.qDidHeal = false;
  game.playerBullets = [];
  game.playerHitFlash = 0;
  game.dirKey = '0,1';
  game.lastCardinal = 'down';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];
  game.northEnemy.hp =
    typeof saved.northEnemyHp === 'number' ? saved.northEnemyHp : MAX_ENEMY_HP;
  game.northEnemy.hitFlash = 0;
  game.northEnemy.shootTimer = 0;
  game.rightSwitchPressed = Boolean(saved.rightSwitchPressed);
  game.visitedRooms = saved.visitedRooms || { left: true, [saved.room]: true };
  game.visitedConnectors = saved.visitedConnectors || {};
  game.autoWalk = { active: false, dx: 0, dy: 0, frames: 0 };
  game.checkpoint = { ...saved };
  game.screen = 'playing';
  setIsPlaying(true);
}

export function respawnAtLastCheckpoint(game) {
  const cp = readSavedGame() || game.checkpoint;
  game.room = cp.room;
  game.x = Math.min(cp.x, Math.max(0, game.width - DRAW_SIZE));
  game.y = Math.min(cp.y, Math.max(0, game.height - DRAW_H));
  game.playerHp = MAX_PLAYER_HP;
  game.playerMana = MAX_PLAYER_MANA;
  game.attackCooldown = 0;
  game.magicCooldown = 0;
  game.qIsHeld = false;
  game.qHoldFrames = 0;
  game.qDidHeal = false;
  game.playerBullets = [];
  game.playerHitFlash = 0;
  game.dirKey = '0,1';
  game.lastCardinal = 'down';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];
  game.northEnemy.hp =
    typeof cp.northEnemyHp === 'number' ? cp.northEnemyHp : MAX_ENEMY_HP;
  game.northEnemy.hitFlash = 0;
  game.northEnemy.shootTimer = 0;
  game.rightSwitchPressed = Boolean(cp.rightSwitchPressed);
  game.autoWalk = { active: false, dx: 0, dy: 0, frames: 0 };
}

export function teleportToRoom(game, targetRoom) {
  const originRoom = ROOMS[game.room]?.mapRoom || game.room;
  const isExitingHouseToSameExterior =
    Boolean(ROOMS[game.room]?.isInterior) && originRoom === targetRoom;

  game.room = targetRoom;
  game.visitedRooms[targetRoom] = true;
  game.bullets = [];
  game.playerBullets = [];
  game.qIsHeld = false;
  game.qHoldFrames = 0;
  game.qDidHeal = false;
  game.isAttacking = false;
  game.attackFrame = 0;
  game.isMapOpen = false;
  game.hoveredMapRoom = null;

  const maxPosX = game.width - DRAW_SIZE;
  const maxPosY = game.height - DRAW_H;

  if (isExitingHouseToSameExterior) {
    // Si estabas dentro de una casa y seleccionas su cuarto exterior, sales por la puerta de la casa
    const destPortal = getHousePortal(targetRoom, game.width, game.height);
    if (destPortal) {
      game.x = Math.round(destPortal.x + destPortal.w / 2 - DRAW_SIZE / 2);
      game.y = destPortal.y + destPortal.h + 12;
      startAutoWalk(game, 0, 1, 14);
    }
  } else if (originRoom !== targetRoom) {
    // Elegir la puerta de entrada lógica según la dirección en el mapa desde donde vienes
    const { rooms: mapRooms } = getMapLayout(game.width, game.height);
    const fromPos = mapRooms[originRoom];
    const toPos = mapRooms[targetRoom];
    const doors = getRoomDoors(targetRoom, game.width, game.height).filter(
      (d) => !d.lockedFuture
    );

    let preferredSide = null;
    if (fromPos && toPos) {
      const diffX = toPos.x - fromPos.x;
      const diffY = toPos.y - fromPos.y;
      if (Math.abs(diffX) >= Math.abs(diffY)) {
        preferredSide = diffX > 0 ? 'left' : 'right';
      } else {
        preferredSide = diffY > 0 ? 'top' : 'bottom';
      }
    }

    const entryDoor = doors.find((d) => d.side === preferredSide) || doors[0];

    if (entryDoor) {
      if (entryDoor.side === 'left') {
        game.x = 34;
        game.y = Math.round(game.height / 2 - DRAW_H / 2);
      } else if (entryDoor.side === 'right') {
        game.x = maxPosX - 34;
        game.y = Math.round(game.height / 2 - DRAW_H / 2);
      } else if (entryDoor.side === 'top') {
        game.x = Math.round(game.width / 2 - DRAW_SIZE / 2);
        game.y = 34;
      } else if (entryDoor.side === 'bottom') {
        game.x = Math.round(game.width / 2 - DRAW_SIZE / 2);
        game.y = maxPosY - 34;
      }
      startAutoWalk(game, -entryDoor.walkDir[0], -entryDoor.walkDir[1], 14);
    } else {
      const spawn = getCenterSpawn(game.width, game.height);
      game.x = spawn.x;
      game.y = spawn.y - 24;
      startAutoWalk(game, 0, 1, 14);
    }
  } else {
    // Si seleccionas el mismo cuarto donde ya estabas
    const spawn = getCenterSpawn(game.width, game.height);
    game.x = spawn.x;
    game.y = spawn.y - 24;
    startAutoWalk(game, 0, 1, 14);
  }

  if (targetRoom === 'bottom') {
    saveCheckpointAtSouth(game);
  }
}

export function resizeGameScreen(game, newWidth, newHeight) {
  game.width = newWidth;
  game.height = newHeight;

  game.x = Math.max(0, Math.min(game.x, newWidth - DRAW_SIZE));
  game.y = Math.max(0, Math.min(game.y, newHeight - DRAW_H));

  game.northEnemy.x = Math.round(newWidth / 2 - DRAW_SIZE / 2);
  game.eastChest.x = Math.round(newWidth * 0.68);
  game.eastChest.y = Math.round(newHeight / 2 - 24);
  game.rightSwitch.x = Math.round(newWidth * 0.52);
  game.rightSwitch.y = Math.round(newHeight * 0.28);
  game.westNpc.x = Math.round(newWidth * 0.22);
  game.westNpc.y = Math.round(newHeight / 2 - DRAW_H / 2);
}

export function returnToMenu(game, setIsPlaying) {
  game.screen = 'menu';
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.isAttacking = false;
  game.attackFrame = 0;
  game.keys = {};
  setIsPlaying(false);
}