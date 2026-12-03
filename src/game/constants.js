export const DEFAULT_WIDTH = typeof window !== 'undefined' ? window.innerWidth : 960;
export const DEFAULT_HEIGHT = typeof window !== 'undefined' ? window.innerHeight : 540;
export const DRAW_SIZE = 64;
export const DRAW_H = Math.round(DRAW_SIZE * (219 / 172));
export const SPEED = 4;
export const MAX_PLAYER_HEARTS = 7;
export const MAX_PLAYER_HP = MAX_PLAYER_HEARTS * 2;
export const MAX_PLAYER_MANA = 7;
export const ATTACK_COOLDOWN_FRAMES = 60;  // 1 segundo a 60 FPS
export const MAGIC_COOLDOWN_FRAMES = 120;  // 2 segundos a 60 FPS
export const HEAL_HOLD_FRAMES = 180;       // 3 segundos a 60 FPS
export const MAGIC_PROJECTILE_DAMAGE = 3;
export const SAVE_KEY = 'juego_princesa_save_unico';

export const COLS = 12;
export const ROWS = 10;

export const WALK_ANIMS = {
  '0,-1':  [[0, 0], [0, 8],  [1, 4]],   // Arriba
  '1,-1':  [[0, 1], [0, 9],  [1, 5]],   // Arriba-Derecha
  '1,0':   [[0, 2], [0, 10], [1, 6]],   // Derecha
  '1,1':   [[0, 3], [0, 11], [1, 7]],   // Abajo-Derecha
  '0,1':   [[0, 4], [1, 0],  [1, 8]],   // Abajo
  '-1,1':  [[0, 5], [1, 1],  [1, 9]],   // Abajo-Izquierda
  '-1,0':  [[0, 6], [1, 2],  [1, 10]],  // Izquierda
  '-1,-1': [[0, 7], [1, 3],  [1, 11]],  // Arriba-Izquierda
};

export const ATTACK_ANIMS = {
  up:    [[4, 2], [4, 5], [4, 1]],
  down:  [[5, 6], [4, 3], [5, 8], [5, 9]],
  right: [[7, 6], [8, 2], [8, 4], [9, 0]],
  left:  [[7, 1], [7, 7], [6, 11]],
};

export const MASK_COLORS = {
  red:    [255, 0, 0],     // #ff0000 - Paredes / obstáculos sólidos
  green:  [120, 255, 0],   // #78ff00 - Escaleras / salida del cuarto
  purple: [133, 0, 255],   // #8500ff - Puerta estándar
  mint:   [0, 255, 161],   // #00ffa1 - Puerta especial / condicionada
  yellow: [255, 255, 0],   // #ffff00 - Disponible para futuras salas
  cyan:   [0, 255, 255],   // #00ffff - Disponible para futuras salas
  scissors: [255, 204, 0], 
//aqui empieza el cambio
  shield:  [255, 0, 255],  // #ff00ff - Escudo antiguo
  blue:   [0, 0, 255],     // #0000ff - Entrada a 02_sala_unificada (con E)
  boots:   [0, 10, 255],   // #000aff - Botas viejas
  light:   [61, 164, 0],   // #3da400 - Luz brillante
  scissors:[255, 204, 0],  // #ffcc00 - Tijeras
  basket:  [0, 255, 155],  // #00ff9b - Cesta de campo
  apple:   [0, 255, 54],   // #00ff36 - Manzana
//aqui termina el cambio
};

// Espacios listos para tus futuras coordenadas [fila, columna] de curación y magia
export const SPECIAL_ANIMS = {
  heal: null, // Ej: [[...], [...]]
  cast: null, // Ej: { up: [...], down: [...], left: [...], right: [...] }
};

export function getMenuButtons(width, height) {
  const cx = Math.round(width / 2);
  const cy = Math.round(height / 2);
  const btnW = 240;
  const btnH = 46;
  return {
    newGame:  { x: cx - btnW / 2, y: cy - 52, w: btnW, h: btnH, label: 'Partida nueva' },
    loadGame: { x: cx - btnW / 2, y: cy + 12, w: btnW, h: btnH, label: 'Cargar partida' },
  };
}

export const SFX = {
  attack:          './assets/audio/sfx/ataque.mp3',
  magicCast:       './assets/audio/sfx/magia.mp3',
  heal:            './assets/audio/sfx/curar.mp3',
  playerHurt:      './assets/audio/sfx/dano.mp3',
  step:            './assets/audio/sfx/paso.mp3',
  dialogueDefault: './assets/audio/sfx/voz_npc.mp3',
  dialogueBoss:    './assets/audio/sfx/voz_jefe.mp3',
  switchPress:     './assets/audio/sfx/boton.mp3',
  chestToggle:     './assets/audio/sfx/cofre.mp3',
  doorLocked:      './assets/audio/sfx/puerta_cerrada.mp3',
};