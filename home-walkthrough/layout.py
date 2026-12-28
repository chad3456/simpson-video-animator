"""
layout.py - single source of truth for every dimension in the home walkthrough.

Stage: MEASUREMENT ONLY. Nothing in here builds geometry. Room generators and
furniture functions will import from this file later; nothing is ever fixed by
hand in Blender - fix it here and rebuild.

Units: meters. Origin (0, 0) = bottom-left corner of the building's bounding
box (outer face of the west wall, outer face of the laundry's south wall).
+X = east (right on the plan), +Y = north (up on the plan).

Source of every number (field `src`):
  "label"   - printed on the drawing (only the two overall dimensions are)
  "scaled"  - ESTIMATED: read off the image pixels and scaled from the labels
  "assumed" - ESTIMATED: not on the drawing at all (heights), a typical value

Scale: 41'0" = 12.497 m over 644 px  -> 1.940 cm/px horizontally
       30'10" = 9.398 m over 486 px  -> 1.934 cm/px vertically
Pixel reading tolerance: +/-1 px at the edges, i.e. about +/-2 cm for any
"scaled" coordinate and +/-2 cm on thickness (thin walls are 5-7 px wide).

Walls: `start`/`end` are CENTERLINE points. Where a wall joins another wall the
endpoint sits on the other wall's centerline; `free` lists ends that stop in
open space (closet stubs). Builders extend a joined end by half its own
thickness so corners close.

Openings are given by their span along the wall's axis (x for an east-west
wall, y for a north-south wall), clear of the wall jambs.
"""

FT = 0.3048

# --------------------------------------------------------------------------
# Overall extents (the only labelled dimensions on the drawing)
# --------------------------------------------------------------------------
BUILDING = {
    "width":  {"value": 41 * FT,              "src": "label", "text": "41' 0\""},   # 12.497
    "depth":  {"value": 30 * FT + 10 * 0.0254, "src": "label", "text": "30' 10\""},  # 9.398
}

# Heights are not on a 2D plan. Placeholders until confirmed.
HEIGHTS = {
    "ceiling":      {"value": 2.70, "src": "assumed"},
    "door_head":    {"value": 2.10, "src": "assumed"},
    "window_head":  {"value": 2.10, "src": "assumed"},
    "window_sill":  {"value": 0.90, "src": "assumed"},   # living / bedrooms / dining
    "sill_kitchen": {"value": 1.05, "src": "assumed"},   # above 0.90 counter + splash
    "sill_bath":    {"value": 1.40, "src": "assumed"},   # privacy
    "floor_slab":   {"value": 0.00, "src": "assumed"},
}

