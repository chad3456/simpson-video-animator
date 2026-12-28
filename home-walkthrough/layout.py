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


# ==========================================================================
# STAGE 2 - DESIGN DECISIONS
# The user asked Claude to decide everything. Every choice below is a design
# decision (src "design"), not a reading of the drawing. Measured values above
# stay untouched so the audit overlay keeps checking the reading.
# ==========================================================================

DECISIONS = [
    "Exterior walls normalised to 0.23 m (drawing read 0.21-0.27 m).",
    "All partitions normalised to 0.115 m (drawing read 0.10-0.14 m).",
    "W07 centreline moved +9 mm so the dining side lines up with the main south wall.",
    "Ceiling 2.85 m; doors and window heads 2.40 m (tall luxury proportions).",
    "Bathroom doors widened from 0.70 m to 0.80 m clear (jamb moved south).",
    "Porch: teak deck 2 cm below the house floor, one 15 cm step down to the garden.",
    "No new front door: the sliding door D1 off the porch is the main entry.",
    "Bedroom north windows get a 1.20 m sill so the headboards sit below them.",
]

EXT_T = 0.23
INT_T = 0.115
CEILING = 2.85
DOOR_HEAD = 2.40
WINDOW_HEAD = 2.40
DOOR_LEAF_T = 0.045
FLOOR_T = 0.10          # finished floor build-up below z=0
CEILING_T = 0.20
GROUND_Z = -0.30
PORCH_Z = -0.02
STEP_Z = -0.165
EYE_HEIGHT = 1.55

# sills per opening (design)
SILLS = {"N1": 1.20, "N4": 1.20, "N2": 1.50, "N3": 1.50,
         "W1": 0.60, "E1": 0.60, "E2": 0.60,
         "W2": 1.05, "S1": 1.05, "E3": 1.05,
         "S2": 0.30, "S3": 0.30}
OPENING_SPAN_OVERRIDES = {"D2": (8.327, 9.127), "D4": (8.327, 9.127)}
WALL_CENTER_OVERRIDES = {"W07": 2.6005}


def design_walls():
    """Measured walls with design thicknesses applied."""
    out = []
    for w in WALLS:
        w = dict(w)
        w["t"] = EXT_T if w["kind"] == "exterior" else INT_T
        if w["id"] in WALL_CENTER_OVERRIDES:
            y = WALL_CENTER_OVERRIDES[w["id"]]
            w["start"] = (w["start"][0], y)
            w["end"] = (w["end"][0], y)
        out.append(w)
    return out


def design_openings():
    out = []
    for o in OPENINGS:
        o = dict(o)
        if o["id"] in OPENING_SPAN_OVERRIDES:
            o["a"], o["b"] = OPENING_SPAN_OVERRIDES[o["id"]]
        o["head"] = DOOR_HEAD if o["type"] != "window" else WINDOW_HEAD
        if o["type"] == "window":
            o["sill"] = SILLS[o["id"]]
        out.append(o)
    return out


# Interior clear rectangles (x0, y0, x1, y1) between finished wall faces.
E2_, I2_ = EXT_T / 2, INT_T / 2
INTERIOR = {
    "bedroom_l": (0.112 + E2_, 5.482 + I2_, 3.900 - I2_, 9.263 - E2_),
    "bath_l":    (3.900 + I2_, 7.271 + I2_, 6.258 - I2_, 9.263 - E2_),
    "bath_r":    (6.258 + I2_, 7.271 + I2_, 8.577 - I2_, 9.263 - E2_),
    "bedroom_r": (8.577 + I2_, 5.482 + I2_, 12.390 - E2_, 9.263 - E2_),
    "kitchen":   (0.112 + E2_, 2.543 + E2_, 3.900 - I2_, 5.482 - I2_),
    "living":    (3.900 + I2_, 2.543 + E2_, 8.577 - I2_, 7.271 - I2_),
    "dining":    (8.577 - I2_, 2.543 + E2_, 12.390 - E2_, 5.482 - I2_),
    "laundry":   (10.333 + E2_, 0.116 + E2_, 12.390 - E2_, 2.6005 - I2_),
}

