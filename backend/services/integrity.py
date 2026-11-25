import hashlib
from pathlib import Path


def calculate_sha256(file_path: str) -> str:
    """Calculate SHA-256 hash of a file."""

    path = Path(file_path)

    if not path.is_file():
        raise FileNotFoundError(f"File not found: {file_path}")

    sha256 = hashlib.sha256()

    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(4096), b""):
            sha256.update(chunk)

    return sha256.hexdigest()

def verify_sha256(file_path: str, expected_hash: str) -> bool:
    """Verify a file against a previously recorded SHA-256 hash."""

    actual_hash = calculate_sha256(file_path)

    return actual_hash.lower() == expected_hash.strip().lower()
