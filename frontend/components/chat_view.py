"""
frontend/components/chat_view.py - Interactive conversational chat interface connected to /ask.
Supports English, Hindi, and Gujarati with grounded scheme citations.
"""

from typing import Dict, Any, List
import streamlit as st
from frontend.translations import get_text
from frontend.api_client import api_client


def render_chat_view(lang: str = "English"):
    """
    Renders the conversational assistant interface with chat history,
    quick suggestion chips, and scheme grounding citations.
    """
    st.markdown(f"### 💬 {get_text('chat_title', lang)}")
    st.caption(get_text("chat_subtitle", lang))

    # Initialize chat messages in session state
    if "chat_messages" not in st.session_state:
        st.session_state.chat_messages = [
            {
                "role": "assistant",
                "content": get_text("chat_welcome", lang),
                "primary_scheme": None,
                "retrieved_schemes": []
            }
        ]
    elif len(st.session_state.chat_messages) == 1 and st.session_state.chat_messages[0]["role"] == "assistant":
        # Keep welcome message in sync with active language
        st.session_state.chat_messages[0]["content"] = get_text("chat_welcome", lang)

    # Handle incoming prompt from scheme card ("Ask Setu about this scheme")
    auto_prompt = None
    if "pending_chat_prompt" in st.session_state and st.session_state.pending_chat_prompt:
        auto_prompt = st.session_state.pending_chat_prompt
        st.session_state.pending_chat_prompt = None

    # ==========================================
    # Quick Frequently Asked Questions Chips
    # ==========================================
    st.markdown(f"**💡 {get_text('chat_quick_prompts', lang)}**")
    q_col1, q_col2 = st.columns(2)
    
    with q_col1:
        if st.button(f"👉 {get_text('prompt_1', lang)}", use_container_width=True, key="quick_p1"):
            auto_prompt = get_text("prompt_1", lang)
        if st.button(f"👉 {get_text('prompt_2', lang)}", use_container_width=True, key="quick_p2"):
            auto_prompt = get_text("prompt_2", lang)

    with q_col2:
        if st.button(f"👉 {get_text('prompt_3', lang)}", use_container_width=True, key="quick_p3"):
            auto_prompt = get_text("prompt_3", lang)
        if st.button(f"👉 {get_text('prompt_4', lang)}", use_container_width=True, key="quick_p4"):
            auto_prompt = get_text("prompt_4", lang)

    st.write("")

    # Top action: Clear Chat History
    col_history_info, col_clear = st.columns([4, 1.2])
    with col_clear:
        if st.button(f"🗑️ {get_text('chat_btn_clear', lang)}", use_container_width=True):
            st.session_state.chat_messages = [
                {
                    "role": "assistant",
                    "content": get_text("chat_welcome", lang),
                    "primary_scheme": None,
                    "retrieved_schemes": []
                }
            ]
            st.rerun()

    # ==========================================
    # Render Conversation Messages
    # ==========================================
    for msg in st.session_state.chat_messages:
        role = msg.get("role", "assistant")
        avatar = "🧑‍🌾" if role == "user" else "🌿"
        
        with st.chat_message(role, avatar=avatar):
            st.markdown(msg.get("content", ""))
            
            # Show scheme grounding citations if available
            primary = msg.get("primary_scheme")
            retrieved = msg.get("retrieved_schemes", [])
            
            if primary:
                st.markdown(
                    f"<div style='margin-top:8px;'><span style='background-color:#ecfdf5; color:#065f46; "
                    f"padding:4px 10px; border-radius:6px; font-size:12px; font-weight:600; "
                    f"border:1px solid #a7f3d0;'>🏛️ {get_text('chat_primary_scheme', lang)} {primary}</span></div>",
                    unsafe_allow_html=True
                )
                
            if retrieved:
                with st.expander(f"📚 {get_text('chat_sources_label', lang)} ({len(retrieved)})", expanded=False):
                    for src in retrieved:
                        s_name = src.get("scheme_name", "Scheme")
                        s_dept = src.get("department", "")
                        s_link = src.get("application_link", "")
                        st.markdown(f"- **{s_name}** ({s_dept})")
                        if s_link:
                            st.markdown(f"  [Official Application Link ↗]({s_link})")

    # ==========================================
    # Chat Input Box
    # ==========================================
    user_query = st.chat_input(placeholder=get_text("chat_input_placeholder", lang))

    # Trigger either from manual input or from quick prompt click
    active_query = user_query or auto_prompt

    if active_query:
        # Append User Message
        st.session_state.chat_messages.append({
            "role": "user",
            "content": active_query
        })
        
        with st.chat_message("user", avatar="🧑‍🌾"):
            st.markdown(active_query)

        # Assistant Response Container
        with st.chat_message("assistant", avatar="🌿"):
            with st.spinner("Searching official agricultural knowledge base..."):
                try:
                    response = api_client.ask_question(
                        question=active_query,
                        language=lang,
                        k=3
                    )
                    ans_text = response.get("answer", "")
                    primary_scheme = response.get("primary_scheme")
                    retrieved_schemes = response.get("retrieved_schemes", [])

                    st.markdown(ans_text)

                    if primary_scheme:
                        st.markdown(
                            f"<div style='margin-top:8px;'><span style='background-color:#ecfdf5; color:#065f46; "
                            f"padding:4px 10px; border-radius:6px; font-size:12px; font-weight:600; "
                            f"border:1px solid #a7f3d0;'>🏛️ {get_text('chat_primary_scheme', lang)} {primary_scheme}</span></div>",
                            unsafe_allow_html=True
                        )

                    if retrieved_schemes:
                        with st.expander(f"📚 {get_text('chat_sources_label', lang)} ({len(retrieved_schemes)})", expanded=False):
                            for src in retrieved_schemes:
                                s_name = src.get("scheme_name", "Scheme")
                                s_dept = src.get("department", "")
                                s_link = src.get("application_link", "")
                                st.markdown(f"- **{s_name}** ({s_dept})")
                                if s_link:
                                    st.markdown(f"  [Official Application Link ↗]({s_link})")

                    # Append to session state
                    st.session_state.chat_messages.append({
                        "role": "assistant",
                        "content": ans_text,
                        "primary_scheme": primary_scheme,
                        "retrieved_schemes": retrieved_schemes
                    })

                except Exception as e:
                    err_msg = f"{get_text('error_general', lang)}: {str(e)}"
                    st.error(err_msg)
                    st.session_state.chat_messages.append({
                        "role": "assistant",
                        "content": err_msg,
                        "primary_scheme": None,
                        "retrieved_schemes": []
                    })
