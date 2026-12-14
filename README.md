# Wickfall

**[Play Wickfall in your browser](https://acatovic.github.io/wickfall/)**

To play offline, download the repository and open `index.html` in a WebGL2 browser. The game runs locally without a build, a server, or a network connection.

Free every pink firefly, defeat the monsters and enter the shrine on the upper path at the eastern end of each level. If you reach a shrine early, pink arrows point towards missed objectives off screen.

1. **The Hollow Belfry** has 15 fireflies and seven monsters. At the shrine, press Space or tap the screen to continue with full health.
2. **Ember Canyon** has 29 fireflies and 16 monsters. Watch for glowing eyes in the sandstone. When the rocks shake, move away from the landing spot and strike while they're above ground.

| Action | Keyboard or mouse |
| --- | --- |
| Move | A / D or left / right |
| Climb a ladder | W / S or up / down |
| Drop through a platform away from a ladder | S or down |
| Jump higher | Hold Space or Z |
| Slash | J, X or left click. Hold for a combo |
| Pause and show controls | Esc or P |
| Toggle sound | M |
| Retry after defeat | Space |
| Restart the current level | R while paused |

On a touchscreen, use the directional buttons, star to slash, and up arrow on the right to jump. Landscape orientation gives the largest play area.

Every third firefly restores a heart. A monster's eyes flash before it lunges. You keep collected fireflies and defeated monsters when you retry from a checkpoint. Reloading the page starts a new run.

## How it works

- `pixels.js` renders each level with a 72-colour palette. WebGL2 combines indexed layers, light levels and a colour lookup table on a single 640 × 360 canvas.
- `world.js` generates the forest and shared architecture from seeded geometry. The same platforms and ladders drive drawing and collision.
- `canyon.js` defines the second route, sunset palette, sandstone cliffs and desert scenery.
- `actors.js` animates the characters, fabric, foliage, birds, machinery and fireflies.
- `game.js` handles input, fixed 120 Hz simulation, sound synthesis, objectives and the pixel interface.

All sprites, scenery and audio are generated at runtime. The game loads no media files.

Run `node tests/game.test.cjs` for the optional headless gameplay checks. These use Node's built-in test runner and stub the browser graphics calls.
