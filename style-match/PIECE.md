# piece.json

A piece is the new content; the profile supplies the style. Example: `pieces/demo.json`.

```json
{
  "title": "Launch teaser",
  "duration": 30,              // optional: cycle the scenes until this many seconds (else: one pass)
  "pace": 1,                   // optional: multiply every reference shot length
  "camera_scale": 1,           // optional: multiply every recorded camera path (0 = locked off)
  "drawn_fps": 12,             // optional: force a drawing rate for every shot (else per reference shot)
  "follow_rhythm": true,       // optional: scene energy follows the reference's activity envelope
  "aspect": 1.7778,            // optional: else the reference's
  "ref_offset": 0,             // optional: start timing from this reference shot
  "scripts": ["my-scenes.js"], // optional: custom scenes, relative to the piece file
  "style": {                   // optional overrides of what the profile measured
    "background": "#fdfdfd", "ink": "#0b2a12", "accents": ["#2f8f3f"], "palette": [],
    "grain": 0.3, "glow": 0, "vignette": 0, "flat": 1, "outline": 0, "soft": 0, "energy": 1,
    "font": "Nunito, sans-serif", "fontWeight": 800, "bpm": 120
  },
  "scenes": [ { "kind": "type", "text": "Hello" } ]
}
```

## Every scene can set

| key | meaning |
|---|---|
| `kind` | scene type (below) or a custom scene name |
| `dur` | seconds; leave out to use the next reference shot's length |
| `shots` | split this scene into n reference-timed cuts (each restarts its animation) |
| `camera` | `static`, `pan-left`, `pan-right`, `tilt-up`, `tilt-down`, `push-in`, `pull-out`, `roll-cw`, `roll-ccw`; leave out to replay the reference shot's path |
| `easing` | with `camera`: `linear`, `ease-in`, `ease-out`, `ease-in-out` |
| `transition` | into this scene: `cut`, `dissolve`, `fade-black`, `fade-white`; leave out for the reference's |
| `drawn_fps` | drawings per second for this scene |
| `energy` | multiply how busy it is |
| `background`, `color`, `colors` | colour overrides |

## Scene kinds

- `type`: kinetic text. `text`, `reveal` (`words`, `letters`, `type` with a blinking cursor, `all`), `size` (share of height), `font`, `weight`, `align` (`center`, `left`), `width`, `step` (seconds per unit), `caption`.
- `lines`: a line drawing that draws itself on, with square vertex handles. `points` ([[x, y], ...] in 0..1), `width`, `text` (appears when done).
- `grid`: HUD tracking boxes with numbers. `count`, `labels` (spread across the middle), `under` (a scene to draw beneath, e.g. `{ "kind": "strokes" }`).
- `strokes`: painterly petals and brush strokes that grow. `count`, `colors`.
- `blobs`: organic shapes that drift and breathe, flat or gradient by the profile. `count`, `colors`.
- `particles`: drifting dust. `count`, `colors`, `text`.
- `image`: a picture, cover-fit. `src` (relative to the piece, or a URL), `scale`, `duotone` (map to the palette), `text`.
- `split`: side-by-side panels. `parts` (a list of scenes).
- `solid`: a flat colour card. `color`.

## Custom scenes

```js
// my-scenes.js
StyleMatch.scenes.stones = (ctx, W, H, t, s) => {
  const { T, f, rnd, energy } = s;              // T: bg, ink, light, dark, accents, palette, flat, outline, grain...
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  // ... draw at local time t (already held to the shot's drawing rate)
};
```

The renderer applies the camera, holds, transitions, glow, vignette and grain around your drawing, so a scene only draws its content at time `t`. Helpers: `StyleMatch.util` (`ease`, `rng`, `noise1`, `mix`, `alpha`, `lum`, `clamp`, `lerp`) and `StyleMatch.builtins` (call another scene inside yours).
