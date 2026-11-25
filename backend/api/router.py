from fastapi import APIRouter, HTTPException
from backend.schemas.evidence import EvidenceItem
from backend.core.database import save_evidence, get_all_evidence, get_audit_history, save_evidence_link, get_evidence_links, evidence_exists
from backend.services.dependency_engine import validate_link
from backend.services.priority_engine import assess_priority
from backend.schemas.status_update import StatusUpdate
from backend.services.status_service import update_evidence_status

router = APIRouter(prefix="/api/v1")


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "VIGIL",
        "message": "API is operational",
    }


@router.post("/evidence")
def create_evidence(item: EvidenceItem):
    try:
        assessment = assess_priority(item.model_dump())
        item.priority = assessment["priority"]
        item.priority_reason = assessment["priority_reason"]

        created_at = save_evidence(item)

        return {
            **item.model_dump(),
            "created_at": created_at,
        }
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Evidence ID already exists or database error occurred.",
        )


@router.get("/evidence")
def list_evidence():
    rows = get_all_evidence()
    return [
        {
            "evidence_id": row[0],
            "evidence_type": row[1],
            "description": row[2],
            "source": row[3],
            "preservation_status": row[4],
            "priority": row[5],
            "priority_reason": row[6],
            "created_at": row[7],
        }
        for row in rows
    ]

@router.patch("/evidence/{evidence_id}/status")
def change_evidence_status(evidence_id: str, update: StatusUpdate):
    try:
        result = update_evidence_status(
            evidence_id,
            update.preservation_status,
        )

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Evidence record not found.",
            )

        return result

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

@router.get("/evidence/{evidence_id}/audit")
def read_evidence_audit(evidence_id: str):
    history = get_audit_history(evidence_id)
    return [
        {
            "action": row[0],
            "details": row[1],
            "timestamp": row[2],
        }
        for row in history
    ]


@router.post("/evidence-links")
def create_evidence_link(link: dict):
    required_fields = {"source_id", "target_id", "relationship", "explanation"}

    if not required_fields.issubset(link):
        raise HTTPException(
            status_code=400,
            detail="Missing required link fields.",
        )

    if not evidence_exists(link["source_id"]) or not evidence_exists(link["target_id"]):`n        raise HTTPException(status_code=404, detail="Source or target evidence not found.")`n`n    if not validate_link(link):
        raise HTTPException(
            status_code=400,
            detail="Invalid evidence link.",
        )

    try:
        save_evidence_link(link)
        return {"message": "Evidence link saved.", **link}
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Link already exists or database error occurred.",
        )


@router.get("/evidence-links")
def list_evidence_links(evidence_id: str | None = None):
    rows = get_evidence_links(evidence_id)

    return [
        {
            "source_id": row[0],
            "target_id": row[1],
            "relationship": row[2],
            "explanation": row[3],
            "created_at": row[4],
        }
        for row in rows
    ]


