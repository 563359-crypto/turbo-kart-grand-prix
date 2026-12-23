# Turbo Kart Grand Prix

A complete browser kart racer in a single HTML file: 8 racers, 3 laps,
drift-to-boost physics, item boxes (mushroom boost, banana peel, lightning),
rubber-banded AI rivals, live ranking, lap timing, minimap, synthesized
WebAudio engine and effects, and touch controls on mobile.

## Run it

Open `index.html` in any modern browser, or serve it:

```sh
node main.ts
# then open the printed http://localhost:<port> URL
```

Requires Node 22+ for `main.ts` (no dependencies). The game itself is
dependency-free HTML/CSS/JS on a canvas.

## Controls

| Key | Action |
| --- | --- |
| ↑ / W | Accelerate |
| ↓ / S | Brake / reverse |
| ← → / A D | Steer |
| Shift (while steering) | Drift — release after charging for a boost |
| Space | Use item |
| P | Pause |
| M | Mute |

On touch devices, on-screen buttons appear automatically.

## How it works

- The circuit is a closed Catmull-Rom spline; progress, laps and ranking are
  measured against the nearest spline sample.
- Kart physics use velocity blending toward heading, so drifting produces a
  real slide; off-road grass cuts top speed and adds drag.
- AI rivals steer toward a lookahead point on the racing line with per-racer
  skill and gentle rubber-banding, use items, and can spin out on bananas.
- All art is drawn with canvas vector shapes; all audio is synthesized with
  WebAudio. No external assets, no network calls.

## License

MIT — see [LICENSE](LICENSE).
