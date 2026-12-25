from collections import Counter, defaultdict
from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP
from .config import TODAY, FREEZE_WINDOW
from .db import rows


FREEZE_WINDOW_DICT = {
    "start": str(FREEZE_WINDOW[0]),
    "end": str(FREEZE_WINDOW[1]),
}

STATUS_LEGEND = [
    "Complete",
    "Participated",
    "Incomplete",
    "Withdrawn",
    "Ongoing",
    "Subscribed",
]

ROOM_ROUTES_KK = {
    "Robotics": "2-қабат: бұрандалы баспалдақтан оңға, терезе жанындағы ұзын үстелдер аймағы",
    "SL2": "2-қабат: лифт аймағына қарама-қарсы алтыбұрышты үстелдер аймағы",
    "Кафе": "2-қабат, шығаберіс жанындағы үстелдер",
    "3": "Бұрандалы баспалдақтан солға, сыртқы қабырға жанындағы бірінші Workshop room",
    "4": "Бұрандалы баспалдақтан солға, екінші Workshop room",
    "5": "Шеңбер бойымен солға, үшінші Workshop room",
    "6": "Шеңбер бойымен солға, төртінші Workshop room",
    "7": "Шеңбер бойымен солға, бесінші Workshop room",
    "8": "Шеңбер бойымен солға соңына дейін, соңғы Workshop room",
    "9": "Бұрандалы баспалдақтан лифт аймағын айналып оңға, SL аймағына қарама-қарсы Workshop room",
    "10": "Оңға, Workshop room 9 артында, үлкен бөлменің сол жақ бөлігі",
    "11": "Оңға, Workshop room 9 артында, үлкен бөлменің оң жақ бөлігі",
    "12": "Шеңбер бойымен оңға, SL аймағының жанындағы Workshop room",
    "13": "Шеңбер бойымен оңға, Workshop room 12 артында",
    "14": "Шеңбер бойымен оңға соңына дейін, балкон жанындағы Workshop room",
    "SL": "3-қабат: оңға, дөңгелек үстелдері бар үлкен аймақ",
}


def attendance(history, status):
    """Count late arrivals as visits and exclude excused lessons."""
    counts = Counter(x["status"] for x in history)
    n = len(history) - counts["excused"]
    pct = (
        int(
            (Decimal(100) * (n - counts["absent"]) / n).quantize(
                1, rounding=ROUND_HALF_UP
            )
        )
        if n
        else None
    )
    visited = [x["date"] for x in history if x["status"] in ("present", "late")]
    recent_visits = [
        d for d in visited if str(FREEZE_WINDOW[0]) <= d <= str(FREEZE_WINDOW[1])
    ]
    empty = not recent_visits
    frozen = status == "Freeze"
    dec_abs_dates = sorted(
        x["date"]
        for x in history
        if x["status"] == "absent" and "2026-12-01" <= x["date"] < str(TODAY)
    )
    return dict(
        **{k: counts[k] for k in ("absent", "present", "late", "excused")},
        total=len(history),
        denom=n,
        total_counted=n,
        attendance_pct=pct,
        percentage=0 if pct is None else pct,
        threshold=70,
        below_threshold=pct is not None and pct < 70,
        below_70_warning=pct is not None and pct < 70,
        dec_absences=len(dec_abs_dates),
        december_absent_count=len(dec_abs_dates),
        dec_absence_dates=dec_abs_dates,
        freeze_window_present_or_late=len(recent_visits),
        freeze_risk=frozen or empty,
        is_frozen=frozen,
        no_recent_attendance=empty,
        reason="status_freeze" if frozen else "no_attendance_14d" if empty else None,
        last_attendance=max(visited, default=None),
        history=history,
    )


labels = dict(
    Complete=("Пройден", "Аяқталды"),
    Participated=("Участие без полного зачёта", "Қатысты, толық аяқтамады"),
    Incomplete=("Не завершён", "Аяқталмаған"),
    Withdrawn=("Запись отменена", "Бас тартты"),
    Ongoing=("Идёт", "Өтіп жатыр"),
    Subscribed=("Записан", "Тіркелді"),
)


