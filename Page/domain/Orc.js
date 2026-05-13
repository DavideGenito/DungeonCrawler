export class Orc {
    constructor(ctx, hzMonitor) {
        this.ctx = ctx;
        this.hz = hzMonitor;

        // Enemy stats
        this.health = 50;
        this.attackPower = 20;

        // Position
        this.x = 300;
        this.y = 300;
        this.width = 256;
        this.height = 256;
        this.speed = 120 / this.hz.value; // slightly slower than player

        // Images
        this.sprite = new Image();
        this.sprite.src = "../assets/Orc.png";
        this.flippedSprite = new Image();
        this.flippedSprite.src = "../assets/Flipped_Orc.png";

        this.spriteWidth = 100;
        this.spriteHeight = 100;

        // Animation
        this.frameX = 0;
        this.frameY = 0;
        this.maxFrame = 5;
        this.flipped = false;
        this.lastFrameY = 0;
        this.lastFlipped = false;

        this.forcedFrame = 0;
        this.isHit = false;
        this.deathAnimationFinished = false; // Flag to keep orc on the ground
        this.scoreCounted = false; // Flag to know if the points are already added

        this.bounds = { left: -50, top: -50, bottom: 430, right: 820 };
    }

    update(player, gameFrame) {
        if (this.dead()) {
            if (!this.scoreCounted) {
                player.score += 10;
                this.scoreCounted = true;
            }
            this.updateAnimationFrames(gameFrame);
            return; // no logic if dead, just animation
        }

        if (this.forcedFrame > 0) {
            this.forcedFrame--;
            this.handleCombatLogic(player);
        } else {
            this.isHit = false;
            this.frameY = 0; // idle
            this.maxFrame = 5;

            let dx = player.x - this.x;
            let dy = player.y - this.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            // bot movement logic
            if (distance > 30) {
                this.x += (dx / distance) * this.speed;
                this.y += (dy / distance) * this.speed;
                this.flipped = (dx < 0);
                this.frameY = 1;
                this.maxFrame = 7;
            }

            // trigger attack if close
            if (Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                this.forcedFrame = this.hz.value;
                this.frameX = 0;
                this.frameY = 2; // attack row
                this.maxFrame = 5;
            }
        }
        this.updateAnimationFrames(gameFrame);
    }

    handleCombatLogic(player) {
        // hit during attack animation (row 2)
        if (this.frameY === 2 && !this.isHit && this.forcedFrame < Math.floor(this.hz.value / 2)) {
            let dx = player.x - this.x;
            let dy = player.y - this.y;

            const isFacingPlayer = (this.flipped ? dx <= 0 : dx >= 0);

            if (Math.abs(dx) <= 60 && Math.abs(dy) <= 35 && isFacingPlayer) {
                this.isHit = true;
                player.receiveHit(this.attackPower);
            }
        }
    }

    receiveHit(damage) {
        if (this.dead()) return;
        this.health -= damage;
        this.frameX = 0;
        if (this.health <= 0) {
            this.forcedFrame = 0;
            this.frameY = 5; // death animation row
            this.maxFrame = 3;
        } else {
            this.forcedFrame = Math.floor(this.hz.value / 2);
            this.frameY = 4; // hit animation row
            this.maxFrame = 3;
        }
    }

    updateAnimationFrames(gameFrame) {
        if (this.frameY !== this.lastFrameY || this.flipped !== this.lastFlipped) {
            this.frameX = 0;
            this.lastFrameY = this.frameY;
            this.lastFlipped = this.flipped;
        }

        if (gameFrame % (Math.floor(this.hz.value / 6)) === 0) {
            // lock death animation at last frame
            if (this.frameY === 5 && this.frameX >= this.maxFrame) {
                this.deathAnimationFinished = true;
                return;
            }

            this.frameX++;
            if (this.frameX > this.maxFrame) {
                this.frameX = 0;
            }
        }
    }

    draw() {
        // If flipped, start from the right side of the sheet (index 8)
        const currentFrameX = this.flipped ? (7 - this.frameX) : this.frameX;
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
        this.speed = 120 / this.hz.value;
    }

    dead() { return this.health <= 0; }
}