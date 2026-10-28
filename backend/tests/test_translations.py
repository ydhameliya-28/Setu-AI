"""
Tests for multilingual translations dictionary and completeness.
"""

from frontend.translations import TRANSLATIONS, get_text

def test_all_languages_have_keys():
    en_keys = set(TRANSLATIONS["English"].keys())
    gu_keys = set(TRANSLATIONS["Gujarati"].keys())
    hi_keys = set(TRANSLATIONS["Hindi"].keys())

    missing_in_gu = en_keys - gu_keys
    missing_in_hi = en_keys - hi_keys

    assert not missing_in_gu, f"Gujarati missing keys: {missing_in_gu}"
    assert not missing_in_hi, f"Hindi missing keys: {missing_in_hi}"

def test_get_text_fallbacks():
    assert get_text("app_title", "English") == "Setu AI"
    assert get_text("app_title", "Gujarati") == "સેતુ AI"
    assert get_text("app_title", "Hindi") == "सेतु AI"
    # Fallback to English for non-existent language
    assert get_text("app_title", "French") == "Setu AI"
    # Fallback for non-existent key returns key
    assert get_text("non_existent_key", "English") == "non_existent_key"
