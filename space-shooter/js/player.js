/**
 * player.js
 * Ship rendering, mouse tracking, weapons, upgrade tiers, engine trail spawning.
 */

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = CONFIG.PLAYER.radius;
        this.health = CONFIG.PLAYER.maxHealth;
        this.maxHealth = CONFIG.PLAYER.maxHealth;

        this.targetX = x;
        this.targetY = y;

        this.tier = 1;
        this.isUnleashed = false;
        this.unleashTimer = 0;

        this.tilt = 0; // for banking animation

        this.bullets = [];
        this.isFiring = false;
        this.fireTimer = 0;
    }

    updateMouse(x, y) {
        this.targetX = x;
        this.targetY = y;
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;
    }

    upgrade(level) {
        // Upgrade every 3 levels
        this.tier = Math.min(4, Math.floor((level - 1) / CONFIG.PLAYER.levelsPerTier) + 1);
    }

    collectOrb() {
        this.isUnleashed = true;
        this.unleashTimer = CONFIG.PLAYER.unleashDuration / (1000 / 60); // approx frames
        audio.playPowerup();
        audio.startUnleashDrone();
    }

    update() {
        // Lerp movement
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;

        this.x += dx * CONFIG.PLAYER.lerpFactor;
        this.y += dy * CONFIG.PLAYER.lerpFactor;

        // Banking animation
        this.tilt = dx * 0.05;
        this.tilt = Math.max(-0.5, Math.min(0.5, this.tilt));

        // Engine trails
        particleSystem.createEngineTrail(this.x - 10, this.y + 15);
        particleSystem.createEngineTrail(this.x + 10, this.y + 15);

        // Unleash mode timer
        if (this.isUnleashed) {
            this.unleashTimer--;
            if (this.unleashTimer <= 0) {
                this.isUnleashed = false;
                audio.stopUnleashDrone();
            }
        }

        // Shooting logic
        if (this.isFiring) {
            this.fireTimer++;
            if (this.fireTimer >= CONFIG.PLAYER.fireRate) {
                this.fireTimer = 0;
                this.shoot();
            }
        } else {
            this.fireTimer = CONFIG.PLAYER.fireRate; // Ready to shoot immediately
        }

        // Keep in bounds
        this.x = Math.max(this.radius, Math.min(window.innerWidth - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(window.innerHeight - this.radius, this.y));
    }

    shoot() {
        audio.playLaser();

        let speed = CONFIG.PLAYER.bulletSpeed[this.tier];
        let spread = CONFIG.PLAYER.bulletSpread[this.tier];
        let width = 4;
        let color = '#4ECDC4';

        if (this.isUnleashed) {
            speed = 20;
            spread = 0.5;
            width = 15; // Massive spread beams
            color = '#FFFFFF';
        } else {
            if (this.tier === 2) color = CONFIG.COLORS.playerTier2;
            if (this.tier === 3) color = CONFIG.COLORS.playerTier3;
            if (this.tier === 4) color = CONFIG.COLORS.playerTier4;
        }

        const createBullet = (offsetX, angleOffset) => {
            return {
                x: this.x + offsetX,
                y: this.y - 20,
                vx: Math.sin(angleOffset) * speed,
                vy: -Math.cos(angleOffset) * speed,
                width: width,
                color: color
            };
        };

        if (this.isUnleashed) {
            // Massive 5-way spread
            for (let i = -2; i <= 2; i++) {
                this.bullets.push(createBullet(0, i * spread));
            }
        } else if (this.tier === 1) {
            this.bullets.push(createBullet(0, 0));
        } else if (this.tier === 2) {
            this.bullets.push(createBullet(-10, -spread));
            this.bullets.push(createBullet(10, spread));
        } else if (this.tier === 3) {
            this.bullets.push(createBullet(0, 0));
            this.bullets.push(createBullet(-15, -spread));
            this.bullets.push(createBullet(15, spread));
        } else if (this.tier === 4) {
            // Spread + homing (simulated as wider spread for now)
            this.bullets.push(createBullet(0, 0));
            this.bullets.push(createBullet(-10, -spread*0.5));
            this.bullets.push(createBullet(10, spread*0.5));
            this.bullets.push(createBullet(-20, -spread));
            this.bullets.push(createBullet(20, spread));
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.tilt);

        // Determine glow color based on tier
        let glowColor = CONFIG.COLORS.playerTier1;
        if (this.tier === 2) glowColor = CONFIG.COLORS.playerTier2;
        if (this.tier === 3) glowColor = CONFIG.COLORS.playerTier3;
        if (this.tier === 4) glowColor = CONFIG.COLORS.playerTier4;

        if (this.isUnleashed) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#FFFFFF';
            glowColor = '#FFFFFF';
        } else {
            ctx.shadowBlur = 10;
            ctx.shadowColor = glowColor;
        }

        // Draw Stealth Fighter Shape
        ctx.beginPath();
        if (this.tier >= 3) {
            // Full delta wing
            ctx.moveTo(0, -20);
            ctx.lineTo(25, 15);
            ctx.lineTo(0, 5);
            ctx.lineTo(-25, 15);
        } else if (this.tier === 2) {
            // Wider wings
            ctx.moveTo(0, -20);
            ctx.lineTo(20, 10);
            ctx.lineTo(0, 5);
            ctx.lineTo(-20, 10);
        } else {
            // Basic shape
            ctx.moveTo(0, -20);
            ctx.lineTo(15, 10);
            ctx.lineTo(0, 5);
            ctx.lineTo(-15, 10);
        }
        ctx.closePath();

        ctx.fillStyle = CONFIG.COLORS.playerBody;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = glowColor;
        ctx.stroke();

        ctx.restore();
    }
}