from typing import Any


def assess_priority(evidence: dict[str, Any]) -> dict[str, str]:
    """Assign a transparent, rule-based preservation priority."""

    evidence_type = evidence.get("evidence_type", "").strip().lower()
    description = evidence.get("description", "").strip().lower()

    time_sensitive_types = {"email", "sms", "call_record", "web_content"}

    if evidence_type in time_sensitive_types:
        return {
            "priority": "high",
            "priority_reason": (
                "Source type may involve time-sensitive records; "
                "manual review of preservation urgency is recommended."
            ),
        }

    if description:
        return {
            "priority": "medium",
            "priority_reason": (
                "Evidence details are available, but urgency requires review."
            ),
        }

    return {
        "priority": "low",
        "priority_reason": (
            "Limited information available; priority needs human review."
        ),
    }
