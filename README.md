# Guía del Proyecto (Nota para el programador)

Hola banana del futuro, aquí tienes el mapa actualizado de la arquitectura del proyecto. El código está diseñado de forma **modular y desacoplada** para soportar de 3 a 5 niveles, múltiples jefes, música dinámica por zona y animaciones especiales sin tener que reescribir el motor base.

---

## 1. Recursos Visuales y Audio (`public/assets/`)
Aquí van todos los archivos multimedia limpios (imágenes y sonidos):
* **`public/assets/sprites/player/sprites.jpg`**: Hoja de sprites principal del personaje (caminatas, ataques y futuras poses especiales).
* **`public/assets/sprites/npcs/`**: Sprites de los personajes secundarios (estáticos o animados).
* **`public/assets/sprites/bosses/`**: Sprites de los jefes y sus proyectiles/ataques.
* **`public/assets/sprites/objects/`**: Cofres, interruptores, bloques empujables y decoración de los cuartos.
* **`public/assets/backgrounds/`**: Fondos dibujados para reemplazar los colores planos de cada sala.
* **`public/assets/ui/`**: Imágenes de interfaz (`mapa.png`, `corazon.png`, `corazonmedio.png`, `corazonvacio.png` e íconos de cooldown).
* **`public/assets/audio/music/`**: Pistas de música de fondo (`song.mp3`, temas de interiores/casas y temas exclusivos de jefes).
* **`public/assets/audio/sfx/`**: Efectos de sonido cortos (pasos, espadazos, magia, abrir cofres, voces de diálogo).

---

## 2. El Contenedor Principal (`src/App.jsx`)
Es el caparazón visual de React. **No contiene lógica de niveles ni físicas**, solo se encarga de:
* Montar el `<canvas>` a pantalla completa (`100vw` x `100vh`) y ejecutar el bucle principal a 60 FPS.
* Escuchar teclado (`WASD`, `E`, `Q`, `Tab`, `M`, `H`) y ratón, además de renderizar los botones flotantes y controles táctiles en móvil.
* Sincronizar automáticamente la música contextual en cada frame (`activeBossMusic` > música del cuarto actual > música por defecto del nivel).
* Bloquear el clic derecho y el menú contextual del navegador para que no estorben al jugar.

---

## 3. El Motor del Juego (`src/game/`)
Toda la lógica pura vive aquí dividida por responsabilidades genéricas:

* **`constants.js`**: Configuración global del motor: medidas del canvas, velocidades, vida/maná máximos (`14` HP / `7` maná), tiempos de cooldown (`ATTACK_COOLDOWN_FRAMES`, `MAGIC_COOLDOWN_FRAMES`, `HEAL_HOLD_FRAMES`), dimensiones de la grilla (`COLS`, `ROWS`) y coordenadas `[fila, columna]` de `WALK_ANIMS`, `ATTACK_ANIMS` y `SPECIAL_ANIMS` (curación y magia).
* **`levels/index.js`**: Registro central de todos los niveles del juego (`LEVELS`, `DEFAULT_LEVEL_ID` y `getLevelData()`). Aquí se conectan `level1.js`, `level2.js`, etc.
* **`levels/level1.js`**: Definición completa y aislada del **Nivel 1**:
  * Sus cuartos exteriores (`left`, `center`, `top`, `bottom`, `right`, `far_right`) e interiores de casas (`*_house`), cada uno con su color, `bgSrc`, `mapRoom` y pista de `music`.
  * Sus puertas entre cuartos (`getRoomDoors`), portales de casas (`getHousePortal`) y diseño del mapa con niebla de guerra (`getMapLayout`).
  * Sus entidades iniciales (`createInitialEntities`): banderas (`flags`), enemigos/jefes (`enemies`), personajes (`npcs`) y objetos (`objects`), además de su ajuste al redimensionar pantalla (`onResizeEntities`).
