import {
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  DRAW_SIZE,
  DRAW_H,
  MAX_PLAYER_HP,
  MAX_PLAYER_MANA,
  SAVE_KEY,
} from './constants';
import { DEFAULT_LEVEL_ID, getLevelData } from './levels';
import { getMaskZoneRect, hitsRoomObstacle } from './physics';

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

function serializeLevelSnapshot(game) {
  return {
    flags: { ...game.flags },
    visitedRooms: { ...game.visitedRooms },
    visitedConnectors: { ...game.visitedConnectors },
    enemies: game.enemies.map((e) => ({ id: e.id, hp: e.hp })),
    objects: game.objects.map((o) => ({ id: o.id, isOpen: Boolean(o.isOpen) })),
  };
}

function applyLevelSnapshot(game, levelData, snapshot) {
  const initial = levelData.createInitialEntities(game.width, game.height);
  game.flags = { ...initial.flags, ...(snapshot?.flags || {}) };

  game.enemies = initial.enemies.map((e) => {
    const savedEnemy = snapshot?.enemies?.find((se) => se.id === e.id);
    return savedEnemy ? { ...e, hp: savedEnemy.hp } : e;
  });

  game.npcs = initial.npcs;

  game.objects = initial.objects.map((o) => {
    const savedObj = snapshot?.objects?.find((so) => so.id === o.id);
    return savedObj ? { ...o, isOpen: savedObj.isOpen } : o;
  });

  game.visitedRooms = snapshot?.visitedRooms
    ? { ...snapshot.visitedRooms }
    : { [levelData.startRoom]: true };
    const startMapRoom = levelData.rooms[levelData.startRoom]?.mapRoom;
  if (startMapRoom) {
    game.visitedRooms[startMapRoom] = true;
  }
  game.visitedConnectors = snapshot?.visitedConnectors
    ? { ...snapshot.visitedConnectors }
    : {};
}

