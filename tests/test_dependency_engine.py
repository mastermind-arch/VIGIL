from backend.services.dependency_engine import validate_link


def test_valid_evidence_link():
    link = {
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "related_to",
        "explanation": "Both records belong to the same synthetic case context.",
    }
    assert validate_link(link) is True


def test_self_link_is_rejected():
    link = {
        "source_id": "EV-001",
        "target_id": "EV-001",
        "relationship": "related_to",
        "explanation": "Test link",
    }
    assert validate_link(link) is False


def test_invalid_relationship_is_rejected():
    link = {
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "unknown",
        "explanation": "Test link",
    }
    assert validate_link(link) is False


def test_empty_explanation_is_rejected():
    link = {
        "source_id": "EV-001",
        "target_id": "EV-002",
        "relationship": "related_to",
        "explanation": "   ",
    }
    assert validate_link(link) is False


def test_allowed_relationships():
    for relationship in (
        "related_to",
        "supports_review",
        "same_case_context",
    ):
        link = {
            "source_id": "EV-001",
            "target_id": "EV-002",
            "relationship": relationship,
            "explanation": "Synthetic test explanation",
        }
        assert validate_link(link) is True
