import sqlite3
import pytest

import backend.core.database as database
from backend.services.status_service import update_evidence_status


@pytest.fixture
def test_db(tmp_path, monkeypatch):
    db_path = tmp_path / "test_vigil.db"
    monkeypatch.setattr(database, "DB_PATH", db_path)

    with sqlite3.connect(db_path) as connection:
        connection.execute("""
            CREATE TABLE evidence (
                evidence_id TEXT PRIMARY KEY,
                preservation_status TEXT NOT NULL
            )
        """)
        connection.execute("""
            CREATE TABLE audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                evidence_id TEXT,
                action TEXT,
                details TEXT,
                timestamp TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.execute(
            "INSERT INTO evidence VALUES (?, ?)",
            ("TEST-001", "pending"),
        )

    return db_path


def test_valid_transition_updates_status(test_db):
    result = update_evidence_status("TEST-001", "requested")
    assert result["changed"] is True
    assert result["new_status"] == "requested"


def test_invalid_transition_is_rejected(test_db):
    with pytest.raises(ValueError):
        update_evidence_status("TEST-001", "reviewed")


def test_same_status_is_no_op(test_db):
    result = update_evidence_status("TEST-001", "pending")
    assert result["changed"] is False


def test_valid_transition_creates_audit_log(test_db):
    update_evidence_status("TEST-001", "requested")

    with sqlite3.connect(test_db) as connection:
        logs = connection.execute(
            "SELECT action, details FROM audit_logs"
        ).fetchall()

    assert len(logs) == 1
    assert logs[0][0] == "STATUS_UPDATED"
