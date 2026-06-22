/**
 * config.js
 * Contains all tuning constants, colors, speeds, stats, and sizes.
 */

const CONFIG = {
    COLORS: {
        background: '#0D1117',
        player: '#4ECDC4', // cyan edge glow
        playerBody: '#2C3E50', // dark gunmetal gray
        playerTier1: '#4ECDC4', // cyan
        playerTier2: '#2ECC71', // green
        playerTier3: '#F1C40F', // gold
        playerTier4: '#FFFFFF', // white with rainbow shimmer

        enemySmall: '#FF1493', // neon pink
        enemyMedium: '#00BFFF', // electric blue
        enemyBaby: '#00FFFF', // cyan
        enemyBoss: '#8A2BE2', // glowing purple

        engineTrail: ['#FFA500', '#FFFF00'], // orange-yellow
        spark: ['#FFFFFF', '#FFFF00'], // white/yellow
        explosionCore: '#00FF00', // green
        textWhite: '#FFFFFF',
        textYellow: '#FFFF00',
        orb: '#FFFFFF'
    },

    PLAYER: {
        lerpFactor: 0.35,
        radius: 15,
        collisionBuffer: 30, // applied as ship radius + 30px
        maxHealth: 100,
        unleashDuration: 5000, // 5 seconds in ms
        bulletSpread: {
            1: 0,
            2: 0.1,
            3: 0.2,
            4: 0.3
        },
        bulletSpeed: {
            1: 8,
            2: 10,
            3: 12,
            4: 14
        },
        levelsPerTier: 3,
        fireRate: 8 // frames between shots
    },

    ENEMIES: {
        small: {
            size: 36,
            health: 10,
            speed: 2,
            score: 10
        },
        medium: {
            size: 48,
            health: 30,
            speed: 1.5,
            score: 50
        },
        baby: {
            size: 20,
            health: 5,
            speed: 4,
            score: 5
        },
        boss: {
            size: 150,
            health: 1000,
            speed: 0.5,
            score: 1000,
            levelInterval: 5
        }
    },

    UI: {
        fontSize: 20,
        fontFamily: 'monospace',
        hudY: 40,
        hudPadding: 20
    }
};