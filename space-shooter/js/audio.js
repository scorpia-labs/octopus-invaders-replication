/**
 * audio.js
 * Web Audio API procedural sounds (laser, explosions, boss music, powerup, hit sound, unleash drone)
 */

class AudioSystem {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3;
        this.masterGain.connect(this.ctx.destination);
        this.unleashDroneOsc = null;
        this.ambientHumOsc = null;
    }

    resume() {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playLaser() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(880, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playHit() {
        const bufferSize = this.ctx.sampleRate * 0.05; // 50ms noise
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.ctx.createGain();

        gain.gain.setValueAtTime(0.8, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

        noise.connect(gain);
        gain.connect(this.masterGain);

        noise.start();
    }

    playExplosion(size) {
        const duration = size === 'large' ? 0.5 : 0.2;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(size === 'large' ? 500 : 1000, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start();

        // Add low rumble for large explosions
        if (size === 'large') {
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(100, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + duration);

            oscGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
            oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

            osc.connect(oscGain);
            oscGain.connect(this.masterGain);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        }
    }

    playPowerup() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, this.ctx.currentTime); // A4
        osc.frequency.setValueAtTime(554.37, this.ctx.currentTime + 0.1); // C#5
        osc.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.2); // E5
        osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.3); // A5

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.5, this.ctx.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    }

    startUnleashDrone() {
        if (this.unleashDroneOsc) return;
        this.unleashDroneOsc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        this.unleashDroneOsc.type = 'sawtooth';
        this.unleashDroneOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // Low A

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 0.5);

        this.unleashDroneOsc.connect(gain);
        gain.connect(this.masterGain);

        this.unleashDroneOsc.start();
        this.unleashDroneGain = gain;
    }

    stopUnleashDrone() {
        if (!this.unleashDroneOsc) return;
        this.unleashDroneGain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
        this.unleashDroneOsc.stop(this.ctx.currentTime + 0.5);
        this.unleashDroneOsc = null;
    }

    playBossWarning() {
        for (let i = 0; i < 3; i++) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(220, this.ctx.currentTime + i * 0.5);

            gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.5);
            gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + i * 0.5 + 0.1);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + i * 0.5 + 0.4);

            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start(this.ctx.currentTime + i * 0.5);
            osc.stop(this.ctx.currentTime + i * 0.5 + 0.4);
        }
    }

    startAmbientHum() {
        if (this.ambientHumOsc) return;
        this.ambientHumOsc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        this.ambientHumOsc.type = 'sine';
        this.ambientHumOsc.frequency.setValueAtTime(40, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime); // very subtle

        this.ambientHumOsc.connect(gain);
        gain.connect(this.masterGain);

        this.ambientHumOsc.start();
    }
}

const audio = new AudioSystem();