def activities(catalog, attempts):
    """Resolve all attempts, giving any Award priority over rejections."""
    grouped = defaultdict(list)
    for a in attempts:
        grouped[a["activity_id"]].append(a)
    result = []
    for x in catalog:
        log = grouped[x["activity_id"]]
        states = [a["status"] for a in log]
        passed = "Award" in states
        reject_count = states.count("Reject")
        blocked = not passed and reject_count >= 3
        state = (
            "award"
            if passed
            else (
                "blocked"
                if blocked
                else (
                    "not_started"
                    if not log
                    else "pending" if states[-1] == "Pending" else "rejected"
                )
            )
        )
        result.append(
            dict(
                x,
                state=state,
                status=state,
                passed=passed,
                blocked=blocked,
                contact_coach=blocked,
                reject_count=reject_count,
                attempts=len(log),
                attempt_log=log,
                attempt_count=len(log),
                last_date=log[-1]["submitted"] if log else "",
                wl_feedback=log[-1]["wl_feedback"] if log else "",
                last_wl_feedback=log[-1]["wl_feedback"] if log else "",
            )
        )
    return result


def prereqs(items, skill, level):
    """Only include required activities for this skill and level."""
    a = [
        i
        for i in items
        if i["skill"] == skill
        and i["prerequisite_for"] == f"Level {level}"
        and "Bonus" not in i["branch"]
        and i["branch"] != "Orientation"
    ]
    return dict(
        skill=skill,
        level=level,
        activities=a,
        completed_prereqs=sum(i["passed"] for i in a),
        total_prereqs=len(a),
    )


def _format_short_date(iso):
    if not iso or len(iso) < 10:
        return iso or ""
    return f"{iso[8:10]}.{iso[5:7]}.{iso[0:4]}"


def _kind_and_note(raw_row, workshop_titles):
    mode = (raw_row.get("mode") or "").lower()
    wid = raw_row.get("workshop_id")
    if wid or "воркшоп" in mode or "workshop" in mode:
        return "workshop", workshop_titles.get(wid, "Workshop")
    if "онборд" in mode or "onboard" in mode:
        return "onboarding", "Онбординг · SL2"
    return "sl", "Self-learning · SL"


def build_schedule(p, current, nxt):
    """Build schedule entries matching frontend/js/app.js and map.js."""
    entries = []
    if current:
        entries.append(
            dict(
                id=f"ws-{current['workshop_id']}",
                type="workshop",
                status="Ongoing",
                title=current["title"],
                skill=current["skill"],
                days=current["days"],
                time=current["time"],
                room=str(current["room"]),
                floor=int(current["floor"]),
                leader=current["workshop_leader"],
                cycle=current["cycle"],
                dates=f"{_format_short_date(current['start_date'])} – {_format_short_date(current['end_date'])}",
                note_ru="Текущий воркшоп — проходит в своём Workshop room.",
                note_kk="Қазіргі воркшоп — өз Workshop room кабинетінде өтеді.",
            )
        )
    else:
        sl_room = "SL2" if p["is_onboarding"] else "SL"
        sl_floor = 2 if p["is_onboarding"] else 3
        entries.append(
            dict(
                id=f"sl-{p['learner_id']}",
                type="sl",
                status="Active",
                title="Onboarding · Self-learning" if p["is_onboarding"] else "Self-learning",
                skill=p["stage"],
                days=p["pair_days"],
                time=p["pair_time"],
                room=sl_room,
                floor=sl_floor,
                leader=p["learning_coach"],
                cycle="Декабрь",
                dates="",
                note_ru="Свободная рассадка: закреплённых мест нет.",
                note_kk="Еркін отыру: бекітілген орындар жоқ.",
            )
        )

    if nxt:
        entries.append(
            dict(
                id=f"next-{nxt['workshop_id']}",
                type="workshop",
                status="Subscribed",
                title=nxt["title"],
                skill=nxt["skill"],
                days=nxt["days"],
                time=nxt["time"],
                room=str(nxt["room"]),
                floor=int(nxt["floor"]),
                leader=nxt["workshop_leader"],
                cycle=nxt["cycle"],
                dates=f"{_format_short_date(nxt['start_date'])} – {_format_short_date(nxt['end_date'])}",
                note_ru="Следующий цикл — старт 11.01.2027.",
                note_kk="Келесі цикл — 11.01.2027 басталады.",
            )
        )

    if current:
        entries.append(
            dict(
                id="sl-zone-main",
                type="sl",
                status="SL",
                title="Self-learning (SL)",
                skill="Self-learning",
                days=p["pair_days"],
                time=p["pair_time"],
                room="SL",
                floor=3,
                leader=p["learning_coach"],
                cycle="Декабрь",
                dates="",
                note_ru="Вне воркшопа самообучение проходит в зоне SL (свободная рассадка).",
                note_kk="Воркшоптан тыс өздігінен оқу SL аймағында өтеді (еркін отыру).",
            )
        )

    return dict(
        updated_at=str(TODAY),
        pair_days=p["pair_days"],
        pair_time=p["pair_time"],
        coach=p["learning_coach"],
        coach_assigned_date=p["coach_assigned_date"],
        entries=entries,
        sl_note="В зоне SL закреплённых мест нет — садитесь за любой свободный стол.",
    )


