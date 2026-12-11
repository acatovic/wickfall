# Wickfall · The Hollow Belfry

**[Play Wickfall in your browser](https://acatovic.github.io/wickfall/)**

To play offline, download the repository and open `index.html` in a WebGL2 browser. The game runs locally without a build, a server, or a network connection.

Free all 15 pink fireflies, defeat seven monsters and enter the shrine on the upper path at the eastern end of the forest. If you reach the shrine early, pink arrows point back towards missed objectives off screen.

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
| Start over | R while paused |

On a touchscreen, use the directional buttons, star to slash, and up arrow on the right to jump. Landscape orientation gives the largest play area.

Every third firefly restores a heart. A monster's eyes flash before it lunges. You keep collected fireflies and defeated monsters when you retry from a checkpoint. Reloading the page starts a new run.

## How it works

- `pixels.js` defines 72 RGB colours and the WebGL2 renderer. Indexed layers, light levels and a colour lookup table resolve to a single 640 × 360 canvas.
- `world.js` generates the forest and architecture from seeded geometry. The same platforms and ladders drive drawing and collision.
- `actors.js` animates the characters, fabric, foliage, birds, machinery and fireflies.
- `game.js` handles input, fixed 120 Hz simulation, sound synthesis, objectives and the pixel interface.

All sprites, scenery and audio are generated at runtime. The game loads no media files.

Run `node tests/game.test.cjs` for the optional headless gameplay checks. These use Node's built-in test runner and stub the browser graphics calls.
