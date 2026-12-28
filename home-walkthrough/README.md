# Home renovation walkthrough (Blender)

Stage 1 - measurements only, no geometry yet.

- `layout.py` - every dimension, in meters, origin at the bottom-left of the 41'0" x 30'10" bounding box.
  Each value says where it came from: `label` (printed on the plan), `scaled` (estimated from pixels, +/-2 cm)
  or `assumed` (heights; not on a 2D plan).
- `tools/plan_audit.py` - redraws the plan from `layout.py` over `reference/floor_plan.webp` and writes
  `audit/overlay.png`, `audit/measurements.md|csv`, `audit/mismatches.md`.

Rules for the later stages: one generator script per room, furniture as parameterised functions
(real W/D/H, origin centred on the floor), grey clay until clearances are locked, max 3 light
colour temperatures per room, automated door-swing / 80 cm walkway / eye-level render audits.
Never fix anything by hand in Blender: fix the script and rebuild.
