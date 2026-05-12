import { Player } from "../domain/Player.js";
import { Orc } from "../domain/Orc.js";

const playerClass = new Player();
const orcClass = new Orc();

const backgroundCanvas = document.getElementById("bgCanvas");
// creates a CanvasRenderingContext2D object representing a two-dimensional rendering context
const ctxBg = backgroundCanvas.getContext("2d");

// whether scaled images are smoothed, no good with pixal arts
ctxBg.imageSmoothingEnabled = false;

const playerCanvas = document.getElementById("gameCanvas");
const ctxPl = playerCanvas.getContext("2d");

ctxPl.imageSmoothingEnabled = false;

const healthText = document.getElementById("hp");
const coinsText = document.getElementById("coins");
const timeText = document.getElementById("time");
// i need it because it changes the rate of the animation
const hzMonitor = document.getElementById("fpsInput");

/*
____________________________
----------------------------
BACKGROUND SECTION
----------------------------
____________________________
*/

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
PLAYER and ENEMY SECTION
----------------------------
____________________________
*/
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

const playerSprite = new Image();
playerSprite.src = "../assets/Soldier.png";

const flippedPlayerSprite = new Image();
flippedPlayerSprite.src = "../assets/Flipped_Soldier.png";

let flippedPlayer = false;

const orcSprite = new Image();
orcSprite.src = "../assets/Orc.png"

const flippedOrcSprite = new Image();
flippedOrcSprite.src = "../assets/Flipped_Orc.png";

let flippedOrc = false;

const spriteWidth = 100;
const spriteHeight = 100;

let framePlX = 0;
let framePlY = 0;
let framePlFlippedX = 8;

let forcedFramePl = 0;
let maxFramePl = 5;
let plHit = false;

let orcToggle = true;

let frameOrcX = 0;
let frameOrcY = 0;
let frameOrcFlippedX = 8;

let forcedFrameOrc = 0;
let maxFrameOrc = 5;
let orcHit = false;

let gameFrame = 0;
let time = 0;

const leftCollision = -50;
const topCollision = -50;
const bottomCollision = 430;
const rightCollision = 820;

const player = {
    x: 0,
    y: 0,
    width: 256,
    height: 256,
    speed: 180 / hzMonitor.value * 1.5
};

const orc = {
    x: 300,
    y: 300,
    width: 256,
    height: 256,
    speed: 180 / hzMonitor.value
}

let lastFramePlY = 0;
let lastFrameOrcY = 0;

let lastFlippedPl = false;
let lastFlippedOrc = false;

