/**
 * enemies.js
 * Pixelated octopus enemy types, grid-based rendering, wave and boss logic.
 */

class Enemy {
    constructor(x, y, config, color) {
        this.x = x;
        this.y = y;
        this.size = config.size;
        this.health = config.health;
        this.maxHealth = config.health;
        this.speed = config.speed;
        this.score = config.score;
        this.color = color;

        this.vx = 0;
        this.vy = this.speed;

        this.hitFlash = 0; // frames remaining to flash white
        this.frame = 0;    // animation frame toggle
        this.frameTimer = 0;
    }

    takeDamage(amount) {
        this.health -= amount;
        this.hitFlash = 3;
        return this.health <= 0;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.hitFlash > 0) this.hitFlash--;

        this.frameTimer++;
        if (this.frameTimer > 30) {
            this.frame = this.frame === 0 ? 1 : 0;
            this.frameTimer = 0;
        }
    }

    draw(ctx) {
        const grid = this.getGrid();
        const rows = grid.length;
        const cols = grid[0].length;
        const cellW = this.size / cols;
        const cellH = this.size / rows;

        ctx.fillStyle = this.hitFlash > 0 ? '#FFFFFF' : this.color;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === 1) {
                    ctx.fillRect(this.x - this.size/2 + c * cellW, this.y - this.size/2 + r * cellH, cellW, cellH);
                }
            }
        }
    }

    getGrid() {
        return []; // Override in subclasses
    }
}

class SmallOctopus extends Enemy {
    constructor(x, y) {
        super(x, y, CONFIG.ENEMIES.small, CONFIG.COLORS.enemySmall);
        this.startX = x;
        this.time = Math.random() * Math.PI * 2;
    }

    update() {
        super.update();
        this.time += 0.05;
        this.vx = Math.sin(this.time) * 2; // sine wave pattern
    }

    getGrid() {
        // 8x8 pixel art
        const base = [
            [0,0,1,1,1,1,0,0],
            [0,1,1,1,1,1,1,0],
            [1,1,0,1,1,0,1,1],
            [1,1,1,1,1,1,1,1],
            [0,1,1,1,1,1,1,0],
            [0,0,1,0,0,1,0,0]
        ];

        const tentacleFrames = [
            [
                [0,1,0,0,0,0,1,0],
                [1,0,0,0,0,0,0,1]
            ],
            [
                [1,0,0,0,0,0,0,1],
                [0,1,0,0,0,0,1,0]
            ]
        ];

        return base.concat(tentacleFrames[this.frame]);
    }
}

class BabyOctopus extends Enemy {
    constructor(x, y) {
        super(x, y, CONFIG.ENEMIES.baby, CONFIG.COLORS.enemyBaby);
        this.vx = (Math.random() - 0.5) * 4;
    }

    update() {
        super.update();
        // Bounce off walls
        if (this.x < 0 || this.x > window.innerWidth) this.vx *= -1;
    }

    getGrid() {
        // 6x6 pixel art
        const base = [
            [0,1,1,1,1,0],
            [1,0,1,1,0,1],
            [1,1,1,1,1,1],
            [0,1,0,0,1,0]
        ];

        const tentacleFrames = [
            [
                [1,0,0,0,0,1],
                [0,1,0,0,1,0]
            ],
            [
                [0,1,0,0,1,0],
                [1,0,0,0,0,1]
            ]
        ];

        return base.concat(tentacleFrames[this.frame]);
    }
}

class MediumOctopus extends Enemy {
    constructor(x, y) {
        super(x, y, CONFIG.ENEMIES.medium, CONFIG.COLORS.enemyMedium);
        this.shootTimer = 0;
    }

    update() {
        super.update();

        // Shoot ink blobs
        this.shootTimer++;
        if (this.shootTimer > 120 && window.player) {
            this.shootTimer = 0;
            const dx = window.player.x - this.x;
            const dy = window.player.y - this.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist > 0) {
                window.enemyBullets.push({
                    x: this.x,
                    y: this.y + this.size/2,
                    vx: (dx/dist) * 4,
                    vy: (dy/dist) * 4,
                    width: 8,
                    color: this.color
                });
            }
        }
    }

    getGrid() {
        // 10x10 pixel art
        const base = [
            [0,0,0,1,1,1,1,0,0,0],
            [0,0,1,1,1,1,1,1,0,0],
            [0,1,1,1,1,1,1,1,1,0],
            [1,1,0,1,1,1,1,0,1,1],
            [1,1,1,1,1,1,1,1,1,1],
            [0,1,1,1,1,1,1,1,1,0],
            [0,0,1,1,0,0,1,1,0,0],
            [0,1,1,0,1,1,0,1,1,0]
        ];

        const tentacleFrames = [
            [
                [1,0,0,1,0,0,1,0,0,1],
                [0,1,0,0,1,1,0,0,1,0]
            ],
            [
                [0,1,0,0,1,1,0,0,1,0],
                [1,0,0,1,0,0,1,0,0,1]
            ]
        ];

        return base.concat(tentacleFrames[this.frame]);
    }
}

class BossOctopus extends Enemy {
    constructor(x, y) {
        super(x, y, CONFIG.ENEMIES.boss, CONFIG.COLORS.enemyBoss);
        this.phase = 1;
        this.attackTimer = 0;
        this.startX = x;
        this.time = 0;
    }

