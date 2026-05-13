export class Orc {
    constructor(ctx, hzMonitor) {
        this.ctx = ctx;
        this.hz = hzMonitor;

        // Enimy stats
        this.health = 50;
        this.attackPower = 20;

        // Position
        this.x = 300;
        this.y = 300;
        this.width = 256;
        this.height = 256;
        this.speed = 180 / this.hz.value;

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
        this.frameFlippedX = 8;
        this.maxFrame = 5;
        this.flipped = false;

        this.forcedFrame = 0;
        this.isHit = false;
        this.lastFrameY = 0;
        this.lastFlipped = false;

        this.bounds = { left: -50, top: -50, bottom: 430, right: 820 };
    }

    update(player, gameFrame) {
        if (this.forcedFrame > 0) {
            this.forcedFrame--;
            this.handleCombatLogic(player);
        } else {
            this.isHit = false;
            this.frameY = 0;
            this.maxFrame = 5;

            let dx = player.x - this.x;
            let dy = player.y - this.y;

            // movment bot
            if (Math.abs(dx) > 40) {
                if (dx < 0 && this.x - this.speed >= this.bounds.left) {
                    this.flipped = true; 
                    this.x -= this.speed; 
                    this.frameY = 1; 
                    this.maxFrame = 7;
                } else if (dx > 0 && this.x + this.speed <= this.bounds.right) {
                    this.flipped = false; 
                    this.x += this.speed; 
                    this.frameY = 1; 
                    this.maxFrame = 7;
                }
            }
            if (Math.abs(dy) > 10) {
                if (dy < 0 && this.y - this.speed >= this.bounds.top) {
                    this.y -= this.speed; 
                    this.frameY = 1; 
                    this.maxFrame = 7;
                } else if (dy > 0 && this.y + this.speed <= this.bounds.bottom) {
                    this.y += this.speed; 
                    this.frameY = 1; 
                    this.maxFrame = 7;
                }
            }

            // trigger attack
            if (Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                this.forcedFrame = this.hz.value;
                this.frameX = 0;
                this.frameY = 2;
                this.maxFrame = 5;
                this.flipped = (dx < 0);
            }
        }

        this.updateAnimationFrames(gameFrame);
    }

    handleCombatLogic(player) {
        let dx = this.x - player.x;
        let dy = this.y - player.y;

        if (this.frameY === 2 && !this.isHit && this.forcedFrame > 1 && this.forcedFrame < Math.floor(this.hz.value / 2)) {
            if (Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                this.isHit = true;
                player.receiveHit(this.attackPower);
            }
        }
    }

    receiveHit(damage) {
        this.health -= damage;
        this.forcedFrame = Math.floor(this.hz.value / 3);
        this.frameY = 4; // hit animation
        this.frameX = 0;
        this.maxFrame = 3;
    }

    updateAnimationFrames(gameFrame) {
        if (this.frameY !== this.lastFrameY || this.flipped !== this.lastFlipped) {
            let orcStartX = (this.frameY === 1 || this.frameY === 2) ? 7 : 8;
            this.frameX = 0;
            this.frameFlippedX = orcStartX;
            this.lastFrameY = this.frameY;
            this.lastFlipped = this.flipped;
        }

        if (gameFrame % (Math.floor(this.hz.value / 6)) === 0) {
            if (this.flipped) {
                let orcStartX = (this.frameY === 1 || this.frameY === 2) ? 7 : 8;
                this.frameFlippedX--;
                if (this.frameFlippedX < orcStartX - this.maxFrame) this.frameFlippedX = orcStartX;
            } else {
                this.frameX++;
                if (this.frameX > this.maxFrame) this.frameX = 0;
            }
        }
    }

    draw() {
        this.ctx.drawImage(
            this.flipped ? this.flippedSprite : this.sprite,
            (this.flipped ? this.frameFlippedX : this.frameX) * this.spriteWidth,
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
}