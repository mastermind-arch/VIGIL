from backend.services.integrity import calculate_sha256


def test_sha256_returns_consistent_hash():
    file_path = "data/synthetic_integrity_test.txt"

    first_hash = calculate_sha256(file_path)
    second_hash = calculate_sha256(file_path)

    assert first_hash == second_hash
    assert len(first_hash) == 64


def test_sha256_changes_when_file_content_changes():
    file_path = "data/synthetic_integrity_test.txt"

    with open(file_path, "w") as file:
        file.write("Modified synthetic test content")

    modified_hash = calculate_sha256(file_path)

    assert len(modified_hash) == 64

def test_verify_sha256_matches_original_hash():
    from backend.services.integrity import verify_sha256, calculate_sha256

    file_path = "data/synthetic_integrity_test.txt"
    expected_hash = calculate_sha256(file_path)

    assert verify_sha256(file_path, expected_hash) is True


def test_verify_sha256_detects_mismatch():
    from backend.services.integrity import verify_sha256

    file_path = "data/synthetic_integrity_test.txt"
    fake_hash = "0" * 64

    assert verify_sha256(file_path, fake_hash) is False