export function createInitialGameState() {
  const spawn = getCenterSpawn(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  const levelData = getLevelData(DEFAULT_LEVEL_ID);
  const initialEntities = levelData.createInitialEntities(DEFAULT_WIDTH, DEFAULT_HEIGHT);

  return {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    showControlsGuide: true,

    screen: 'menu', // 'menu' | 'playing'
    menuHovered: null,
    menuSelected: 0,
    saveNoticeTimer: 0,

    currentLevel: levelData.id,
    levelStates: {},
    room: levelData.startRoom,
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

    activeBossMusic: null,

    visitedRooms: { [levelData.startRoom]: true },
    visitedConnectors: {},
    flags: initialEntities.flags,
    enemies: initialEntities.enemies,
    npcs: initialEntities.npcs,
    objects: initialEntities.objects,
    bullets: [],

    autoWalk: {
      active: false,
      dx: 0,
      dy: 0,
      frames: 0,
    },

    // Ranura genérica para animaciones especiales (curar, lanzar magia, pose de espada con jefe)
    actionAnim: {
      active: false,
      frames: [],
      frameIndex: 0,
      timer: 0,
      frameDuration: 6,
      lockMovement: true,
      holdLastFrame: 0,
      onComplete: null,
    },

    checkpoint: {
      levelId: levelData.id,
      room: levelData.startRoom,
      x: spawn.x,
      y: spawn.y,
      snapshot: null,
      levelStates: {},
    },

    isMapOpen: false,
    hoveredMapRoom: null,
    keys: {},
    dirKey: levelData.startDirKey || '0,1',
    lastCardinal: levelData.startCardinal || 'down',
    animIndex: 1,
    animTimer: 0,
    isMoving: false,
    isAttacking: false,
    attackHasHit: false,
    attackFrame: 0,
    attackTimer: 0,

    dialogue: {
      active: false,
      speakerSprite: null,
      lines: [],
      lineIndex: 0,
      charIndex: 0,
      timer: 0,
      onComplete: null,
    },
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

export function enterRoomAtMaskZone(
  game,
  targetRoom,
  { spawnColor = null, spawnSide = 'bottom', walkDir = [0, 1], saveReturnPoint = false } = {}
) {
  if (!game.interiorReturnStack) game.interiorReturnStack = [];

  if (saveReturnPoint) {
    game.interiorReturnStack.push({
      room: game.room,
      x: Math.round(game.x - walkDir[0] * 18),
      y: Math.round(game.y - walkDir[1] * 18),
    });
  }

  game.room = targetRoom;
  game.bullets = [];
  game.playerBullets = [];
  game.activeBossMusic = null;

  const lastReturn = game.interiorReturnStack[game.interiorReturnStack.length - 1];
  if (!saveReturnPoint && lastReturn && lastReturn.room === targetRoom) {
    game.interiorReturnStack.pop();
    game.x = Math.max(0, Math.min(game.width - DRAW_SIZE, lastReturn.x + walkDir[0] * 14));
    game.y = Math.max(0, Math.min(game.height - DRAW_H, lastReturn.y + walkDir[1] * 14));
    if (hitsRoomObstacle(game, game.x, game.y)) {
      const safeOffsets = [
        [0, 18],
        [0, -18],
        [-18, 0],
        [18, 0],
        [-18, 18],
        [18, 18],
      ];
      for (const [ox, oy] of safeOffsets) {
        const cx = Math.max(0, Math.min(game.width - DRAW_SIZE, game.x + ox));
        const cy = Math.max(0, Math.min(game.height - DRAW_H, game.y + oy));
        if (!hitsRoomObstacle(game, cx, cy)) {
          game.x = cx;
          game.y = cy;
          break;
        }
      }
    }
    startAutoWalk(game, walkDir[0], walkDir[1], 12);
    return;
  }

  const zone = spawnColor ? getMaskZoneRect(game, spawnColor, targetRoom) : null;
  if (zone) {
    if (spawnSide === 'left') {
      game.x = Math.max(0, zone.x - DRAW_SIZE - 8);
      game.y = Math.round(zone.y + zone.h / 2 - DRAW_H / 2);
    } else if (spawnSide === 'right') {
      game.x = Math.min(game.width - DRAW_SIZE, zone.x + zone.w + 8);
      game.y = Math.round(zone.y + zone.h / 2 - DRAW_H / 2);
    } else if (spawnSide === 'top') {
      game.x = Math.round(zone.x + zone.w / 2 - DRAW_SIZE / 2);
      game.y = Math.max(0, zone.y - DRAW_H - 6);
    } else {
      game.x = Math.round(zone.x + zone.w / 2 - DRAW_SIZE / 2);
      game.y = Math.min(game.height - DRAW_H, zone.y + zone.h + 8);
    }
  } else {
    const spawn = getCenterSpawn(game.width, game.height);
    game.x = spawn.x;
    game.y = spawn.y;
  }
if (hitsRoomObstacle(game, game.x, game.y)) {
    const fallbackOffsets = [
      [-18, 18],
      [0, 24],
      [-28, 28],
      [0, 36],
      [-36, 12],
    ];
    for (const [ox, oy] of fallbackOffsets) {
      const candidateX = Math.max(0, Math.min(game.width - DRAW_SIZE, game.x + ox));
      const candidateY = Math.max(0, Math.min(game.height - DRAW_H, game.y + oy));
      if (!hitsRoomObstacle(game, candidateX, candidateY)) {
        game.x = candidateX;
        game.y = candidateY;
        break;
      }
    }
  }

  startAutoWalk(game, walkDir[0], walkDir[1], 10);
}

export function startActionAnim(
  game,
  {
    frames,
    frameDuration = 6,
    lockMovement = true,
    holdLastFrame = 0,
    onComplete = null,
  }
) {
  if (!frames || frames.length === 0) {
    if (typeof onComplete === 'function') onComplete(game);
    return;
  }
  game.keys = {};
  game.isMoving = false;
  game.actionAnim = {
    active: true,
    frames,
    frameIndex: 0,
    timer: 0,
    frameDuration,
    lockMovement,
    holdLastFrame,
    onComplete,
  };
}

export function saveCheckpoint(game) {
  const snapshot = serializeLevelSnapshot(game);
  const allLevelStates = {
    ...game.levelStates,
    [game.currentLevel]: snapshot,
  };
  game.levelStates = allLevelStates;

  const saveData = {
    levelId: game.currentLevel,
    room: game.room,
    x: game.x,
    y: game.y,
    snapshot,
    levelStates: allLevelStates,
  };
  writeSavedGame(saveData);
  game.checkpoint = saveData;
  game.saveNoticeTimer = 90;
}

export function switchLevel(game, nextLevelId, targetRoom = null) {
  const nextLevel = getLevelData(nextLevelId);
  game.levelStates[game.currentLevel] = serializeLevelSnapshot(game);

  game.currentLevel = nextLevel.id;
  game.room = targetRoom || nextLevel.startRoom;
  game.bullets = [];
  game.playerBullets = [];
  game.activeBossMusic = null;
  game.isMapOpen = false;
  game.dialogue.active = false;

  const savedSnapshot = game.levelStates[nextLevel.id] || null;
  applyLevelSnapshot(game, nextLevel, savedSnapshot);
  game.visitedRooms[game.room] = true;

  const spawn = getCenterSpawn(game.width, game.height);
  game.x = spawn.x;
  game.y = spawn.y;

  const [wdx, wdy] = nextLevel.startWalkDir || [1, 0];
  startAutoWalk(game, wdx, wdy, 14);
}

export function startNewGame(game, setIsPlaying) {
  const levelData = getLevelData(DEFAULT_LEVEL_ID);
  const spawn = getCenterSpawn(game.width, game.height);

  game.interiorReturnStack = [];
  game.currentLevel = levelData.id;
  game.levelStates = {};
  game.room = levelData.startRoom;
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
  game.activeBossMusic = null;
  game.dirKey = levelData.startDirKey || '1,0';
  game.lastCardinal = levelData.startCardinal || 'right';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.actionAnim.active = false;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];

  applyLevelSnapshot(game, levelData, null);

  game.checkpoint = {
    levelId: levelData.id,
    room: levelData.startRoom,
    x: spawn.x,
    y: spawn.y,
    snapshot: serializeLevelSnapshot(game),
    levelStates: {},
  };

  game.screen = 'playing';
  setIsPlaying(true);
  if (levelData.startSpawn) {
    enterRoomAtMaskZone(game, levelData.startRoom, levelData.startSpawn);
    game.dirKey = levelData.startDirKey || '0,1';
    game.lastCardinal = levelData.startCardinal || 'down';
    return;
  }

  const [wdx, wdy] = levelData.startWalkDir || [1, 0];
  startAutoWalk(game, wdx, wdy, 14);
}

export function loadSavedGame(game, setIsPlaying) {
  const saved = readSavedGame();
  if (!saved) return;

  const levelId = saved.levelId || DEFAULT_LEVEL_ID;
  const levelData = getLevelData(levelId);
  const spawn = getCenterSpawn(game.width, game.height);

  
  game.interiorReturnStack = [];  
  game.levelStates = saved.levelStates || {};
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
  game.activeBossMusic = null;
  game.dirKey = '0,1';
  game.lastCardinal = 'down';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.actionAnim.active = false;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];

  const snapshot = saved.snapshot || game.levelStates[levelData.id] || null;
  applyLevelSnapshot(game, levelData, snapshot);

  game.autoWalk = { active: false, dx: 0, dy: 0, frames: 0 };
  game.checkpoint = { ...saved };
  game.screen = 'playing';
  setIsPlaying(true);
}

export function respawnAtLastCheckpoint(game) {
  const cp = readSavedGame() || game.checkpoint;
  const levelId = cp.levelId || DEFAULT_LEVEL_ID;
  const levelData = getLevelData(levelId);

  game.interiorReturnStack = [];
  game.currentLevel = levelData.id;
  game.levelStates = cp.levelStates || {};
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
  game.activeBossMusic = null;
  game.dirKey = '0,1';
  game.lastCardinal = 'down';
  game.isAttacking = false;
  game.attackHasHit = false;
  game.attackFrame = 0;
  game.attackTimer = 0;
  game.actionAnim.active = false;
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.keys = {};
  game.bullets = [];

  const snapshot = cp.snapshot || game.levelStates[levelData.id] || null;
  applyLevelSnapshot(game, levelData, snapshot);
  game.autoWalk = { active: false, dx: 0, dy: 0, frames: 0 };
}

export function teleportToRoom(game, targetRoom) {
  const levelData = getLevelData(game.currentLevel);
  const currentRoomData = levelData.rooms[game.room];
  const originRoom = currentRoomData?.mapRoom || game.room;
  const isExitingHouseToSameExterior =
    Boolean(currentRoomData?.isInterior) && originRoom === targetRoom;

  game.room = targetRoom;
  game.visitedRooms[targetRoom] = true;
  game.bullets = [];
  game.playerBullets = [];
  game.activeBossMusic = null;
  game.qIsHeld = false;
  game.qHoldFrames = 0;
  game.qDidHeal = false;
  game.isAttacking = false;
  game.attackFrame = 0;
  game.actionAnim.active = false;
  game.isMapOpen = false;
  game.hoveredMapRoom = null;

  const maxPosX = game.width - DRAW_SIZE;
  const maxPosY = game.height - DRAW_H;

  if (isExitingHouseToSameExterior) {
    const destPortal = levelData.getHousePortal(targetRoom, game.width, game.height);
    if (destPortal) {
      game.x = Math.round(destPortal.x + destPortal.w / 2 - DRAW_SIZE / 2);
      game.y = destPortal.y + destPortal.h + 12;
      startAutoWalk(game, 0, 1, 14);
    }
  } else if (originRoom !== targetRoom) {
    const { rooms: mapRooms } = levelData.getMapLayout(game.width, game.height);
    const fromPos = mapRooms[originRoom];
    const toPos = mapRooms[targetRoom];
    const doors = levelData
      .getRoomDoors(targetRoom, game.width, game.height)
      .filter((d) => !d.lockedFuture);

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
    const spawn = getCenterSpawn(game.width, game.height);
    game.x = spawn.x;
    game.y = spawn.y - 24;
    startAutoWalk(game, 0, 1, 14);
  }

  if (targetRoom === levelData.checkpointRoom) {
    saveCheckpoint(game);
  }
}

export function resizeGameScreen(game, newWidth, newHeight) {
  game.width = newWidth;
  game.height = newHeight;

  game.x = Math.max(0, Math.min(game.x, newWidth - DRAW_SIZE));
  game.y = Math.max(0, Math.min(game.y, newHeight - DRAW_H));

  const levelData = getLevelData(game.currentLevel);
  if (typeof levelData.onResizeEntities === 'function') {
    levelData.onResizeEntities(game, newWidth, newHeight);
  }
}

export function returnToMenu(game, setIsPlaying) {
  game.screen = 'menu';
  game.isMapOpen = false;
  game.dialogue.active = false;
  game.isAttacking = false;
  game.attackFrame = 0;
  game.actionAnim.active = false;
  game.keys = {};
  setIsPlaying(false);
}