import os
import mysql.connector

from dotenv import load_dotenv
from contextlib import contextmanager

load_dotenv()


def get_db():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME", "event_management_db")
    )


@contextmanager
def database():

    db = get_db()

    cursor = db.cursor(
        dictionary=True,
        buffered=True
    )

    try:
        yield cursor
        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        cursor.close()
        db.close()