from typing import Literal, Union
from pydantic import BaseModel, ConfigDict, Field

Lang = Literal["ru", "kk"]
ScopeName = Literal[
    "summary",
    "attendance",
    "workshops",
    "prerequisites",
    "coach",
    "schedule",
]
ALLOWED_SCOPES: tuple[str, ...] = (
    "summary",
    "attendance",
    "workshops",
    "prerequisites",
    "coach",
    "schedule",
)


class Body(BaseModel):
    model_config = ConfigDict(extra="forbid", str_max_length=512)


class Login(Body):
    username: str
    password: str


class Change(Body):
    current_password: str
    new_password: str = Field(min_length=8)


class Settings(Body):
    hide_from_strangers: bool = False
    hide_absences_from_friends: bool = True
    language: Lang = "ru"


class Scopes(Body):
    summary: bool = False
    attendance: bool = False
    workshops: bool = False
    prerequisites: bool = False
    coach: bool = False
    schedule: bool = False


class Link(Body):
    label: str = Field(min_length=1, max_length=80)
    expires_in_days: int = Field(ge=1, le=90)
    scopes: Union[list[ScopeName], Scopes]


class Question(Body):
    question: str = Field(min_length=1)
    lang: Lang = "ru"
