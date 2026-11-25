from backend.core.database import get_connection
from backend.services.status_rules import is_valid_transition


def update_evidence_status(evidence_id: str, new_status: str):
    allowed_statuses = {"pending", "requested", "preserved", "reviewed"}

    if new_status not in allowed_statuses:
        raise ValueError("Invalid preservation status.")

    with get_connection() as connection:
        row = connection.execute(
            "SELECT preservation_status FROM evidence WHERE evidence_id = ?",
            (evidence_id,),
        ).fetchone()

        if row is None:
            return None

        old_status = row[0]

        if old_status == new_status:
            return {
                "evidence_id": evidence_id,
                "status": new_status,
                "changed": False,
            }

        if not is_valid_transition(old_status, new_status):
            raise ValueError(
                f"Invalid status transition: {old_status} -> {new_status}"
            )

        connection.execute(
            "UPDATE evidence SET preservation_status = ? WHERE evidence_id = ?",
            (new_status, evidence_id),
        )

        connection.execute(
            """
            INSERT INTO audit_logs (evidence_id, action, details)
            VALUES (?, ?, ?)
            """,
            (
                evidence_id,
                "STATUS_UPDATED",
                f"Status changed from {old_status} to {new_status}",
            ),
        )

    return {
        "evidence_id": evidence_id,
        "old_status": old_status,
        "new_status": new_status,
        "changed": True,
    }
