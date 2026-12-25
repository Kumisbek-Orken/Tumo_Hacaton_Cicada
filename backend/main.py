from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException
from .config import ROOT
from .importer import seed
from .routers import auth, student, friends, parent, map_router, assistant


@asynccontextmanager
async def lifespan(app):
    seed()
    yield


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


def error(status, code, msg):
    return JSONResponse(dict(error_code=code, detail=msg), status_code=status)


@app.exception_handler(RequestValidationError)
async def invalid(r, e):
    return error(422, "INVALID_INPUT", "Проверьте поля формы")


@app.exception_handler(HTTPException)
async def http(r, e):
    if isinstance(e.detail, dict):
        return JSONResponse(e.detail, status_code=e.status_code)
    return error(e.status_code, "HTTP_ERROR", "Страница или метод недоступны")


@app.middleware("http")
async def headers(r: Request, call_next):
    try:
        if r.method not in ("GET", "HEAD", "OPTIONS") and r.headers.get(
            "origin", str(r.base_url).rstrip("/")
        ) != str(r.base_url).rstrip("/"):
            res = error(403, "INVALID_ORIGIN", "Доступ запрещён")
        else:
            res = await call_next(r)
    except Exception:
        res = error(500, "INTERNAL_ERROR", "Не удалось выполнить запрос")
    res.headers.update(
        {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
        }
    )
    if r.url.path == "/parent" or r.url.path.startswith(("/parent/", "/api/public/parent/")):
        res.headers.update(
            {"Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow"}
        )
    return res


for module in [auth, student, friends, parent, map_router, assistant]:
    app.include_router(module.router)


@app.get("/parent")
@app.get("/parent/")
@app.get("/parent/{token}")
def parent_page(token: str = ""):
    return FileResponse(ROOT / "frontend/parent.html")


app.mount("/", StaticFiles(directory=ROOT / "frontend", html=True))
