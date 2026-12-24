# profile.json

Made by `tools/dissect.py` (or the Style Match tab). Only measurements; no pixels. Widths are fractions of the frame width.

- `source`: name, duration, capture fps, size, `crop` (the moving picture inside a screen recording or letterbox), `aspect`.
- `timing`: shot count, `asl` (average shot length), median, `shot_len_cv` (spread: 0 = metronomic), min/max, cuts per minute, `transitions` counts (`cut`, `dissolve`, `fade-black`, `fade-white`).
- `motion`
  - `drawn_fps`: new pictures per second while something moves (24 = on ones at 24, 12 = on twos, 8 = on threes). `on`: the most common hold in capture frames. `still_share`: time where nothing moves.
  - `camera_mix`: share of running time by camera move. `easing_mix`: easing of moving shots.
  - `pan_speed`, `zoom_speed` (per second), `roll_speed` (deg/s), `jitter` (handheld shake), `smoothness` (0 jerky to 1 gentle).
  - `activity`: average picture change per second. `local_motion`: movement inside the frame that the camera doesn't explain.
- `colour`: `palette` (hex, share of screen time, saturation, luminance), `background`, `accents`, saturation, brightness, contrast, temperature (red minus blue), dark/light/vivid shares, `hue_hist` (12 bins).
- `texture`: `edge_density`, `flatness` (share of flat fills), `grain`, `sharpness`, `vignette` (centre minus corners), `glow`, `outline` (share of edges that are dark ink lines), `colour_count`.
- `audio` (if any): `bpm` and `beat_confidence`, `onset_rate`, loudness, dynamic range, silence share, `cuts_on_onsets` (share of cuts within 0.1 s of a hit), `voice_band_share`.
- `rhythm`: `activity` and `camera_speed` in 0.25 s buckets (the renderer follows this envelope).
- `shots_detail`: per shot: start, end, dur, `transition_in`, `camera`, pan/tilt/zoom/roll, `easing`, `jitter`, `drawn_fps`, `activity`, `local_motion`, `luma`, `palette`, `path` (16 samples of the cumulative content motion `[x, y, log zoom, roll rad]`, replayed by the renderer), `keyframe`.
- `look`: written by Claude from the keyframes (see SKILL.md step 2).
- `tags`: a plain-words summary.