# --------------------------------------------------------------------------
# Furniture: every item = (function, params, (x, y), rot_deg)
# Positions along a counter run (drawers, sink_at, hob_at) are measured from
# the run's local -X end.
# (x, y) = footprint centre on the floor. rot 0 = front faces -Y (south),
# 90 = front faces +X (east), 180 = north, 270 = west.
# First pass = positions read straight off the drawing; the audit loop then
# corrects them (see AUDIT_FIXES).
# --------------------------------------------------------------------------
FURNITURE = {
    "bedroom_l": [
        ("bed",        dict(w=1.82, l=2.10, h=1.15, fabric="velvet_rose"), (1.6925, 8.098), 0),
        ("nightstand", dict(w=0.40, d=0.45, h=0.55), (0.5525, 8.90), 0),
        ("nightstand", dict(w=0.40, d=0.45, h=0.55), (2.8325, 8.90), 0),
        ("wardrobe",   dict(w=2.58, d=0.46, h=2.40, doors=4), (1.54, 5.77), 180),
        ("rug",        dict(w=2.6, d=1.9), (1.6925, 7.3), 0),
    ],
    "bedroom_r": [
        ("bed",        dict(w=1.82, l=2.10, h=1.15, fabric="velvet_sage"), (10.795, 8.098), 0),
        ("nightstand", dict(w=0.40, d=0.45, h=0.55), (9.655, 8.90), 0),
        ("nightstand", dict(w=0.40, d=0.45, h=0.55), (11.935, 8.90), 0),
        ("wardrobe",   dict(w=2.49, d=0.46, h=2.40, doors=4), (10.905, 5.77), 180),
        ("rug",        dict(w=2.6, d=1.9), (10.795, 7.3), 0),
    ],
    "bath_l": [
        ("wc_wallhung", dict(w=0.36, d=0.55, h=0.40), (5.9255, 7.75), 270),
        ("shower",      dict(w=1.00, d=0.90), (5.7005, 8.698), 180),
        ("vanity",      dict(w=0.80, d=0.46, h=0.85, front="walnut_panel", basin="bianco_carrara"), (4.40, 7.5585), 180),
    ],
    "bath_r": [
        ("wc_wallhung", dict(w=0.36, d=0.55, h=0.40), (6.5905, 7.75), 90),
        ("shower",      dict(w=1.00, d=0.90), (6.8155, 8.698), 180),
        ("vanity",      dict(w=0.78, d=0.46, h=0.85, front="brass_flute", basin="calacatta_viola_wall"), (8.1195, 7.5585), 180),
    ],
    "living": [
        ("sofa",          dict(w=2.27, d=0.95, h=0.72), (6.28, 5.115), 0),
        ("coffee_table",  dict(d=0.80, h=0.36), (6.28, 3.80), 0),
        ("armchair",      dict(w=0.83, d=0.80, h=0.75), (7.67, 4.08), 270),
        ("media_wall",    dict(w=1.98, d=0.30, h=0.45), (6.23, 2.81), 180),
        ("sideboard",     dict(w=1.59, d=0.42, h=0.75), (5.30, 7.00), 0),
        ("side_table",    dict(d=0.45, h=0.55), (7.85, 6.92), 0),
        ("lounge_chair",  dict(w=0.75, d=0.76, h=0.85), (7.20, 6.83), 0),
        ("planter",       dict(d=0.55, h=1.40), (4.39, 3.03), 0),
        ("rug",           dict(w=3.0, d=2.3), (6.28, 4.25), 0),
    ],
    "dining": [
        ("banquette",     dict(w=2.2, d=0.55, h=0.95), (10.5, 5.1495), 0),
        ("dining_table",  dict(w=1.98, d=0.90, h=0.75), (10.50, 4.38), 0),
        ("dining_chair",  dict(), (9.85, 3.73), 180), ("dining_chair", dict(), (10.50, 3.73), 180),
        ("dining_chair",  dict(), (11.15, 3.73), 180),
        ("dining_chair",  dict(), (9.25, 4.38), 90), ("dining_chair", dict(), (11.75, 4.38), 270),
        ("planter",       dict(d=0.45, h=1.20), (11.93, 5.15), 0),
    ],
    "kitchen": [
        ("counter_run",   dict(length=3.615, depth=0.60, h=0.92, sink_at=None, hob_at=0.85,
                               drawers=[(0.0, 0.6), (0.6, 1.2), (1.2, 1.8), (1.8, 2.4)], blind=[(3.0, 3.615)]),
                          (2.0345, 2.958), 180),
        ("counter_run",   dict(length=2.166, depth=0.60, h=0.92, sink_at=0.95, hob_at=None,
                               drawers=[(1.4, 2.166)], blind=[(0.0, 0.6)], shelves=(1.30, 2.10)),
                          (0.527, 4.341), 90),
        ("tall_fridge",   dict(w=0.70, d=0.62, h=2.40, max_deg=92), (3.5325, 5.01), 270),
    ],
    "laundry": [
        ("laundry_bench", dict(length=2.24, depth=0.62, h=0.92, machines_at=(0.40, 1.04), upper_gap=(0.65, 1.68)), (11.965, 1.381), 270),
    ],
    "porch": [
        ("lounger",       dict(w=0.70, l=1.90), (9.55, 1.35), 0),
        ("planter",       dict(d=0.55, h=1.00, kind="olive", seed=4), (8.45, 2.05), 0),
    ],
}