* **`assets.js`**: Cargador de imágenes. Importa la hoja de sprites del jugador eliminando el fondo negro exterior (`removeExteriorBlack`), carga los corazones de la UI y precarga automáticamente los fondos de todos los cuartos registrados en `LEVELS`.
* **`audio.js`**: Gestor de sonido. Controla la música de fondo (`startMusic`, `toggleMute`, `stopMusic`), cambia de pista sin cortes si dos cuartos comparten la misma canción (`changeMusic`) y reproduce efectos cortos (`playSfx`).
* **`state.js`**: Memoria y ciclo de vida de la partida. Gestiona el estado activo (`currentLevel`, `room`, vida, maná, cooldowns, entidades activas del nivel), el guardado/carga multi-nivel en `localStorage` (`saveCheckpoint`, `loadSavedGame`, `respawnAtLastCheckpoint`), el cambio entre niveles (`switchLevel`), el teletransporte desde el mapa (`teleportToRoom`), las caminatas automáticas (`startAutoWalk`) y la ranura genérica de animaciones especiales (`startActionAnim`).
* **`physics.js`**: Matemáticas de colisión genéricas. Calcula hitboxes del jugador, espada (`getSwordHitbox`) y entidades dinámicas (`getEntityBox`, `getNpcBox`), filtra las entidades activas de la sala actual (`getRoomEnemies`, `getRoomNpcs`, `getRoomObjects`) y valida puertas abiertas o condicionadas por banderas (`isDoorUnlocked`).
* **`player.js`**: Controla al jugador: reproducción de animaciones especiales (`actionAnim`), canalización de curación al mantener `Q` 3 segundos, ataque con espada contra cualquier enemigo activo en la sala, movimiento en 8 direcciones con colisiones y cruce de portales de casas o puertas entre cuartos.
* **`npcs.js`**: Ejecuta las rutinas de actualización (`onUpdate`) de los NPCs presentes en la sala actual (patrullajes, animaciones o comportamiento autónomo).
* **`interactions.js`**: Maneja la tecla `E` y el sistema de diálogos letra por letra (`openDialogue`, `advanceDialogue`, `updateDialogue`). Soporta retratos dinámicos (`speakerSprite`), interacción con objetos (`chest`, `switch` o `onInteract` personalizados), puertas bloqueadas y acciones encadenadas al cerrar un diálogo (`onComplete`, ideal para iniciar combates contra jefes).
* **`combat.js`**: Motor de combate genérico para la sala actual. Actualiza los proyectiles mágicos del jugador (`playerBullets`), ejecuta la IA o patrones personalizados (`onAttackPattern`) de todos los enemigos/jefes activos en el cuarto, y gestiona el daño recibido y el *respawn* en el último checkpoint.
* **`renderer.js`**: El pintor del canvas. Dibuja por capas: menú de inicio, fondo de sala, puertas, portales de casa, objetos, enemigos/jefes con su barra de vida, proyectiles, NPCs, jugador (priorizando `actionAnim` > ataque > caminata), HUD superior derecho (corazones y maná), HUD inferior izquierdo (cooldowns `ATK` y `MAG`), guía de controles (`H`), caja de diálogo con retrato dinámico y mapa interactivo (`Tab`).

---

## 4. Guía rápida para futuras ampliaciones
* **Agregar un nuevo nivel (Nivel 2 al 5):** Crear `src/game/levels/level2.js` copiando la estructura de `level1.js`, registrarlo en `src/game/levels/index.js` y llamarlo con `switchLevel(game, 'level2')`.
* **Agregar un jefe con diálogo, pose de espada y música propia:** Definir el enemigo en `enemies` dentro del archivo del nivel con `bossMusic: './assets/audio/music/jefe.mp3'` y `active: false`. En su NPC o detonador de diálogo, usar `onDialogueComplete` para llamar a `startActionAnim(...)` (pose de espada pausada) y, al terminar esa animación, activar `enemy.active = true` y asignar `game.activeBossMusic = enemy.bossMusic`.
* **Activar animaciones de curación o disparo con `Q`:** Rellenar las coordenadas `[fila, columna]` en `SPECIAL_ANIMS.heal` y `SPECIAL_ANIMS.cast` dentro de `src/game/constants.js`.
