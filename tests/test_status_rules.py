from backend.services.status_rules import is_valid_transition


def test_pending_to_requested_is_valid():
    assert is_valid_transition("pending", "requested")


def test_requested_to_preserved_is_valid():
    assert is_valid_transition("requested", "preserved")


def test_preserved_to_reviewed_is_valid():
    assert is_valid_transition("preserved", "reviewed")


def test_pending_to_reviewed_is_invalid():
    assert not is_valid_transition("pending", "reviewed")


def test_requested_to_reviewed_is_invalid():
    assert not is_valid_transition("requested", "reviewed")


def test_reviewed_cannot_move_forward():
    assert not is_valid_transition("reviewed", "requested")
