"""
frontend/components/results_view.py - Results display for matching schemes with eligibility reasons,
criteria breakdown, direct apply links, search/filter, and WhatsApp/SMS share summary.
"""

from typing import Dict, Any, List, Optional
import streamlit as st
from frontend.translations import get_text


def render_scheme_card(
    scheme: Dict[str, Any],
    is_eligible: bool,
    lang: str = "English",
    card_key: str = "card"
):
    """
    Renders an individual scheme card with rich visual badges, benefits,
    reasons, criteria table, and tailored action buttons.
    """
    scheme_name = scheme.get("scheme_name", "Agricultural Scheme")
    department = scheme.get("department") or "Ministry / Department of Agriculture"
    benefit = scheme.get("benefit") or "Financial and technical agricultural assistance."
    match_score = scheme.get("match_score", 1.0)
    score_pct = int(match_score * 100)
    reasons = scheme.get("reasons", [])
    disqualifications = scheme.get("disqualification_reasons", [])
    criteria_details = scheme.get("criteria_details", [])
    apply_link = scheme.get("application_link") or "https://ikhedut.gujarat.gov.in/"

    # Outer card container
    with st.container(border=True):
        # Header row: Name & Department + Score Badge
        col_title, col_badge = st.columns([3.5, 1.2])
        
        with col_title:
            st.markdown(f"#### 🏛️ {scheme_name}")
            st.caption(f"**{get_text('card_department', lang)}:** {department}")

        with col_badge:
            if is_eligible:
                st.markdown(
                    f"<div style='text-align:right;'><span style='background-color:#dcfce7; color:#15803d; "
                    f"padding:6px 12px; border-radius:9999px; font-weight:700; font-size:13px; "
                    f"border:1px solid #86efac;'>✓ {score_pct}% {get_text('badge_eligible', lang)}</span></div>",
                    unsafe_allow_html=True
                )
            else:
                st.markdown(
                    f"<div style='text-align:right;'><span style='background-color:#fef3c7; color:#b45309; "
                    f"padding:6px 12px; border-radius:9999px; font-weight:700; font-size:13px; "
                    f"border:1px solid #fcd34d;'>⚠️ {score_pct}% {get_text('badge_match', lang)}</span></div>",
                    unsafe_allow_html=True
                )

        # Benefit Highlight Banner
        st.markdown(
            f"<div style='background-color:#f0fdf4; border-left:4px solid #10b981; "
            f"padding:10px 14px; border-radius:0 8px 8px 0; margin:10px 0; color:#065f46; font-size:14px;'>"
            f"<strong>💰 {get_text('card_benefits', lang)}:</strong> {benefit}"
            f"</div>",
            unsafe_allow_html=True
        )

        # Reasons List
        if is_eligible and reasons:
            st.markdown(f"**🎯 {get_text('card_why_eligible', lang)}:**")
            for r in reasons:
                st.markdown(f"<span style='color:#15803d; font-weight:600;'>✓</span> {r}", unsafe_allow_html=True)
        elif not is_eligible and disqualifications:
            st.markdown(f"**⚠️ {get_text('card_why_ineligible', lang)}:**")
            for dq in disqualifications:
                st.markdown(f"<span style='color:#dc2626; font-weight:600;'>✕</span> {dq}", unsafe_allow_html=True)
            if reasons:
                with st.expander("Met criteria", expanded=False):
                    for r in reasons:
                        st.markdown(f"<span style='color:#15803d;'>✓</span> {r}", unsafe_allow_html=True)

        # Detailed Criteria Breakdown Table (Expandable)
        if criteria_details:
            with st.expander(f"📋 {get_text('card_criteria_details', lang)}", expanded=False):
                crit_rows = []
                for cd in criteria_details:
                    status_icon = "✅ Pass" if cd.get("passed") else "❌ Fail"
                    crit_rows.append({
                        "Criterion": str(cd.get("criterion", "")).replace("_", " ").title(),
                        "Status": status_icon,
                        "Rule Requirement": str(cd.get("rule_value", "Any")),
                        "Your Profile": str(cd.get("user_value", "N/A")),
                        "Explanation": cd.get("explanation", "")
                    })
                st.table(crit_rows)

        st.write("")

        # Action Buttons Row
        col_btn1, col_btn2, col_btn3 = st.columns([1.2, 1.4, 1.4])
        with col_btn1:
            st.link_button(
                f"🌐 {get_text('card_btn_apply', lang)}",
                url=apply_link,
                use_container_width=True
            )
        with col_btn2:
            doc_prompt = f"What official documents and records (like 7/12, Aadhaar, bank passbook) are required to apply for {scheme_name}?"
            if st.button(
                get_text("card_btn_docs", lang),
                key=f"doc_btn_{card_key}_{scheme.get('scheme_id', 0)}",
                use_container_width=True
            ):
                st.session_state.pending_chat_prompt = doc_prompt
                st.session_state.active_tab_index = 1
                st.rerun()

        with col_btn3:
            process_prompt = f"Explain the step-by-step application process and portal guidelines for {scheme_name}."
            if st.button(
                get_text("card_btn_process", lang),
                key=f"process_btn_{card_key}_{scheme.get('scheme_id', 0)}",
                use_container_width=True
            ):
                st.session_state.pending_chat_prompt = process_prompt
                st.session_state.active_tab_index = 1
                st.rerun()


