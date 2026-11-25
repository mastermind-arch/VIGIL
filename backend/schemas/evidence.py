from pydantic import BaseModel, Field
from typing import Literal


class EvidenceItem(BaseModel):
    evidence_id: str
    evidence_type: str
    description: str
    source: str
    preservation_status: Literal["pending", "requested", "preserved", "reviewed"] = "pending"
    priority: Literal["low", "medium", "high"] = "medium"
    priority_reason: str = Field(default="")
