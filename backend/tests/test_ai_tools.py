"""
backend/tests/test_ai_tools.py - Unit tests for Gemini tool calling wrappers and integration.
"""

from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from backend import ai_tools, rag_chain


def test_search_government_schemes_tool():
    result = ai_tools.search_government_schemes(query="PM-KISAN", state="Gujarat", limit=2)
    assert result["status"] == "ok"
    assert result["count"] > 0
    assert len(result["schemes"]) <= 2
    first = result["schemes"][0]
    assert "scheme_name" in first
    assert "state" in first
    assert "content" in first


def test_get_mandi_prices_tool():
    with patch(
        "backend.services.mandi_weather_service.MandiWeatherService.get_mandi_prices",
        return_value={
            "district": "Rajkot",
            "apmc_name": "Rajkot APMC Yard",
            "arrival_date": "Today",
            "is_live_feed": False,
            "data_source": "Benchmark",
            "commodities": [
                {
                    "crop_en": "Cotton",
                    "crop_gu": "કપાસ",
                    "crop_hi": "कपास",
                    "min_price_20kg": 1400,
                    "max_price_20kg": 1600,
                    "modal_price_20kg": 1500,
                    "price_per_quintal": 7500,
                    "trend": "up",
                    "change": "+20",
                }
            ],
        },
    ):
        result = ai_tools.get_mandi_prices("Rajkot")
    assert result["status"] == "ok"
    assert result["district"] == "Rajkot"
    assert len(result["commodities"]) == 1
    assert result["commodities"][0]["crop"] == "Cotton"


def test_get_weather_update_tool():
    with patch(
        "backend.services.mandi_weather_service.MandiWeatherService.get_weather_advisory",
        return_value={
            "district": "Rajkot",
            "temp_c": 32,
            "condition": "Clear Sky",
            "humidity_pct": 48,
            "wind_kmh": 11,
            "rain_probability_pct": 10,
            "alert_level": "low",
            "is_live_sensor": True,
            "source": "Open-Meteo",
            "pmfby_advisory_en": "Normal weather.",
            "pmfby_advisory_gu": "સામાન્ય હવામાન.",
            "pmfby_advisory_hi": "सामान्य मौसम।",
        },
    ):
        result = ai_tools.get_weather_update("Rajkot")
    assert result["status"] == "ok"
    assert result["temp_c"] == 32
    assert result["condition"] == "Clear Sky"


def test_tools_handle_errors_gracefully():
    with patch(
        "backend.retriever.retrieve_relevant_chunks",
        side_effect=RuntimeError("FAISS error"),
    ):
        res_scheme = ai_tools.search_government_schemes("tractor")
    assert res_scheme["status"] == "error"
    assert res_scheme["schemes"] == []

    with patch(
        "backend.services.mandi_weather_service.MandiWeatherService.get_mandi_prices",
        side_effect=RuntimeError("API down"),
    ):
        res_mandi = ai_tools.get_mandi_prices("Rajkot")
    assert res_mandi["status"] == "error"
    assert res_mandi["commodities"] == []

    with patch(
        "backend.services.mandi_weather_service.MandiWeatherService.get_weather_advisory",
        side_effect=RuntimeError("Timeout"),
    ):
        res_weather = ai_tools.get_weather_update("Rajkot")
    assert res_weather["status"] == "error"


def test_answer_with_gemini_tools_passes_tools_and_keeps_response_shape(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-test-key")
    monkeypatch.setattr(rag_chain, "_is_testing_mode", lambda: False)

    fake_client = MagicMock()

    def fake_generate_content(model, contents, config):
        # Verify all 3 tool functions and automatic calling are configured
        assert model == "gemini-2.0-flash"
        assert len(config.tools) == 3
        assert config.automatic_function_calling.disable is False
        assert "Respond strictly in Gujarati language." in config.system_instruction

        # Simulate Gemini choosing to invoke the schemes tool
        scheme_tool = config.tools[0]
        scheme_tool(query="PM-KISAN", state="Gujarat", limit=1)
        return SimpleNamespace(text="નમસ્તે ખેડૂત મિત્ર! PM-KISAN હેઠળ ₹6,000 સહાય મળે છે.")

    fake_client.models.generate_content.side_effect = fake_generate_content

    with patch("google.genai.Client", return_value=fake_client):
        result = rag_chain.answer_question(
            question="PM-KISAN સહાય કેટલી મળે?",
            language_override="Gujarati",
            user_state="Gujarat",
            user_district="Rajkot",
        )

    assert result["language"] == "Gujarati"
    assert "₹6,000" in result["answer"]
    assert result["primary_scheme"] is not None
    assert len(result["retrieved_schemes"]) == 1
    assert len(result["source_chunks"]) == 1
