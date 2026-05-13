export class Player {
    constructor(ctx, hzMonitor) {
        this.ctx = ctx;
        this.hz = hzMonitor;

        // Base stats
        this.health = 100;
        this.attackPower = 15;
        this.score = 0;

        // Position and sizes
        this.x = 0;
        this.y = 0;
        this.width = 256;
        this.height = 256;
        this.speed = (180 / this.hz.value) * 1.5;

        // Sprite management
        this.sprite = new Image();
        this.sprite.src = "../assets/Soldier.png";
        this.flippedSprite = new Image();
        this.flippedSprite.src = "../assets/Flipped_Soldier.png";

        this.spriteWidth = 100;
        this.spriteHeight = 100;

        // Animation management
        this.frameX = 0;
        this.frameY = 0;
        this.maxFrame = 5;
        this.flipped = false;

        this.forcedFrame = 0;
        this.isHit = false;
        this.deathAnimationFinished = false;

        // Map collision
        this.bounds = { left: -50, top: -50, bottom: 430, right: 820 };
    }

    update(keys, enemies, gameFrame) {
        if (this.dead()) {
            this.updateAnimationFrames(gameFrame);
            return;
        }

        if (this.forcedFrame > 0) {
            this.forcedFrame--;
            this.handleCombatLogic(enemies);
        } else {
            this.isHit = false;
            this.frameY = 0; // idle
            this.maxFrame = 5;

            // if diagonal adjust the speed
            const isDiagonal = (keys['w'] || keys['s']) && (keys['a'] || keys['d']);
            const currentSpeed = isDiagonal ? this.speed * 0.707 : this.speed;

            // movement
            if (keys['a'] && this.x - currentSpeed >= this.bounds.left) {
                this.flipped = true;
                this.x -= currentSpeed;
                this.frameY = 1; // walking
                this.maxFrame = 7;
            }
            if (keys['d'] && this.x + currentSpeed <= this.bounds.right) {
                this.flipped = false;
                this.x += currentSpeed;
                this.frameY = 1;
                this.maxFrame = 7;
            }
            if (keys['w'] && this.y - currentSpeed >= this.bounds.top) {
                this.y -= currentSpeed;
                this.frameY = 1;
                this.maxFrame = 7;
            }
            if (keys['s'] && this.y + currentSpeed <= this.bounds.bottom) {
                this.y += currentSpeed;
                this.frameY = 1;
                this.maxFrame = 7;
            }

            // attack
            if (keys[' ']) {
                this.forcedFrame = Math.floor(this.hz.value / 1.5);
                this.frameX = 0;
                this.frameY = 2; // attack animation
                this.maxFrame = 5;
            }
        }
        this.updateAnimationFrames(gameFrame);
    }

    handleCombatLogic(enemies) {
        // hit multiple enemies if they are in range
        if (this.frameY === 2 && !this.isHit && this.forcedFrame < Math.floor(this.hz.value / 2)) {
            enemies.forEach(enemy => {
                let dx = enemy.x - this.x;
                let dy = enemy.y - this.y;
                if (Math.abs(dx) <= 70 && Math.abs(dy) <= 40 && (this.flipped ? dx <= 0 : dx >= 0)) {
                    this.isHit = true; 
                    enemy.receiveHit(this.attackPower);
                }
            });
        }
    }

    receiveHit(damage) {
        if (this.dead()) return;
        this.health -= damage;
        if (this.health < 0) this.health = 0;
        this.frameX = 0;
        if (this.dead()) {
            this.frameY = 6; // death animation
            this.maxFrame = 3;
        } else {
            this.forcedFrame = Math.floor(this.hz.value / 2);
            this.frameY = 5; // hit animation
            this.maxFrame = 3;
        }
    }

    updateAnimationFrames(gameFrame) {
        if (gameFrame % (Math.floor(this.hz.value / 6)) === 0) {
            // lock death animation
            if (this.frameY === 6) {
            if (this.frameX < this.maxFrame) {
                this.frameX++;
            } else {
                this.deathAnimationFinished = true; 
            }
            return; 
        }

            this.frameX++;
            if (this.frameX > this.maxFrame) this.frameX = 0;
        }
    }

    draw() {
        // Use the same robust flip logic
        const currentFrameX = this.flipped ? (8 - this.frameX) : this.frameX;
        const currentSprite = this.flipped ? this.flippedSprite : this.sprite;

        this.ctx.drawImage(
            currentSprite,
            currentFrameX * this.spriteWidth,
            this.frameY * this.spriteHeight,
            this.spriteWidth,
            this.spriteHeight,
            this.x,
            this.y,
            this.width,
            this.height
        );
    }

    changeHz(Hz) {
        this.hz = Hz;
        this.speed = (180 / this.hz.value) * 1.5;
    }

    dead() { return this.health <= 0; }

    reset() {
        this.health = 100;
        this.score = 0;
        this.x = 0;
        this.y = 0;
        this.forcedFrame = 0;
        this.frameY = 0;
        this.frameX = 0;
        this.flipped = false;
        this.deathAnimationFinished = false;
    }
}