from datetime import datetime, timezone
import json
from fastapi import APIRouter
from ..config import TODAY
from ..security import DB, User, token, digest, now, fail
from ..schemas import ALLOWED_SCOPES, Link
from ..analytics import build_attendance_summary, report
from ..db import rows

router = APIRouter()


def _ts_to_iso(ts: int) -> str:
    return datetime.fromtimestamp(int(ts), tz=timezone.utc).strftime("%Y-%m-%d")


def _normalize_scopes(raw_scopes) -> list[str]:
    if isinstance(raw_scopes, list):
        seen = set()
        out = []
        for s in raw_scopes:
            if s in ALLOWED_SCOPES and s not in seen:
                seen.add(s)
                out.append(s)
        return out
    if isinstance(raw_scopes, dict):
        return [s for s in ALLOWED_SCOPES if raw_scopes.get(s)]
    return [s for s in ALLOWED_SCOPES if getattr(raw_scopes, s, False)]


def _serialize_link(row):
    parsed_scopes = json.loads(row["scopes_json"])
    scopes_list = _normalize_scopes(parsed_scopes)
    status = (
        "revoked"
        if row["revoked_at"]
        else "expired" if row["expires_at"] <= now() else "active"
    )
    return {
        "link_id": str(row["id"]),
        "label": row["label"],
        "status": status,
        "created_at": _ts_to_iso(row["created_at"]),
        "expires_at": _ts_to_iso(row["expires_at"]),
        "views": int(row["access_count"] or 0),
        "scopes": scopes_list,
    }


@router.post("/api/parent-links")
def create(b: Link, c=DB, u=User):
    clean_label = b.label.strip()
    scopes_list = _normalize_scopes(b.scopes)
    if not scopes_list or not clean_label:
        fail(400, "EMPTY_LINK", "Укажите имя и разделы")
    t = token()
    created_ts = now()
    end_ts = created_ts + 86400 * b.expires_in_days
    link_id = c.execute(
        "INSERT INTO parent_links(learner_id,token_hash,label,scopes_json,created_at,expires_at) VALUES(?,?,?,?,?,?)",
        (u, digest(t), clean_label, json.dumps(scopes_list), created_ts, end_ts),
    ).lastrowid
    row = {
        "id": link_id,
        "label": clean_label,
        "scopes_json": json.dumps(scopes_list),
        "created_at": created_ts,
        "expires_at": end_ts,
        "revoked_at": None,
        "access_count": 0,
    }
    return {
        "link": _serialize_link(row),
        "raw_token": t,
        "url": "/parent/" + t,
    }


@router.get("/api/parent-links")
def links(c=DB, u=User):
    raw_rows = rows(
        c,
        "SELECT id,label,scopes_json,created_at,expires_at,revoked_at,access_count FROM parent_links WHERE learner_id=? ORDER BY id DESC",
        u,
    )
    return {"links": [_serialize_link(r) for r in raw_rows]}


def missing():
    fail(404, "PARENT_LINK_NOT_FOUND", "Ссылка не найдена")


@router.delete("/api/parent-links/{link_id}")
def revoke(link_id: str, c=DB, u=User):
    if not link_id.isdigit():
        missing()
    if not c.execute(
        "UPDATE parent_links SET revoked_at=? WHERE learner_id=? AND id=?",
        (now(), u, int(link_id)),
    ).rowcount:
        missing()
    return {"ok": True}


@router.get("/api/public/parent/{t}")
def public(t: str, c=DB):
    c.execute("BEGIN IMMEDIATE")
    link = c.execute(
        "SELECT * FROM parent_links WHERE token_hash=?", (digest(t),)
    ).fetchone()
    if not link:
        missing()
    if link["revoked_at"]:
        fail(410, "PARENT_LINK_REVOKED", "Ученик отключил ссылку")
    if link["expires_at"] <= now():
        fail(410, "PARENT_LINK_EXPIRED", "Срок ссылки истёк. Попросите новую.")
    c.execute(
        "UPDATE parent_links SET access_count=access_count+1,last_accessed_at=? WHERE id=?",
        (now(), link["id"]),
    )

    d = report(c, link["learner_id"])
    p = d["profile"]
    a = d["attendance"]
    scopes = _normalize_scopes(json.loads(link["scopes_json"]))
    scope_set = set(scopes)

    # STRICT read-only allowlist: NEVER expose username, learner_id, password, friends, or settings.
    result = {
        "label": link["label"],
        "expires_at": _ts_to_iso(link["expires_at"]),
        "scopes": scopes,
        "learner_display_name": f"{p['first_name']} {p['last_name']}".strip(),
        "stage": p["stage"],
        "updated_at": str(TODAY),
    }

    if "summary" in scope_set:
        result["summary"] = {
            "status": p["status"],
            "freeze_risk": a["freeze_risk"],
            "skills": p["skills"],
            "onboarding": (
                {
                    "completed_orientation": d["onboarding"]["completed_orientation"],
                    "target_orientation": d["onboarding"]["target_orientation"],
                }
                if d["onboarding"]
                else None
            ),
            "attendance_percentage": a["percentage"],
            "dec_absences": a["dec_absences"],
            "blocked_count": len(d["blocked"]),
        }

    if "coach" in scope_set:
        result["coach"] = {
            "name": p["learning_coach"],
            "assigned_date": p["coach_assigned_date"],
            "pair_days": p["pair_days"],
            "pair_time": p["pair_time"],
        }

    if "attendance" in scope_set:
        att_sum = build_attendance_summary(a)
        result["attendance"] = {
            "summary": {
                "percentage": att_sum["percentage"],
                "present": att_sum["present"],
                "late": att_sum["late"],
                "absent": att_sum["absent"],
                "excused": att_sum["excused"],
                "freeze_risk": att_sum["freeze_risk"],
            },
            "freeze_window": {"start": "2026-12-08", "end": "2026-12-21"},
            "records": [],
        }

    if "workshops" in scope_set:
        def _pub_ws(w):
            if not w:
                return None
            return {
                "title": w["title"],
                "cycle": w["cycle"],
                "room": str(w["room"]),
                "floor": int(w["floor"]),
                "status": w["status"],
            }

        result["workshops"] = {
            "current": _pub_ws(d["current_workshop"]),
            "next": _pub_ws(d["next_workshop"]),
            "history": [_pub_ws(w) for w in d["subscriptions"]],
        }

    if "prerequisites" in scope_set:
        # S28: show what is passed/not passed/blocked without leaking raw wl_feedback comments
        result["prerequisites"] = {
            "summary": d["prerequisites_summary"],
            "blocked": [
                {
                    "activity_id": b["activity_id"],
                    "title": b["title"],
                    "contact_coach": True,
                }
                for b in d["blocked"]
            ],
            "items": [
                {
                    "activity_id": i["activity_id"],
                    "title": i["title"],
                    "state": i["state"],
                    "reject_count": i["reject_count"],
                }
                for i in d["prerequisites"]
            ],
        }

    if "schedule" in scope_set:
        result["schedule"] = {
            "entries": [
                {
                    "title": e["title"],
                    "type": e["type"],
                    "status": e["status"],
                    "days": e["days"],
                    "time": e["time"],
                    "room": e["room"],
                    "floor": e["floor"],
                }
                for e in d["schedule"]["entries"]
            ]
        }

    return result
