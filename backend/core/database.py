import sqlite3
from pathlib import Path

DB_PATH = Path("data/vigil.db")


def get_connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    return sqlite3.connect(DB_PATH)


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS evidence (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                evidence_id TEXT UNIQUE NOT NULL,
                evidence_type TEXT NOT NULL,
                description TEXT NOT NULL,
                source TEXT NOT NULL,
                preservation_status TEXT NOT NULL DEFAULT 'pending',
                priority TEXT NOT NULL DEFAULT 'medium',
                priority_reason TEXT DEFAULT ''
            )
        """)

def save_evidence(item):
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO evidence (
                evidence_id, evidence_type, description, source,
                preservation_status, priority, priority_reason
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item.evidence_id,
                item.evidence_type,
                item.description,
                item.source,
                item.preservation_status,
                item.priority,
                item.priority_reason,
            ),
        )
def get_all_evidence():
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT evidence_id, evidence_type, description, source, preservation_status, priority, priority_reason FROM evidence"
        ).fetchall()

    return rows
