from fastapi import APIRouter
from ..security import DB, User, fail, now
from ..db import rows
from ..config import TODAY

router = APIRouter(prefix="/api/friends")


@router.get("")
def friends(c=DB, u=User):
    result = {
        "my_schedule": {"pair_days": "", "pair_time": ""},
        "accepted": [],
        "incoming_pending": [],
        "outgoing_pending": [],
        "blocked": [],
    }
    me_row = c.execute(
        "SELECT pair_days,pair_time FROM learners WHERE learner_id=?", (u,)
    ).fetchone()
    my_days = me_row["pair_days"] if me_row else ""
    my_time = me_row["pair_time"] if me_row else ""
    result["my_schedule"] = {"pair_days": my_days, "pair_time": my_time}
    days_set = {d.strip() for d in my_days.split(",") if d.strip()}

    groups = {}
    since_map = {}
    for a, b, s, since in c.execute(
        "SELECT DISTINCT learner_id,friend_id,status,since FROM friendships WHERE learner_id=? OR friend_id=?",
        (u, u),
    ):
        v = b if a == u else a
        if groups.get(v) != "accepted":
            groups[v] = (
                "accepted" if s == "accepted" else "outgoing" if a == u else "incoming"
            )
            since_map[v] = since or str(TODAY)

    for a, b in c.execute(
        "SELECT learner_id,blocked_learner_id FROM blocked_users WHERE learner_id=? OR blocked_learner_id=?",
        (u, u),
    ):
        if a == u:
            groups[b] = "blocked"
        elif groups.get(a) != "blocked":
            groups.pop(a, None)

    for v, k in groups.items():
        # STRICT privacy: never select status, attendance, or freeze fields for friends!
        p = rows(
            c,
            "SELECT learner_id,first_name,last_name,stage,pair_days,pair_time FROM learners WHERE learner_id=?",
            v,
        )[0]
        full_name = f"{p['first_name']} {p['last_name']}".strip()
        if k == "accepted":
            friend_days = {d.strip() for d in p["pair_days"].split(",") if d.strip()}
            result["accepted"].append(
                {
                    "learner_id": p["learner_id"],
                    "name": full_name,
                    "stage": p["stage"],
                    "pair_days": p["pair_days"],
                    "pair_time": p["pair_time"],
                    "same_day": bool(days_set.intersection(friend_days)),
                    "since": since_map.get(v, str(TODAY)),
                }
            )
        elif k == "incoming":
            result["incoming_pending"].append(
                {
                    "learner_id": p["learner_id"],
                    "name": full_name,
                    "stage": p["stage"],
                    "since": since_map.get(v, str(TODAY)),
                }
            )
        elif k == "outgoing":
            result["outgoing_pending"].append(
                {
                    "learner_id": p["learner_id"],
                    "name": full_name,
                    "stage": p["stage"],
                    "since": since_map.get(v, str(TODAY)),
                }
            )
        elif k == "blocked":
            result["blocked"].append(
                {
                    "learner_id": p["learner_id"],
                    "name": full_name,
                }
            )

    return result


def missing():
    fail(404, "NOT_FOUND", "Запись не найдена")


@router.post("/requests/{v}/accept")
def accept(v: str, c=DB, u=User):
    if not c.execute(
        "UPDATE friendships SET status='accepted' WHERE learner_id=? AND friend_id=? AND status='pending'",
        (v, u),
    ).rowcount:
        missing()
    c.execute(
        "DELETE FROM friendships WHERE learner_id=? AND friend_id=? AND status='pending'",
        (u, v),
    )
    return {"ok": True}


@router.post("/requests/{v}/decline")
def decline(v: str, c=DB, u=User):
    if not c.execute(
        "DELETE FROM friendships WHERE learner_id=? AND friend_id=? AND status='pending'",
        (v, u),
    ).rowcount:
        missing()
    return {"ok": True}


@router.post("/block/{v}")
def block(v: str, c=DB, u=User):
    if (
        u == v
        or not c.execute("SELECT 1 FROM learners WHERE learner_id=?", (v,)).fetchone()
    ):
        missing()
    c.execute("INSERT OR IGNORE INTO blocked_users VALUES(?,?,?)", (u, v, now()))
    c.execute(
        "DELETE FROM friendships WHERE (learner_id=? AND friend_id=?) OR (learner_id=? AND friend_id=?)",
        (u, v, v, u),
    )
    return {"ok": True}


@router.delete("/block/{v}")
def unblock(v: str, c=DB, u=User):
    c.execute(
        "DELETE FROM blocked_users WHERE learner_id=? AND blocked_learner_id=?", (u, v)
    )
    return {"ok": True}


@router.post("/requests/{v}")
def request_friend(v: str, c=DB, u=User):
    c.execute("BEGIN IMMEDIATE")
    if (
        u == v
        or not c.execute(
            "SELECT 1 FROM learner_settings WHERE learner_id=? AND hide_from_strangers=0",
            (v,),
        ).fetchone()
        or c.execute(
            "SELECT 1 FROM blocked_users WHERE (learner_id=? AND blocked_learner_id=?) OR (learner_id=? AND blocked_learner_id=?)",
            (u, v, v, u),
        ).fetchone()
        or c.execute(
            "SELECT 1 FROM friendships WHERE (learner_id=? AND friend_id=?) OR (learner_id=? AND friend_id=?)",
            (u, v, v, u),
        ).fetchone()
    ):
        missing()
    c.execute(
        "INSERT INTO friendships VALUES(?,?,'pending',?)", (u, v, TODAY.isoformat())
    )
    return {"ok": True}
