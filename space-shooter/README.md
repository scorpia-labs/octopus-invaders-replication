# Octopus Invaders

A top-down vertical space shooter built with vanilla JavaScript and the HTML5 Canvas API. No libraries or frameworks used.

![Screenshot](screenshot.png) *(Placeholder)*

## Features

- Infinite scaling levels with increasing difficulty
- 4 pixel-art octopus enemy types (Small, Medium, Baby, Boss)
- 4-layer parallax scrolling background that reacts to mouse position
- Upgradeable stealth fighter ship that tracks mouse movement
- Unleash mode powerup providing massive firepower and score multipliers
- Full particle system (explosions, ink splatters, engine trails)
- Procedural audio using the Web Audio API

## How to Run

Navigate to the project root directory and run a local web server. For example, using Python 3:

```bash
python3 -m http.server 3001
```

Then open your browser and navigate to `http://localhost:3001`.

## Controls

- **Mouse:** Move the cursor to guide the ship. The ship will smoothly track towards your cursor.
- **Left Click:** Hold to fire your weapons. (Must click initially to start the game and initialize audio).
- **Escape (ESC):** Pause/Unpause the game.

## Project Structure

- `index.html`: Entry point, sets up the canvas and imports scripts.
- `css/styles.css`: Fullscreen canvas styling, cursor hiding.
- `js/config.js`: All tuning constants (colors, speeds, stats).
- `js/audio.js`: Web Audio API procedural sounds.
- `js/particles.js`: Particle system logic.
- `js/background.js`: 4-layer parallax background logic.
- `js/enemies.js`: Pixelated octopus classes and wave management.
- `js/player.js`: Ship tracking, rendering, and weapon logic.
- `js/ui.js`: HUD and screen overlays.
- `js/game.js`: Main loop, state machine, and collisions.