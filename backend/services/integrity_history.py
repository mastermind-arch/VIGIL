from datetime import datetime, timezone
import json
from pathlib import Path

HISTORY_FILE = Path(__file__).resolve().parents[2] / "data" / "integrity_history.json"


def record_verification(filename: str, actual_hash: str, expected_hash: str, verified: bool):
    entry = {
        "filename": filename,
        "actual_sha256": actual_hash,
        "expected_sha256": expected_hash,
        "verified": verified,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)

    history = []
    if HISTORY_FILE.exists():
        try:
            history = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            history = []

    history.append(entry)
    HISTORY_FILE.write_text(
        json.dumps(history, indent=2),
        encoding="utf-8",
    )

    return entry


def get_verification_history():
    if not HISTORY_FILE.exists():
        return []

    try:
        return json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []
