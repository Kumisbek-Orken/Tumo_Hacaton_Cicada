from fastapi import APIRouter, Request, Response
from ..security import (
    DB,
    User,
    fail,
    limit,
    check,
    dummy,
    now,
    token,
    digest,
    session,
    hash_password,
)
from ..config import COOKIE_SECURE, SESSION_TTL_HOURS
from ..schemas import Login, Change

router = APIRouter(prefix="/api/auth")


def _serialize_user(row):
    return {
        "learner_id": row["learner_id"],
        "username": row["username"],
        "first_name": row["first_name"],
        "last_name": row["last_name"],
        "stage": row["stage"],
        "status": row["status"],
    }


@router.post("/login")
def login(b: Login, r: Request, response: Response, c=DB):
    ip = r.client.host if r.client else "unknown"
    name = b.username.strip().lower()
    limit(ip, name)
    c.execute("BEGIN IMMEDIATE")
    a = c.execute(
        """
        SELECT a.learner_id, a.username, a.password_hash,
               l.first_name, l.last_name, l.stage, l.status
        FROM accounts a
        JOIN learners l USING(learner_id)
        WHERE LOWER(a.username)=?
        """,
        (name,),
    ).fetchone()
    if not check(b.password, a["password_hash"] if a else dummy) or not a:
        fail(401, "INVALID_CREDENTIALS", "Неверный логин или пароль")
    t = token()
    ttl = SESSION_TTL_HOURS * 3600
    c.execute(
        "DELETE FROM sessions WHERE expires_at<=? OR token_hash=?", (now(), session(r))
    )
    c.execute(
        "INSERT INTO sessions VALUES (?,?,?,?)",
        (digest(t), a["learner_id"], now(), now() + ttl),
    )
    response.set_cookie(
        "session_id",
        t,
        max_age=ttl,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/",
    )
    return {"user": _serialize_user(a)}


@router.post("/logout")
def logout(r: Request, response: Response, c=DB):
    c.execute("DELETE FROM sessions WHERE token_hash=?", (session(r),))
    response.delete_cookie(
        "session_id",
        path="/",
        httponly=True,
        samesite="lax",
        secure=COOKIE_SECURE,
    )
    return {"ok": True}


@router.get("/me")
def me(c=DB, u=User):
    row = c.execute(
        """
        SELECT a.learner_id, a.username,
               l.first_name, l.last_name, l.stage, l.status
        FROM accounts a
        JOIN learners l USING(learner_id)
        WHERE a.learner_id=?
        """,
        (u,),
    ).fetchone()
    if not row:
        fail(401, "UNAUTHORIZED", "Войдите в кабинет")
    return {"user": _serialize_user(row)}


@router.post("/change-password")
def change(b: Change, r: Request, c=DB, u=User):
    ip = r.client.host if r.client else "unknown"
    limit(ip, u)
    c.execute("BEGIN IMMEDIATE")
    if not check(
        b.current_password,
        c.execute(
            "SELECT password_hash FROM accounts WHERE learner_id=?", (u,)
        ).fetchone()[0],
    ):
        fail(400, "INVALID_PASSWORD", "Неверный текущий пароль")
    if b.new_password == b.current_password:
        fail(400, "SAME_PASSWORD", "Выберите другой пароль")
    c.execute(
        "UPDATE accounts SET password_hash=? WHERE learner_id=?",
        (hash_password(b.new_password), u),
    )
    c.execute(
        "DELETE FROM sessions WHERE learner_id=? AND token_hash<>?", (u, session(r))
    )
    return {"ok": True}