# Fixed sanitary / fixture finishes and room materials (used only in "final" mode)
MATERIALS = {
    "bedroom_l": dict(floor="smoked_oak", walls="limewash_sand", feature="macassar_flute", feature_wall="N"),
    "bedroom_r": dict(floor="smoked_oak", walls="limewash_sage", feature="macassar_flute", feature_wall="N"),
    "bath_l":    dict(floor="verde_alpi", walls="verde_alpi", feature="honey_onyx", feature_wall="S"),
    "bath_r":    dict(floor="nero_marquina", walls="nero_marquina", feature="honey_onyx", feature_wall="S"),
    "living":    dict(floor="calacatta_viola", walls="limewash_warm", feature="calacatta_viola", feature_wall="S"),
    "dining":    dict(floor="calacatta_viola", walls="limewash_warm", feature="walnut_panel", feature_wall="N"),
    "kitchen":   dict(floor="calacatta_viola", walls="limewash_warm", feature="taj_mahal", feature_wall="S"),
    "laundry":   dict(floor="terrazzo", walls="limewash_warm", feature=None, feature_wall=None),
}

# Lights: max 3 colour temperatures per room.
# downlights = recessed ceiling spots at (x, y); fixtures = (function, args)
LIGHTS = {
    "living": dict(down_k=3000, down_w=14, downlights=[(4.45, 3.2), (4.45, 4.7), (4.45, 6.2), (8.05, 3.3),
                                                       (8.05, 5.1), (5.30, 6.70), (5.60, 3.15), (6.85, 3.15)],
                   fixtures=[("chandelier", (6.28, 4.22, 2.15, 2700)), ("floor_lamp", (8.30, 7.02, 2700, 10))]),
    "dining": dict(down_k=3000, down_w=12, downlights=[(9.10, 3.05), (11.85, 3.05), (9.0, 5.0)],
                   fixtures=[("pendant_linear", (10.5, 4.38, 1.55, 1.5, 2700, 40))]),
    "kitchen": dict(down_k=3000, down_w=14, downlights=[(1.0, 3.10), (2.1, 3.10), (0.70, 4.05), (0.70, 5.0), (2.3, 4.4)]),
    "bedroom_l": dict(down_k=3000, down_w=10, downlights=[(1.68, 6.9), (3.40, 6.4), (3.40, 8.2)],
                      fixtures=[("bedside_pendant", (0.5525, 8.90, 1.05, 2700, 6, 0)),
                                ("bedside_pendant", (2.8325, 8.90, 1.05, 2700, 6, 1))]),
    "bedroom_r": dict(down_k=3000, down_w=10, downlights=[(10.80, 6.9), (9.05, 6.4), (9.05, 8.2)],
                      fixtures=[("bedside_pendant", (9.655, 8.90, 1.05, 2700, 6, 0)),
                                ("bedside_pendant", (11.935, 8.90, 1.05, 2700, 6, 1))]),
    "bath_l": dict(down_k=3000, down_w=8, downlights=[(4.45, 8.55), (4.40, 7.95), (5.30, 7.75)]),
    "bath_r": dict(down_k=3000, down_w=8, downlights=[(8.05, 8.55), (8.12, 7.95), (7.20, 7.75)]),
    "laundry": dict(down_k=3000, down_w=12, downlights=[(11.05, 0.85), (11.05, 1.95)]),
    "porch": dict(fixtures=[("sconce", (8.36, 2.40, 2.05, 0, 2700, 6, 0))]),
}
# Emissive surfaces that count toward a room's colour temperatures
EMISSIVE_K = {"bath_l": [2700], "bath_r": [2700]}   # backlit honey onyx wall

