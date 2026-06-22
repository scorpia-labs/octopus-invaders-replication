/**
 * background.js
 * 4-layer parallax (stars, nebula, planets, comets), vertical downward scrolling.
 * Reacts to mouse position for depth feel.
 */

class Background {
    constructor() {
        this.stars = [];
        this.nebulae = [];
        this.planets = [];
        this.comets = [];

        this.mouseX = window.innerWidth / 2;
        this.mouseY = window.innerHeight / 2;

        this.init();
    }

    init() {
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Init stars
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * w,
                y: Math.random() * h,
                size: Math.random() * 2,
                speed: Math.random() * 0.5 + 0.1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }

        // Init nebula
        for (let i = 0; i < 5; i++) {
            this.nebulae.push({
                x: Math.random() * w,
                y: Math.random() * h,
                size: Math.random() * 200 + 100,
                speed: Math.random() * 0.2 + 0.1,
                color: this.getRandomColor(),
                opacity: Math.random() * 0.1 + 0.05
            });
        }

        // Init planets
        for (let i = 0; i < 3; i++) {
            const isFar = Math.random() > 0.5;
            this.planets.push({
                x: Math.random() * w,
                y: Math.random() * h,
                size: isFar ? (Math.random() * 20 + 20) : (Math.random() * 40 + 60),
                speed: isFar ? (Math.random() * 0.1 + 0.1) : (Math.random() * 0.3 + 0.5),
                opacity: isFar ? 0.4 : 1.0,
                color: this.getRandomColor()
            });
        }
    }

    getRandomColor() {
        const colors = ['#4ECDC4', '#FF1493', '#00BFFF', '#8A2BE2'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    updateMouse(x, y) {
        this.mouseX = x;
        this.mouseY = y;
    }

    update() {
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Comets spawn randomly
        if (Math.random() < 0.005) {
            this.comets.push({
                x: Math.random() * w,
                y: -50,
                vx: (Math.random() - 0.5) * 5,
                vy: Math.random() * 5 + 5,
                size: Math.random() * 3 + 2,
                life: 0
            });
        }

        // Update all layers
        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > h) star.y = 0;
            if (star.x > w) star.x = 0;
            if (star.x < 0) star.x = w;
        });

        this.nebulae.forEach(neb => {
            neb.y += neb.speed;
            if (neb.y - neb.size > h) {
                neb.y = -neb.size;
                neb.x = Math.random() * w;
            }
        });

        this.planets.forEach(planet => {
            planet.y += planet.speed;
            if (planet.y - planet.size > h) {
                planet.y = -planet.size * 2;
                planet.x = Math.random() * w;
            }
        });

        for (let i = this.comets.length - 1; i >= 0; i--) {
            const comet = this.comets[i];
            comet.x += comet.vx;
            comet.y += comet.vy;
            comet.life++;
            if (comet.y > h || comet.x < 0 || comet.x > w) {
                this.comets.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Calculate mouse parallax offset
        const offsetX = (this.mouseX - w / 2) * 0.05;
        const offsetY = (this.mouseY - h / 2) * 0.05;

        // Background is handled by CSS, just draw layers here

        // Stars
        this.stars.forEach(star => {
            ctx.globalAlpha = star.opacity;
            ctx.fillStyle = '#FFFFFF';
            const px = star.x - offsetX * star.speed;
            const py = star.y - offsetY * star.speed;
            ctx.fillRect(px, py, star.size, star.size);
        });

        // Nebula
        this.nebulae.forEach(neb => {
            ctx.globalAlpha = neb.opacity;
            ctx.fillStyle = neb.color;
            const px = neb.x - offsetX * neb.speed * 2;
            const py = neb.y - offsetY * neb.speed * 2;
            // Draw a rough cloud shape with fillRect
            ctx.fillRect(px - neb.size/2, py - neb.size/2, neb.size, neb.size);
            ctx.fillRect(px - neb.size/4, py - neb.size, neb.size/2, neb.size*2);
            ctx.fillRect(px - neb.size, py - neb.size/4, neb.size*2, neb.size/2);
        });

        // Planets
        this.planets.forEach(planet => {
            ctx.globalAlpha = planet.opacity;
            ctx.fillStyle = planet.color;
            const px = planet.x - offsetX * planet.speed * 5;
            const py = planet.y - offsetY * planet.speed * 5;

            // Draw pixelated planet (circle approx)
            const r = planet.size / 2;
            const steps = 12;
            for (let i = 0; i < steps; i++) {
                const h = r * Math.sin(Math.PI * (i / steps));
                const w2 = r * Math.cos(Math.PI * (i / steps));
                ctx.fillRect(px - w2, py - r + (r*2 * i/steps), w2*2, (r*2)/steps);
            }
        });

        // Comets
        ctx.globalAlpha = 1.0;
        this.comets.forEach(comet => {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(comet.x, comet.y, comet.size, comet.size);
            // Tail
            ctx.globalAlpha = 0.5;
            ctx.fillRect(comet.x - comet.vx, comet.y - comet.vy, comet.size, comet.size);
            ctx.globalAlpha = 0.2;
            ctx.fillRect(comet.x - comet.vx*2, comet.y - comet.vy*2, comet.size, comet.size);
            ctx.globalAlpha = 1.0;
        });

        ctx.globalAlpha = 1.0;
    }
}

const background = new Background();