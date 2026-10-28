"""
frontend/components/scheme_explorer.py - Directory to browse, search, and filter all official schemes.
"""

from typing import Dict, Any, List
import streamlit as st
from frontend.translations import get_text
from frontend.api_client import api_client


def render_scheme_explorer(lang: str = "English"):
    """
    Renders the scheme directory with search bar, state filters, and detail cards.
    """
    st.markdown(f"### 🔍 {get_text('dir_title', lang)}")
    st.caption(get_text("dir_subtitle", lang))

    # Filter & Search Controls
    col_search, col_state = st.columns([2.5, 1.2])
    
    with col_search:
        search_query = st.text_input(
            "Search",
            placeholder=get_text("search_placeholder", lang),
            label_visibility="collapsed"
        )

    with col_state:
        state_options = ["All", "Gujarat", "All India"]
        selected_state = st.selectbox(
            get_text("filter_state", lang),
            options=state_options,
            index=0,
            label_visibility="collapsed"
        )

    # Fetch schemes from backend API
    filter_state_arg = None if selected_state == "All" else selected_state
    data = api_client.get_schemes(
        state=filter_state_arg,
        search=search_query,
        limit=100
    )
    
    schemes = data.get("items", [])
    total = data.get("total", len(schemes))

    st.write(f"**{total} {get_text('total_schemes_found', lang)}**")
    st.write("")

    if not schemes:
        st.info("No schemes matched your search criteria. Try a different search term or state filter.")
        return

    for idx, sch in enumerate(schemes):
        sch_id = sch.get("id", idx)
        name = sch.get("scheme_name", "Scheme")
        dept = sch.get("department") or "Department of Agriculture"
        benefit = sch.get("benefit") or "Financial & agricultural support"
        desc = sch.get("description") or ""
        raw_elig = sch.get("raw_eligibility_text") or ""
        link = sch.get("application_link") or "https://ikhedut.gujarat.gov.in/"
        rules = sch.get("eligibility_rules")

        with st.container(border=True):
            col_h1, col_h2 = st.columns([3.5, 1.0])
            with col_h1:
                st.markdown(f"#### 🏛️ {name}")
                st.caption(f"**{get_text('card_department', lang)}:** {dept}")
            with col_h2:
                st.link_button(
                    "Apply ↗",
                    url=link,
                    use_container_width=True
                )

            # Benefit banner
            st.markdown(
                f"<div style='background-color:#f0fdf4; border-left:4px solid #10b981; "
                f"padding:8px 12px; border-radius:0 6px 6px 0; margin:8px 0; color:#065f46; font-size:13.5px;'>"
                f"<strong>💰 {get_text('card_benefits', lang)}:</strong> {benefit}"
                f"</div>",
                unsafe_allow_html=True
            )

            if desc:
                st.markdown(desc)

            with st.expander("📋 Eligibility Guidelines & Rule Summary", expanded=False):
                if raw_elig:
                    st.markdown(f"**Eligibility Overview:** {raw_elig}")
                if rules:
                    r_cols = st.columns(3)
                    with r_cols[0]:
                        st.markdown(f"- **State:** {rules.get('state') or 'All India'}")
                        st.markdown(f"- **Max Land:** {rules.get('land_size_max') or 'No limit'} ha")
                    with r_cols[1]:
                        st.markdown(f"- **Max Income:** ₹{rules.get('income_max') or 'No limit'}")
                        st.markdown(f"- **Occupation:** {rules.get('occupation') or 'Any'}")
                    with r_cols[2]:
                        st.markdown(f"- **Age:** {rules.get('age_min') or 18} - {rules.get('age_max') or 100} yrs")
                        st.markdown(f"- **Category:** {rules.get('category') or 'Any'}")

            # Quick button to ask in chat
            ask_prompt = f"Explain the benefits and eligibility criteria of {name}."
            if st.button(
                f"💬 Ask Setu about {name[:30]}...",
                key=f"dir_ask_{sch_id}",
                use_container_width=False
            ):
                st.session_state.pending_chat_prompt = ask_prompt
                st.session_state.active_tab_index = 1
                st.rerun()