# Which side of each window the curtains stack on ("a", "b" or "ab")
CURTAIN_SIDES = {"W1": "b", "E1": "b", "E2": "a", "D1": "a"}
# Windows that get sheer linen curtains (stacked beside the glass, never over it)
CURTAINS = {"living": ["S2", "S3", "D1"], "dining": ["E2"], "bedroom_l": ["N1", "W1"], "bedroom_r": ["N4", "E1"]}

# Filled by the audit loop: human-readable record of what the checks changed.
AUDIT_FIXES = [
    "Bathrooms: the drawing's shower could only be entered through a 0.39 m gap beside the vanity. "
    "Re-planned both baths: 1.05 x 1.00 m walk-in shower in the window corner (entered from the door side), "
    "wall-hung WC on the divider wall with 0.65 m in front, vanity centred on the onyx wall.",
    "Bedrooms: headboards collided with the nightstands and the bath route beside the bed was 0.70 m. "
    "Beds shifted, nightstands slimmed to 0.40 m: bath route now 0.82 m, far side keeps a 0.55 m bed-access zone.",
    "Bedroom L lounge chair and bedroom R desk removed: they blocked the routes to the bed and the wardrobe doors.",
    "Kitchen corner: the south run's corner drawer could not open (blocked by the west run) and the two runs' "
    "corner fronts overlapped. Both corner sections are now blind corner units.",
    "Fridge: its door hit the bedroom wall at 90 deg. Narrowed to 0.70 m with a 6 cm filler so it opens 92 deg.",
    "Second audit round: WC front was reachable only through a 0.36 m gap between vanity and shower glass. "
    "Vanity narrowed to 0.80 m and pushed to the wall, shower 1.00 x 0.90 m: WC approach now >= 0.60 m.",
    "Second audit round: lounge chair 3 cm closer to the wall (main living route 0.86 m); bed L moved 1 cm east "
    "so both the bath route (0.81 m) and the far-side bed access (0.555 m) pass. Bath R vanity 0.78 m, tight to the wall.",
    "Dining: chairs left 0.42 m to the laundry door wall. Replaced the north chairs with a built-in banquette and "
    "moved the table north: route to the laundry now 0.81 m.",
    "Living: sofa to coffee table was 0.12 m. Coffee table 0.80 m and moved south (0.44 m knee space); "
    "lounge chair moved out of the bedroom-to-bedroom route.",
    "Laundry: washer door hit the wall in the corner. Bench shortened with end fillers, machines moved in.",
    "Curtains beside the bedroom/dining side windows stacked only on one side: wardrobe doors hit them.",
    "Second audit round: the sliding door's east curtain stack pinched the route to the laundry to 0.66 m; "
    "it now stacks west only (route 0.81 m).",
]