def _select_learner_prereqs(items, skills, ws):
    """Collect mandatory prerequisites for the learner's skills/levels plus any attempted/blocked mandatory items."""
    selected = []
    seen = set()

    for skill in skills:
        completed_levels = [
            int(w["level"])
            for w in ws
            if w["skill"] == skill and w["status"] == "Complete"
        ]
        target_levels = {1}
        if 1 in completed_levels:
            target_levels.add(2)
        for item in items:
            if (
                item["skill"] == skill
                and item["prerequisite_for"] in {f"Level {lv}" for lv in target_levels}
                and "Bonus" not in item["branch"]
                and item["branch"] != "Orientation"
            ):
                if item["activity_id"] not in seen:
                    seen.add(item["activity_id"])
                    selected.append(item)

    for item in items:
        if (
            (item["blocked"] or item["attempts"] > 0)
            and item["prerequisite_for"] in ("Level 1", "Level 2")
            and "Bonus" not in item["branch"]
            and item["branch"] != "Orientation"
            and item["activity_id"] not in seen
        ):
            seen.add(item["activity_id"])
            selected.append(item)

    return selected


def report(c, u):
    """Read a single learner's private records and assemble the full analytics state."""
    p = rows(c, "SELECT * FROM learners WHERE learner_id=?", u)[0]
    raw_att = rows(
        c,
        "SELECT date,mode,workshop_id,status FROM attendance WHERE learner_id=? ORDER BY date DESC",
        u,
    )
    workshop_titles = {
        w["workshop_id"]: w["title"]
        for w in rows(c, "SELECT workshop_id,title FROM workshops")
    }
    records = []
    for r in raw_att:
        kind, note = _kind_and_note(r, workshop_titles)
        records.append(
            dict(
                date=r["date"],
                mode=r["mode"],
                workshop_id=r["workshop_id"],
                status=r["status"],
                kind=kind,
                note=note,
            )
        )
    a = attendance(records, p["status"])

    tries = rows(
        c,
        "SELECT activity_id,attempt,submitted,status,wl_feedback FROM activity_attempts WHERE learner_id=? ORDER BY attempt",
        u,
    )
    items = activities(rows(c, "SELECT * FROM activities"), tries)
    p["is_onboarding"] = p["stage"] == "Онбординг"
    p["skills"] = (
        []
        if p["is_onboarding"]
        else [v.strip() for v in p["skills"].split(";") if v.strip()]
    )

    orientation_done = [
        dict(
            activity_id=i["activity_id"],
            skill=i["skill"],
            branch=i["branch"],
            title=i["title"],
            date=i["last_date"],
            wl_feedback=i["wl_feedback"],
        )
        for i in items
        if i["branch"] == "Orientation" and i["passed"]
    ]
    onboarding_obj = (
        dict(
            completed_orientation=len(orientation_done),
            target_orientation=4,
            skills_to_choose=4,
            total_skills=11,
            visits=sum(
                x["mode"] == "Онбординг" and x["status"] in ("present", "late")
                for x in raw_att
            ),
            completed_activities=orientation_done,
        )
        if p["is_onboarding"]
        else None
    )

    ws = rows(
        c,
        "SELECT w.*,s.status FROM subscriptions s JOIN workshops w USING(workshop_id) WHERE learner_id=? ORDER BY start_date",
        u,
    )
    current = next((w for w in ws if w["status"] == "Ongoing"), None)
    nxt = next((w for w in ws if w["status"] == "Subscribed"), None)

    learner_prereqs = _select_learner_prereqs(items, p["skills"], ws)
    blocked = [i for i in items if i["blocked"]]
    prereq_summary = dict(
        total=len(learner_prereqs),
        done=sum(1 for i in learner_prereqs if i["passed"]),
        remaining=sum(1 for i in learner_prereqs if not i["passed"]),
        blocked=len(blocked),
    )

    return dict(
        profile=p,
        onboarding=onboarding_obj,
        attendance=a,
        freeze_risk=a["freeze_risk"],
        current_workshop=current,
        next_workshop=nxt,
        completed_count=sum(w["status"] == "Complete" for w in ws),
        subscriptions=ws,
        next_workshop_prereqs=prereqs(items, nxt["skill"], nxt["level"]) if nxt else None,
        prerequisites=learner_prereqs,
        prerequisites_summary=prereq_summary,
        blocked=blocked,
        schedule=build_schedule(p, current, nxt),
    )


