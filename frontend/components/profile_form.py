"""
frontend/components/profile_form.py - Farmer profile input form with unit conversion,
preset demos, and profile persistence.
"""

from typing import Dict, Any, Optional
import streamlit as st
from frontend.translations import get_text
from frontend.api_client import api_client


# Conversion constant: 1 Hectare ≈ 2.47105 Acres
HA_TO_ACRES = 2.47105

# Supported States
INDIAN_STATES = [
    "Gujarat",
    "Maharashtra",
    "Punjab",
    "Haryana",
    "Rajasthan",
    "Madhya Pradesh",
    "Uttar Pradesh",
    "All India"
]

# Occupation Mappings (Backend expects exact canonical values)
OCCUPATION_MAP = {
    "Farmer": "occupation_farmer",
    "Cattle Rearer": "occupation_cattle",
    "Farmer & Cattle Rearer": "occupation_mixed",
    "Unskilled Worker": "occupation_worker",
    "Entrepreneur/Farmer": "occupation_entrepreneur",
}

# Category Mappings
CATEGORY_MAP = {
    "General": "category_general",
    "OBC": "category_obc",
    "SC": "category_sc",
    "ST": "category_st",
    "Poor": "category_poor"
}


def render_profile_form(lang: str = "English") -> Optional[Dict[str, Any]]:
    """
    Renders the farmer profile input form.
    Returns the evaluation response dictionary if form was submitted or results exist.
    """
    st.markdown(f"### {get_text('form_title', lang)}")
    st.caption(get_text("form_subtitle", lang))

    # Initialize default form values in session_state if not present
    if "form_state" not in st.session_state:
        st.session_state.form_state = "Gujarat"
    if "form_land_size" not in st.session_state:
        st.session_state.form_land_size = 1.5
    if "form_land_unit" not in st.session_state:
        st.session_state.form_land_unit = "Hectares"
    if "form_income" not in st.session_state:
        st.session_state.form_income = 120000.0
    if "form_category" not in st.session_state:
        st.session_state.form_category = "General"
    if "form_occupation" not in st.session_state:
        st.session_state.form_occupation = "Farmer"
    if "form_age" not in st.session_state:
        st.session_state.form_age = 38
    if "form_gender" not in st.session_state:
        st.session_state.form_gender = "Any"
    if "form_phone" not in st.session_state:
        st.session_state.form_phone = ""

    # ==========================================
    # Quick 1-Click Demo Profiles
    # ==========================================
    st.markdown(f"**⚡ {get_text('prefill_title', lang)}**")
    col_demo1, col_demo2, col_demo3 = st.columns(3)
    
    with col_demo1:
        if st.button(get_text("prefill_small_gujarat", lang), use_container_width=True):
            st.session_state.form_state = "Gujarat"
            st.session_state.form_land_size = 1.5
            st.session_state.form_land_unit = "Hectares"
            st.session_state.form_income = 95000.0
            st.session_state.form_category = "General"
            st.session_state.form_occupation = "Farmer"
            st.session_state.form_age = 35
            st.session_state.form_gender = "Male"
            st.rerun()

    with col_demo2:
        if st.button(get_text("prefill_cattle_rearer", lang), use_container_width=True):
            st.session_state.form_state = "Gujarat"
            st.session_state.form_land_size = 0.5
            st.session_state.form_land_unit = "Hectares"
            st.session_state.form_income = 75000.0
            st.session_state.form_category = "OBC"
            st.session_state.form_occupation = "Cattle Rearer"
            st.session_state.form_age = 42
            st.session_state.form_gender = "Male"
            st.rerun()

    with col_demo3:
        if st.button(get_text("prefill_large_farmer", lang), use_container_width=True):
            st.session_state.form_state = "Gujarat"
            st.session_state.form_land_size = 5.0
            st.session_state.form_land_unit = "Hectares"
            st.session_state.form_income = 350000.0
            st.session_state.form_category = "General"
            st.session_state.form_occupation = "Farmer"
            st.session_state.form_age = 48
            st.session_state.form_gender = "Male"
            st.rerun()

    st.write("")

    # ==========================================
    # Main Profile Form
    # ==========================================
    with st.form("farmer_profile_form", clear_on_submit=False):
        # Row 1: State & Land Size
        col1, col2, col3 = st.columns([1.5, 1.5, 1.0])
        
        with col1:
            state_idx = INDIAN_STATES.index(st.session_state.form_state) if st.session_state.form_state in INDIAN_STATES else 0
            state = st.selectbox(
                f"📍 {get_text('field_state', lang)}",
                options=INDIAN_STATES,
                index=state_idx,
                help=get_text("field_state_help", lang)
            )

        with col2:
            land_size_input = st.number_input(
                f"🌾 {get_text('field_land_size', lang)}",
                min_value=0.0,
                max_value=500.0,
                value=float(st.session_state.form_land_size),
                step=0.25,
                format="%.2f",
                help=get_text("field_land_help", lang)
            )

        with col3:
            unit_options = ["Hectares", "Acres"]
            unit_display = [get_text("field_land_unit_ha", lang), get_text("field_land_unit_acre", lang)]
            curr_unit_idx = 0 if st.session_state.form_land_unit == "Hectares" else 1
            selected_unit_label = st.selectbox(
                f"📏 {get_text('field_land_unit', lang)}",
                options=unit_display,
                index=curr_unit_idx
            )
            is_acres = (selected_unit_label == unit_display[1])
            
            # Convert to Hectares for backend
            land_size_ha = land_size_input / HA_TO_ACRES if is_acres else land_size_input

        if is_acres:
            st.caption(f"ℹ️ {land_size_input:.2f} Acres = **{land_size_ha:.2f} Hectares**")

        # Row 2: Annual Income & Age
        col4, col5 = st.columns(2)
        with col4:
            income = st.number_input(
                f"💰 {get_text('field_income', lang)}",
                min_value=0.0,
                max_value=10000000.0,
                value=float(st.session_state.form_income),
                step=10000.0,
                format="%.0f",
                help=get_text("field_income_help", lang)
            )
            # Friendly Indian currency display
            if income > 0:
                st.caption(f"₹ {income:,.0f} / year")

        with col5:
            age = st.number_input(
                f"🎂 {get_text('field_age', lang)}",
                min_value=14,
                max_value=100,
                value=int(st.session_state.form_age),
                step=1
            )

        # Row 3: Category, Occupation, Gender
        col6, col7, col8 = st.columns(3)
        with col6:
            cat_keys = list(CATEGORY_MAP.keys())
            cat_labels = [get_text(CATEGORY_MAP[k], lang) for k in cat_keys]
            cat_default_idx = cat_keys.index(st.session_state.form_category) if st.session_state.form_category in cat_keys else 0
            selected_cat_label = st.selectbox(
                f"👥 {get_text('field_category', lang)}",
                options=cat_labels,
                index=cat_default_idx
            )
            category = cat_keys[cat_labels.index(selected_cat_label)]

        with col7:
            occ_keys = list(OCCUPATION_MAP.keys())
            occ_labels = [get_text(OCCUPATION_MAP[k], lang) for k in occ_keys]
            occ_default_idx = occ_keys.index(st.session_state.form_occupation) if st.session_state.form_occupation in occ_keys else 0
            selected_occ_label = st.selectbox(
                f"🚜 {get_text('field_occupation', lang)}",
                options=occ_labels,
                index=occ_default_idx
            )
            occupation = occ_keys[occ_labels.index(selected_occ_label)]

        with col8:
            gender_keys = ["Any", "Male", "Female"]
            gender_labels = [get_text("gender_any", lang), get_text("gender_male", lang), get_text("gender_female", lang)]
            gender_default_idx = gender_keys.index(st.session_state.form_gender) if st.session_state.form_gender in gender_keys else 0
            selected_gender_label = st.selectbox(
                f"🚻 {get_text('field_gender', lang)}",
                options=gender_labels,
                index=gender_default_idx
            )
            gender = gender_keys[gender_labels.index(selected_gender_label)]

        st.write("")
        submit_btn = st.form_submit_button(
            f"🔍 {get_text('btn_check_eligibility', lang)}",
            use_container_width=True,
            type="primary"
        )

        if submit_btn:
            # Save form state
            st.session_state.form_state = state
            st.session_state.form_land_size = land_size_input
            st.session_state.form_land_unit = "Acres" if is_acres else "Hectares"
            st.session_state.form_income = income
            st.session_state.form_category = category
            st.session_state.form_occupation = occupation
            st.session_state.form_age = age
            st.session_state.form_gender = gender

            with st.spinner("Checking official government scheme rules..."):
                try:
                    result = api_client.check_eligibility(
                        land_size=float(land_size_ha),
                        income=float(income),
                        state=state,
                        category=category,
                        age=int(age),
                        occupation=occupation,
                        gender=gender
                    )
                    st.session_state.eligibility_result = result
                    st.success("Eligibility evaluation completed!")
                except Exception as e:
                    st.error(f"{get_text('error_general', lang)}: {str(e)}")

    # ==========================================
    # Optional Profile Persistence (Phone Number)
    # ==========================================
    with st.expander(f"📱 {get_text('profile_storage_title', lang)}", expanded=False):
        col_p1, col_p2, col_p3 = st.columns([2, 1, 1])
        with col_p1:
            phone_input = st.text_input(
                get_text("field_phone", lang),
                value=st.session_state.form_phone,
                placeholder=get_text("field_phone_placeholder", lang),
                key="phone_input_field"
            )
        with col_p2:
            st.write("")
            st.write("")
            if st.button(get_text("btn_save_profile", lang), use_container_width=True):
                clean_phone = phone_input.strip()
                if not clean_phone or len(clean_phone) < 10:
                    st.warning("Please enter a valid 10-digit mobile number.")
                else:
                    try:
                        save_payload = {
                            "phone_number": clean_phone,
                            "age": int(st.session_state.form_age),
                            "land_size": float(st.session_state.form_land_size if st.session_state.form_land_unit == "Hectares" else st.session_state.form_land_size / HA_TO_ACRES),
                            "income": float(st.session_state.form_income),
                            "state": st.session_state.form_state,
                            "category": st.session_state.form_category,
                            "occupation": st.session_state.form_occupation,
                            "gender": st.session_state.form_gender
                        }
                        api_client.save_profile(save_payload)
                        st.session_state.form_phone = clean_phone
                        st.success(get_text("profile_saved_success", lang))
                    except Exception as e:
                        st.error(f"Failed to save profile: {e}")

        with col_p3:
            st.write("")
            st.write("")
            if st.button(get_text("btn_load_profile", lang), use_container_width=True):
                clean_phone = phone_input.strip()
                if not clean_phone:
                    st.warning("Please enter a mobile number to lookup.")
                else:
                    try:
                        profile = api_client.get_profile(clean_phone)
                        if profile:
                            st.session_state.form_phone = clean_phone
                            if profile.get("state"): st.session_state.form_state = profile["state"]
                            if profile.get("land_size") is not None: 
                                st.session_state.form_land_size = profile["land_size"]
                                st.session_state.form_land_unit = "Hectares"
                            if profile.get("income") is not None: st.session_state.form_income = profile["income"]
                            if profile.get("category"): st.session_state.form_category = profile["category"]
                            if profile.get("occupation"): st.session_state.form_occupation = profile["occupation"]
                            if profile.get("age"): st.session_state.form_age = profile["age"]
                            if profile.get("gender"): st.session_state.form_gender = profile["gender"]
                            st.success(get_text("profile_loaded_success", lang))
                            st.rerun()
                        else:
                            st.info(get_text("profile_load_not_found", lang))
                    except Exception as e:
                        st.error(f"Error loading profile: {e}")

    return st.session_state.get("eligibility_result")
