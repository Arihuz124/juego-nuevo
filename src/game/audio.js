export function createAudioManager() {
  let currentTrackSrc = './assets/audio/music/song.mp3';
  const bgMusic = new Audio(currentTrackSrc);
  bgMusic.loop = true;
  bgMusic.volume = 0.4;
  let musicStarted = false;
  let isMusicMuted = false;
  let isSfxMuted = false;
  const sfxCache = new Map();
  return {
    startMusic() {
      if (!musicStarted) {
        bgMusic
          .play()
          .then(() => {
            musicStarted = true;
          })
          .catch(() => {});
      }
    },

    // Cambia la música solo si la nueva pista es distinta (evita reinicios entre cuartos con misma canción)
    changeMusic(nextSrc) {
      if (!nextSrc || nextSrc === currentTrackSrc) return;
      currentTrackSrc = nextSrc;
      bgMusic.pause();
      bgMusic.src = nextSrc;
      bgMusic.currentTime = 0;
      bgMusic.muted = isMusicMuted;
      if (musicStarted) {
        bgMusic.play().catch(() => {});
      }
    },

    playSfx(sfxSrc, { volume = 0.6, pitchRange = 0 } = {}) {
      if (!sfxSrc || isSfxMuted) return;

      let baseAudio = sfxCache.get(sfxSrc);
      if (!baseAudio) {
        baseAudio = new Audio(sfxSrc);
        baseAudio.preload = 'auto';
        sfxCache.set(sfxSrc, baseAudio);
      }

      // Clonar permite solapar sonidos rápidos (pasos o letras de diálogo) sin cortarse entre sí
      const instance = baseAudio.cloneNode();
      instance.volume = Math.max(0, Math.min(1, volume));
      if (pitchRange > 0) {
        instance.playbackRate = 1 + (Math.random() * 2 - 1) * pitchRange;
      }
      instance.play().catch(() => {});
    },

    toggleMute() {
      isMusicMuted = !isMusicMuted;
      bgMusic.muted = isMusicMuted;
    },

    toggleSfxMute() {
      isSfxMuted = !isSfxMuted;
    },

    stopMusic() {
      bgMusic.pause();
    },
  };
}