// animation of the page (fps depends on monitor)
function animate() {
    if (forcedFramePl > 0) {
        forcedFramePl--;

        let dx = orc.x - player.x;
        let dy = orc.y - player.y;

        // framePlY === 2 so that we are sure he's attacking
        if (framePlY === 2 && !plHit && forcedFramePl > 1 && forcedFramePl < Math.floor(hzMonitor.value / 2) && 
            Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {

            plHit = true;
            orcClass.takeDamage(playerClass.attackPower);
            forcedFrameOrc = Math.floor(hzMonitor.value / 3);
            frameOrcY = 4;
            frameOrcX = 0;
            maxFrameOrc = 3;
        }
    } else {
        plHit = false;
        framePlY = 0;
        maxFramePl = 5;

        if (keys['a'] && player.x - player.speed >= leftCollision) {
            flippedPlayer = true;
            player.x -= player.speed;
            framePlY = 1;
            maxFramePl = 7;
        }
        if (keys['d'] && player.x + player.speed <= rightCollision) {
            flippedPlayer = false;
            player.x += player.speed;
            framePlY = 1;
            maxFramePl = 7;
        }
        if (keys['w'] && player.y - player.speed >= topCollision) {
            player.y -= player.speed;
            framePlY = 1;
            maxFramePl = 7;
        }
        if (keys['s'] && player.y + player.speed <= bottomCollision) {
            player.y += player.speed;
            framePlY = 1;
            maxFramePl = 7;
        }
        if (keys[' ']) {
            // forced frame so that when i attack the animation finish
            forcedFramePl = hzMonitor.value;
            framePlX = 0;
            framePlY = 2;
            maxFramePl = 5;
            flippedPlayer = (orc.x < player.x);
        }
    }

    if(orcToggle) {
        if (forcedFrameOrc > 0) {
            forcedFrameOrc--;
            let dx = player.x - orc.x;
            let dy = player.y - orc.y;

            // frameOrcY === 2 so that we are sure he's attacking
            if (frameOrcY === 2 && !orcHit && forcedFrameOrc > 1 && forcedFrameOrc < Math.floor(hzMonitor.value / 2) && 
                Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                
                orcHit = true;
                playerClass.takeDamage(orcClass.attackPower);
                healthText.innerHTML = playerClass.health;
                forcedFramePl = Math.floor(hzMonitor.value / 3);
                framePlY = 5;
                framePlX = 0;
                maxFramePl = 3;
            }
        } else {
            orcHit = false;
            frameOrcY = 0;
            maxFrameOrc = 5;

            let dx = player.x - orc.x;
            let dy = player.y - orc.y;

            // horizontal movment
            if (Math.abs(dx) > 40) { 
                if (dx < 0 && orc.x - orc.speed >= leftCollision) {
                    flippedOrc = true; 
                    orc.x -= orc.speed; frameOrcY = 1; 
                    maxFrameOrc = 7;
                } else if (dx > 0 && orc.x + orc.speed <= rightCollision) {
                    flippedOrc = false; 
                    orc.x += orc.speed; frameOrcY = 1; 
                    maxFrameOrc = 7;
                }
            }

            // vertical movment
            if (Math.abs(dy) > 10) {
                if (dy < 0 && orc.y - orc.speed >= topCollision) {
                    orc.y -= orc.speed; 
                    frameOrcY = 1;
                    maxFrameOrc = 7;
                } else if (dy > 0 && orc.y + orc.speed <= bottomCollision) {
                    orc.y += orc.speed; 
                    frameOrcY = 1; 
                    maxFrameOrc = 7;
                }
            }

            // OLD MOVMENT 
            /*
            if (player.x - 50 < orc.x && orc.x - orc.speed >= leftCollision) {
                flippedOrc = true;
                orc.x -= orc.speed;
                frameOrcY = 1
                maxFrameOrc = 7;
            }
            if (player.x - 50 > orc.x && orc.x + orc.speed <= rightCollision) {
                flippedOrc = false;
                orc.x += orc.speed;
                frameOrcY = 1
                maxFrameOrc = 7;
            }
            if (player.y < orc.y && orc.y - orc.speed >= topCollision) {
                orc.y -= orc.speed;
                frameOrcY = 1;
                maxFrameOrc = 7;
            }
            if (player.y > orc.y && orc.y + orc.speed <= bottomCollision) {
                orc.y += orc.speed;
                frameOrcY = 1
                maxFrameOrc = 7;
            }
            */

            if (Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                forcedFrameOrc = hzMonitor.value;
                frameOrcX = 0;
                frameOrcY = 2;
                maxFrameOrc = 5;
                // flipped on position
                flippedOrc = (dx < 0); 
            }
        }
    }

    if (framePlY !== lastFramePlY || flippedPlayer !== lastFlippedPl) {
        let plStartX = 8; 
        framePlX = 0;
        framePlFlippedX = plStartX;
        
        lastFramePlY = framePlY;
        lastFlippedPl = flippedPlayer;
    }

    // for some skipped frame at the change of animation
    if (frameOrcY !== lastFrameOrcY || flippedOrc !== lastFlippedOrc) {
        // if walk or attack
        let orcStartX = (frameOrcY === 1 || frameOrcY === 2) ? 7 : 8;
        frameOrcX = 0;
        frameOrcFlippedX = orcStartX;
        
        lastFrameOrcY = frameOrcY;
        lastFlippedOrc = flippedOrc;
    }

    // clean player canvas
    ctxPl.clearRect(0, 0, backgroundCanvas.width, backgroundCanvas.height);

    ctxPl.drawImage(
        flippedPlayer ? flippedPlayerSprite : playerSprite,

        (flippedPlayer ? framePlFlippedX : framePlX) * spriteWidth,
        framePlY * spriteHeight,

        spriteWidth,
        spriteHeight,

        player.x,
        player.y,

        player.width,
        player.height
    );

    ctxPl.drawImage(
        flippedOrc ? flippedOrcSprite : orcSprite,
        (flippedOrc ? frameOrcFlippedX : frameOrcX) * spriteWidth,
        frameOrcY * spriteHeight,
        spriteWidth,
        spriteHeight,
        orc.x,
        orc.y,
        orc.width,
        orc.height
    );

    // change frame every about 0.2 sec (10 fps)
    if (gameFrame % (Math.floor(hzMonitor.value / 6)) === 0) {
        // player animation
        if (flippedPlayer) {
            let plStartX = 8; 
            framePlFlippedX--;
            if (framePlFlippedX < plStartX - maxFramePl) {
                framePlFlippedX = plStartX;
            }
        } else {
            framePlX++;
            if (framePlX > maxFramePl) framePlX = 0;
        }
        
        // orc animation
        if (flippedOrc) {
            let orcStartX = 8; // idle default
            if (frameOrcY === 1 || frameOrcY === 2) { 
                // if walk and attack
                orcStartX = 7; 
            }
            frameOrcFlippedX--;
            if (frameOrcFlippedX < orcStartX - maxFrameOrc) {
                frameOrcFlippedX = orcStartX;
            }
        } else {
            frameOrcX++;
            if (frameOrcX > maxFrameOrc) frameOrcX = 0;
        }
    }

    gameFrame++;

    if (gameFrame % hzMonitor.value === 0) time += 1;
    timeText.innerHTML = time;

    // tells the browser you wish to perform an animation
    requestAnimationFrame(animate);
}


// when player image is loaded
playerSprite.onload = () => {
    animate();
};