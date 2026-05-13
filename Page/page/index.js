import { Player } from "../domain/Player.js";
import { Orc } from "../domain/Orc.js";

/*
____________________________
----------------------------
MAP INITIALIZATION
----------------------------
____________________________
*/

const backgroundCanvas = document.getElementById("bgCanvas");
const ctxBg = backgroundCanvas.getContext("2d");
ctxBg.imageSmoothingEnabled = false;

const TILE_SIZE = 64;
const TILE_WIDTH = 16;
const TILE_HEIGHT = 16;

const tileset = new Image();
tileset.src = "../assets/Dungeon_Tileset.png";

function randomFloor() {
    return Math.floor(Math.random() * 4);
}

function randomTopWall() {
    return Math.floor(Math.random() * 4) + 8;
}

const map = [
    [4, randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), randomTopWall(), 5],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [13, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 15],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [13, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 15],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [12, randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), randomFloor(), 14],
    [6, 16, 16, 17, 16, 16, 17, 18, 19, 17, 16, 16, 17, 16, 16, 7]
];

// coordinates tiles
const tileTypes = {
    0: { x: 6, y: 0 }, // floor 1
    1: { x: 7, y: 0 }, // floor 2
    2: { x: 8, y: 0 }, // floor 3
    3: { x: 9, y: 0 }, // floor 4
    4: { x: 0, y: 0 }, // top left corner wall
    5: { x: 5, y: 0 }, // top right corner wall
    6: { x: 0, y: 4 }, // bottom left corner wall
    7: { x: 5, y: 4 }, // bottom right corner wall
    8: { x: 1, y: 0 }, // top wall 1
    9: { x: 2, y: 0 }, // top wall 2
    10: { x: 3, y: 0 }, // top wall 3
    11: { x: 4, y: 0 }, // top wall 4
    12: { x: 0, y: 1 }, // left wall 1
    13: { x: 0, y: 2 }, // left wall 2
    14: { x: 5, y: 1 }, // right wall
    15: { x: 5, y: 2 }, // right wall
    16: { x: 1, y: 4 }, // bottom wall 1
    17: { x: 2, y: 4 }, // bottom wall 1
    18: { x: 6, y: 3 }, // door 1
    19: { x: 7, y: 3 } // door 2
};

function drawMap() {

    for (let row = 0; row < map.length; row++) {

        for (let col = 0; col < map[row].length; col++) {

            const tile = map[row][col];

            const tileData = tileTypes[tile];

            // drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight)
            ctxBg.drawImage(
                tileset,
                
                // TILESET POSITION
                tileData.x * TILE_WIDTH,
                tileData.y * TILE_HEIGHT,

                TILE_WIDTH,
                TILE_HEIGHT,

                // CANVAS POSITION 
                col * TILE_SIZE,
                row * TILE_SIZE,

                TILE_SIZE,
                TILE_SIZE
            );
        }
    }
}

tileset.onload = () => {
    drawMap();
};


/*
____________________________
----------------------------
PLAYER AND ORC INITIALIZATION
----------------------------
____________________________
*/

const playerCanvas = document.getElementById("gameCanvas");
const ctxPl = playerCanvas.getContext("2d");
ctxPl.imageSmoothingEnabled = false;

const healthText = document.getElementById("hp");
const timeText = document.getElementById("time");
const hzMonitor = document.getElementById("fpsInput");

// Creazione istanze
const player = new Player(ctxPl, hzMonitor);
const orc = new Orc(ctxPl, hzMonitor);

hzMonitor.addEventListener('change', (e) => {
    e.preventDefault();
    player.changeHz(hzMonitor);
    orc.changeHz(hzMonitor);
});

let gameFrame = 0;
let time = 0;

// Gestione Input
const keys = {};
window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

/*
____________________________
----------------------------
ANIMATION LOOP
----------------------------
____________________________
*/

function animate() {
    // 1. Pulizia Canvas Personaggi
    ctxPl.clearRect(0, 0, playerCanvas.width, playerCanvas.height);

    let frameDead = player.dead() ? gameFrame : null;

    // 2. Aggiornamento Logica (Update)
    player.update(keys, orc, gameFrame);
    orc.update(player, gameFrame);

    // 3. Disegno (Draw)
    player.draw();
    orc.draw();

    // 4. Update UI
    healthText.innerHTML = player.health;
    if (gameFrame % Math.floor(hzMonitor.value) === 0) {
        time++;
        timeText.innerHTML = time;
    }

    gameFrame++;
    requestAnimationFrame(animate);
}

// Avvio quando le immagini base sono pronte
player.sprite.onload = () => animate();