# --------------------------------------------------------------------------
# Walls
# --------------------------------------------------------------------------
WALLS = [
    # id    name                                start            end              thick  kind        src
    dict(id="W01", name="North exterior",        start=(0.112, 9.263), end=(12.390, 9.263), t=0.271, kind="exterior", src="scaled"),
    dict(id="W02", name="West exterior",         start=(0.112, 9.263), end=(0.112, 2.543),  t=0.223, kind="exterior", src="scaled"),
    dict(id="W03", name="East exterior",         start=(12.390, 9.263), end=(12.390, 0.116), t=0.213, kind="exterior", src="scaled"),
    dict(id="W04", name="South exterior (main)", start=(0.112, 2.543), end=(10.333, 2.543), t=0.213, kind="exterior", src="scaled"),
    dict(id="W05", name="Laundry west exterior", start=(10.333, 2.543), end=(10.333, 0.116), t=0.252, kind="exterior", src="scaled"),
    dict(id="W06", name="Laundry south exterior", start=(10.333, 0.116), end=(12.390, 0.116), t=0.232, kind="exterior", src="scaled"),
    dict(id="W07", name="Dining / laundry",      start=(10.333, 2.591), end=(12.390, 2.591), t=0.116, kind="interior", src="scaled"),
    dict(id="I01", name="Bathrooms / living",    start=(3.900, 7.271), end=(8.577, 7.271),  t=0.116, kind="interior", src="scaled"),
    dict(id="I02", name="West partition (bed L, bath L / living, kitchen)",
                                                 start=(3.900, 9.263), end=(3.900, 2.543),  t=0.116, kind="interior", src="scaled"),
    dict(id="I03", name="Bath / bath divider",   start=(6.258, 9.263), end=(6.258, 7.271),  t=0.136, kind="interior", src="scaled"),
    dict(id="I04", name="East partition (bath R, living / bed R)",
                                                 start=(8.577, 9.263), end=(8.577, 5.482),  t=0.116, kind="interior", src="scaled"),
    dict(id="I05", name="Bedroom L / kitchen",   start=(0.112, 5.482), end=(3.900, 5.482),  t=0.097, kind="interior", src="scaled"),
    dict(id="I06", name="Bedroom R / dining",    start=(8.577, 5.482), end=(12.390, 5.482), t=0.097, kind="interior", src="scaled"),
    dict(id="I07", name="Closet end, bedroom L", start=(2.891, 5.995), end=(2.891, 5.482),  t=0.116, kind="interior", src="scaled", free=("start",)),
    dict(id="I08", name="Closet end W, bedroom R", start=(9.605, 5.995), end=(9.605, 5.482), t=0.116, kind="interior", src="scaled", free=("start",)),
    dict(id="I09", name="Closet end E, bedroom R", start=(12.215, 6.014), end=(12.215, 5.482), t=0.136, kind="interior", src="scaled", free=("start",)),
]

# --------------------------------------------------------------------------
# Openings  (a, b) = span along the wall axis, a < b
#   hinge: which end of the span the hinge is on (N/S/E/W)
#   swing: which side the leaf opens into (N/S/E/W)
# --------------------------------------------------------------------------
H = HEIGHTS
OPENINGS = [
    # North wall W01 (x spans)
    dict(id="N1", wall="W01", type="window", a=1.436, b=2.639, room="Bedroom L",  sill=H["window_sill"]["value"], head=H["window_head"]["value"], src="scaled"),
    dict(id="N2", wall="W01", type="window", a=5.550, b=6.151, room="Bath L",     sill=H["sill_bath"]["value"],   head=H["window_head"]["value"], src="scaled"),
    dict(id="N3", wall="W01", type="window", a=6.365, b=6.966, room="Bath R",     sill=H["sill_bath"]["value"],   head=H["window_head"]["value"], src="scaled"),
    dict(id="N4", wall="W01", type="window", a=9.858, b=11.041, room="Bedroom R", sill=H["window_sill"]["value"], head=H["window_head"]["value"], src="scaled"),
    # West wall W02 (y spans)
    dict(id="W1", wall="W02", type="window", a=6.749, b=7.948, room="Bedroom L",  sill=H["window_sill"]["value"],  head=H["window_head"]["value"], src="scaled"),
    dict(id="W2", wall="W02", type="window", a=3.577, b=4.506, room="Kitchen",    sill=H["sill_kitchen"]["value"], head=H["window_head"]["value"], src="scaled"),
    # East wall W03 (y spans)
    dict(id="E1", wall="W03", type="window", a=6.749, b=7.948, room="Bedroom R",  sill=H["window_sill"]["value"], head=H["window_head"]["value"], src="scaled"),
    dict(id="E2", wall="W03", type="window", a=3.442, b=4.660, room="Dining",     sill=H["window_sill"]["value"], head=H["window_head"]["value"], src="scaled"),
    dict(id="E3", wall="W03", type="window", a=0.870, b=1.798, room="Laundry",    sill=H["sill_kitchen"]["value"], head=H["window_head"]["value"], src="scaled"),
    # South wall W04 (x spans)
    dict(id="S1", wall="W04", type="window", a=1.611, b=2.484, room="Kitchen",    sill=H["sill_kitchen"]["value"], head=H["window_head"]["value"], src="scaled"),
    dict(id="S2", wall="W04", type="window", a=4.269, b=4.871, room="Living",     sill=H["window_sill"]["value"],  head=H["window_head"]["value"], src="scaled"),
    dict(id="S3", wall="W04", type="window", a=7.626, b=8.228, room="Living",     sill=H["window_sill"]["value"],  head=H["window_head"]["value"], src="scaled"),
    dict(id="D1", wall="W04", type="sliding_door", a=8.538, b=10.168, room="Living -> Porch", panels=2, head=H["door_head"]["value"], src="scaled"),
    # Interior doors
    dict(id="D2", wall="I02", type="door", a=8.431, b=9.127, room="Bedroom L -> Bath L", hinge="N", swing="E", head=H["door_head"]["value"], src="scaled"),
    dict(id="D3", wall="I02", type="door", a=5.589, b=6.478, room="Living -> Bedroom L", hinge="S", swing="W", head=H["door_head"]["value"], src="scaled"),
    dict(id="O1", wall="I02", type="opening", a=3.423, b=4.660, room="Kitchen <-> Living", head=H["door_head"]["value"], src="scaled"),
    dict(id="D4", wall="I04", type="door", a=8.412, b=9.127, room="Bedroom R -> Bath R", hinge="N", swing="W", head=H["door_head"]["value"], src="scaled"),
    dict(id="D5", wall="I04", type="door", a=5.589, b=6.478, room="Living -> Bedroom R", hinge="S", swing="E", head=H["door_head"]["value"], src="scaled"),
    dict(id="D6", wall="W07", type="door", a=10.517, b=11.352, room="Dining -> Laundry", hinge="W", swing="S", head=H["door_head"]["value"], src="scaled"),
    dict(id="D7", wall="W05", type="door", a=0.638, b=1.528, room="Porch -> Laundry", hinge="S", swing="E", head=H["door_head"]["value"], src="scaled"),
]

