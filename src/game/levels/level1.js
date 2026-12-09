import { DRAW_SIZE, DRAW_H } from '../constants';
import { openDialogue } from '../interactions';
export const LEVEL_1 = {
  id: 'level1',
  name: 'Nivel 1',
  startRoom: 'left_house',
  startDirKey: '0,1',
  startCardinal: 'down',
  startWalkDir: [0, 1],
  startSpawn: { spawnColor: 'green', spawnSide: 'bottom', walkDir: [0, 1] },
  checkpointRoom: 'bottom',
  defaultMusic: './assets/audio/music/song.mp3',

  rooms: {
    // Cuartos exteriores
    left:      {
      color: '#6c5ce7',
      bgSrc: './assets/backgrounds/barrio_protagonista.jpg',
      hitboxSrc: './assets/backgrounds/barrio_protagonista-hitbox.jpg',
      mapRoom: 'left',
      music: './assets/audio/music/song.mp3',
      maskZones: {
        blue: {
          solid: true,
          trigger: 'interact',
          targetRoom: 'left_house',
          spawnColor: 'purple',
          spawnSide: 'bottom',
          walkDir: [-1, 1],
          saveReturnPoint: true,
        },
        shield: {
          solid: false,
          trigger: 'step',
          targetRoom: 'plazacentral1',
          spawnColor: 'shield',
          spawnSide: 'left',
          walkDir: [1, 0],
        },
      },
    },
// fin de cambios
    plazacentral1: {
      color: '#d63031',
      bgSrc: './assets/backgrounds/plazacentral1.png',
      hitboxSrc: './assets/backgrounds/plazacentral1-hitbox.jpg',
      mapRoom: 'plazacentral1',
      music: './assets/audio/music/song.mp3',
    },
    plazacentral2: {
      color: '#c0392b',
      bgSrc: null, // pon aquí tu ruta ej: './assets/backgrounds/plazacentral2.png'
      hitboxSrc: './assets/backgrounds/plazacentral2-hitbox.jpg',
      mapRoom: 'plazacentral2',
      music: './assets/audio/music/song.mp3',
    },
    plazacentral3: {
      color: '#e17055',
      bgSrc: null, // pon aquí tu ruta ej: './assets/backgrounds/plazacentral3.png'
      hitboxSrc: './assets/backgrounds/plazacentral3-hitbox.jpg',
      mapRoom: 'plazacentral3',
      music: './assets/audio/music/song.mp3',
    },
    plazacentral4: {
      color: '#b33939',
      bgSrc: null, // pon aquí tu ruta ej: './assets/backgrounds/plazacentral4.png'
      hitboxSrc: './assets/backgrounds/plazacentral4-hitbox.jpg',
      mapRoom: 'plazacentral4',
      music: './assets/audio/music/song.mp3',
    },
    top:       { color: '#00b894', bgSrc: null, mapRoom: 'top',       music: './assets/audio/music/song.mp3' },
    bottom:    { color: '#0984e3', bgSrc: null, mapRoom: 'bottom',    music: './assets/audio/music/song.mp3' },
    right:     { color: '#fdcb6e', bgSrc: null, mapRoom: 'right',     music: './assets/audio/music/song.mp3' },
    far_right: { color: '#e17055', bgSrc: null, mapRoom: 'far_right', music: './assets/audio/music/song.mp3' },

    // Interiores de casas (puedes asignarles otra pista en `music` a futuro)
    left_house: {
      color: '#4b3f9e',
      bgSrc: './assets/backgrounds/02_sala_unificada.jpg',
      hitboxSrc: './assets/backgrounds/02_sala_unificada-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      entrySpawn: { spawnColor: 'purple', spawnSide: 'bottom', walkDir: [-1, 1] },
      maskZones: {
        purple: {
          solid: true,
          trigger: 'interact',
          exitToExterior: true,
          spawnColor: 'blue',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
        green: {
          solid: false,
          trigger: 'step',
          targetRoom: 'left_house_upstairs',
          spawnColor: 'green',
          spawnSide: 'top',
          walkDir: [0, -1],
          facing: 'up',
          saveReturnPoint: true,
        },
        boots: {
          solid: true,
          trigger: 'interact',
          onInteract: (game) => {
            const count = game.flags?.fatherRoomInspectedCount || 0;
            if (count >= 4) {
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
        shield: {
          solid: true,
          trigger: 'interact',
          targetRoom: 'left_house_kitchen',
          spawnColor: 'shield',
          spawnSide: 'bottom',
          walkDir: [0, -1],
          saveReturnPoint: true,
        },
      },
      music: './assets/audio/music/song.mp3',
    },
    left_house_kitchen: {
      color: '#5a3e6e',
      bgSrc: './assets/backgrounds/01_cocina_unificada.jpg',
      hitboxSrc: './assets/backgrounds/01_cocina_unificada-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        shield: {
          solid: false,
          trigger: 'step',
          targetRoom: 'left_house',
          spawnColor: 'shield',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
      },
      music: './assets/audio/music/song.mp3',
    },
    left_house_upstairs: {
      color: '#3c3182',
      bgSrc: './assets/backgrounds/05_pasillo_segundo_piso.jpg',
      hitboxSrc: './assets/backgrounds/05_pasillo_segundo_piso-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        green: {
          solid: false,
          trigger: 'step',
          targetRoom: 'left_house',
          spawnColor: 'green',
          spawnSide: 'bottom',
          walkDir: [0, 1],
        },
        purple: {
          solid: false,
          trigger: 'step',
          targetRoom: 'left_house_middle_room',
          spawnColor: 'purple',
          spawnSide: 'bottom',
          walkDir: [0, -1],
          facing: 'up',
          saveReturnPoint: true,
        },
        mint: {
          solid: true,
          trigger: 'interact',
          requiresFlag: 'hasSecondFloorKey',
          lockedMessage:
            'Esta puerta está cerrada con llave. Revisa las 7 cosas del cuarto de mi padre y habla con él abajo.',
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
      bgSrc: './assets/backgrounds/04_dormitorio_padres.jpg',
      hitboxSrc: './assets/backgrounds/04_dormitorio_padres-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        purple: {
          solid: false,
          trigger: 'step',
          targetRoom: 'left_house_upstairs',
          spawnColor: 'purple',
          spawnSide: 'bottom',
          walkDir: [0, 1],
          facing: 'down',
        },
        cyan: {
          solid: false,
          trigger: 'interact',
          margin: 52,
          lines: [
            'unas tijeras viejas - deben estar algo oxidadas pero igual se ven utiles',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_tijeras_viejas) {
              game.flags.inspected_tijeras_viejas = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        apple: {
          solid: true,
          trigger: 'interact',
          lines: [
            'una brujula casi nueva, muy linda',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_brujula) {
              game.flags.inspected_brujula = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        light: {
          solid: true,
          trigger: 'interact',
          lines: [
            'no veo como una linterna me ayudaria, pero es linda',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_linterna) {
              game.flags.inspected_linterna = true;
              game.flags.fatherRoomInspectedCount = (game.flags.fatherRoomInspectedCount || 0) + 1;
            }
          },
        },
        boots: {
          solid: true,
          trigger: 'interact',
          lines: [
            'unos viejos libros, pero seran utiles para leer luego',
          ],
          onComplete: (game) => {
            if (!game.flags.inspected_libros_viejos) {
              game.flags.inspected_libros_viejos = true;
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
      bgSrc: './assets/backgrounds/03_cuarto_protagonista.jpg',
      hitboxSrc: './assets/backgrounds/03_cuarto_protagonista-hitbox.jpg',
      mapRoom: 'left',
      isInterior: true,
      maskZones: {
        mint: {
          solid: false,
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
      left: [],
      plazacentral1: [
        { id: 'pc1_to_pc2', side: 'right', x: width - doorH, y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'plazacentral2', walkDir: [1, 0],  connectorId: 'pc1-pc2' },
        { id: 'pc1_to_pc3', side: 'top',   x: cx - doorW / 2, y: 0,              w: doorW, h: doorH, targetRoom: 'plazacentral3', walkDir: [0, -1], connectorId: 'pc1-pc3' },
      ],
      plazacentral2: [
        { id: 'pc2_to_pc1', side: 'left', x: 0,              y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'plazacentral1', walkDir: [-1, 0], connectorId: 'pc1-pc2' },
        { id: 'pc2_to_pc4', side: 'top',  x: cx - doorW / 2, y: 0,              w: doorW, h: doorH, targetRoom: 'plazacentral4', walkDir: [0, -1], connectorId: 'pc2-pc4' },
      ],
      plazacentral3: [
        { id: 'pc3_to_pc4', side: 'right',  x: width - doorH, y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'plazacentral4', walkDir: [1, 0], connectorId: 'pc3-pc4' },
        { id: 'pc3_to_pc1', side: 'bottom', x: cx - doorW / 2, y: height - doorH, w: doorW, h: doorH, targetRoom: 'plazacentral1', walkDir: [0, 1], connectorId: 'pc1-pc3' },
      ],
      plazacentral4: [
        { id: 'pc4_to_pc3', side: 'left',   x: 0,              y: cy - doorW / 2, w: doorH, h: doorW, targetRoom: 'plazacentral3', walkDir: [-1, 0], connectorId: 'pc3-pc4' },
        { id: 'pc4_to_pc2', side: 'bottom', x: cx - doorW / 2, y: height - doorH, w: doorW, h: doorH, targetRoom: 'plazacentral2', walkDir: [0, 1],  connectorId: 'pc2-pc4' },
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
      // Si el exterior ya usa máscara de colores (ej. barrio_protagonista-hitbox.jpg), no dibuja cuadro negro
      if (roomData.hitboxSrc) return null;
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
    const half = Math.round(size / 2);
    const gap = 28;
    const step = size + gap;

    // Plaza central dividida en 4 partes:
    // 3 | 4
    // 1 | 2
    const rooms = {
      left:          { x: cx - step,     y: cy - half,        w: size, h: size },
      plazacentral1: { x: cx,            y: cy,               w: half, h: half },
      plazacentral2: { x: cx + half,     y: cy,               w: half, h: half },
      plazacentral3: { x: cx,            y: cy - half,        w: half, h: half },
      plazacentral4: { x: cx + half,     y: cy - half,        w: half, h: half },
      top:           { x: cx,            y: cy - half - step, w: size, h: size },
      bottom:        { x: cx,            y: cy + half + gap,  w: size, h: size },
      right:         { x: cx + step,     y: cy - half,        w: size, h: size },
      far_right:     { x: cx + step * 2, y: cy - half,        w: size, h: size },
    };

    const connectors = [
      { id: 'pc1-pc2',        x: cx + half - 2,         y: cy + half / 2 - 4, w: 4,   h: 8 },
      { id: 'pc3-pc4',        x: cx + half - 2,         y: cy - half / 2 - 4, w: 4,   h: 8 },
      { id: 'pc1-pc3',        x: cx + half / 2 - 4,     y: cy - 2,            w: 8,   h: 4 },
      { id: 'pc2-pc4',        x: cx + half + half / 2 - 4, y: cy - 2,         w: 8,   h: 4 },
      { id: 'center-top',     x: cx + half - 12,        y: cy - half - gap,   w: 24,  h: gap },
      { id: 'center-bottom',  x: cx + half - 12,        y: cy + half,         w: 24,  h: gap },
      { id: 'center-right',   x: cx + size,             y: cy - 12,           w: gap, h: 24 },
      { id: 'right-far_right', x: cx + size + step,     y: cy - 12,           w: gap, h: 24 },
      { id: 'far_right-next', x: cx + size + step * 2,  y: cy - 12,           w: gap, h: 24, lockedFuture: true },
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
        {
          id: 'pilar_planta_pc1',
          type: 'prop',
          room: 'plazacentral1',
          spriteKey: 'pilarPlanta',
          // Mueve estos valores para cuadrar posición y tamaño a tu gusto:
          x: 0,
          y: 0,
          w: width,
          h: height,
          solid: false,      // false = no bloquea paso; true = colisiona
          abovePlayer: true, // true = se dibuja encima del personaje (pasa por detrás)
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
    const pilar = game.objects.find((o) => o.id === 'pilar_planta_pc1');
    if (pilar) {
      pilar.x = 0;
      pilar.y = 0;
      pilar.w = width;
      pilar.h = height;
    }
    
    

    
  },
};