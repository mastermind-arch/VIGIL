ALLOWED_TRANSITIONS = {
    "pending": {"requested"},
    "requested": {"preserved"},
    "preserved": {"reviewed"},
    "reviewed": set(),
}


def is_valid_transition(old_status: str, new_status: str) -> bool:
    return new_status in ALLOWED_TRANSITIONS.get(old_status, set())
