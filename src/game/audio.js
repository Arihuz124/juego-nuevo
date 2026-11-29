export function createAudioManager() {
  let currentTrackSrc = './assets/audio/music/song.mp3';
  const bgMusic = new Audio(currentTrackSrc);
  bgMusic.loop = true;
  bgMusic.volume = 0.4;
  let musicStarted = false;
  let isMuted = false;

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
      bgMusic.muted = isMuted;
      if (musicStarted) {
        bgMusic.play().catch(() => {});
      }
    },

    playSfx(sfxSrc, volume = 0.6) {
      if (!sfxSrc || isMuted) return;
      const sfx = new Audio(sfxSrc);
      sfx.volume = volume;
      sfx.play().catch(() => {});
    },

    toggleMute() {
      isMuted = !isMuted;
      bgMusic.muted = isMuted;
    },

    stopMusic() {
      bgMusic.pause();
    },
  };
}