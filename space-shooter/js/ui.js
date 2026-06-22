/**
 * ui.js
 * HUD, start screen, game over screen, health bar.
 */

class UI {
    constructor() {
        this.fontSize = CONFIG.UI.fontSize;
        this.fontFamily = CONFIG.UI.fontFamily;
        this.y = CONFIG.UI.hudY;
        this.pad = CONFIG.UI.hudPadding;
    }

    drawHUD(ctx, score, level, combo, player) {
        ctx.font = `${this.fontSize}px ${this.fontFamily}`;
        ctx.fillStyle = CONFIG.COLORS.textWhite;
        ctx.textBaseline = 'middle';

        // Score (top left)
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE: ${score}`, this.pad, this.y);

        // Level (top center)
        ctx.textAlign = 'center';
        ctx.fillText(`LEVEL: ${level}`, window.innerWidth / 2, this.y);

        // Combo (top right)
        ctx.textAlign = 'right';
        let comboText = `COMBO: x${combo}`;
        if (player && player.isUnleashed) {
            comboText += ` (3X UNLEASH!)`;
            ctx.fillStyle = '#FF00FF'; // Flashy for unleash
        } else if (combo > 1) {
            ctx.fillStyle = CONFIG.COLORS.textYellow;
        }
        ctx.fillText(comboText, window.innerWidth - this.pad, this.y);

        // Health Bar (bottom center)
        if (player) {
            const barW = 200;
            const barH = 15;
            const barX = window.innerWidth / 2 - barW / 2;
            const barY = window.innerHeight - 30;

            ctx.fillStyle = '#FF0000';
            ctx.fillRect(barX, barY, barW, barH);

            ctx.fillStyle = '#00FF00';
            ctx.fillRect(barX, barY, barW * (player.health / player.maxHealth), barH);

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.strokeRect(barX, barY, barW, barH);

            // Unleash Ring
            if (player.isUnleashed) {
                ctx.beginPath();
                const progress = player.unleashTimer / (CONFIG.PLAYER.unleashDuration / (1000/60));
                ctx.arc(player.x, player.y, player.radius + 20, -Math.PI/2, -Math.PI/2 + (Math.PI * 2 * progress));
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        }
    }

    drawStartScreen(ctx) {
        ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Title with pulsing glow
        const time = Date.now() / 500;
        const glow = Math.abs(Math.sin(time)) * 20 + 10;

        ctx.font = `bold 48px ${this.fontFamily}`;
        ctx.fillStyle = '#4ECDC4';
        ctx.shadowBlur = glow;
        ctx.shadowColor = '#4ECDC4';
        ctx.fillText('OCTOPUS INVADERS', window.innerWidth / 2, window.innerHeight / 3);

        ctx.shadowBlur = 0;

        ctx.font = `24px ${this.fontFamily}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('CLICK TO START', window.innerWidth / 2, window.innerHeight / 3 + 60);

        // Preview rendering logic omitted for brevity in code size,
        // but text instructs player
        ctx.font = `16px ${this.fontFamily}`;
        ctx.fillStyle = '#AAAAAA';
        ctx.fillText('Hold Left Click to Fire', window.innerWidth / 2, window.innerHeight - 100);
    }

    drawGameOverScreen(ctx, score, level, enemiesKilled) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.2)'; // Red tint for game over
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = `bold 48px ${this.fontFamily}`;
        ctx.fillStyle = '#FF0000';
        ctx.fillText('GAME OVER', window.innerWidth / 2, window.innerHeight / 3);

        ctx.font = `24px ${this.fontFamily}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`FINAL SCORE: ${score}`, window.innerWidth / 2, window.innerHeight / 3 + 60);
        ctx.fillText(`LEVEL REACHED: ${level}`, window.innerWidth / 2, window.innerHeight / 3 + 100);
        ctx.fillText(`ENEMIES DEFEATED: ${enemiesKilled}`, window.innerWidth / 2, window.innerHeight / 3 + 140);

        const time = Date.now() / 300;
        if (Math.sin(time) > 0) {
            ctx.fillStyle = '#FFFF00';
            ctx.fillText('CLICK TO RESTART', window.innerWidth / 2, window.innerHeight * 0.75);
        }
    }
}

const ui = new UI();