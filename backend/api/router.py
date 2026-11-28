import re
from pathlib import Path
from fastapi import APIRouter, HTTPException
from backend.schemas.evidence import EvidenceItem
from backend.core.database import save_evidence, get_all_evidence, get_audit_history, save_evidence_link, get_evidence_links, evidence_exists, get_case_activity
from backend.services.dependency_engine import validate_link
from backend.services.priority_engine import assess_priority
from backend.schemas.status_update import StatusUpdate
from backend.services.status_service import update_evidence_status
from backend.services.integrity import calculate_sha256, verify_sha256
from backend.services.integrity_history import record_verification, get_verification_history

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

    if not evidence_exists(link["source_id"]) or not evidence_exists(link["target_id"]):
        raise HTTPException(status_code=404, detail="Source or target evidence not found.")

    if not validate_link(link):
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





@router.post("/integrity/verify")
def integrity_verify(payload: dict):
    filename = payload.get("filename")
    expected_hash = payload.get("expected_hash")

    if not isinstance(filename, str) or not isinstance(expected_hash, str) or not filename or not expected_hash:
        raise HTTPException(status_code=400, detail="Filename and expected hash are required.")

    if not re.fullmatch(r"[A-Za-z0-9_.-]+", filename) or filename in {".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid test filename.")

    data_dir = (Path(__file__).resolve().parents[2] / "data").resolve()
    file_path = (data_dir / filename).resolve()

    if file_path.parent != data_dir or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Test file not found in the permitted data directory.")

    try:
        actual_hash = calculate_sha256(str(file_path))
        verified = verify_sha256(str(file_path), expected_hash)

        record_verification(filename, actual_hash, expected_hash, verified)

        return {
            "filename": filename,
            "actual_sha256": actual_hash,
            "verified": verified,
            "message": "Hash matches." if verified else "Hash mismatch.",
        }
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Integrity verification could not be completed.")


@router.get("/integrity/history")
def integrity_history():
    return get_verification_history()

from backend.core.database import save_case, get_all_cases, case_exists, initialize_case_table

@router.post("/cases")
def create_case(payload: dict):
    initialize_case_table()

    required_fields = {"case_id", "title"}

    if not required_fields.issubset(payload):
        raise HTTPException(
            status_code=400,
            detail="case_id and title are required.",
        )

    if not isinstance(payload["case_id"], str) or not isinstance(payload["title"], str):
        raise HTTPException(status_code=400, detail="Invalid case data.")

    if not payload["case_id"].strip() or not payload["title"].strip():
        raise HTTPException(status_code=400, detail="Case ID and title cannot be empty.")

    try:
        created_at = save_case(payload)
        return {
            **payload,
            "created_at": created_at,
            "message": "Case created successfully.",
        }
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Case ID already exists or database error occurred.",
        )


@router.get("/cases")
def list_cases():
    initialize_case_table()

    rows = get_all_cases()

    return [
        {
            "case_id": row[0],
            "title": row[1],
            "description": row[2],
            "status": row[3],
            "created_at": row[4],
        }
        for row in rows
    ]

@router.post("/cases")
def create_case(payload: dict):
    initialize_case_table()

    required_fields = {"case_id", "title"}

    if not required_fields.issubset(payload):
        raise HTTPException(
            status_code=400,
            detail="case_id and title are required.",
        )

    if not isinstance(payload["case_id"], str) or not isinstance(payload["title"], str):
        raise HTTPException(status_code=400, detail="Invalid case data.")

    if not payload["case_id"].strip() or not payload["title"].strip():
        raise HTTPException(status_code=400, detail="Case ID and title cannot be empty.")

    try:
        created_at = save_case(payload)
        return {
            **payload,
            "created_at": created_at,
            "message": "Case created successfully.",
        }
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Case ID already exists or database error occurred.",
        )


@router.get("/cases")
def list_cases():
    initialize_case_table()

    rows = get_all_cases()

    return [
        {
            "case_id": row[0],
            "title": row[1],
            "description": row[2],
            "status": row[3],
            "created_at": row[4],
        }
        for row in rows
    ]

@router.post("/cases")
def create_case(payload: dict):
    initialize_case_table()

    required_fields = {"case_id", "title"}

    if not required_fields.issubset(payload):
        raise HTTPException(
            status_code=400,
            detail="case_id and title are required.",
        )

    if not isinstance(payload["case_id"], str) or not isinstance(payload["title"], str):
        raise HTTPException(status_code=400, detail="Invalid case data.")

    if not payload["case_id"].strip() or not payload["title"].strip():
        raise HTTPException(status_code=400, detail="Case ID and title cannot be empty.")

    try:
        created_at = save_case(payload)
        return {
            **payload,
            "created_at": created_at,
            "message": "Case created successfully.",
        }
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Case ID already exists or database error occurred.",
        )


@router.get("/cases")
def list_cases():
    initialize_case_table()

    rows = get_all_cases()

    return [
        {
            "case_id": row[0],
            "title": row[1],
            "description": row[2],
            "status": row[3],
            "created_at": row[4],
        }
        for row in rows
    ]

from backend.core.database import link_evidence_to_case, get_case_evidence, case_evidence_exists, get_case_activity

@router.post("/cases/{case_id}/evidence")
def add_evidence_to_case(case_id: str, payload: dict):
    initialize_case_evidence_table()

    if not case_exists(case_id):
        raise HTTPException(status_code=404, detail="Case not found.")

    evidence_id = payload.get("evidence_id")

    if not isinstance(evidence_id, str) or not evidence_id.strip():
        raise HTTPException(status_code=400, detail="A valid evidence_id is required.")

    if not evidence_exists(evidence_id):
        raise HTTPException(status_code=404, detail="Evidence not found.")

    if case_evidence_exists(case_id, evidence_id):
        raise HTTPException(status_code=409, detail="Evidence is already linked to this case.")

    try:
        link_evidence_to_case(case_id, evidence_id)
        return {
            "case_id": case_id,
            "evidence_id": evidence_id,
            "message": "Evidence linked to case successfully.",
        }
    except Exception:
        raise HTTPException(status_code=400, detail="Unable to link evidence.")


@router.get("/cases/{case_id}/evidence")
def list_case_evidence(case_id: str):
    initialize_case_evidence_table()

    if not case_exists(case_id):
        raise HTTPException(status_code=404, detail="Case not found.")

    rows = get_case_evidence(case_id)

    return [
        {
            "evidence_id": row[0],
            "linked_at": row[1],
            "evidence_type": row[2],
            "description": row[3],
            "source": row[4],
            "preservation_status": row[5],
            "priority": row[6],
        }
        for row in rows
    ]
from backend.core.database import initialize_case_evidence_table

@router.get("/cases/{case_id}/activity")
def get_case_activity_endpoint(case_id: str):
    rows = get_case_activity(case_id)
    return [
        {
            "evidence_id": row[0],
            "action": row[1],
            "details": row[2],
            "timestamp": row[3],
        }
        for row in rows
    ]
