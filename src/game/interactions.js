import {
  isNear,
  getPlayerBox,
  getEntityBox,
  getNpcBox,
  getRoomObjects,
  getRoomNpcs,
  isDoorUnlocked,
} from './physics';
import { getLevelData } from './levels';
import { SFX } from './constants';

export function openDialogue(
  game,
  { lines, speakerSprite = null, voiceSfx = SFX.dialogueDefault, onComplete = null }
) {
  game.dialogue = {
    active: true,
    speakerSprite,
    voiceSfx,
    lines,
    lineIndex: 0,
    charIndex: 0,
    timer: 0,
    onComplete,
  };
  game.keys = {};
  game.isMoving = false;
}

export function advanceDialogue(game) {
  const currentLine = game.dialogue.lines[game.dialogue.lineIndex] || '';
  if (game.dialogue.charIndex < currentLine.length) return;

  game.dialogue.lineIndex += 1;
  if (game.dialogue.lineIndex >= game.dialogue.lines.length) {
    const callback = game.dialogue.onComplete;
    game.dialogue.active = false;
    game.dialogue.onComplete = null;
    game.keys = {};
    if (typeof callback === 'function') {
      callback(game);
    }
  } else {
    game.dialogue.charIndex = 0;
    game.dialogue.timer = 0;
  }
}

export function updateDialogue(game, audio) {
  const currentLine = game.dialogue.lines[game.dialogue.lineIndex] || '';
  if (game.dialogue.charIndex < currentLine.length) {
    game.dialogue.timer += 1;
    if (game.dialogue.timer >= 2) {
      game.dialogue.timer = 0;
      const nextChar = currentLine[game.dialogue.charIndex];
      game.dialogue.charIndex += 1;

      // Suena cada 3 letras visibles (ignorando espacios) para que suene fluido y no saturado
      if (nextChar && nextChar !== ' ' && game.dialogue.charIndex % 3 === 1) {
        audio?.playSfx(game.dialogue.voiceSfx || SFX.dialogueDefault, {
          volume: 0.45,
          pitchRange: 0.08,
        });
      }
    }
  }
}

export function handleInteractionKey(game, audio) {
  const pBox = getPlayerBox(game);

  // 1. Objetos interactuables de la sala actual (cofres, interruptores, inspecciones)
  for (const obj of getRoomObjects(game)) {
    if (!obj.interactive) continue;
    if (!isNear(pBox, getEntityBox(obj))) continue;

    if (obj.type === 'chest') {
      obj.isOpen = !obj.isOpen;
      audio?.playSfx(obj.interactSfx || SFX.chestToggle, { volume: 0.65 });
      return true;
    }

    if (obj.type === 'switch' && obj.flagKey) {
      const nextVal = !game.flags[obj.flagKey];
      game.flags[obj.flagKey] = nextVal;
      audio?.playSfx(obj.interactSfx || SFX.switchPress, { volume: 0.65 });
      openDialogue(game, {
        speakerSprite: obj.speakerSprite || null,
        lines: [nextVal ? obj.onMessage : obj.offMessage],
      });
      return true;
    }

    if (typeof obj.onInteract === 'function') {
      obj.onInteract(obj, game);
      return true;
    }
  }

  // 2. NPCs de la sala actual (con retrato propio y callback opcional al terminar)
  for (const npc of getRoomNpcs(game)) {
    if (isNear(pBox, getNpcBox(npc))) {
      if (typeof npc.onInteract === 'function') {
        npc.onInteract(npc, game);
        return true;
      }
      if (npc.dialogueLines?.length > 0) {
        openDialogue(game, {
          speakerSprite: npc.portrait || npc.sprite || null,
          voiceSfx: npc.voiceSfx || (npc.isBoss ? SFX.dialogueBoss : SFX.dialogueDefault),
          lines: npc.dialogueLines,
          onComplete: npc.onDialogueComplete || null,
        });
        return true;
      }
    }
  }

  // 3. Puertas bloqueadas de la sala actual
  const levelData = getLevelData(game.currentLevel);
  const doors = levelData.getRoomDoors(game.room, game.width, game.height);
  for (const door of doors) {
    if (!isDoorUnlocked(game, door) && isNear(pBox, door, 24)) {
      audio?.playSfx(door.lockedSfx || SFX.doorLocked, { volume: 0.55 });
      openDialogue(game, {
        speakerSprite: null,
        lines: [
          door.lockedMessage ||
            (door.lockedFuture
              ? 'Este camino aún está sellado para una futura aventura.'
              : 'La puerta está cerrada con llave. Busca un interruptor para abrirla.'),
        ],
      });
      return true;
    }
  }

  return false;
}