import csv
import json
import socket
import sys
import tempfile
import threading
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import uvicorn
from backend import config
from backend.analytics import attendance
from backend.db import connection
from backend.importer import seed
from backend.main import app
from backend.routers.student import dashboard


def run():
    seed()
    seed()  # Idempotent re-seed check

    with open(config.DATA / "accounts.csv", encoding="utf-8-sig", newline="") as f:
        accounts = {r["learner_id"]: r for r in csv.DictReader(f)}

    with connection() as c:
        assert (
            c.execute("SELECT count(*) FROM accounts").fetchone()[0]
            == len(accounts)
            == 60
        )
        assert c.execute("PRAGMA foreign_key_check").fetchall() == []
        for u, h in c.execute("SELECT learner_id,password_hash FROM accounts"):
            assert "$" in h and accounts[u]["password"] not in h

        dashboards = {u: dashboard(c, u) for u in accounts}
        for i in [5, 53, 59, 46, 57]:
            x = dashboards[f"TA-{2000 + i}"]
            assert x["freeze_risk"] is True
            assert x["status"] == ("Freeze" if i in [46, 57] else "Active")

        for i, code in [(32, "ANI-12"), (33, "3D-07"), (41, "MUS-02")]:
            blocked_ids = [a["activity_id"] for a in dashboards[f"TA-{2000 + i}"]["blocked_activities"]]
            assert code in blocked_ids, (i, blocked_ids)

        assert dashboards["TA-2012"]["skills"] == []
        assert dashboards["TA-2012"]["onboarding"]["completed_orientation"] == 3

    assert attendance([], "Active")["attendance_pct"] is None

    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    origin = f"http://127.0.0.1:{port}"
    base = f"{origin}/api/"
    server = uvicorn.Server(uvicorn.Config(app, log_level="error", access_log=False))
    thread = threading.Thread(
        target=server.run, kwargs={"sockets": [sock]}, daemon=True
    )
    thread.start()

    try:
        for _ in range(200):
            if server.started:
                break
            time.sleep(0.05)

        client_a = build_opener(HTTPCookieProcessor())
        client_b = build_opener(HTTPCookieProcessor())

        def api(path, data=None, status=200, method=None, client=client_a, raw=False, extra_headers=None):
            url = (origin + path) if path.startswith("/") else (base + path)
            headers = {"Content-Type": "application/json"}
            if extra_headers:
                headers.update(extra_headers)
            req = Request(
                url,
                json.dumps(data).encode() if data is not None else None,
                headers,
                method=method,
            )
            try:
                resp = client.open(req, timeout=10)
            except HTTPError as err:
                resp = err
            assert resp.code == status, (path, resp.code, status)
            raw_bytes = resp.read()
            if path.startswith("public/") or path.startswith("/parent/"):
                assert resp.headers.get("Referrer-Policy") == "no-referrer"
                assert resp.headers.get("X-Robots-Tag") == "noindex, nofollow"
                assert resp.headers.get("Cache-Control") == "no-store"
            if raw:
                return raw_bytes.decode("utf-8")
            return json.loads(raw_bytes.decode("utf-8"))

        cred = lambda uid: {
            "username": accounts[uid]["username"],
            "password": accounts[uid]["password"],
        }
        login_18 = cred("TA-2018")

        # 1. Login validation + case-insensitive username + logout
        bad = api("auth/login", dict(login_18, password="wrong"), status=401)
        assert bad["error_code"] == "INVALID_CREDENTIALS"

        mixed_case_login = {"username": "  " + login_18["username"].upper() + " ", "password": login_18["password"]}
        res_login = api("auth/login", mixed_case_login)
        assert set(res_login["user"]) == {
            "learner_id",
            "username",
            "first_name",
            "last_name",
            "stage",
            "status",
        }
        assert set(api("auth/me")["user"]) == set(res_login["user"])

        # CSRF check
        csrf = api(
            "auth/logout",
            {},
            status=403,
            extra_headers={"Origin": "http://evil.example"},
        )
        assert csrf["error_code"] == "INVALID_ORIGIN"

        api("auth/login", cred("TA-2012"), client=client_b)

        # 2. Anti-IDOR ?learner_id=
        api("me/dashboard?learner_id=TA-2012", status=400)

        # 3. Dashboard contract + TA-2012 onboarding
        dash_b = api("me/dashboard", client=client_b)
        assert dash_b["skills"] == []
        assert {
            "learner",
            "status",
            "freeze_risk",
            "freeze_window",
            "coach",
            "coach_assigned_date",
            "pair_days",
            "pair_time",
            "schedule_updated_at",
            "skills",
            "onboarding",
            "attendance_summary",
            "current_workshop",
            "next_workshop",
            "prerequisites_summary",
            "blocked_activities",
            "counts",
        }.issubset(dash_b.keys())

        # 4. Friends privacy & accepted count for TA-2018
        friends_18 = api("friends")
        assert {"my_schedule", "accepted", "incoming_pending", "outgoing_pending", "blocked"}.issubset(friends_18.keys())
        accepted = friends_18["accepted"]
        assert sorted(x["learner_id"] for x in accepted) == [
            "TA-2003",
            "TA-2015",
            "TA-2023",
            "TA-2048",
            "TA-2057",
        ]
        for x in accepted:
            assert set(x) == {"learner_id", "name", "stage", "pair_days", "pair_time", "same_day", "since"}
            assert "attendance" not in x and "freeze_risk" not in x and "status" not in x

        # 5. All student endpoints match frontend/js/api.js contract
        att_res = api("me/attendance")
        assert {"summary", "formula", "freeze_window", "records"}.issubset(att_res.keys())
        assert {"total", "present", "late", "absent", "excused", "denom", "percentage", "threshold", "below_threshold", "dec_absences", "dec_absence_dates", "freeze_window_present_or_late", "freeze_risk"}.issubset(att_res["summary"].keys())

        ws_res = api("me/workshops")
        assert {"current", "next", "history", "status_legend", "prerequisites", "blocked_activities", "coach"}.issubset(ws_res.keys())
        assert all(p["state"] in {"award", "blocked", "pending", "rejected", "not_started"} for p in ws_res["prerequisites"])

        sched_res = api("me/schedule")
        assert {"updated_at", "pair_days", "pair_time", "coach", "coach_assigned_date", "entries", "sl_note"}.issubset(sched_res.keys())
        assert all({"id", "type", "status", "title", "days", "time", "room", "floor"}.issubset(e.keys()) for e in sched_res["entries"])

        sum_kk = api("me/weekly-summary?lang=kk")
        assert {"lang", "period", "generated_at", "text"}.issubset(sum_kk.keys())
        assert "Қатысу пайызы" in sum_kk["text"]

        settings_res = api("me/settings")
        assert set(settings_res) == {"hide_from_strangers", "hide_absences_from_friends", "language"}

        rooms_res = api("map/rooms")
        assert rooms_res["floors"] == [2, 3] and len(rooms_res["rooms"]) == 16
        assert any(r["highlighted"] for r in rooms_res["rooms"])

        # 6. Smart assistant (including combined next + prerequisites query)
        asst_kk = api("me/assistant", {"question": "Келесі воркшопым қашан?", "lang": "kk"})
        assert asst_kk["intent"] == "next"
        assert {"intent", "answer", "sources", "suggested_questions"}.issubset(asst_kk.keys())

        asst_combo = api("me/assistant", {"question": "Когда следующий воркшоп и какие пререквизиты что сдать?", "lang": "ru"})
        assert asst_combo["intent"] == "next_and_prerequisites"
        assert "Motion Design Level 1" in asst_combo["answer"]

        # 7. Parent links: array scopes, public privacy, /parent/{token} HTML, revoke -> 410
        created = api(
            "parent-links",
            {"label": "  Для мамы  ", "expires_in_days": 7, "scopes": ["attendance", "prerequisites"]},
        )
        assert created["link"]["label"] == "Для мамы"
        assert created["link"]["scopes"] == ["attendance", "prerequisites"]
        assert created["url"] == "/parent/" + created["raw_token"]

        parent_html = api(created["url"], status=200, client=build_opener(), raw=True)
        assert "/js/parent_app.js" in parent_html and "/css/styles.css" in parent_html

        pub_path = "public/parent/" + created["raw_token"]
        pub_data = api(pub_path, client=build_opener())
        assert {"label", "expires_at", "scopes", "learner_display_name", "stage", "updated_at", "attendance", "prerequisites"}.issubset(pub_data.keys())
        for forbidden in ("username", "friends", "learner_id", "wl_feedback", "password"):
            assert forbidden not in json.dumps(pub_data, ensure_ascii=False)

        links_list = api("parent-links")
        assert len(links_list["links"]) == 1
        assert links_list["links"][0]["views"] == 1
        assert "token" not in json.dumps(links_list)

        del_path = "parent-links/" + created["link"]["link_id"]
        api(del_path, method="DELETE", client=client_b, status=404)
        api(del_path, method="DELETE", status=200)
        assert api(pub_path, status=410)["error_code"] == "PARENT_LINK_REVOKED"

        # 8. Password change + session invalidation + rate limit across cases
        assert (
            api(
                "auth/change-password",
                {"current_password": "wrong", "new_password": "something123"},
                status=400,
            )["error_code"]
            == "INVALID_PASSWORD"
        )
        api("auth/login", login_18, client=client_b)
        api(
            "auth/change-password",
            {"current_password": login_18["password"], "new_password": "something123"},
        )
        api("auth/me", client=client_b, status=401)
        api("auth/logout", {})
        api("auth/me", status=401)

        for idx in range(10):
            uname = "UnknownUser" if idx % 2 == 0 else "unknownuser"
            api("auth/login", {"username": uname, "password": "x"}, status=401)
        assert (
            api("auth/login", {"username": "UNKNOWNUSER", "password": "x"}, status=429)[
                "error_code"
            ]
            == "TOO_MANY_ATTEMPTS"
        )
    finally:
        server.should_exit = True
        thread.join()
        sock.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        config.DB = Path(folder) / "test.db"
        run()
    print("OK: CSV, 60 dashboards, auth, privacy, friends, links, limits, full API contract")
