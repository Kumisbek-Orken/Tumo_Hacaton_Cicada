from fastapi import APIRouter, Depends
from ..security import DB, optional
from ..analytics import ROOM_ROUTES_KK, report
from ..db import rows

router = APIRouter()


@router.get("/api/map/rooms")
def rooms(c=DB, u=Depends(optional)):
    selected = set()
    if u:
        entries = report(c, u)["schedule"]["entries"]
        selected = {(str(e["room"]), int(e["floor"])) for e in entries}
    room_list = []
    for r in rows(c, "SELECT * FROM rooms"):
        room_list.append(
            dict(
                r,
                how_to_get_kk=ROOM_ROUTES_KK.get(str(r["room"]), r["how_to_get"]),
                highlighted=(str(r["room"]), int(r["floor"])) in selected,
            )
        )
    return {"floors": [2, 3], "rooms": room_list}
