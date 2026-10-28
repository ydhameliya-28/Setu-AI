"""
scripts/test_live_deployment.py - Automated End-to-End Test Suite for Deployed Setu AI.
Validates live endpoints: Root, Health, Schemes, Multilingual RAG (/ask),
Eligibility Rule Engine (/eligibility-check), and Profile Persistence (/profile).

Usage:
    python scripts/test_live_deployment.py [--backend-url http://localhost:8000] [--frontend-url http://localhost:8501]
"""

import sys
import time
import argparse
import requests

GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
CYAN = "\033[96m"
BOLD = "\033[1m"
RESET = "\033[0m"


def print_header(title: str):
    print(f"\n{BOLD}{CYAN}{'='*70}{RESET}")
    print(f"{BOLD}{CYAN}  {title}{RESET}")
    print(f"{BOLD}{CYAN}{'='*70}{RESET}")


def run_test(test_name: str, test_func):
    start = time.time()
    try:
        success, details = test_func()
        duration = round((time.time() - start) * 1000, 1)
        if success:
            print(f"  [{GREEN}PASS{RESET}] {test_name:<45} ({duration}ms)")
            if details:
                print(f"         {details}")
            return True
        else:
            print(f"  [{RED}FAIL{RESET}] {test_name:<45} ({duration}ms)")
            print(f"         {RED}Error: {details}{RESET}")
            return False
    except Exception as e:
        duration = round((time.time() - start) * 1000, 1)
        print(f"  [{RED}FAIL{RESET}] {test_name:<45} ({duration}ms)")
        print(f"         {RED}Exception: {str(e)}{RESET}")
        return False


def test_root(base_url: str):
    def _test():
        resp = requests.get(f"{base_url}/", timeout=10)
        if resp.status_code == 200 and "endpoints" in resp.json():
            data = resp.json()
            return True, f"API: {data.get('name')} v{data.get('version')}"
        return False, f"Unexpected response: {resp.status_code}"
    return _test