def build_attendance_summary(a):
    """Exact summary object expected by frontend/js/app.js and parent_app.js."""
    return dict(
        total=a["total"],
        present=a["present"],
        late=a["late"],
        absent=a["absent"],
        excused=a["excused"],
        denom=a["denom"],
        percentage=a["percentage"],
        threshold=70,
        below_threshold=a["below_threshold"],
        dec_absences=a["dec_absences"],
        dec_absence_dates=a["dec_absence_dates"],
        freeze_window_present_or_late=a["freeze_window_present_or_late"],
        freeze_risk=a["freeze_risk"],
    )


def serialize_prereq_item(i):
    return dict(
        activity_id=i["activity_id"],
        skill=i["skill"],
        branch=i["branch"],
        title=i["title"],
        prerequisite_for=i["prerequisite_for"],
        state=i["state"],
        reject_count=i["reject_count"],
        attempts=i["attempts"],
        last_date=i["last_date"],
        wl_feedback=i["wl_feedback"],
        contact_coach=i["contact_coach"],
    )


def weekly(d, lang):
    """Summarize learner status and the last 7 days for parent messaging (RU / KK)."""
    p = d["profile"]
    a = d["attendance"]
    cur = d["current_workshop"]
    nxt = d["next_workshop"]
    prereq_sum = d["prerequisites_summary"]
    blocked = d["blocked"]
    full_name = f"{p['first_name']} {p['last_name']}".strip()
    today_str = _format_short_date(str(TODAY))

    if lang == "kk":
        lines = [
            f"TUMO Astana · Апталық есеп ({today_str})",
            f"Оқушы: {full_name} · Кезең: {p['stage']}",
            f"Мәртебе: {p['status']}" + (" (Freeze тәуекелі!)" if a["freeze_risk"] else ""),
            f"Коуч: {p['learning_coach']} · Сабақ: {p['pair_days']}, {p['pair_time']}",
            f"Қатысу пайызы: {a['percentage']}% (present: {a['present']}, late: {a['late']}, absent: {a['absent']}, excused: {a['excused']})",
            f"Желтоқсандағы жіберілген сабақ: {a['dec_absences']}",
            (
                f"Қазіргі воркшоп: {cur['title']} ({cur['floor']}-қабат, каб. {cur['room']})"
                if cur
                else "Қазіргі воркшоп: жоқ"
            ),
            (
                f"Келесі воркшопым: {nxt['title']} ({_format_short_date(nxt['start_date'])} бастап, каб. {nxt['room']})"
                if nxt
                else "Келесі воркшопым: белгіленбеген"
            ),
            (
                f"Онбординг барысы: {d['onboarding']['completed_orientation']} / {d['onboarding']['target_orientation']} (Path-қа дейін)"
                if d["onboarding"]
                else f"Пререквизиттер: {prereq_sum['done']} / {prereq_sum['total']} тапсырылды"
            ),
        ]
        if blocked:
            lines.append(
                "Бұғатталған белсенділік: "
                + ", ".join(b["activity_id"] for b in blocked)
                + " — коучке хабарласыңыз."
            )
    else:
        lines = [
            f"TUMO Astana · Недельная сводка ({today_str})",
            f"Ученик: {full_name} · Этап: {p['stage']}",
            f"Статус: {p['status']}" + (" (риск Freeze!)" if a["freeze_risk"] else ""),
            f"Коуч: {p['learning_coach']} · Пара: {p['pair_days']}, {p['pair_time']}",
            f"Посещаемость: {a['percentage']}% (present: {a['present']}, late: {a['late']}, absent: {a['absent']}, excused: {a['excused']})",
            f"Пропусков в декабре: {a['dec_absences']}",
            (
                f"Текущий воркшоп: {cur['title']} ({cur['floor']} этаж, каб. {cur['room']})"
                if cur
                else "Текущий воркшоп: нет"
            ),
            (
                f"Следующий воркшоп: {nxt['title']} (с {_format_short_date(nxt['start_date'])}, каб. {nxt['room']})"
                if nxt
                else "Следующий воркшоп: не назначен"
            ),
            (
                f"Онбординг до Path: {d['onboarding']['completed_orientation']} из {d['onboarding']['target_orientation']} orientation-активностей"
                if d["onboarding"]
                else f"Пререквизиты: {prereq_sum['done']} из {prereq_sum['total']} сдано"
            ),
        ]
        if blocked:
            lines.append(
                "Заблокировано (3 Reject): "
                + ", ".join(b["activity_id"] for b in blocked)
                + " — обратитесь к коучу."
            )

    return dict(
        lang=lang,
        period="15.12.2026 – 21.12.2026",
        generated_at=str(TODAY),
        text="\n".join(lines),
    )


