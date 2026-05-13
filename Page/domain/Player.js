export class Player {
    constructor(ctx, hzMonitor) {
        this.ctx = ctx;
        this.hz = hzMonitor;

        // Base stats
        this.health = 100;
        this.attackPower = 10;
        this.coins = 0;

        // Position and sizes
        this.x = 0;
        this.y = 0;
        this.width = 256;
        this.height = 256;
        this.speed = (180 / this.hz.value) * 1.5;

        // Sprite managment
        this.sprite = new Image();
        this.sprite.src = "../assets/Soldier.png";
        this.flippedSprite = new Image();
        this.flippedSprite.src = "../assets/Flipped_Soldier.png";
        
        this.spriteWidth = 100;
        this.spriteHeight = 100;

        // Animation managment
        this.frameX = 0;
        this.frameY = 0;
        this.frameFlippedX = 8;
        this.maxFrame = 5;
        this.flipped = false;
        
        // Tech stats
        this.forcedFrame = 0;
        this.isHit = false;
        this.lastFrameY = 0;
        this.lastFlipped = false;

        // Map collision
        this.bounds = { left: -50, top: -50, bottom: 430, right: 820 };
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;
    }

    update(keys, enemy, gameFrame) {
        if (this.forcedFrame > 0) {
            this.forcedFrame--;
            this.handleCombatLogic(enemy);
        } else {
            // resets
            this.isHit = false;
            this.frameY = 0; // idle animation
            this.maxFrame = 5;

            // movement
            if (keys['a'] && this.x - this.speed >= this.bounds.left) {
                this.flipped = true; 
                this.x -= this.speed; 
                this.frameY = 1; // walking animation
                this.maxFrame = 7;
            }
            if (keys['d'] && this.x + this.speed <= this.bounds.right) {
                this.flipped = false; 
                this.x += this.speed; 
                this.frameY = 1; 
                this.maxFrame = 7;
            }
            if (keys['w'] && this.y - this.speed >= this.bounds.top) {
                this.y -= this.speed; 
                this.frameY = 1; 
                this.maxFrame = 7;
            }
            if (keys['s'] && this.y + this.speed <= this.bounds.bottom) {
                this.y += this.speed; 
                this.frameY = 1; 
                this.maxFrame = 7;
            }

            // attack
            if (keys[' ']) {
                this.forcedFrame = this.hz.value;
                this.frameX = 0;
                this.frameY = 2;
                this.maxFrame = 5;
                this.flipped = (enemy.x < this.x);
            }
        }

        this.updateAnimationFrames(gameFrame);
    }

    handleCombatLogic(enemy) {
        let dx = enemy.x - this.x;
        let dy = enemy.y - this.y;

        // damage control to enemy (only if in attack animation row 2)
        if (this.frameY === 2 && !this.isHit && this.forcedFrame > 1 && this.forcedFrame < Math.floor(this.hz.value / 2)) {
            if (Math.abs(dx) >= 10 && Math.abs(dx) <= 60 && Math.abs(dy) <= 35) {
                this.isHit = true;
                enemy.receiveHit(this.attackPower);
            }
        }
    }

    receiveHit(damage) {
        this.takeDamage(damage);
        if (this.dead()){
            this.forcedFrame = Math.floor(this.hz.value / 1.5);
            this .frameY = 6; // death animation
            this.frameX = 0;
            this.maxFrame = 3;
        } else {
            this.forcedFrame = Math.floor(this.hz.value / 3);
            this.frameY = 5; // hit animation
            this.frameX = 0;
            this.maxFrame = 3;
        }
        
    }

    updateAnimationFrames(gameFrame) {
        // reset frame at change of animation
        if (this.frameY !== this.lastFrameY || this.flipped !== this.lastFlipped) {
            this.frameX = 0;
            this.frameFlippedX = 8;
            this.lastFrameY = this.frameY;
            this.lastFlipped = this.flipped;
        }

        // Avanzamento frame temporizzato
        if (gameFrame % (Math.floor(this.hz.value / 6)) === 0) {
            if (this.flipped) {
                this.frameFlippedX--;
                if (this.frameFlippedX < 8 - this.maxFrame) this.frameFlippedX = 8;
            } else {
                this.frameX++;
                if (this.frameX > this.maxFrame) {
                    this.frameX = 0;
                }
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

    dead() {
        return this.health <= 0;
    }
}