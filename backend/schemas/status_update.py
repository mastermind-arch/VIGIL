from pydantic import BaseModel
from typing import Literal


class StatusUpdate(BaseModel):
    preservation_status: Literal["pending", "requested", "preserved", "reviewed"]