def answer(d, accepted_friends, q, lang):
    """Match bilingual keywords against the signed-in learner's data only (0 API keys)."""
    k = lang == "kk" or any(ch in q.lower() for ch in "әғқңөұүһі")
    ql = q.lower()
    a = d["attendance"]
    p = d["profile"]
    w = d["next_workshop"]
    cur = d["current_workshop"]
    pre = d["next_workshop_prereqs"]
    pct = a["attendance_pct"]
    names = ", ".join(x["name"] for x in accepted_friends if x.get("same_day"))
    blocked = ", ".join(f"{x['activity_id']} ({x['title']})" for x in d["blocked"])

    def format_ws(x):
        return (
            f"{x['title']} · {_format_short_date(x['start_date'])} – {_format_short_date(x['end_date'])} · {x['days']} {x['time']} · {x['floor']} этаж, каб. {x['room']}"
            if x
            else ("Жазылым жоқ" if k else "Нет записи")
        )

    def unpassed_prereq_text():
        if d["onboarding"]:
            ob = d["onboarding"]
            return (
                f"Онбординг: {ob['completed_orientation']} / {ob['target_orientation']} Orientation тапсырылды."
                if k
                else f"Этап «Онбординг»: сдано {ob['completed_orientation']} из {ob['target_orientation']} Orientation."
            )
        if pre:
            remaining = [i["title"] for i in pre["activities"] if not i["passed"]]
            if remaining:
                return (
                    f"Тапсыру керек: {', '.join(remaining)}"
                    if k
                    else f"Осталось сдать для {w['title']}: {', '.join(remaining)}"
                )
            return "Барлық міндетті пререквизиттер тапсырылды" if k else "Все обязательные пререквизиты сданы"
        remaining_all = [
            f"{i['activity_id']} ({i['title']})"
            for i in d["prerequisites"]
            if not i["passed"]
        ]
        if remaining_all:
            return (
                "Тапсырылмаған пререквизиттер: " + ", ".join(remaining_all)
                if k
                else "Несданные пререквизиты: " + ", ".join(remaining_all)
            )
        return "Барлық пререквизиттер тапсырылды" if k else "Все пререквизиты сданы"

    has_next = any(word in ql for word in ("след", "келесі"))
    has_prereq = any(
        word in ql
        for word in ("пререк", "что сдать", "талап", "тапсы", "prerequisite", "міндетті")
    )

    suggested = (
        ["Келесі воркшопым қашан?", "Қатысу пайызы?", "Қандай пререквизиттер керек?"]
        if k
        else ["Сколько пропусков в декабре?", "Почему Freeze?", "Какие пререквизиты?", "Где мой кабинет?"]
    )

    if has_next and has_prereq:
        ws_part = format_ws(w)
        pr_part = unpassed_prereq_text()
        msg = (
            f"Келесі воркшопым: {ws_part}\n{pr_part}"
            if k
            else f"Следующий воркшоп: {ws_part}\n{pr_part}"
        )
        return dict(
            intent="next_and_prerequisites",
            answer=msg,
            sources=["workshops", "prerequisites"],
            suggested_questions=suggested,
        )

    options = [
        (
            "participated",
            "participated",
            "Participated — это НЕ провал: вы участвовали в занятиях воркшопа, но не закрыли итоговый проект или часть критериев до Complete.",
            "Participated — бұл сәтсіздік ЕМЕС: сабақтарға қатыстыңыз, бірақ қорытынды жоба немесе талаптардың бір бөлігі Complete деңгейіне жетпеген.",
            ["workshops"],
        ),
        (
            "freeze",
            "freeze фриз замор тоң мұз қатыр",
            (
                f"Статус аккаунта: Freeze. Обратитесь к коучу ({p['learning_coach']})."
                if a["is_frozen"]
                else (
                    f"Сработал риск Freeze: в окне 08.12–21.12 нет ни одного present или late (декабрьских пропусков: {a['dec_absences']}). Свяжитесь с коучем: {p['learning_coach']}."
                    if a["freeze_risk"]
                    else f"Риска Freeze нет: в окне 08.12–21.12 зафиксировано {a['freeze_window_present_or_late']} отметок present/late."
                )
            ),
            (
                f"Аккаунт күйі: Freeze. Коучқа ({p['learning_coach']}) хабарласыңыз."
                if a["is_frozen"]
                else (
                    f"Freeze тәуекелі: 08.12–21.12 аралығында present/late белгісі жоқ. Коучқа ({p['learning_coach']}) хабарласыңыз."
                    if a["freeze_risk"]
                    else f"Freeze тәуекелі жоқ: 08.12–21.12 аралығында {a['freeze_window_present_or_late']} сабақ бар."
                )
            ),
            ["attendance", "dashboard"],
        ),
        (
            "blocked",
            "блок reject бұғат",
            (
                f"Заблокирована активность (3 Reject, 0 Award): {blocked}. Обратитесь к коучу: {p['learning_coach']}."
                if blocked
                else "Заблокированных активностей нет."
            ),
            (
                f"Бұғатталған белсенділік (3 Reject, 0 Award): {blocked}. Коучқа ({p['learning_coach']}) хабарласыңыз."
                if blocked
                else "Бұғатталған белсенділік жоқ."
            ),
            ["prerequisites"],
        ),
        (
            "onboarding",
            "онборд orientation бейім path",
            (
                f"Онбординг: {d['onboarding']['completed_orientation']} из {d['onboarding']['target_orientation']} Orientation (визиты: {d['onboarding']['visits']}). После завершения выбираются 4 направления."
                if d["onboarding"]
                else f"Вы уже на этапе {p['stage']} с 4 направлениями: {', '.join(p['skills'])}."
            ),
            (
                f"Онбординг: {d['onboarding']['completed_orientation']} / {d['onboarding']['target_orientation']} Orientation (келу: {d['onboarding']['visits']}). Аяқтаған соң 4 бағыт таңдалады."
                if d["onboarding"]
                else f"Сіз {p['stage']} кезеңіндесіз, 4 бағытыңыз: {', '.join(p['skills'])}."
            ),
            ["dashboard"],
        ),
        (
            "friends",
            "друз друг дос",
            f"Друзья в те же дни по расписанию: {names or 'никого'}.",
            f"Бір күнде келетін достар: {names or 'жоқ'}.",
            ["friends"],
        ),
        (
            "absences",
            "пропус декабр желтоқ қалдыр келм қатыспа",
            f"Пропусков в декабре (01.12–21.12): {a['dec_absences']}, всего пропусков: {a['absent']}. Посещаемость: {a['percentage']}%.",
            f"Желтоқсандағы жіберілген сабақ: {a['dec_absences']}, барлығы: {a['absent']}. Қатысу пайызы: {a['percentage']}%.",
            ["attendance"],
        ),
        (
            "attendance",
            "посещ 70 қатыс пайыз",
            (
                "Нет оценённых занятий"
                if pct is None
                else f"Посещаемость: {pct}% ({a['present']} present + {a['late']} late) / ({a['total']} − {a['excused']} excused). "
                + ("Ниже порога 70%." if pct < 70 else "Выше порога 70%.")
            ),
            (
                "Дерек жоқ"
                if pct is None
                else f"Қатысу пайызы: {pct}%. "
                + ("70% шегінен төмен." if pct < 70 else "70% шегінен жоғары.")
            ),
            ["attendance"],
        ),
        (
            "prerequisites",
            "пререк сдать талап тапсы prerequisite міндетті",
            unpassed_prereq_text() + (f" Заблокировано: {blocked}." if blocked else ""),
            unpassed_prereq_text() + (f" Бұғатталған: {blocked}." if blocked else ""),
            ["prerequisites"],
        ),
        (
            "sl",
            "sl самообуч сидеть орын өздік",
            "Самообучение проходит в зоне SL (3 этаж) или SL2 (2 этаж). Свободная рассадка: закреплённых мест нет.",
            "Өздігінен оқу SL (3-қабат) немесе SL2 (2-қабат) аймағында өтеді. Еркін отыру: бекітілген орындар жоқ.",
            ["map"],
        ),
        (
            "room",
            "кабин где бөлме қайда аудит қайсы",
            (
                f"Кабинет: {format_ws(w if 'след' in ql else cur or w)}. Самообучение — в зоне SL (свободная рассадка)."
                if (cur or w)
                else "Занятия проходят в зоне SL2 (2 этаж) / SL (3 этаж) со свободной рассадкой."
            ),
            (
                f"Кабинет: {format_ws(w if 'келесі' in ql else cur or w)}. Өздігінен оқу SL аймағында (еркін отыру)."
                if (cur or w)
                else "Сабақтар SL2 (2-қабат) / SL (3-қабат) аймағында өтеді, еркін отыру."
            ),
            ["map", "schedule"],
        ),
        (
            "current",
            "текущ сейчас қазір ағым",
            f"Текущий воркшоп: {format_ws(cur)}",
            f"Қазіргі воркшоп: {format_ws(cur)}",
            ["workshops"],
        ),
        (
            "next",
            "след келесі воркшоп",
            f"Следующий воркшоп: {format_ws(w)}",
            f"Келесі воркшопым: {format_ws(w)}",
            ["workshops"],
        ),
    ]

    for key, words, ru_text, kk_text, sources in options:
        if any(word in ql for word in words.split()):
            return dict(
                intent=key,
                answer=kk_text if k else ru_text,
                sources=sources,
                suggested_questions=suggested,
            )

    fallback = (
        f"Қатысу пайызы: {a['percentage']}%, коуч: {p['learning_coach']}. Сұрақ қойыңыз: Freeze, кабинет, пререквизиттер немесе келесі воркшоп."
        if k
        else f"Посещаемость: {a['percentage']}%, коуч: {p['learning_coach']}. Спросите про пропуски, Freeze, пререквизиты или кабинет."
    )
    return dict(
        intent="help",
        answer=fallback,
        sources=["dashboard"],
        suggested_questions=suggested,
    )
