import sqlite3

import backend.core.database as database


def test_save_and_retrieve_link(tmp_path, monkeypatch):
    db_path = tmp_path / "test_links.db"
    monkeypatch.setattr(database, "DB_PATH", db_path)

    link = {
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "related_to",
        "explanation": "Synthetic records share a review context.",
    }

    database.save_evidence_link(link)
    result = database.get_evidence_links("EV-001")

    assert len(result) == 1
    assert result[0][0] == "EV-001"
    assert result[0][1] == "EV-002"
    assert result[0][2] == "related_to"


def test_retrieve_links_for_target(tmp_path, monkeypatch):
    db_path = tmp_path / "test_links.db"
    monkeypatch.setattr(database, "DB_PATH", db_path)

    database.save_evidence_link({
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "supports_review",
        "explanation": "Synthetic test link.",
    })

    result = database.get_evidence_links("EV-002")
    assert len(result) == 1


def test_retrieve_all_links(tmp_path, monkeypatch):
    db_path = tmp_path / "test_links.db"
    monkeypatch.setattr(database, "DB_PATH", db_path)

    database.save_evidence_link({
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "related_to",
        "explanation": "First link.",
    })

    database.save_evidence_link({
        "source_id": "EV-003",
        "target_id": "EV-004",
        "relationship": "same_case_context",
        "explanation": "Second link.",
    })

    result = database.get_evidence_links()
    assert len(result) == 2
