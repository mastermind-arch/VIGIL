from backend.services.priority_engine import assess_priority


def test_sms_gets_high_priority():
    evidence = {
        "evidence_type": "SMS",
        "description": "Synthetic test message",
    }

    result = assess_priority(evidence)

    assert result["priority"] == "high"
    assert "time-sensitive" in result["priority_reason"]

def test_email_gets_high_priority():
    evidence = {
        "evidence_type": "Email",
        "description": "Synthetic test email",
    }

    result = assess_priority(evidence)

    assert result["priority"] == "high"
    assert "time-sensitive" in result["priority_reason"]

def test_unknown_evidence_type_gets_medium_priority():
    evidence = {
        "evidence_type": "CCTV",
        "description": "Synthetic camera footage",
    }

    result = assess_priority(evidence)

    assert result["priority"] == "medium"
    assert "urgency requires review" in result["priority_reason"]

def test_empty_description_gets_low_priority():
    evidence = {
        "evidence_type": "Unknown",
        "description": "",
    }

    result = assess_priority(evidence)

    assert result["priority"] == "low"
    assert "Limited information" in result["priority_reason"]
