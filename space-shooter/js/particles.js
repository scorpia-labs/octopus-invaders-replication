/**
 * particles.js
 * Particle system for explosions, ink splatter, engine trails, bullet trails, hit sparks, etc.
 */

class Particle {
    constructor(x, y, vx, vy, size, color, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = size;
        this.color = color;
        this.life = life;
        this.maxLife = life;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    draw(ctx) {
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.globalAlpha = 1.0;
    }
}

const particles = [];

const particleSystem = {
    update: function() {
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            }
        }
    },

    draw: function(ctx) {
        for (const p of particles) {
            p.draw(ctx);
        }
    },

    createEngineTrail: function(x, y) {
        const color = CONFIG.COLORS.engineTrail[Math.floor(Math.random() * CONFIG.COLORS.engineTrail.length)];
        const vx = (Math.random() - 0.5) * 1;
        const vy = Math.random() * 2 + 2; // Engine trailing down
        particles.push(new Particle(x, y, vx, vy, Math.random() * 3 + 2, color, 15));
    },

    createBulletTrail: function(x, y, color) {
        const vx = (Math.random() - 0.5) * 0.5;
        const vy = Math.random() * 1;
        particles.push(new Particle(x, y, vx, vy, 2, color, 10));
    },

    createSpark: function(x, y) {
        for (let i = 0; i < 5; i++) {
            const color = CONFIG.COLORS.spark[Math.floor(Math.random() * CONFIG.COLORS.spark.length)];
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            particles.push(new Particle(x, y, vx, vy, 2, color, 10));
        }
    },

    createInkSplatter: function(x, y, color) {
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Math.random() * 4 + 2;
            particles.push(new Particle(x, y, vx, vy, size, color, 30));
        }
    },

    createExplosion: function(x, y, sizeMultiplier = 1) {
        // Core burst
        for (let i = 0; i < 15 * sizeMultiplier; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            particles.push(new Particle(x, y, vx, vy, 3, CONFIG.COLORS.explosionCore, 20));
        }
        // Scattered rainbow
        const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
        for (let i = 0; i < 20 * sizeMultiplier; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new Particle(x, y, vx, vy, Math.random() * 3 + 1, color, 40));
        }
    },

    createPowerupSparkle: function(x, y) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        particles.push(new Particle(x, y, vx, vy, 2, '#FFFFFF', 20));
    }
};