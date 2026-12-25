from fastapi import APIRouter
from ..config import TODAY
from ..security import DB, User
from ..analytics import (
    FREEZE_WINDOW_DICT,
    STATUS_LEGEND,
    build_attendance_summary,
    report,
    serialize_prereq_item,
    weekly,
)
from ..schemas import Lang, Settings
from .friends import friends

router = APIRouter(prefix="/api/me")


def _serialize_workshop(w):
    if not w:
        return None
    return {
        "workshop_id": w["workshop_id"],
        "skill": w["skill"],
        "level": w["level"],
        "title": w["title"],
        "cycle": w["cycle"],
        "workshop_leader": w["workshop_leader"],
        "room": str(w["room"]),
        "floor": int(w["floor"]),
        "days": w["days"],
        "time": w["time"],
        "start_date": w["start_date"],
        "end_date": w["end_date"],
        "sessions": w["sessions"],
        "status": w["status"],
    }


@router.get("/dashboard")
def dashboard(c=DB, u=User):
    d = report(c, u)
    p = d["profile"]
    acct = c.execute(
        "SELECT username FROM accounts WHERE learner_id=?", (u,)
    ).fetchone()
    f = friends(c, u)
    return {
        "learner": {
            "learner_id": p["learner_id"],
            "username": acct["username"] if acct else "",
            "first_name": p["first_name"],
            "last_name": p["last_name"],
            "stage": p["stage"],
            "status": p["status"],
        },
        "status": p["status"],
        "freeze_risk": d["freeze_risk"],
        "freeze_window": FREEZE_WINDOW_DICT,
        "coach": p["learning_coach"],
        "coach_assigned_date": p["coach_assigned_date"],
        "pair_days": p["pair_days"],
        "pair_time": p["pair_time"],
        "schedule_updated_at": str(TODAY),
        "skills": p["skills"],
        "onboarding": d["onboarding"],
        "attendance_summary": build_attendance_summary(d["attendance"]),
        "current_workshop": _serialize_workshop(d["current_workshop"]),
        "next_workshop": _serialize_workshop(d["next_workshop"]),
        "prerequisites_summary": d["prerequisites_summary"],
        "blocked_activities": [serialize_prereq_item(i) for i in d["blocked"]],
        "counts": {
            "accepted_friends": len(f["accepted"]),
            "incoming_requests": len(f["incoming_pending"]),
        },
    }


@router.get("/attendance")
def attendance_view(c=DB, u=User):
    d = report(c, u)
    a = d["attendance"]
    return {
        "summary": build_attendance_summary(a),
        "formula": "(present + late) / (total - excused) * 100",
        "freeze_window": FREEZE_WINDOW_DICT,
        "records": [
            {
                "date": r["date"],
                "status": r["status"],
                "kind": r["kind"],
                "note": r["note"],
            }
            for r in a["history"]
        ],
    }


@router.get("/workshops")
def workshops_view(c=DB, u=User):
    d = report(c, u)
    return {
        "current": _serialize_workshop(d["current_workshop"]),
        "next": _serialize_workshop(d["next_workshop"]),
        "history": [_serialize_workshop(w) for w in d["subscriptions"]],
        "status_legend": STATUS_LEGEND,
        "prerequisites": [serialize_prereq_item(i) for i in d["prerequisites"]],
        "blocked_activities": [serialize_prereq_item(i) for i in d["blocked"]],
        "coach": d["profile"]["learning_coach"],
    }


@router.get("/schedule")
def schedule_view(c=DB, u=User):
    return report(c, u)["schedule"]


@router.get("/weekly-summary")
def week(lang: Lang = "ru", c=DB, u=User):
    return weekly(report(c, u), lang)


@router.get("/settings")
def settings(c=DB, u=User):
    row = c.execute(
        "SELECT hide_from_strangers,hide_absences_from_friends,language FROM learner_settings WHERE learner_id=?",
        (u,),
    ).fetchone()
    return Settings(**dict(row))


@router.put("/settings")
def update(b: Settings, c=DB, u=User):
    v = settings(c, u).model_copy(update=b.model_dump(exclude_unset=True))
    c.execute(
        "UPDATE learner_settings SET hide_from_strangers=?,hide_absences_from_friends=?,language=? WHERE learner_id=?",
        (int(v.hide_from_strangers), int(v.hide_absences_from_friends), v.language, u),
    )
    return v