# --------------------------------------------------------------------------
# Porch (outside the walls, drawn with thin lines only - low confidence)
# --------------------------------------------------------------------------
PORCH = dict(
    deck=dict(x0=8.092, x1=10.207, y0=0.309, y1=2.437, src="scaled"),
    step_band_west=dict(x0=7.762, x1=8.092, y0=0.000, y1=2.437, src="scaled"),
    step_band_south=dict(x0=7.762, x1=10.207, y0=0.000, y1=0.309, src="scaled"),
    inner_line=dict(x=8.364, y=0.619, src="scaled", note="unclear: second step or railing line"),
)

# --------------------------------------------------------------------------
# Rooms (labels from the drawing; bounds are wall centerlines)
# --------------------------------------------------------------------------
ROOMS = {
    "bedroom_l": dict(label="Bedroom",     bounds=(0.112, 5.482, 3.900, 9.263)),
    "bath_l":    dict(label="Bathroom",    bounds=(3.900, 7.271, 6.258, 9.263)),
    "bath_r":    dict(label="Bathroom",    bounds=(6.258, 7.271, 8.577, 9.263)),
    "bedroom_r": dict(label="Bedroom",     bounds=(8.577, 5.482, 12.390, 9.263)),
    "kitchen":   dict(label="Kitchen",     bounds=(0.112, 2.543, 3.900, 5.482)),
    "living":    dict(label="Living Room", bounds=(3.900, 2.543, 8.577, 7.271)),
    "dining":    dict(label="Dining Room", bounds=(8.577, 2.591, 12.390, 5.482), note="open to living, no wall at x=8.577 below y=5.482"),
    "laundry":   dict(label="Laundry",     bounds=(10.333, 0.116, 12.390, 2.591)),
}

# Calibration used to read the JPG (kept so the overlay can be redrawn)
CALIBRATION = dict(
    image="reference/floor_plan.webp",
    px_origin=(78, 543),            # image pixel of (0, 0)
    px_per_m=(644 / (41 * FT), 486 / (30 * FT + 10 * 0.0254)),
)
