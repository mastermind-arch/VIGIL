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
                priority_reason TEXT DEFAULT '',
                created_at TEXT
            )
        """)


def save_evidence(item):
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO evidence (
                evidence_id, evidence_type, description, source,
                preservation_status, priority, priority_reason, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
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

        result = connection.execute(
            "SELECT created_at FROM evidence WHERE evidence_id = ?",
            (item.evidence_id,),
        ).fetchone()

        connection.execute(
            """
            INSERT INTO audit_logs (evidence_id, action, details)
            VALUES (?, ?, ?)
            """,
            (
                item.evidence_id,
                "EVIDENCE_REGISTERED",
                "Evidence record created in VIGIL",
            ),
        )

        return result[0]


def get_all_evidence():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT evidence_id, evidence_type, description, source,
                   preservation_status, priority, priority_reason, created_at
            FROM evidence
            """
        ).fetchall()

    return rows

def get_audit_history(evidence_id):
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT action, details, timestamp
            FROM audit_logs
            WHERE evidence_id = ?
            ORDER BY id ASC
            """,
            (evidence_id,),
        ).fetchall()

    return rows

def initialize_dependency_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS evidence_links (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_id TEXT NOT NULL,
                target_id TEXT NOT NULL,
                relationship TEXT NOT NULL,
                explanation TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(source_id, target_id, relationship)
            )
        """)


def save_evidence_link(link):
    initialize_dependency_table()

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO evidence_links (
                source_id, target_id, relationship, explanation
            ) VALUES (?, ?, ?, ?)
            """,
            (
                link["source_id"],
                link["target_id"],
                link["relationship"],
                link["explanation"],
            ),
        )


def get_evidence_links(evidence_id=None):
    initialize_dependency_table()

    with get_connection() as connection:
        if evidence_id:
            rows = connection.execute(
                """
                SELECT source_id, target_id, relationship, explanation, created_at
                FROM evidence_links
                WHERE source_id = ? OR target_id = ?
                ORDER BY id ASC
                """,
                (evidence_id, evidence_id),
            ).fetchall()
        else:
            rows = connection.execute(
                """
                SELECT source_id, target_id, relationship, explanation, created_at
                FROM evidence_links
                ORDER BY id ASC
                """
            ).fetchall()

    return rows

def evidence_exists(evidence_id):
    with get_connection() as connection:
        result = connection.execute(
            "SELECT 1 FROM evidence WHERE evidence_id = ?",
            (evidence_id,),
        ).fetchone()

    return result is not None

def initialize_case_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                description TEXT DEFAULT '',
                status TEXT NOT NULL DEFAULT 'open',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

def save_case(case):
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO cases (case_id, title, description, status)
            VALUES (?, ?, ?, ?)
            """,
            (
                case["case_id"],
                case["title"],
                case.get("description", ""),
                case.get("status", "open"),
            ),
        )

        result = connection.execute(
            "SELECT created_at FROM cases WHERE case_id = ?",
            (case["case_id"],),
        ).fetchone()

        return result[0]


def get_all_cases():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT case_id, title, description, status, created_at
            FROM cases
            ORDER BY id DESC
            """
        ).fetchall()

    return rows


def case_exists(case_id):
    with get_connection() as connection:
        result = connection.execute(
            "SELECT 1 FROM cases WHERE case_id = ?",
            (case_id,),
        ).fetchone()

    return result is not None
def initialize_case_evidence_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS case_evidence (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id TEXT NOT NULL,
                evidence_id INTEGER NOT NULL,
                linked_at TEXT DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(case_id, evidence_id)
            )
        """)

def link_evidence_to_case(case_id, evidence_id):
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO case_evidence (case_id, evidence_id)
            VALUES (?, ?)
            """,
            (case_id, evidence_id),
        )


def get_case_evidence(case_id):
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT ce.evidence_id, ce.linked_at,
                   e.evidence_type, e.description, e.source,
                   e.preservation_status, e.priority
            FROM case_evidence ce
            LEFT JOIN evidence e ON e.evidence_id = ce.evidence_id
            WHERE ce.case_id = ?
            ORDER BY ce.id DESC
            """,
            (case_id,),
        ).fetchall()

    return rows


def case_evidence_exists(case_id, evidence_id):
    with get_connection() as connection:
        result = connection.execute(
            """
            SELECT 1 FROM case_evidence
            WHERE case_id = ? AND evidence_id = ?
            """,
            (case_id, evidence_id),
        ).fetchone()

    return result is not None

def get_case_activity(case_id):
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT a.evidence_id, a.action, a.details, a.timestamp
            FROM audit_logs a
            INNER JOIN case_evidence ce
                ON ce.evidence_id = a.evidence_id
            WHERE ce.case_id = ?
            ORDER BY a.timestamp DESC
            """,
            (case_id,),
        ).fetchall()

    return rows


def initialize_case_notes_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS case_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id TEXT NOT NULL,
                note TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)


def add_case_note(case_id, note):
    with get_connection() as connection:
        connection.execute(
            "INSERT INTO case_notes (case_id, note) VALUES (?, ?)",
            (case_id, note),
        )


def get_case_notes(case_id):
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, case_id, note, created_at
            FROM case_notes
            WHERE case_id = ?
            ORDER BY id DESC
            """,
            (case_id,),
        ).fetchall()

    return rows
