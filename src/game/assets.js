import { COLS, ROWS, MASK_COLORS } from './constants';
import { LEVELS } from './levels';

function removeExteriorBlack(img) {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = img.naturalWidth;
  offCanvas.height = img.naturalHeight;
  const ctx = offCanvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, offCanvas.width, offCanvas.height);
  const data = imgData.data;
  const w = offCanvas.width;
  const h = offCanvas.height;

  const cellW = Math.floor(w / COLS);
  const cellH = Math.floor(h / ROWS);
  const visited = new Uint8Array(w * h);

  const isBlack = (x, y) => {
    const idx = (y * w + x) * 4;
    return data[idx] < 30 && data[idx + 1] < 30 && data[idx + 2] < 30;
  };

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x0 = c * cellW;
      const y0 = r * cellH;
      const x1 = Math.min(w, (c + 1) * cellW);
      const y1 = Math.min(h, (r + 1) * cellH);

      const queue = [];
      const pushIfBlack = (x, y) => {
        const pos = y * w + x;
        if (!visited[pos] && isBlack(x, y)) {
          visited[pos] = 1;
          queue.push(x, y);
        }
      };

      for (let x = x0; x < x1; x++) {
        pushIfBlack(x, y0);
        pushIfBlack(x, y1 - 1);
      }
      for (let y = y0; y < y1; y++) {
        pushIfBlack(x0, y);
        pushIfBlack(x1 - 1, y);
      }

      let head = 0;
      while (head < queue.length) {
        const cx = queue[head++];
        const cy = queue[head++];
        data[(cy * w + cx) * 4 + 3] = 0;

        if (cx > x0) pushIfBlack(cx - 1, cy);
        if (cx + 1 < x1) pushIfBlack(cx + 1, cy);
        if (cy > y0) pushIfBlack(cx, cy - 1);
        if (cy + 1 < y1) pushIfBlack(cx, cy + 1);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return offCanvas;
}

//aqui empieza el cambio
function buildHitboxMask(img) {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = img.naturalWidth;
  offCanvas.height = img.naturalHeight;
  const ctx = offCanvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, offCanvas.width, offCanvas.height);
  const data = imgData.data;
  const w = offCanvas.width;
  const h = offCanvas.height;

  const colorEntries = Object.entries(MASK_COLORS); // [['red', [255,0,0]], ...]
  // 0 = transparente/caminable, 1..N = índice en colorEntries + 1
  const grid = new Uint8Array(w * h);
  const zoneBounds = {};

  const addPointToZone = (colorName, x, y) => {
    if (!zoneBounds[colorName]) {
      zoneBounds[colorName] = { minX: x, minY: y, maxX: x, maxY: y };
    } else {
      const z = zoneBounds[colorName];
      if (x < z.minX) z.minX = x;
      if (y < z.minY) z.minY = y;
      if (x > z.maxX) z.maxX = x;
      if (y > z.maxY) z.maxY = y;
    }
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      let bestIndex = -1;
      let bestDist = 24; // Estricto para distinguir tonos cercanos (#00ff9b vs #00ff36, etc.)

      for (let i = 0; i < colorEntries.length; i++) {
        const [colorName, [tr, tg, tb]] = colorEntries[i];
        if (colorName === 'red') {
          if (r >= 215 && g <= 45 && b <= 45) {
            const manhattan = Math.abs(r - tr) + Math.abs(g - tg) + Math.abs(b - tb);
            if (manhattan < 55) {
              bestIndex = i;
              break;
            }
          }
          continue;
        }

        const dr = r - tr;
        const dg = g - tg;
        const db = b - tb;
        const euclidDist = Math.hypot(dr, dg, db);
        if (euclidDist <= bestDist) {
          bestDist = euclidDist;
          bestIndex = i;
        }
      }

      if (bestIndex !== -1) {
        grid[y * w + x] = bestIndex + 1;
        const colorName = colorEntries[bestIndex][0];
        if (colorName !== 'red') {
          addPointToZone(colorName, x, y);
        }
      }
    }
  }

  const zones = {};
  for (const [colorName, b] of Object.entries(zoneBounds)) {
    zones[colorName] = {
      nx: b.minX / w,
      ny: b.minY / h,
      nw: (b.maxX - b.minX + 1) / w,
      nh: (b.maxY - b.minY + 1) / h,
    };
  }

  return { width: w, height: h, grid, zones, colorNames: colorEntries.map(([k]) => k) };
}
//aqui termina el cambio

export function loadGameAssets() {
  const assets = {
    cleanSheet: null,
    mapImg: null,
    heartFull: null,
    heartHalf: null,
    heartEmpty: null,
    manaFull: null,
    manaEmpty: null,
    slotFrame: null,
    backgrounds: {}, // clave: `${levelId}:${roomKey}`
    hitboxMasks: {}, // clave: `${levelId}:${roomKey}`
    cooldownIcons: {
      attack: null,
      magic: null,
    },
    npcs: {},
    bosses: {},
    objects: {},
  };

  const loadImage = (src, onLoad) => {
    const img = new Image();
    img.src = src;
    img.onload = () => onLoad(img);
  };

  loadImage('./assets/sprites/player/sprites.jpg', (rawImg) => {
    assets.cleanSheet = removeExteriorBlack(rawImg);
  });

  loadImage('./assets/ui/mapa.png', (img) => {
    assets.mapImg = img;
  });

  loadImage('./assets/ui/corazon.png', (img) => {
    assets.heartFull = img;
  });
  loadImage('./assets/ui/corazonmedio.png', (img) => {
    assets.heartHalf = img;
  });
  loadImage('./assets/ui/corazonvacio.png', (img) => {
    assets.heartEmpty = img;
  });
  loadImage('./assets/ui/mana.png', (img) => {
    assets.manaFull = img;
  });
  loadImage('./assets/ui/manavacio.png', (img) => {
    assets.manaEmpty = img;
  });
  loadImage('./assets/ui/marco.png', (img) => {
    assets.slotFrame = img;
  });
  loadImage('./assets/ui/baculo.png', (img) => {
    assets.cooldownIcons.attack = img;
  });
  loadImage('./assets/ui/libro.png', (img) => {
    assets.cooldownIcons.magic = img;
  });
  loadImage('./assets/sprites/objects/pilar-planta.png', (img) => {
    assets.objects.pilarPlanta = img;
  });

  // Carga automática de fondos y máscaras de hitbox de todos los niveles registrados
  for (const [levelId, levelData] of Object.entries(LEVELS)) {
    for (const [roomKey, roomData] of Object.entries(levelData.rooms)) {
      if (roomData.bgSrc) {
        loadImage(roomData.bgSrc, (img) => {
          assets.backgrounds[`${levelId}:${roomKey}`] = img;
        });
      }
      if (roomData.hitboxSrc) {
        loadImage(roomData.hitboxSrc, (img) => {
          assets.hitboxMasks[`${levelId}:${roomKey}`] = buildHitboxMask(img);
        });
      }
    }
  }

  return assets;
}