def test_health(base_url: str):
    def _test():
        resp = requests.get(f"{base_url}/health", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            db_stat = data.get("database", {})
            vs_stat = data.get("vector_store", {})
            db_dialect = db_stat.get("dialect", "unknown")
            is_fallback = db_stat.get("is_fallback", False)
            db_info = f"{db_dialect} (fallback={is_fallback})"
            vs_count = vs_stat.get("index_count", 0)
            llm_stat = "Configured" if data.get("llm_configured") else "Offline mode"
            return True, f"DB: {db_info} | Vector index: {vs_count} chunks | LLM: {llm_stat}"
        return False, f"Status code {resp.status_code}: {resp.text}"
    return _test


def test_schemes_list(base_url: str):
    def _test():
        resp = requests.get(f"{base_url}/schemes/list?limit=10", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            total = data.get("total", 0)
            items = data.get("items", [])
            if total > 0 and len(items) > 0:
                first = items[0].get("scheme_name", "N/A")
                return True, f"Total schemes: {total} | First: {first[:35]}..."
            return False, "Schemes list returned empty"
        return False, f"Status code {resp.status_code}"
    return _test


def test_scheme_detail(base_url: str):
    def _test():
        list_resp = requests.get(f"{base_url}/schemes/list?limit=1", timeout=10)
        if list_resp.status_code != 200:
            return False, f"Failed to list schemes: {list_resp.status_code}"
        items = list_resp.json().get("items", [])
        if not items:
            return False, "No schemes available to test"
        first_id = items[0].get("id")
        resp = requests.get(f"{base_url}/schemes/{first_id}", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            return True, f"ID {first_id}: '{data.get('scheme_name')}' | Dept: {data.get('department')}"
        return False, f"Status code {resp.status_code}"
    return _test


def test_ask_english(base_url: str):
    def _test():
        payload = {"question": "What is PM-KISAN subsidy and how much money is provided?", "language": "en", "k": 2}
        resp = requests.post(f"{base_url}/ask", json=payload, timeout=20)
        if resp.status_code == 200:
            data = resp.json()
            answer = data.get("answer", "")
            citations = data.get("citations", [])
            cite_str = citations[0].get("scheme_name", "") if citations else "No citations"
            if len(answer) > 20:
                return True, f"Answer length: {len(answer)} chars | Citation: {cite_str[:30]}"
            return False, "Answer too short"
        return False, f"Status code {resp.status_code}"
    return _test


def test_ask_gujarati(base_url: str):
    def _test():
        payload = {"question": "ગુજરાતના ખેડૂતો માટે કઈ સહાય યોજના છે?", "language": "gu", "k": 2}
        resp = requests.post(f"{base_url}/ask", json=payload, timeout=20)
        if resp.status_code == 200:
            data = resp.json()
            answer = data.get("answer", "")
            if len(answer) > 20:
                return True, f"Gujarati response generated: {len(answer)} chars"
            return False, "Gujarati answer too short"
        return False, f"Status code {resp.status_code}"
    return _test


def test_ask_hindi(base_url: str):
    def _test():
        payload = {"question": "किसान क्रेडिट कार्ड कैसे मिलता है?", "language": "hi", "k": 2}
        resp = requests.post(f"{base_url}/ask", json=payload, timeout=20)
        if resp.status_code == 200:
            data = resp.json()
            answer = data.get("answer", "")
            if len(answer) > 20:
                return True, f"Hindi response generated: {len(answer)} chars"
            return False, "Hindi answer too short"
        return False, f"Status code {resp.status_code}"
    return _test


def test_eligibility_check(base_url: str):
    def _test():
        payload = {
            "land_size": 1.5,
            "income": 120000,
            "state": "Gujarat",
            "category": "OBC",
            "age": 42,
            "occupation": "Farmer",
            "gender": "Male"
        }
        resp = requests.post(f"{base_url}/eligibility-check", json=payload, timeout=15)
        if resp.status_code == 200:
            data = resp.json()
            total = data.get("total_evaluated", 0)
            eligible = data.get("eligible_count", 0)
            results = data.get("results", [])
            top_scheme = results[0].get("scheme_name") if results else "None"
            return True, f"Evaluated: {total} | Eligible: {eligible} | Top match: {top_scheme[:25]}"
        return False, f"Status code {resp.status_code}"
    return _test


def test_profile_persistence(base_url: str):
    def _test():
        phone = "9876543210"
        profile_data = {
            "phone_number": phone,
            "age": 45,
            "land_size": 2.0,
            "income": 150000,
            "state": "Gujarat",
            "category": "General",
            "occupation": "Farmer",
            "gender": "Male"
        }
        # 1. Save profile
        post_resp = requests.post(f"{base_url}/profile", json=profile_data, timeout=10)
        if post_resp.status_code not in (200, 201):
            return False, f"POST /profile failed with {post_resp.status_code}"

        # 2. Retrieve profile
        get_resp = requests.get(f"{base_url}/profile/{phone}", timeout=10)
        if get_resp.status_code != 200:
            return False, f"GET /profile/{phone} failed with {get_resp.status_code}"

        # 3. Retrieve tailored schemes
        schemes_resp = requests.get(f"{base_url}/profile/{phone}/eligible-schemes", timeout=10)
        if schemes_resp.status_code != 200:
            return False, f"GET /profile/{phone}/eligible-schemes failed"

        data = schemes_resp.json()
        count = data.get("eligible_count", 0)
        return True, f"Profile saved & verified for {phone} | Eligible schemes: {count}"
    return _test


def test_frontend(frontend_url: str):
    def _test():
        resp = requests.get(frontend_url, timeout=10)
        if resp.status_code == 200:
            return True, f"Streamlit responding at {frontend_url} (HTTP 200 OK)"
        return False, f"Streamlit responded with status {resp.status_code}"
    return _test


def main():
    parser = argparse.ArgumentParser(description="Setu AI Live Deployment Test Suite")
    parser.add_argument("--backend-url", default="http://localhost:8000", help="FastAPI backend base URL")
    parser.add_argument("--frontend-url", default="http://localhost:8501", help="Streamlit frontend base URL")
    args = parser.parse_args()

    backend_url = args.backend_url.rstrip("/")
    frontend_url = args.frontend_url.rstrip("/")

    print_header("SETU AI - LIVE DEPLOYMENT END-TO-END VERIFICATION")
    print(f"  Testing Backend URL:  {BOLD}{backend_url}{RESET}")
    print(f"  Testing Frontend URL: {BOLD}{frontend_url}{RESET}")

    tests = [
        ("1. Root Endpoint GET /", test_root(backend_url)),
        ("2. Health Check GET /health", test_health(backend_url)),
        ("3. Schemes List GET /schemes/list", test_schemes_list(backend_url)),
        ("4. Single Scheme GET /schemes/1", test_scheme_detail(backend_url)),
        ("5. Multilingual RAG English POST /ask", test_ask_english(backend_url)),
        ("6. Multilingual RAG Gujarati POST /ask", test_ask_gujarati(backend_url)),
        ("7. Multilingual RAG Hindi POST /ask", test_ask_hindi(backend_url)),
        ("8. Eligibility Rule Engine POST /eligibility-check", test_eligibility_check(backend_url)),
        ("9. Profile Management POST & GET /profile", test_profile_persistence(backend_url)),
    ]

    # Optional frontend check if frontend URL provided
    if frontend_url:
        tests.append(("10. Streamlit Frontend Accessibility", test_frontend(frontend_url)))

    passed = 0
    total = len(tests)

    print(f"\n{BOLD}Executing Live Tests:{RESET}")
    for name, func in tests:
        if run_test(name, func):
            passed += 1

    print_header("TEST RESULTS SUMMARY")
    print(f"  Total Endpoints Tested: {total}")
    print(f"  Passed:                {GREEN}{passed}{RESET}")
    print(f"  Failed:                {RED if total - passed > 0 else GREEN}{total - passed}{RESET}")
    print(f"  Success Rate:          {GREEN if passed == total else YELLOW}{round(passed/total * 100, 1)}%{RESET}")

    if passed == total:
        print(f"\n  {GREEN}{BOLD}[OK] ALL LIVE DEPLOYMENT ENDPOINTS OPERATING AT 100% HEALTH!{RESET}\n")
        sys.exit(0)
    else:
        print(f"\n  {RED}{BOLD}[FAIL] SOME DEPLOYMENT ENDPOINTS FAILED. SEE DIAGNOSTICS ABOVE.{RESET}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
