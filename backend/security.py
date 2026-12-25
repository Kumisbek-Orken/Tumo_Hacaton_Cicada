import hashlib, hmac, secrets, time, threading
from fastapi import Depends, Request, HTTPException
from .db import database


def fail(status, code, message):
    raise HTTPException(status, dict(error_code=code, detail=message))


def now():
    return int(time.time())


def token():
    return secrets.token_urlsafe(32)


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def hash_password(p, salt=None):
    salt = salt or secrets.token_bytes(16)
    return (
        salt.hex()
        + "$"
        + hashlib.scrypt(p.encode(), salt=salt, n=2**14, r=8, p=1).hex()
    )


dummy = hash_password(token())


def check(p, h):
    return hmac.compare_digest(h, hash_password(p, bytes.fromhex(h.split("$")[0])))


lock = threading.Lock()
hits = {}


def limit(ip, name):
    ip = ip or "unknown"
    name = (name or "").strip().lower()
    with lock:
        t = time.monotonic()
        for k in list(hits):
            hits[k] = [x for x in hits[k] if t - x < 300]
            if not hits[k]:
                del hits[k]
        if len(hits.get(ip, ())) >= 30 or len(hits.get((ip, name), ())) >= 10:
            fail(429, "TOO_MANY_ATTEMPTS", "Слишком много попыток. Подождите 5 минут.")
        for k in [ip, (ip, name)]:
            hits.setdefault(k, []).append(t)


def session(r):
    return digest(r.cookies.get("session_id", ""))


def optional(r: Request, c=Depends(database, scope="function")):
    row = c.execute(
        "SELECT learner_id FROM sessions WHERE token_hash=? AND expires_at>?",
        (session(r), now()),
    ).fetchone()
    return row[0] if row else None


def get_current_user(r: Request, u=Depends(optional)):
    if not u:
        fail(401, "UNAUTHORIZED", "Войдите в кабинет")
    if "learner_id" in r.query_params:
        fail(400, "INVALID_QUERY", "Лишний параметр")
    return u


DB = Depends(database, scope="function")
User = Depends(get_current_user)
