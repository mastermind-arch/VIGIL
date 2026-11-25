from typing import TypedDict


ALLOWED_RELATIONSHIPS = {
    "related_to",
    "supports_review",
    "same_case_context",
}


class EvidenceLink(TypedDict):
    source_id: str
    target_id: str
    relationship: str
    explanation: str


def validate_link(link: EvidenceLink) -> bool:
    if link["source_id"] == link["target_id"]:
        return False

    if link["relationship"] not in ALLOWED_RELATIONSHIPS:
        return False

    if not link["explanation"].strip():
        return False

    return True
