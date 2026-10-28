"""
frontend/app.py - Main Streamlit application entry point for Setu AI.
Agritech government scheme discovery, eligibility evaluation, and conversational assistant.
"""

import os
import sys
import streamlit as st

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from frontend.translations import get_text
from frontend.api_client import api_client
from frontend.components.profile_form import render_profile_form
from frontend.components.results_view import render_results_view
from frontend.components.chat_view import render_chat_view
from frontend.components.scheme_explorer import render_scheme_explorer


# ==========================================
# 1. Page Configuration & Custom CSS Injection
# ==========================================
st.set_page_config(
    page_title="Setu AI - Agritech Scheme Assistant",
    page_icon="🌾",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Load CSS stylesheet
css_path = os.path.join(os.path.dirname(__file__), "styles.css")
if os.path.exists(css_path):
    with open(css_path, "r", encoding="utf-8") as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)


# ==========================================
# 2. Session State Initialization
# ==========================================
if "language" not in st.session_state:
    st.session_state.language = "English"

if "active_tab_index" not in st.session_state:
    st.session_state.active_tab_index = 0

lang = st.session_state.language


# ==========================================
# 3. Top Banner & Header
# ==========================================
# Language Display Options
LANG_OPTIONS = {
    "English": "English",
    "ગુજરાતી (Gujarati)": "Gujarati",
    "हिंदी (Hindi)": "Hindi"
}

# Invert dictionary for index lookup
LANG_KEYS = list(LANG_OPTIONS.keys())
current_lang_label = [k for k, v in LANG_OPTIONS.items() if v == lang][0]
current_lang_idx = LANG_KEYS.index(current_lang_label)

# Check API health
health_res = api_client.check_health()
is_online = health_res.get("online", False)

# Top Bar Header Layout
col_header, col_lang = st.columns([3.2, 1.2])

with col_header:
    st.markdown(
        f"""
        <div class="setu-header-card">
            <div class="setu-header-title">
                <span>🌾 {get_text('app_title', lang)}</span>
                <span class="badge-tag">{get_text('badge_tag', lang)}</span>
                {"<span class='status-pill status-online'>● " + get_text('api_online', lang) + "</span>" if is_online else "<span class='status-pill status-offline'>● " + get_text('api_offline', lang) + "</span>"}
            </div>
            <div class="setu-header-subtitle">
                {get_text('app_tagline', lang)}
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

with col_lang:
    st.write("")
    st.markdown(f"**🌐 {get_text('language_select', lang)}**")
    selected_lang_label = st.selectbox(
        label="Language Selector",
        options=LANG_KEYS,
        index=current_lang_idx,
        label_visibility="collapsed"
    )
    new_lang = LANG_OPTIONS[selected_lang_label]
    if new_lang != st.session_state.language:
        st.session_state.language = new_lang
        st.rerun()

# If backend is offline, show an actionable warning alert
if not is_online:
    st.error(
        f"⚠️ **{get_text('error_backend_offline', lang)}**\n\n"
        "To start the FastAPI backend server, execute:\n"
        "```bash\nuvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload\n```"
    )


# ==========================================
# 4. Main Navigation Menu
# ==========================================
nav_labels = [
    f"📋 {get_text('nav_eligibility', lang)}",
    f"💬 {get_text('nav_chat', lang)}",
    f"🔍 {get_text('nav_explore', lang)}"
]

# Ensure active_tab_index is valid
curr_idx = st.session_state.get("active_tab_index", 0)
if curr_idx < 0 or curr_idx >= len(nav_labels):
    curr_idx = 0

selected_nav_label = st.radio(
    "Navigation Menu",
    options=nav_labels,
    index=curr_idx,
    horizontal=True,
    label_visibility="collapsed",
    key=f"nav_menu_{lang}"
)

# Synchronize selected navigation
active_idx = nav_labels.index(selected_nav_label)
st.session_state.active_tab_index = active_idx

if active_idx == 0:
    results = render_profile_form(lang=lang)
    render_results_view(results=results, lang=lang)
elif active_idx == 1:
    render_chat_view(lang=lang)
else:
    render_scheme_explorer(lang=lang)


# ==========================================
# 5. Footer & Rural Helpline Information
# ==========================================
st.markdown("---")
col_f1, col_f2 = st.columns([3, 1.5])
with col_f1:
    st.caption(f"🌾 **{get_text('app_title', lang)}** — {get_text('footer_disclaimer', lang)}")
with col_f2:
    st.caption("📞 **Kisan Call Center Helpline:** [1800-180-1551](tel:18001801551) (Toll-Free)")
