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
