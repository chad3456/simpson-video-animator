"""Generator for the bedroom_l - furniture and lights come from layout.py."""
import layout as L
from lib import decor, furniture as F, lights as LT

ROOM = "bedroom_l"


def build():
    F.place(ROOM, L.FURNITURE[ROOM])
    LT.build_room_lights(ROOM)
    decor.curtains(ROOM)
    extras()


def extras():
    # LED cove on top of the headboard washing the fluted feature wall
    bed = [f for f in L.FURNITURE[ROOM] if f[0] == "bed"][0]
    (x, y), p = bed[2], bed[1]
    LT.strip(f"{ROOM}_headboard_cove", ROOM, None, (x, y + p["l"] / 2 - 0.08, p["h"] + 0.02), p["w"], 0.04, 3000, 12, up=True)
