"""
Test suite for Setu AI Robust User Verification & Fake Registration Prevention System.
"""

import sys
import os
import time

# Ensure workspace root is in python path
sys.path.insert(0, os.path.abspath("."))

from backend.auth import (
    validate_genuine_phone,
    validate_genuine_email,
    check_honeypot_trap,
    generate_captcha_challenge,
    verify_captcha_challenge,
    check_otp_rate_limit,
    record_otp_request,
    generate_otp,
    verify_otp,
)

def run_tests():
    print("=" * 60)
    print("1. Testing Dummy & Repetitive Phone Number Prevention")
    print("=" * 60)

    # Valid phones
    valid_phones = ["9426123456", "+919876512345", "8758963214", "7012345678", "6351234567"]
    for p in valid_phones:
        is_val, clean, err = validate_genuine_phone(p)
        assert is_val, f"Expected {p} to be valid, got error: {err}"
        print(f"  [PASS] Valid phone accepted: {p} -> {clean}")

    # Dummy / repetitive / fake phones
    fake_phones = [
        ("0000000000", "all-zero dummy"),
        ("1111111111", "all-one dummy"),
        ("9999999999", "all-nine repetitive"),
        ("1234567890", "sequential starting with 1"),
        ("9876543210", "reverse sequential"),
        ("9898989898", "alternating pattern"),
        ("9090909090", "alternating pattern"),
        ("5551234567", "invalid Indian prefix (5)"),
        ("12345", "too short"),
    ]
    for p, reason in fake_phones:
        is_val, clean, err = validate_genuine_phone(p)
        assert not is_val, f"Expected {p} ({reason}) to be REJECTED, but was accepted!"
        print(f"  [PASS] Rejected fake number ({reason}): '{p}' -> Error: '{err}'")

    print("\n" + "=" * 60)
    print("2. Testing Disposable / Burner Email Domain Blacklisting")
    print("=" * 60)

    # Valid emails
    valid_emails = ["ramesh.patel@gmail.com", "khedut123@yahoo.co.in", "farmer@outlook.com", None, ""]
    for em in valid_emails:
        is_val, err = validate_genuine_email(em)
        assert is_val, f"Expected {em} to be valid, got: {err}"
        print(f"  [PASS] Genuine email accepted: {em}")

    # Burner / temporary emails
    fake_emails = [
        "spammer@tempmail.com",
        "bot12@guerrillamail.com",
        "fake@10minutemail.com",
        "scam@trashmail.com",
        "crawler@mailinator.com",
        "test@yopmail.com",
        "invalid_email_format",
    ]
    for em in fake_emails:
        is_val, err = validate_genuine_email(em)
        assert not is_val, f"Expected {em} to be REJECTED, but was accepted!"
        print(f"  [PASS] Rejected disposable email: '{em}' -> Error: '{err}'")

    print("\n" + "=" * 60)
    print("3. Testing Anti-Bot Honeypot Trap")
    print("=" * 60)

    # Human leaves hidden trap empty
    assert check_honeypot_trap(None) is True
    assert check_honeypot_trap("") is True
    assert check_honeypot_trap("   ") is True
    print("  [PASS] Human submission (empty trap) passed.")

    # Bot fills hidden field
    assert check_honeypot_trap("automated_bot_payload") is False
    assert check_honeypot_trap("1") is False
    print("  [PASS] Bot submission (filled trap) trapped and blocked.")

    print("\n" + "=" * 60)
    print("4. Testing Cryptographic CAPTCHA System (HMAC-SHA256)")
    print("=" * 60)

    challenge = generate_captcha_challenge()
    cap_id = challenge["captcha_id"]
    question = challenge["question"]
    print(f"  Generated challenge: '{question}' | Token length: {len(cap_id)} chars")
    assert challenge["image_svg"].startswith("<svg")

    # Extract arithmetic answer from question for test
    # Question format: "X + Y = ?" or "X - Y = ?"
    parts = question.replace(" = ?", "").split()
    n1, op, n2 = int(parts[0]), parts[1], int(parts[2])
    real_ans = str(n1 + n2 if op == "+" else n1 - n2)

    # Wrong answer rejection
    wrong_ans = str(int(real_ans) + 5)
    is_v, err = verify_captcha_challenge(cap_id, wrong_ans)
    assert not is_v, "Expected wrong answer to fail"
    print(f"  [PASS] Wrong answer ({wrong_ans}) rejected: '{err}'")

    # Correct answer acceptance
    is_v, msg = verify_captcha_challenge(cap_id, real_ans)
    assert is_v, f"Expected correct answer to pass, got: {msg}"
    print(f"  [PASS] Correct answer ({real_ans}) verified: '{msg}'")

    # Anti-replay attack check: same token cannot be re-used!
    is_replay, replay_err = verify_captcha_challenge(cap_id, real_ans)
    assert not is_replay, "Replay attack was NOT blocked!"
    print(f"  [PASS] Anti-Replay: Token reuse blocked: '{replay_err}'")

    print("\n" + "=" * 60)
    print("5. Testing OTP Velocity & Rate Limiting Controls")
    print("=" * 60)

    test_phone = "9825199999"
    allowed, reason, wait_secs = check_otp_rate_limit(test_phone)
    assert allowed, f"First request should be allowed: {reason}"
    record_otp_request(test_phone)
    print(f"  [PASS] First OTP request allowed for {test_phone}")

    # Immediate second request should be blocked by 45s cooldown
    allowed2, reason2, wait2 = check_otp_rate_limit(test_phone)
    assert not allowed2, "Cooldown was not enforced!"
    print(f"  [PASS] Cooldown enforced: {reason2} (Wait: {wait2}s)")

    print("\n" + "=" * 60)
    print("ALL 5 SECURITY VERIFICATION TESTS PASSED SUCCESSFULLY!")
    print("=" * 60)

def test_all_verification_features():
    run_tests()

if __name__ == "__main__":
    run_tests()

