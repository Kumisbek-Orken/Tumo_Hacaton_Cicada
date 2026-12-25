import csv
from .config import DATA
from .db import connection, schema
from .security import hash_password


def seed():
    with connection() as c:
        c.executescript(schema)
        c.execute("BEGIN IMMEDIATE")
        if c.execute("SELECT 1 FROM learners LIMIT 1").fetchone():
            return
        for (
            name
        ) in "learners accounts rooms workshops subscriptions activities activity_attempts attendance friends messages".split():
            table = "friendships" if name == "friends" else name
            with open(DATA / (name + ".csv"), encoding="utf-8-sig", newline="") as f:
                reader = csv.reader(f)
                header = [x.strip() for x in next(reader)]
                if name == "accounts":
                    header[-1] = "password_hash"
                if header != [
                    r[1] for r in c.execute("PRAGMA table_info(" + table + ")")
                ]:
                    raise ValueError(name)
                query = (
                    "INSERT INTO "
                    + table
                    + " VALUES ("
                    + ",".join("?" for _ in header)
                    + ")"
                )
                for row in reader:
                    if not row or not any(x.strip() for x in row):
                        continue
                    values = [x.strip() for x in row]
                    if name == "accounts":
                        values[-1] = hash_password(values[-1])
                    if name == "attendance" and not values[3]:
                        values[3] = None
                    c.execute(query, values)
        c.execute(
            "INSERT INTO learner_settings(learner_id) SELECT learner_id FROM learners"
        )


if __name__ == "__main__":
    seed()
