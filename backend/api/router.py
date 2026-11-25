from fastapi import APIRouter, HTTPException
from backend.schemas.evidence import EvidenceItem
from backend.core.database import save_evidence, get_all_evidence
from backend.services.priority_engine import assess_priority

router = APIRouter(prefix="/api/v1")


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "VIGIL",
        "message": "API is operational",
    }


@router.post("/evidence", response_model=EvidenceItem)
def create_evidence(item: EvidenceItem):
    try:
        assessment = assess_priority(item.model_dump())
        item.priority = assessment["priority"]
        item.priority_reason = assessment["priority_reason"]

        save_evidence(item)
        return item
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
        }
        for row in rows
    ]
