export class Player {
    constructor() {
        this.health = 100;
        this.coins = 0;
        this.score = 0;
        this.attackPower = 10;
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) {
            this.health = 0;
        }
    }

    addCoins(amount) {
        this.coins += amount;
    }

    addScore(amount) {
        this.score += amount;
    }

    upgradeAttack(amount) {
        this.attackPower += amount;
    }

    reset() {
        this.health = 100;
        this.coins = 0;
        this.score = 0;
        this.attackPower = 10;
    }
}