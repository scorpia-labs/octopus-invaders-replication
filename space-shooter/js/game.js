/**
 * game.js
 * Main game loop, state machine, collisions, powerups.
 */

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.state = 'MENU'; // MENU, PLAYING, PAUSED, GAMEOVER
        this.score = 0;
        this.combo = 0;
        this.enemiesKilled = 0;

        this.shakeTime = 0;
        this.shakeMagnitude = 0;

        this.powerups = [];
        this.damageNumbers = [];

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Ensure pixel art stays sharp
        this.ctx.imageSmoothingEnabled = false;

        // Input handling
        window.addEventListener('mousemove', (e) => {
            background.updateMouse(e.clientX, e.clientY);
            if (window.player) window.player.updateMouse(e.clientX, e.clientY);
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                if (this.state === 'MENU') {
                    audio.resume();
                    audio.startAmbientHum();
                    this.startGame();
                } else if (this.state === 'GAMEOVER') {
                    this.startGame();
                } else if (this.state === 'PLAYING' && window.player) {
                    window.player.isFiring = true;
                }
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0 && window.player) {
                window.player.isFiring = false;
            }
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.state === 'PLAYING') {
                    this.state = 'PAUSED';
                    document.body.classList.remove('playing');
                } else if (this.state === 'PAUSED') {
                    this.state = 'PLAYING';
                    document.body.classList.add('playing');
                }
            }
        });

        // Start loop
        requestAnimationFrame((t) => this.loop(t));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ctx.imageSmoothingEnabled = false; // Need to reset on resize
    }

    startGame() {
        this.state = 'PLAYING';
        document.body.classList.add('playing');

        this.score = 0;
        this.combo = 0;
        this.enemiesKilled = 0;

        window.player = new Player(window.innerWidth / 2, window.innerHeight * 0.8);
        window.enemies = [];
        window.enemyBullets = [];
        this.powerups = [];
        this.damageNumbers = [];

        window.waveManager.startLevel(1);
    }

    levelComplete() {
        if (this.state !== 'PLAYING') return;
        window.waveManager.startLevel(window.waveManager.level + 1);
        if (window.player) window.player.upgrade(window.waveManager.level);
    }

    gameOver() {
        this.state = 'GAMEOVER';
        document.body.classList.remove('playing');
        audio.stopUnleashDrone();
        this.applyShake(15, 30);
    }

    applyShake(magnitude, frames) {
        this.shakeMagnitude = magnitude;
        this.shakeTime = frames;
    }

    loop(timestamp) {
        requestAnimationFrame((t) => this.loop(t));

        if (this.state === 'PAUSED') {
            // Draw pause overlay and return
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.font = '30px monospace';
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.canvas.width/2, this.canvas.height/2);
            return;
        }

        this.update();
        this.draw();
    }

    update() {
        background.update();

        if (this.state === 'MENU' || this.state === 'GAMEOVER') return;

        // Core gameplay update
        if (window.player) {
            window.player.update();
            if (window.player.health <= 0) {
                particleSystem.createExplosion(window.player.x, window.player.y, 3);
                audio.playExplosion('large');
                window.player = null;
                this.gameOver();
            }
        }

        window.waveManager.update();
        particleSystem.update();

        // Helper for collisions
        const circleIntersect = (x1, y1, r1, x2, y2, r2) => {
            const dx = x1 - x2;
            const dy = y1 - y2;
            return dx * dx + dy * dy < (r1 + r2) * (r1 + r2);
        };

        // Update player bullets
        if (window.player) {
            for (let i = window.player.bullets.length - 1; i >= 0; i--) {
                const b = window.player.bullets[i];
                b.x += b.vx;
                b.y += b.vy;
                particleSystem.createBulletTrail(b.x, b.y, b.color);

                // Off screen
                if (b.y < -50 || b.x < -50 || b.x > window.innerWidth + 50) {
                    window.player.bullets.splice(i, 1);
                    continue;
                }

                // Check collision with enemies
                let hit = false;
                for (let j = window.enemies.length - 1; j >= 0; j--) {
                    const e = window.enemies[j];
                    if (circleIntersect(b.x, b.y, b.width, e.x, e.y, e.size / 2)) {
                        hit = true;
                        particleSystem.createSpark(b.x, b.y);
                        audio.playHit();

                        let damage = 10;
                        if (window.player.isUnleashed) damage *= 3;

                        // Floating text
                        this.damageNumbers.push({
                            x: e.x,
                            y: e.y,
                            text: `-${damage}`,
                            life: 60,
                            maxLife: 60
                        });

                        if (e.takeDamage(damage)) {
                            // Enemy dies
                            particleSystem.createExplosion(e.x, e.y, e.size > 50 ? 2 : 1);
                            particleSystem.createInkSplatter(e.x, e.y, e.color);
                            audio.playExplosion(e.size > 50 ? 'large' : 'small');
                            this.applyShake(e.size > 50 ? 10 : 3, 10);

                            this.score += e.score * (window.player.isUnleashed ? 3 : 1) * (this.combo > 0 ? this.combo : 1);
                            this.combo++;
                            this.enemiesKilled++;

                            // Boss drop powerup
                            if (e instanceof BossOctopus || e instanceof MediumOctopus) {
                                if (Math.random() > 0.5 || e instanceof BossOctopus) {
                                    this.powerups.push({
                                        x: e.x,
                                        y: e.y,
                                        vy: 2,
                                        radius: 10
                                    });
                                }
                            }

                            // Split Medium into Babies
                            if (e instanceof MediumOctopus) {
                                window.enemies.push(new BabyOctopus(e.x - 20, e.y));
                                window.enemies.push(new BabyOctopus(e.x + 20, e.y));
                            }

                            window.enemies.splice(j, 1);
                        }

                        if (!window.player.isUnleashed) break; // unleash bullets pierce
                    }
                }

                if (hit && !window.player.isUnleashed) {
                    window.player.bullets.splice(i, 1);
                }
            }
        }

        // Update enemy bullets
        for (let i = window.enemyBullets.length - 1; i >= 0; i--) {
            const b = window.enemyBullets[i];
            b.x += b.vx;
            b.y += b.vy;
            particleSystem.createBulletTrail(b.x, b.y, b.color);

            if (b.y > window.innerHeight + 50 || b.x < -50 || b.x > window.innerWidth + 50) {
                window.enemyBullets.splice(i, 1);
                continue;
            }

            // Hit player
            if (window.player && circleIntersect(b.x, b.y, b.width, window.player.x, window.player.y, window.player.radius)) {
                this.combo = 0;
                window.player.takeDamage(10);
                this.applyShake(5, 10);
                particleSystem.createExplosion(window.player.x, window.player.y, 0.5);

                // Screen flash effect (red)
                this.ctx.fillStyle = 'rgba(255,0,0,0.3)';
                this.ctx.fillRect(0,0,window.innerWidth, window.innerHeight);

                window.enemyBullets.splice(i, 1);
            }
        }

        // Update Enemies
        for (let i = window.enemies.length - 1; i >= 0; i--) {
            const e = window.enemies[i];
            e.update();

            // Check player collision
            if (window.player) {
                const collisionRadius = window.player.radius + CONFIG.PLAYER.collisionBuffer;
                if (circleIntersect(e.x, e.y, e.size/2, window.player.x, window.player.y, collisionRadius)) {
                    this.combo = 0;
                    window.player.takeDamage(20);
                    this.applyShake(10, 15);
                    particleSystem.createExplosion(window.player.x, window.player.y, 1);

                    e.takeDamage(50); // Contact damages enemy too
                    if(e.health <= 0) {
                       window.enemies.splice(i, 1);
                    }
                }
            }

            // Remove if off bottom
            if (e.y > window.innerHeight + 100) {
                window.enemies.splice(i, 1);
            }
        }

        // Update Powerups
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const p = this.powerups[i];
            p.y += p.vy;
            particleSystem.createPowerupSparkle(p.x, p.y);

            if (p.y > window.innerHeight + 50) {
                this.powerups.splice(i, 1);
                continue;
            }

            if (window.player && circleIntersect(p.x, p.y, p.radius, window.player.x, window.player.y, window.player.radius)) {
                window.player.collectOrb();
                this.powerups.splice(i, 1);
            }
        }

        // Update Damage Numbers
        for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
            const d = this.damageNumbers[i];
            d.y -= 1; // Float up 60px over 60 frames
            d.life--;
            if (d.life <= 0) {
                this.damageNumbers.splice(i, 1);
            }
        }
    }

    draw() {
        // Clear logic handled via CSS background + Parallax drawing over it
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Screenshake
        this.ctx.save();
        if (this.shakeTime > 0) {
            const dx = (Math.random() - 0.5) * this.shakeMagnitude;
            const dy = (Math.random() - 0.5) * this.shakeMagnitude;
            this.ctx.translate(dx, dy);
            this.shakeTime--;
        }

        background.draw(this.ctx);
        particleSystem.draw(this.ctx);

        if (this.state === 'PLAYING' || this.state === 'GAMEOVER') {
            if (window.player && window.player.isUnleashed) {
                // Subtle chromatic aberration effect via composite operations
                this.ctx.globalCompositeOperation = 'lighter';
                this.ctx.fillStyle = 'rgba(255, 0, 255, 0.05)';
                this.ctx.fillRect(0,0,this.canvas.width, this.canvas.height);
                this.ctx.globalCompositeOperation = 'source-over';
            }

            // Draw enemies
            for (const e of window.enemies) e.draw(this.ctx);

            // Draw powerups
            for (const p of this.powerups) {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = CONFIG.COLORS.orb;
                this.ctx.fill();
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = CONFIG.COLORS.orb;
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }

            // Draw bullets
            if (window.player) {
                for (const b of window.player.bullets) {
                    this.ctx.fillStyle = b.color;
                    this.ctx.fillRect(b.x - b.width/2, b.y - b.width/2, b.width, b.width * 2);
                }
            }
            for (const b of window.enemyBullets) {
                this.ctx.fillStyle = b.color;
                this.ctx.beginPath();
                this.ctx.arc(b.x, b.y, b.width, 0, Math.PI * 2);
                this.ctx.fill();
            }

            if (window.player) window.player.draw(this.ctx);

            // Draw damage numbers
            this.ctx.font = 'bold 16px monospace';
            this.ctx.textAlign = 'center';
            for (const d of this.damageNumbers) {
                this.ctx.fillStyle = CONFIG.COLORS.textYellow;
                this.ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
                this.ctx.fillText(d.text, d.x, d.y);
            }
            this.ctx.globalAlpha = 1.0;

            ui.drawHUD(this.ctx, this.score, window.waveManager.level, this.combo, window.player);
        }

        this.ctx.restore(); // Restore shake transform

        if (this.state === 'MENU') {
            ui.drawStartScreen(this.ctx);
        } else if (this.state === 'GAMEOVER') {
            ui.drawGameOverScreen(this.ctx, this.score, window.waveManager.level, this.enemiesKilled);
        }
    }
}

// Global initialization
window.onload = () => {
    window.game = new Game();
};