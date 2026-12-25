from fastapi import APIRouter
from ..security import DB, User
from ..analytics import report, answer
from ..schemas import Question
from .friends import friends

router = APIRouter()


@router.post("/api/me/assistant")
def ask(b: Question, c=DB, u=User):
    return answer(report(c, u), friends(c, u)["accepted"], b.question, b.lang)
