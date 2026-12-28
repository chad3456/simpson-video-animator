"""Generator for the bath_l - furniture and lights come from layout.py."""
import layout as L
from lib import decor, furniture as F, lights as LT

ROOM = "bath_l"


def build():
    F.place(ROOM, L.FURNITURE[ROOM])
    LT.build_room_lights(ROOM)
    decor.curtains(ROOM)
    extras()


def extras():
    pass
