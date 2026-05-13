# 🗡️ Dungeon Crawler

A browser-based 2D dungeon crawler built with vanilla JavaScript and the HTML5 Canvas API. Fight through endless waves of orcs in a pixel-art dungeon, survive as long as possible, and beat your high score.

---

## 📋 Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [How to Play](#how-to-play)
- [Architecture](#architecture)
  - [Player](#player-class)
  - [Orc](#orc-class)
  - [Game Loop](#game-loop)
  - [Map System](#map-system)
- [Animation System](#animation-system)
- [Combat System](#combat-system)
- [Wave System](#wave-system)
- [Hz / Refresh Rate Handling](#hz--refresh-rate-handling)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## ✨ Features

- Frame-rate independent movement and animation via configurable Hz input
- Wave-based enemy spawning with increasing difficulty
- Sprite-sheet animation system with directional flipping
- Anti-overlapping AI logic for multiple enemies
- Procedurally generated dungeon floor tiles
- Dual-canvas rendering (background tiles + game entities)
- Responsive game-over overlay with final stats

---

## 📁 Project Structure

```
dungeon-crawler/
├── index.html              # Main HTML entry point
├── style.css               # Layout and canvas styling
├── page/
│   └── index.js            # Game loop, map, initialization
├── domain/
│   ├── Player.js           # Player class
│   └── Orc.js              # Orc (enemy) class
└── assets/
    ├── Dungeon_Tileset.png
    ├── Soldier.png
    ├── Flipped_Soldier.png
    ├── Orc.png
    └── Flipped_Orc.png
```

---

## 🚀 Getting Started

No build tools or dependencies are required. The project runs entirely in the browser.

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/dungeon-crawler.git
   cd dungeon-crawler
   ```

2. **Serve the files** with a local HTTP server (required for ES module imports)

   Using VS Code: install the **Live Server** extension and click *Go Live*.

   Using Node.js:
   ```bash
   npx serve .
   ```

   Using Python:
   ```bash
   python -m http.server 8080
   ```

3. **Open** `http://localhost:8080` (or whichever port your server uses) in your browser.

> ⚠️ Opening `index.html` directly via `file://` will not work due to ES module CORS restrictions.

---

## 🎮 How to Play

| Input | Action |
|-------|--------|
| `W` `A` `S` `D` | Move the player |
| `SPACE` | Attack |

- Defeat all orcs in a wave to trigger the next wave.
- Each wave spawns more enemies than the last.
- The game ends when the player's health reaches 0.
- Set your **monitor refresh rate** in the Settings panel for correct game speed.

---

## 🏗️ Architecture

### Player Class

`domain/Player.js`

Manages everything related to the player character:

| Property | Description |
|----------|-------------|
| `health` | Starts at 100; game over at 0 |
| `attackPower` | Damage dealt to enemies (15) |
| `score` | Incremented by 10 per orc kill |
| `speed` | Derived from Hz: `(180 / hz) * 1.5` |
| `forcedFrame` | Locks the current animation for a fixed number of frames |
| `deathAnimationFinished` | Signals the game loop to show the game-over screen |

Key methods:

- `update(keys, enemies, gameFrame)` — processes input, movement, and attack logic each frame
- `handleCombatLogic(enemies)` — applies damage to enemies in range during the attack animation window
- `receiveHit(damage)` — reduces health and triggers the appropriate animation
- `updateAnimationFrames(gameFrame)` — advances sprite frames at a fixed sub-rate
- `draw()` — renders the player sprite onto the canvas
- `reset()` — restores all properties to their initial values for a new match

### Orc Class

`domain/Orc.js`

Manages enemy AI and rendering:

| Property | Description |
|----------|-------------|
| `health` | Starts at 50 |
| `attackPower` | Damage dealt to player (20) |
| `speed` | Derived from Hz: `120 / hz` |
| `forcedFrame` | Locks the attack animation |
| `scoreCounted` | Prevents duplicate score increments on death |
| `deathAnimationFinished` | Signals the game loop that this orc is done |

Key methods:

- `update(player, gameFrame)` — chase AI, proximity attack trigger, score update on death
- `handleCombatLogic(player)` — deals damage to the player in the correct attack window
- `receiveHit(damage)` — reduces health, triggers hit or death animation
- `draw()` — renders the orc sprite onto the canvas

### Game Loop

`page/index.js` — `animate()`

The main loop runs via `requestAnimationFrame` and executes the following steps each frame:

1. **Clear** the game canvas
2. **Update** the player
3. **Anti-overlapping pass** — pushes overlapping orcs apart using vector separation
4. **Update and draw** each orc
5. **Draw** the player on top
6. **Update HUD** (HP, score, time)
7. **Check game over** condition
8. **Check wave completion** and trigger next wave after a 2-second delay

### Map System

The dungeon background is drawn once onto a dedicated `bgCanvas` using a tileset image. The 10×16 tile map is defined as a 2D array of tile IDs. Floor and top-wall tiles are randomised on each page load to add visual variety. Each tile is rendered as a 64×64 pixel cell sourced from a 16×16 px region of the tileset.

---

## 🎞️ Animation System

Both `Player` and `Orc` use a sprite-sheet with rows representing animation states:

**Player rows (`Soldier.png`):**

| Row | State |
|-----|-------|
| 0 | Idle |
| 1 | Walk |
| 2 | Attack |
| 5 | Hit |
| 6 | Death |

**Orc rows (`Orc.png`):**

| Row | State |
|-----|-------|
| 0 | Idle |
| 1 | Walk |
| 2 | Attack |
| 4 | Hit |
| 5 | Death |

**Directional flipping** is handled by loading a pre-flipped sprite sheet (`Flipped_Soldier.png`, `Flipped_Orc.png`) and reading columns in reverse order (`7 - frameX` or `8 - frameX`), avoiding any canvas `scale(-1, 1)` transform.

Frame advancement is throttled by `gameFrame % floor(hz / 6) === 0`, making animation speed independent of frame rate.

---

## ⚔️ Combat System

Combat uses a **hitbox + timing window** approach rather than collision shapes:

- The attack animation is locked for `floor(hz / 1.5)` frames (player) or `hz` frames (orc).
- Damage is only applied **once per swing**, after the animation reaches its midpoint (`forcedFrame < floor(hz / 2)`).
- The player checks a rectangular zone of ±70px (X) / ±40px (Y) in the direction they are facing.
- Each orc checks ±60px (X) / ±35px (Y) against the player.
- The `isHit` flag prevents multiple damage applications in the same swing.

---

## 🌊 Wave System

- Wave 1 spawns `floor(random * 3) + 1` orcs; wave N spawns `floor(random * 3) + N`.
- A wave is considered complete when **all** orcs have `deathAnimationFinished === true`.
- A 2-second delay (`respawnTimer > hz * 2`) separates waves.
- Orcs spawn at random positions within the playable area (100–700 X, 100–400 Y).

---

## ⚙️ Hz / Refresh Rate Handling

Because the game loop is driven by `requestAnimationFrame` (which runs at the monitor's refresh rate), all speed and timing values are divided or multiplied by the configured Hz value to remain consistent across 60 Hz, 120 Hz, and 144 Hz displays.

| Value | Formula |
|-------|---------|
| Player speed | `(180 / hz) * 1.5` |
| Orc speed | `120 / hz` |
| Attack lock duration | `floor(hz / 1.5)` |
| Hit stun duration | `floor(hz / 2)` |
| Animation frame rate | `floor(hz / 6)` |
| Timer tick | `gameFrame % floor(hz) === 0` → 1 second |

The Hz value is read from a sidebar input and can be changed live; both `Player` and `Orc` expose a `changeHz(hz)` method to recalculate their speed on the fly.

---

## ⚠️ Known Limitations

- No audio system.
- No persistent high score (score resets on page refresh).
- Orcs can spawn on top of the player at wave start.
- The map layout is fixed; only floor and top-wall tiles are randomised.
- Mobile / touch input is not supported.

---

## 🔮 Future Improvements

- [ ] Add sound effects and background music
- [ ] Implement a high-score system using `localStorage`
- [ ] Add more enemy types with different AI behaviours
- [ ] Introduce power-ups and item drops
- [ ] Procedurally generate the full dungeon map
- [ ] Add touch/gamepad support for mobile play
- [ ] Implement a proper camera/viewport for larger maps