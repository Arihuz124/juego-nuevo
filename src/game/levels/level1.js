import { DRAW_SIZE, DRAW_H } from '../constants';
import { openDialogue } from '../interactions';
export const LEVEL_1 = {
  id: 'level1',
  name: 'Nivel 1',
  startRoom: 'left',
  startDirKey: '1,0',
  startCardinal: 'right',
  startWalkDir: [1, 0],
  checkpointRoom: 'bottom',
  defaultMusic: './assets/audio/music/song.mp3',

  rooms: {
    // Cuartos exteriores
    left:      { color: '#6c5ce7', bgSrc: null, mapRoom: 'left',      music: './assets/audio/music/song.mp3' },
    center:    { color: '#d63031', bgSrc: null, mapRoom: 'center',    music: './assets/audio/music/song.mp3' },
    top:       { color: '#00b894', bgSrc: null, mapRoom: 'top',       music: './assets/audio/music/song.mp3' },
    bottom:    { color: '#0984e3', bgSrc: null, mapRoom: 'bottom',    music: './assets/audio/music/song.mp3' },
    right:     { color: '#fdcb6e', bgSrc: null, mapRoom: 'right',     music: './assets/audio/music/song.mp3' },
    far_right: { color: '#e17055', bgSrc: null, mapRoom: 'far_right', music: './assets/audio/music/song.mp3' },

    // Interiores de casas (puedes asignarles otra pista en `music` a futuro)
    left_house: {
      color: '#4b3f9e',
      bgSrc: './assets/backgrounds/protaabajo.jpg',
      hitboxSrc: './assets/backgrounds/protaabajo-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      entrySpawn: { spawnColor: 'purple', spawnSide: 'left', walkDir: [-1, 0] },
      maskZones: {
        purple: {
          solid: true,
          trigger: 'interact',
          exitToExterior: true,
        },
        green: {
          trigger: 'step',
          targetRoom: 'left_house_upstairs',
          spawnColor: 'green',
          spawnSide: 'top',
          walkDir: [0, -1],
          saveReturnPoint: true,
        },
        boots: {
          solid: true,
          trigger: 'interact',
          onInteract: (game) => {
            const count = game.flags?.fatherRoomInspectedCount || 0;
            if (count >= 7) {
              openDialogue(game, {
                lines: [
                  'Gracias corazon, encontre la llave justo cuando te fuiste, toma',
                ],
                onComplete: (g) => {
                  g.flags.hasSecondFloorKey = true;
                },
              });
            } else {
              openDialogue(game, {
                lines: [
                  'hola hija, antes denada esty algo cansado',
                  'podrias ir a revisar miscoasas a mi cuarto',
                  'mientras yo busco la llave de tu cuarto',
                ],
              });
            }
          },
        },
      },
      music: './assets/audio/music/song.mp3',
    },
    left_house_upstairs: {
      color: '#3c3182',
      bgSrc: './assets/backgrounds/protacuartoarriba.jpg',
      hitboxSrc: './assets/backgrounds/protacuartoarriba-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        green: {
          trigger: 'step',
          targetRoom: 'left_house',
          spawnColor: 'green',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
        purple: {
          solid: true,
          trigger: 'interact',
          targetRoom: 'left_house_middle_room',
          spawnColor: 'green',
          spawnSide: 'top',
          walkDir: [0, -1],
          saveReturnPoint: true,
        },
        mint: {
          solid: true,
          trigger: 'interact',
          requiresFlag: 'hasSecondFloorKey',
          lockedMessage: 'Esta puerta está cerrada con llave. Revisa el otro cuarto y habla abajo.',
          targetRoom: 'left_house_left_room',
          spawnColor: 'mint',
          spawnSide: 'top',
          walkDir: [0, -1],
          saveReturnPoint: true,
        },
      },
      music: './assets/audio/music/song.mp3',
    },

      //aqui empieza el cambio
    left_house_middle_room: {
      color: '#5a4bb5',
      bgSrc: './assets/backgrounds/protacuartopadre.jpg',
      hitboxSrc: './assets/backgrounds/protacuartopadre-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        green: {
          trigger: 'step',
          targetRoom: 'left_house_upstairs',
          spawnColor: 'green',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
        lances: {
          solid: true,
          trigger: 'interact',
          lines: [
            'parecen ser las lanzas',
            'si que se ven algo viejas',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_lances) {
              game.flags.inspected_lances = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        shield: {
          solid: true,
          trigger: 'interact',
          lines: [
            'parece ser un escudo antiguo',
            'muy brillante para sus años',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_shield) {
              game.flags.inspected_shield = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        boots: {
          solid: true,
          trigger: 'interact',
          lines: [
            'viejas botas',
            'estoy segura que ya ni le quedan',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_boots) {
              game.flags.inspected_boots = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        light: {
          solid: true,
          trigger: 'interact',
          lines: [
            'wow que luz tan unica y brillante',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_light) {
              game.flags.inspected_light = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        scissors: {
          solid: true,
          trigger: 'interact',
          lines: [
            'si, esas son su tijeras',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_scissors) {
              game.flags.inspected_scissors = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        basket: {
          solid: true,
          trigger: 'interact',
          lines: [
            'una cesta, quizas nos espera un dia de campo',
            'aunque la veo algo vacia',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_basket) {
              game.flags.inspected_basket = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        apple: {
          solid: true,
          trigger: 'interact',
          lines: [
            'una manzanada',
            'lo admito, se ve apetecible',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_apple) {
              game.flags.inspected_apple = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
      },
      music: './assets/audio/music/song.mp3',
    },
//aqui termina el cambio
    
    left_house_left_room: {
      color: '#2e2466',
      bgSrc: './assets/backgrounds/protacuartochica.jpg',
      hitboxSrc: './assets/backgrounds/protacuartochica-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        mint: {
          trigger: 'step',
          targetRoom: 'left_house_upstairs',
          spawnColor: 'mint',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
      },
      music: './assets/audio/music/song.mp3',
    },
    center_house:    { color: '#8c1d1e', bgSrc: null, mapRoom: 'center',    isInterior: true, music: './assets/audio/music/song.mp3' },
    top_house:       { color: '#00735c', bgSrc: null, mapRoom: 'top',       isInterior: true, music: './assets/audio/music/song.mp3' },
    bottom_house:    { color: '#06528c', bgSrc: null, mapRoom: 'bottom',    isInterior: true, music: './assets/audio/music/song.mp3' },
    right_house:     { color: '#b38b36', bgSrc: null, mapRoom: 'right',     isInterior: true, music: './assets/audio/music/song.mp3' },
    far_right_house: { color: '#9c4732', bgSrc: null, mapRoom: 'far_right', isInterior: true, music: './assets/audio/music/song.mp3' },
  },

  getRoomDoors(room, width, height) {
    const cx = Math.round(width / 2);
    const cy = Math.round(height / 2);
    const doorW = 84;
    const doorH = 26;

    const doorsByRoom = {
      left: [
        { id: 'left_to_center', side: 'right', x: width - doorH, y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'center', walkDir: [1, 0], connectorId: 'left-center' },
      ],
      center: [
        { id: 'center_to_left',   side: 'left',   x: 0,              y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'left',   walkDir: [-1, 0], connectorId: 'left-center' },
        { id: 'center_to_top',    side: 'top',    x: cx - doorW / 2, y: 0,              w: doorW, h: doorH, targetRoom: 'top',    walkDir: [0, -1], connectorId: 'center-top' },
        { id: 'center_to_bottom', side: 'bottom', x: cx - doorW / 2, y: height - doorH, w: doorW, h: doorH, targetRoom: 'bottom', walkDir: [0, 1],  connectorId: 'center-bottom' },
        { id: 'center_to_right',  side: 'right',  x: width - doorH,  y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'right',  walkDir: [1, 0],  connectorId: 'center-right' },
      ],
      top: [
        { id: 'top_to_center', side: 'bottom', x: cx - doorW / 2, y: height - doorH, w: doorW, h: doorH, targetRoom: 'center', walkDir: [0, 1], connectorId: 'center-top' },
      ],
      bottom: [
        { id: 'bottom_to_center', side: 'top', x: cx - doorW / 2, y: 0, w: doorW, h: doorH, targetRoom: 'center', walkDir: [0, -1], connectorId: 'center-bottom' },
      ],
      right: [
        { id: 'right_to_center',    side: 'left',  x: 0,             y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'center',    walkDir: [-1, 0], connectorId: 'center-right' },
        {
          id: 'right_to_far_right',
          side: 'right',
          x: width - doorH,
          y: cy - doorW / 2,
          w: doorH,
          h: doorW,
          targetRoom: 'far_right',
          walkDir: [1, 0],
          connectorId: 'right-far_right',
          requiresFlag: 'rightSwitchPressed',
          lockedMessage: 'La puerta está cerrada con llave. Busca un interruptor para abrirla.',
        },
      ],
      far_right: [
        { id: 'far_right_to_right',  side: 'left',  x: 0,             y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'right', walkDir: [-1, 0], connectorId: 'right-far_right' },
        {
          id: 'far_right_to_future',
          side: 'right',
          x: width - doorH,
          y: cy - doorW / 2,
          w: doorH,
          h: doorW,
          targetRoom: null,
          walkDir: [1, 0],
          lockedFuture: true,
          lockedMessage: 'Este camino aún está sellado para una futura aventura.',
        },
      ],
    };

    return doorsByRoom[room] || [];
  },

  getHousePortal(room, width, height) {
    const cx = Math.round(width / 2);
    const portalW = 54;
    const portalH = 44;
    const roomData = LEVEL_1.rooms[room];

    if (roomData && !roomData.isInterior) {
      return {
        type: 'enter',
        x: Math.round(width * 0.24),
        y: 72,
        w: portalW,
        h: portalH,
        targetRoom: `${room}_house`,
        walkDir: [0, -1],
      };
    }

    if (roomData?.isInterior) {
      // Si la sala usa máscara de colores (hitboxSrc), no dibuja el cuadro negro genérico
      if (roomData.hitboxSrc) return null;

      return {
        type: 'exit',
        x: cx - portalW / 2,
        y: height - portalH - 12,
        w: portalW,
        h: portalH,
        targetRoom: roomData.mapRoom,
        walkDir: [0, 1],
      };
    }

    return null;
  },

  getMapLayout(width, height) {
    const cx = Math.round(width / 2) - 55;
    const cy = Math.round(height / 2);
    const size = 76;
    const gap = 28;
    const step = size + gap;

    const rooms = {
      left:      { x: cx - step,     y: cy - size / 2,        w: size, h: size },
      center:    { x: cx,            y: cy - size / 2,        w: size, h: size },
      top:       { x: cx,            y: cy - size / 2 - step, w: size, h: size },
      bottom:    { x: cx,            y: cy - size / 2 + step, w: size, h: size },
      right:     { x: cx + step,     y: cy - size / 2,        w: size, h: size },
      far_right: { x: cx + step * 2, y: cy - size / 2,        w: size, h: size },
    };

    const connectors = [
      { id: 'left-center',     x: cx - gap,            y: cy - 12,             w: gap, h: 24 },
      { id: 'center-top',      x: cx + size / 2 - 12,  y: cy - size / 2 - gap, w: 24,  h: gap },
      { id: 'center-bottom',   x: cx + size / 2 - 12,  y: cy + size / 2,       w: 24,  h: gap },
      { id: 'center-right',    x: cx + size,           y: cy - 12,             w: gap, h: 24 },
      { id: 'right-far_right', x: cx + size + step,    y: cy - 12,             w: gap, h: 24 },
      { id: 'far_right-next',  x: cx + size + step * 2, y: cy - 12,            w: gap, h: 24, lockedFuture: true },
    ];

    return { rooms, connectors };
  },

  createInitialEntities(width, height) {
    return {
      flags: {
        rightSwitchPressed: false,
        fatherRoomInspectedCount: 0,
        hasSecondFloorKey: false,
      },
      enemies: [
        {
          id: 'north_guardian',
          room: 'top',
          x: Math.round(width / 2 - DRAW_SIZE / 2),
          y: 55,
          w: DRAW_SIZE,
          h: DRAW_SIZE,
          hp: 7,
          maxHp: 7,
          hitFlash: 0,
          shootTimer: 0,
          shootInterval: 70,
          bulletSpeed: 5,
          bulletSize: 20,
          damage: 1,
          isBoss: false,
          bossMusic: null, // aquí podrás poner la pista exclusiva del jefe
          active: true,
        },
      ],
      npcs: [
        {
          id: 'west_npc',
          room: 'left',
          x: Math.round(width * 0.22),
          y: Math.round(height / 2 - DRAW_H / 2),
          w: DRAW_SIZE,
          h: DRAW_H,
          sprite: [4, 0],
          solid: true,
          dialogueLines: [
            'hello world',
            'perdon fue un chiste, como sea quieres ir a ver mi cuarto?',
          ],
        },
      ],
      objects: [
        {
          id: 'east_chest',
          type: 'chest',
          room: 'right',
          x: Math.round(width * 0.68),
          y: Math.round(height / 2 - 24),
          w: 48,
          h: 48,
          solid: true,
          interactive: true,
          isOpen: false,
        },
        {
          id: 'right_switch',
          type: 'switch',
          room: 'right',
          x: Math.round(width * 0.52),
          y: Math.round(height * 0.28),
          w: 36,
          h: 36,
          solid: true,
          interactive: true,
          flagKey: 'rightSwitchPressed',
          onMessage: 'Presionaste el interruptor. Se escuchó abrir la puerta de la derecha.',
          offMessage: 'Desactivaste el interruptor. La puerta de la derecha se cerró.',
        },
      ],
    };
  },

  onResizeEntities(game, width, height) {
    const northEnemy = game.enemies.find((e) => e.id === 'north_guardian');
    if (northEnemy) {
      northEnemy.x = Math.round(width / 2 - northEnemy.w / 2);
    }

    const chest = game.objects.find((o) => o.id === 'east_chest');
    if (chest) {
      chest.x = Math.round(width * 0.68);
      chest.y = Math.round(height / 2 - chest.h / 2);
    }

    const sw = game.objects.find((o) => o.id === 'right_switch');
    if (sw) {
      sw.x = Math.round(width * 0.52);
      sw.y = Math.round(height * 0.28);
    }

    const npc = game.npcs.find((n) => n.id === 'west_npc');
    if (npc) {
      npc.x = Math.round(width * 0.22);
      npc.y = Math.round(height / 2 - npc.h / 2);
    }
  },
};