    update() {
        super.update();

        // Boss hovers in top half of screen
        if (this.y > 150) this.vy = 0;

        this.time += 0.02;
        if (this.vy === 0) {
            this.vx = Math.sin(this.time) * 1.5;
        }

        // Phase transitions based on health
        if (this.health < this.maxHealth * 0.5) this.phase = 2;

        this.attackTimer++;
        if (this.phase === 1 && this.attackTimer > 60) {
            this.fireSpread();
            this.attackTimer = 0;
        } else if (this.phase === 2 && this.attackTimer > 40) {
            this.fireBarrage();
            this.attackTimer = 0;
        }
    }

    fireSpread() {
        for (let i = -2; i <= 2; i++) {
            window.enemyBullets.push({
                x: this.x,
                y: this.y + this.size/2,
                vx: i * 1.5,
                vy: 5,
                width: 12,
                color: this.color
            });
        }
    }

    fireBarrage() {
        if (!window.player) return;
        const dx = window.player.x - this.x;
        const dy = window.player.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);

        // Aimed shot + spread
        if (dist > 0) {
            const baseAngle = Math.atan2(dy, dx);
            for (let i = -1; i <= 1; i++) {
                const angle = baseAngle + i * 0.2;
                window.enemyBullets.push({
                    x: this.x,
                    y: this.y + this.size/2,
                    vx: Math.cos(angle) * 6,
                    vy: Math.sin(angle) * 6,
                    width: 10,
                    color: '#FF00FF'
                });
            }
        }
    }

    draw(ctx) {
        super.draw(ctx);

        // Draw boss health bar
        const barW = this.size * 1.5;
        const barH = 10;
        const barX = this.x - barW/2;
        const barY = this.y - this.size/2 - 20;

        ctx.fillStyle = '#FF0000';
        ctx.fillRect(barX, barY, barW, barH);

        ctx.fillStyle = '#00FF00';
        ctx.fillRect(barX, barY, barW * (this.health / this.maxHealth), barH);
    }

    getGrid() {
        // 14x14 pixel art
        const base = [
            [0,0,0,0,1,1,1,1,1,1,0,0,0,0],
            [0,0,0,1,1,1,1,1,1,1,1,0,0,0],
            [0,0,1,1,1,1,1,1,1,1,1,1,0,0],
            [0,1,1,1,1,1,1,1,1,1,1,1,1,0],
            [0,1,1,0,0,1,1,1,1,0,0,1,1,0],
            [1,1,1,0,0,1,1,1,1,0,0,1,1,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [0,1,1,1,1,1,1,1,1,1,1,1,1,0],
            [0,0,1,1,1,0,0,0,0,1,1,1,0,0],
            [0,1,1,0,1,1,0,0,1,1,0,1,1,0],
            [1,1,0,0,0,1,1,1,1,0,0,0,1,1]
        ];

        const tentacleFrames = [
            [
                [1,0,0,0,1,0,1,1,0,1,0,0,0,1],
                [0,1,0,1,0,0,0,0,0,0,1,0,1,0]
            ],
            [
                [0,1,0,1,0,0,1,1,0,0,1,0,1,0],
                [1,0,0,0,1,0,0,0,0,1,0,0,0,1]
            ]
        ];

        return base.concat(tentacleFrames[this.frame]);
    }
}

class WaveManager {
    constructor() {
        this.level = 1;
        this.waveActive = false;
        this.enemiesToSpawn = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 60;
        this.isBossWave = false;
        this.miniSwarmActive = false;
    }

    startLevel(level) {
        this.level = level;
        this.isBossWave = (this.level % CONFIG.ENEMIES.boss.levelInterval === 0);

        if (this.isBossWave) {
            audio.playBossWarning();
            this.miniSwarmActive = true;
            this.enemiesToSpawn = 10; // Mini swarm
            this.spawnInterval = 10;
        } else {
            this.enemiesToSpawn = 5 + this.level * 2;
            this.spawnInterval = Math.max(20, 60 - this.level * 2);
        }

        this.waveActive = true;
    }

    update() {
        if (!this.waveActive) return;

        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;

            if (this.enemiesToSpawn > 0) {
                this.spawnEnemy();
                this.enemiesToSpawn--;
            } else if (window.enemies.length === 0) {
                if (this.miniSwarmActive) {
                    // Spawn Boss
                    this.miniSwarmActive = false;
                    window.enemies.push(new BossOctopus(window.innerWidth / 2, -100));
                } else {
                    // Wave complete
                    this.waveActive = false;
                    setTimeout(() => {
                        if (window.game) window.game.levelComplete();
                    }, 1000);
                }
            }
        }
    }

    spawnEnemy() {
        const x = Math.random() * (window.innerWidth - 100) + 50;
        const y = -50;

        if (this.miniSwarmActive) {
            window.enemies.push(new SmallOctopus(x, y));
            return;
        }

        const rand = Math.random();
        // Probability changes based on level
        const mediumProb = Math.min(0.5, this.level * 0.05);

        if (rand < mediumProb) {
            window.enemies.push(new MediumOctopus(x, y));
        } else {
            window.enemies.push(new SmallOctopus(x, y));
        }
    }
}

// Ensure global arrays for enemies and projectiles
window.enemies = [];
window.enemyBullets = [];
window.waveManager = new WaveManager();