# Circulation paths the walkway audit must keep >= 0.80 m wide.
WALKWAY_MIN = 0.80
WALKWAYS = [
    # (name, from (x, y), to (x, y), minimum width)
    ("living: sliding door to bedroom L door", (9.35, 2.75), (4.05, 6.03), 0.80),
    ("living: sliding door to kitchen opening", (9.35, 2.75), (4.05, 4.04), 0.80),
    ("living: bedroom L door to bedroom R door", (4.05, 6.03), (8.45, 6.03), 0.80),
    ("living -> dining -> laundry door", (8.30, 4.90), (10.93, 2.75), 0.80),
    ("bedroom L: door to bath door", (3.80, 6.03), (3.80, 8.73), 0.80),
    ("bedroom L: door to bed far side (access)", (3.80, 6.03), (0.50, 7.60), 0.55),
    ("bedroom R: door to bath door", (8.68, 6.03), (8.68, 8.73), 0.80),
    ("bedroom R: door to bed far side (access)", (8.68, 6.03), (12.0, 7.60), 0.55),
    ("kitchen: opening to sink", (3.79, 4.04), (1.20, 4.00), 0.80),
    ("kitchen: work aisle hob to fridge", (2.75, 3.60), (3.00, 4.80), 0.80),
    ("laundry: dining door to porch door", (10.93, 2.45), (10.60, 1.08), 0.80),
    ("bath L: door to shower entry", (4.10, 8.73), (5.05, 8.65), 0.60),
    ("bath L: door to WC front", (4.10, 8.73), (5.35, 7.75), 0.60),
    ("bath R: door to shower entry", (8.42, 8.73), (7.47, 8.65), 0.60),
    ("bath R: door to WC front", (8.42, 8.73), (7.15, 7.75), 0.60),
]

# Eye-level review cameras: room -> (eye (x, y), target (x, y), lens mm)
VIEWS = {
    "living_a":  ((8.30, 3.00), (4.60, 6.40), 18),
    "living_b":  ((4.35, 3.10), (8.00, 6.60), 18),
    "dining":    ((8.75, 5.20), (12.0, 3.10), 18),
    "kitchen":   ((4.30, 4.05), (0.60, 3.00), 18),
    "bedroom_l": ((3.60, 5.80), (1.10, 8.80), 18),
    "bedroom_r": ((8.90, 5.80), (11.5, 8.80), 18),
    "bath_l":    ((4.02, 9.05), (5.60, 7.50), 16),
    "bath_r":    ((8.46, 9.05), (6.90, 7.50), 16),
    "laundry":   ((10.62, 2.30), (11.80, 0.45), 14),
    "exterior":  ((5.80, -4.20), (9.60, 2.30), 22),
}

# --------------------------------------------------------------------------
# Walkthrough: one continuous tour cut into shots (eased dolly + pan each).
# eye/target = ((x0, y0, z0), (x1, y1, z1)); seconds; lens mm; caption
# --------------------------------------------------------------------------
_E = EYE_HEIGHT
_G = GROUND_Z + 1.60
WALK_FPS = 12          # rendered rate; encoded to 24 fps with motion interpolation
SHOTS = [
    ("Arrival",        ((6.60, -4.60, _G), (8.20, -1.60, _G)), ((9.60, 2.40, _G), (9.40, 2.60, _G - 0.05)), 5, 24),
    ("Living room",    ((9.30, 3.05, _E), (8.45, 3.55, _E)), ((6.20, 5.60, _E), (4.60, 6.00, _E)), 5, 18),
    ("Lounge",         ((7.60, 6.15, _E), (5.20, 6.15, _E)), ((6.30, 3.00, _E), (4.60, 2.90, _E)), 6, 20),
    ("Kitchen",        ((4.90, 4.25, _E), (3.55, 4.10, _E)), ((0.60, 3.60, _E), (0.50, 3.30, _E)), 5, 18),
    ("Dining",         ((8.70, 5.00, _E), (8.75, 3.25, _E)), ((11.80, 4.60, _E), (11.80, 3.80, _E)), 5, 20),
    ("Principal suite", ((3.70, 5.95, _E), (3.40, 6.90, _E)), ((1.40, 8.60, _E), (1.20, 8.40, _E)), 5, 18),
    ("Verde Alpi bath", ((3.72, 8.75, _E), (4.25, 8.80, _E)), ((4.60, 7.30, _E), (5.60, 7.60, _E)), 5, 16),
    ("Nero Marquina bath", ((8.85, 8.75, _E), (8.25, 8.80, _E)), ((8.10, 7.30, _E), (6.90, 7.80, _E)), 4, 16),
]
