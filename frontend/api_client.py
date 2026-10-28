"""
frontend/api_client.py - Resilient HTTP API client for Setu AI FastAPI backend.
Communicates with /health, /schemes/list, /schemes/{id}, /eligibility-check, /ask, and /profile.
"""

import os
import logging
from typing import Dict, Any, Optional, List
import requests

logger = logging.getLogger("setu_ai.frontend.api_client")

def resolve_backend_url() -> str:
    """
    Resolves backend API URL with priority:
    1. Streamlit secrets (st.secrets["SETU_BACKEND_URL"] or st.secrets["BACKEND_URL"])
    2. Environment variable SETU_BACKEND_URL or BACKEND_URL
    3. Default to local server http://localhost:8000
    """
    try:
        import streamlit as st
        if hasattr(st, "secrets"):
            if "SETU_BACKEND_URL" in st.secrets:
                return str(st.secrets["SETU_BACKEND_URL"]).rstrip("/")
            if "BACKEND_URL" in st.secrets:
                return str(st.secrets["BACKEND_URL"]).rstrip("/")
    except Exception:
        pass

    env_url = os.getenv("SETU_BACKEND_URL") or os.getenv("BACKEND_URL")
    if env_url:
        return env_url.rstrip("/")
    return "http://localhost:8000"


class SetuApiClient:
    def __init__(self, base_url: Optional[str] = None, timeout: int = 25):
        self._custom_base_url = base_url
        self.timeout = timeout

    @property
    def base_url(self) -> str:
        if self._custom_base_url:
            return self._custom_base_url.rstrip("/")
        return resolve_backend_url()

    def check_health(self) -> Dict[str, Any]:
        """
        Pings /health to verify FastAPI backend readiness, DB status, and vector store.
        """
        try:
            resp = requests.get(f"{self.base_url}/health", timeout=4)
            if resp.status_code == 200:
                return {"online": True, "data": resp.json()}
            return {"online": False, "error": f"Status code {resp.status_code}"}
        except Exception as e:
            logger.warning(f"Backend health check failed: {e}")
            return {"online": False, "error": str(e)}

    def get_schemes(
        self,
        state: Optional[str] = None,
        department: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> Dict[str, Any]:
        """
        Fetches agricultural schemes list with optional filters.
        """
        params = {"skip": skip, "limit": limit}
        if state and state != "All" and state != "All India / Any":
            params["state"] = state
        if department and department != "All":
            params["department"] = department
        if search and search.strip():
            params["search"] = search.strip()

        try:
            resp = requests.get(f"{self.base_url}/schemes/list", params=params, timeout=self.timeout)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            logger.error(f"Failed to fetch schemes list: {e}")
            return {"total": 0, "items": []}

    def get_scheme_by_id(self, scheme_id: int) -> Optional[Dict[str, Any]]:
        """
        Fetches detailed info for a single scheme by ID.
        """
        try:
            resp = requests.get(f"{self.base_url}/schemes/{scheme_id}", timeout=self.timeout)
            if resp.status_code == 200:
                return resp.json()
            return None
        except Exception as e:
            logger.error(f"Failed to fetch scheme {scheme_id}: {e}")
            return None

    def check_eligibility(
        self,
        land_size: Optional[float] = None,
        income: Optional[float] = None,
        state: str = "Gujarat",
        category: str = "General",
        age: Optional[int] = None,
        occupation: str = "Farmer",
        gender: str = "Any"
    ) -> Dict[str, Any]:
        """
        Submits farmer profile to /eligibility-check and returns rule evaluation results.
        """
        payload = {
            "land_size": land_size,
            "income": income,
            "state": state,
            "category": category,
            "age": age,
            "occupation": occupation,
            "gender": gender
        }
        try:
            resp = requests.post(f"{self.base_url}/eligibility-check", json=payload, timeout=self.timeout)
            resp.raise_for_status()
            return resp.json()
        except requests.HTTPError as he:
            logger.error(f"Eligibility check HTTP error: {he.response.text}")
            raise Exception(f"Server responded with error: {he.response.status_code}")
        except Exception as e:
            logger.error(f"Eligibility check connection failure: {e}")
            raise Exception(f"Connection failed: {str(e)}")

    def ask_question(
        self,
        question: str,
        language: Optional[str] = None,
        k: int = 3
    ) -> Dict[str, Any]:
        """
        Submits farmer query to the multilingual RAG endpoint (/ask).
        """
        payload = {
            "question": question,
            "language": language,
            "k": k
        }
        try:
            resp = requests.post(f"{self.base_url}/ask", json=payload, timeout=self.timeout)
            resp.raise_for_status()
            return resp.json()
        except requests.HTTPError as he:
            logger.error(f"RAG /ask HTTP error: {he.response.text}")
            raise Exception(f"Assistant error: {he.response.text}")
        except Exception as e:
            logger.error(f"RAG /ask connection failure: {e}")
            raise Exception(f"Failed to connect to assistant: {str(e)}")

    def save_profile(self, profile_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Creates or updates a farmer profile in PostgreSQL via POST /profile.
        """
        try:
            resp = requests.post(f"{self.base_url}/profile", json=profile_data, timeout=self.timeout)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            logger.error(f"Profile save failure: {e}")
            raise

    def get_profile(self, phone_number: str) -> Optional[Dict[str, Any]]:
        """
        Retrieves farmer profile by phone number from GET /profile/{phone_number}.
        """
        try:
            resp = requests.get(f"{self.base_url}/profile/{phone_number}", timeout=self.timeout)
            if resp.status_code == 200:
                return resp.json()
            return None
        except Exception as e:
            logger.error(f"Profile fetch failure: {e}")
            return None


# Global singleton instance
api_client = SetuApiClient()
