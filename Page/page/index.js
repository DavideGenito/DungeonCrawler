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
    [6, 16, 16, 17, 16, 16, 17, 16, 16, 17, 16, 16, 17, 16, 16, 7]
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
const scoreText = document.getElementById("points");
const hzMonitor = document.getElementById("fpsInput");
const waveCountText = document.getElementById("waveCount");

// instance creation
const player = new Player(ctxPl, hzMonitor);
let enemies = []; // list to handle multiple orcs
let gameFrame = 0;
let time = 0;
let waveCount = 0;
let respawnTimer = 0; // timer to handle wave delays

function spawnWave() {
    waveCount++;
    waveCountText.innerText = waveCount;

    enemies = [];
    const count = Math.floor(Math.random() * 3) + waveCount; // random with increasing difficulty
    for (let i = 0; i < count; i++) {
        const newOrc = new Orc(ctxPl, hzMonitor);
        // random spawn inside bounds
        newOrc.x = 100 + Math.random() * 600;
        newOrc.y = 100 + Math.random() * 300;
        enemies.push(newOrc);
    }
}

hzMonitor.addEventListener('change', (e) => {
    e.preventDefault();
    player.changeHz(hzMonitor);
    enemies.forEach(orc => orc.changeHz(hzMonitor));
});

// input handler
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

const overlay = document.getElementById("gameOverOverlay");
const restartBtn = document.getElementById("restartBtn");
const finalTimeSpan = document.getElementById("finalTime");
const finalScore = document.getElementById("finalPoints");

let animationId;

function animate() {
    // 1. clear everything
    ctxPl.clearRect(0, 0, playerCanvas.width, playerCanvas.height);

    // 2. update logic
    player.update(keys, enemies, gameFrame);

    let allEnemiesDead = true;
    for (let i = 0; i < enemies.length; i++) {
        let orc = enemies[i];

        // START OF ANTI-OVERLAPPING LOGIC
        for (let j = i + 1; j < enemies.length; j++) {
            let otherOrc = enemies[j];

            // distance from 2 orc
            let dx = otherOrc.x - orc.x;
            let dy = otherOrc.y - orc.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            // 40 min distance
            if (distance < 40 && !orc.dead() && !otherOrc.dead()) {
                // how much they overlap
                let overlap = 40 - distance;
                // distance || 1 so not divide by 0
                // nx ny are the direction we need to push (vector of 1 just for the direction)
                let nx = dx / (distance || 1);
                let ny = dy / (distance || 1);

                // push away
                // one pushed forward the other one backwards
                orc.x -= nx * (overlap / 2);
                orc.y -= ny * (overlap / 2);
                otherOrc.x += nx * (overlap / 2);
                otherOrc.y += ny * (overlap / 2);
            }
        }
        // END OF ANTI-OVERLAPPING LOGIC

        orc.update(player, gameFrame);
        orc.draw();

        if (!orc.deathAnimationFinished) {
            allEnemiesDead = false;
        }
    }

    // 3. draw player
    player.draw();

    // 4. Update stats
    healthText.innerHTML = player.health;
    scoreText.innerHTML = player.score;
    if (gameFrame % Math.floor(hzMonitor.value) === 0) {
        // only if not dead
        if (!player.dead()) {
            time++;
            timeText.innerHTML = time;
        }
    }

    // 5. game over logic
    if (player.deathAnimationFinished) {
        overlay.classList.replace("d-none", "d-flex");
        finalTimeSpan.innerHTML = time;
        finalScore.innerHTML = player.score;
        cancelAnimationFrame(animationId);
        return;
    }

    // 6. wave respawn logic
    if (allEnemiesDead && enemies.length > 0) {
        respawnTimer++;
        if (respawnTimer > hzMonitor.value * 2) { // wait 2 seconds before next wave
            spawnWave();
            respawnTimer = 0;
        }
    }

    gameFrame++;
    animationId = requestAnimationFrame(animate);
}

function resetMatch() {
    player.reset();
    waveCount = 0;
    gameFrame = 0;
    time = 0;
    timeText.innerHTML = "0";
    overlay.classList.replace("d-flex", "d-none");
    spawnWave();
    animate();
}

restartBtn.addEventListener('click', resetMatch);

player.sprite.onload = () => {
    spawnWave(); // initial wave
    animate();
};