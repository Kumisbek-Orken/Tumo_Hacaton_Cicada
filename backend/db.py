import sqlite3
from . import config
from contextlib import contextmanager


@contextmanager
def connection():
    c = sqlite3.connect(config.DB, timeout=15, check_same_thread=False)
    c.row_factory = sqlite3.Row
    try:
        c.execute("PRAGMA foreign_keys=ON")
        c.execute("PRAGMA journal_mode=WAL")
        with c:
            yield c
    finally:
        c.close()


def database():
    with connection() as c:
        yield c


def rows(c, q, *args):
    return [dict(r) for r in c.execute(q, args)]


schema = """
CREATE TABLE IF NOT EXISTS learners(learner_id TEXT PRIMARY KEY,first_name TEXT,last_name TEXT,age INTEGER,stage TEXT,status TEXT,skills TEXT,learning_coach TEXT,pair_days TEXT,pair_time TEXT,joined_date TEXT,coach_assigned_date TEXT);
CREATE TABLE IF NOT EXISTS accounts(learner_id TEXT PRIMARY KEY REFERENCES learners,username TEXT UNIQUE,password_hash TEXT);
CREATE TABLE IF NOT EXISTS rooms(room TEXT PRIMARY KEY,floor INTEGER,kind TEXT,svg_id TEXT UNIQUE,cx REAL,cy REAL,w REAL,h REAL,angle REAL,how_to_get TEXT);
CREATE TABLE IF NOT EXISTS workshops(workshop_id TEXT PRIMARY KEY,skill TEXT,level INTEGER,title TEXT,cycle TEXT,workshop_leader TEXT,room TEXT REFERENCES rooms,floor INTEGER,days TEXT,time TEXT,start_date TEXT,end_date TEXT,sessions INTEGER);
CREATE TABLE IF NOT EXISTS subscriptions(learner_id TEXT REFERENCES learners,workshop_id TEXT REFERENCES workshops,status TEXT,PRIMARY KEY(learner_id,workshop_id));
CREATE TABLE IF NOT EXISTS activities(activity_id TEXT PRIMARY KEY,skill TEXT,branch TEXT,title TEXT,prerequisite_for TEXT);
CREATE TABLE IF NOT EXISTS activity_attempts(learner_id TEXT REFERENCES learners,activity_id TEXT REFERENCES activities,attempt INTEGER,submitted TEXT,status TEXT,wl_feedback TEXT,PRIMARY KEY(learner_id,activity_id,attempt));
CREATE TABLE IF NOT EXISTS attendance(learner_id TEXT REFERENCES learners,date TEXT,mode TEXT,workshop_id TEXT REFERENCES workshops,status TEXT,PRIMARY KEY(learner_id,date));
CREATE TABLE IF NOT EXISTS friendships(learner_id TEXT REFERENCES learners,friend_id TEXT REFERENCES learners,status TEXT,since TEXT,PRIMARY KEY(learner_id,friend_id),CHECK(learner_id!=friend_id));
CREATE INDEX IF NOT EXISTS incoming ON friendships(friend_id,status);
CREATE TABLE IF NOT EXISTS messages(message_id TEXT PRIMARY KEY,date TEXT,sender TEXT,text TEXT);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, learner_id TEXT REFERENCES learners,created_at INTEGER,expires_at INTEGER);
CREATE INDEX IF NOT EXISTS owners ON sessions(learner_id);
CREATE TABLE IF NOT EXISTS parent_links(id INTEGER PRIMARY KEY,learner_id TEXT REFERENCES learners,token_hash TEXT UNIQUE,label TEXT,scopes_json TEXT,created_at INTEGER,expires_at INTEGER,revoked_at INTEGER,access_count INTEGER DEFAULT 0,last_accessed_at INTEGER);
CREATE INDEX IF NOT EXISTS links ON parent_links(learner_id,expires_at);
CREATE TABLE IF NOT EXISTS learner_settings(learner_id TEXT PRIMARY KEY REFERENCES learners,hide_from_strangers INTEGER DEFAULT 0,hide_absences_from_friends INTEGER DEFAULT 1,language TEXT DEFAULT 'ru');
CREATE TABLE IF NOT EXISTS blocked_users(learner_id TEXT REFERENCES learners,blocked_learner_id TEXT REFERENCES learners,created_at INTEGER,PRIMARY KEY(learner_id,blocked_learner_id));
"""