def render_results_view(
    results: Optional[Dict[str, Any]],
    lang: str = "English"
):
    """
    Renders the full results view with summary metrics, search filters,
    and WhatsApp-friendly summary sharing.
    """
    if not results:
        st.info("Fill out your farmer profile above and click **'Find Matching Schemes'** to view your eligibility results.")
        return

    total_evaluated = results.get("total_schemes_evaluated", 0)
    eligible_schemes = results.get("eligible_schemes", [])
    ineligible_schemes = results.get("ineligible_schemes", [])
    eligible_count = results.get("eligible_count", len(eligible_schemes))
    ineligible_count = results.get("ineligible_count", len(ineligible_schemes))
    user_summary = results.get("user_profile_summary", {})

    st.markdown("---")
    st.markdown(f"### 📊 {get_text('results_title', lang)}")

    # Summary Metrics Row
    m_col1, m_col2, m_col3 = st.columns(3)
    with m_col1:
        st.metric(label=get_text("metric_evaluated", lang), value=total_evaluated)
    with m_col2:
        st.metric(
            label=get_text("metric_eligible", lang),
            value=f"{eligible_count} Schemes",
            delta="Qualified" if eligible_count > 0 else None
        )
    with m_col3:
        st.metric(
            label=get_text("metric_ineligible", lang),
            value=f"{ineligible_count} Schemes"
        )

    st.write("")

    # Share / Copy Summary Expander (WhatsApp / SMS Friendly)
    with st.expander(f"📲 {get_text('btn_copy_summary', lang)}", expanded=False):
        share_lines = [
            f"🌾 *Setu AI - Government Agricultural Schemes Summary*",
            f"Farmer: {user_summary.get('state', 'Gujarat')} | Land: {user_summary.get('land_size', 'N/A')} ha | Occ: {user_summary.get('occupation', 'Farmer')}",
            f"Total Eligible Schemes: {eligible_count}\n",
            "*Top Recommended Schemes:*",
        ]
        for i, s in enumerate(eligible_schemes[:8], start=1):
            s_name = s.get("scheme_name", "")
            s_benefit = s.get("benefit", "")
            s_link = s.get("application_link", "")
            share_lines.append(f"{i}. *{s_name}*\n   Benefit: {s_benefit[:100]}...\n   Portal: {s_link}")
        
        share_lines.append("\n📞 Kisan Call Center Helpline: 1800-180-1551 (Toll-Free)")
        full_share_text = "\n".join(share_lines)
        
        st.text_area("Shareable Text (Copy & send on WhatsApp / SMS):", full_share_text, height=180)
        st.caption(get_text("summary_copied_msg", lang))

    st.write("")

    # Live Search Filter within Results
    col_filter_txt, col_filter_cat = st.columns([2.5, 1.5])
    with col_filter_txt:
        results_search = st.text_input(
            "Search Evaluated Schemes",
            placeholder=get_text("search_results_placeholder", lang),
            label_visibility="collapsed"
        ).strip().lower()

    with col_filter_cat:
        cat_filter_options = [
            get_text("filter_category_all", lang),
            get_text("filter_financial", lang),
            get_text("filter_credit", lang),
            get_text("filter_livestock", lang)
        ]
        selected_cat_filter = st.selectbox(
            "Category Filter",
            options=cat_filter_options,
            index=0,
            label_visibility="collapsed"
        )

    def filter_scheme_list(schemes_list: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        filtered = []
        for s in schemes_list:
            name = (s.get("scheme_name") or "").lower()
            dept = (s.get("department") or "").lower()
            bene = (s.get("benefit") or "").lower()
            combined = f"{name} {dept} {bene}"
            
            # Text search filter
            if results_search and results_search not in combined:
                continue

            # Category filter
            if selected_cat_filter == get_text("filter_financial", lang):
                if not any(k in combined for k in ["kisan samman", "maan dhan", "pension", "awas", "income support", "sahay"]):
                    continue
            elif selected_cat_filter == get_text("filter_credit", lang):
                if not any(k in combined for k in ["credit", "kcc", "loan", "infrastructure fund", "aif"]):
                    continue
            elif selected_cat_filter == get_text("filter_livestock", lang):
                if not any(k in combined for k in ["dairy", "deds", "livestock", "pashupalan", "cattle"]):
                    continue

            filtered.append(s)
        return filtered

    filtered_eligible = filter_scheme_list(eligible_schemes)
    filtered_ineligible = filter_scheme_list(ineligible_schemes)

    # Result Tabs
    tab_el, tab_inel = st.tabs([
        f"✅ {get_text('tab_eligible', lang)} ({len(filtered_eligible)})",
        f"🔍 {get_text('tab_ineligible', lang)} ({len(filtered_ineligible)})"
    ])

    with tab_el:
        if not filtered_eligible:
            st.warning(get_text("no_eligible_found", lang))
        else:
            for idx, sch in enumerate(filtered_eligible):
                render_scheme_card(
                    scheme=sch,
                    is_eligible=True,
                    lang=lang,
                    card_key=f"el_{idx}"
                )

    with tab_inel:
        if not filtered_ineligible:
            st.info(get_text("no_ineligible_found", lang))
        else:
            for idx, sch in enumerate(filtered_ineligible):
                render_scheme_card(
                    scheme=sch,
                    is_eligible=False,
                    lang=lang,
                    card_key=f"inel_{idx}"
                )
