"""
backend/services/eligibility_service.py - Evaluates farmer profile against structured scheme rules.
Returns eligible and ineligible schemes with detailed, transparent reasoning for each criterion.
"""

from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from backend.models.db_models import Scheme, EligibilityRule
from backend.services.scheme_service import SchemeService
from backend.models.schemas import (
    EligibilityCheckRequest,
    EligibilityCheckResponse,
    SchemeMatchResult,
    CriteriaMatchDetail
)


class EligibilityService:
    @staticmethod
    def evaluate_scheme(
        scheme: Scheme,
        profile: EligibilityCheckRequest
    ) -> SchemeMatchResult:
        """
        Evaluates a single scheme and its rules against the farmer profile.
        """
        rule: EligibilityRule = scheme.eligibility_rules

        criteria_details: List[CriteriaMatchDetail] = []
        reasons: List[str] = []
        disqualifications: List[str] = []

        total_criteria_checked = 0
        criteria_passed_count = 0

        # If no rules exist, scheme is generally open to all
        if rule is None:
            return SchemeMatchResult(
                scheme_id=scheme.id,
                scheme_name=scheme.scheme_name,
                department=scheme.department,
                state="All India",
                benefit=scheme.benefit,
                application_link=scheme.application_link,
                is_eligible=True,
                match_score=1.0,
                reasons=["No restrictive eligibility criteria specified; open to all farmers."],
                disqualification_reasons=[],
                criteria_details=[]
            )

        # ----------------------------------------------------
        # 1. State Verification
        # ----------------------------------------------------
        total_criteria_checked += 1
        user_state = (profile.state or "Gujarat").strip()
        rule_state = (rule.state or "All India").strip()

        is_all_india = "all india" in rule_state.lower()
        rule_state_tokens = [
            tok.strip().lower()
            for tok in rule_state.replace("/", ",").split(",")
            if tok.strip()
        ]
        user_state_lower = user_state.lower()
        state_matches = is_all_india or user_state_lower in rule_state_tokens or rule_state.lower() == user_state_lower

        if state_matches:
            criteria_passed_count += 1
            exp = (
                f"Applicable across All India (including {user_state})."
                if is_all_india else
                f"State requirement ({rule_state}) matches farmer's residence ({user_state})."
            )
            reasons.append(exp)
            criteria_details.append(CriteriaMatchDetail(
                criterion="state",
                passed=True,
                rule_value=rule_state,
                user_value=user_state,
                explanation=exp
            ))
        else:
            disq = f"Scheme is restricted to {rule_state}, but farmer resides in {user_state}."
            disqualifications.append(disq)
            criteria_details.append(CriteriaMatchDetail(
                criterion="state",
                passed=False,
                rule_value=rule_state,
                user_value=user_state,
                explanation=disq
            ))

        # ----------------------------------------------------
        # 2. Land Size Verification
        # ----------------------------------------------------
        s_name_lower = (scheme.scheme_name or "").lower()
        s_text = ((scheme.raw_eligibility_text or "") + " " + (scheme.description or "")).lower()
        requires_landholding = any(k in s_text for k in [
            "landholding", "cultivable land", "landholder", "7/12", "insurable interest in the notified crop"
        ]) or (rule.land_size_max is not None and "farmer" in (rule.occupation or "").lower())

        is_exempt_landless = (
            profile.land_size is not None
            and profile.land_size <= 0.0
            and any(k in s_name_lower for k in ["mgnrega", "awas", "ayushman", "pashupalan", "livestock", "unskilled"])
        )
        if rule.land_size_max is not None or (requires_landholding and profile.land_size is not None and profile.land_size <= 0.0 and not is_exempt_landless):
            total_criteria_checked += 1
            if profile.land_size is not None:
                if profile.land_size <= 0.0 and requires_landholding and not any(k in s_name_lower for k in ["mgnrega", "awas", "ayushman", "pashupalan", "livestock", "unskilled"]):
                    disq = "Scheme requires cultivable agricultural land title (e.g. 7/12 record). Landless applicants are not eligible for direct land-based subsidies."
                    disqualifications.append(disq)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="land_size",
                        passed=False,
                        rule_value="> 0.0 ha (Landholding Required)",
                        user_value="0.0 ha (Landless)",
                        explanation=disq
                    ))
                elif rule.land_size_max is not None and profile.land_size <= rule.land_size_max:
                    criteria_passed_count += 1
                    exp = f"Landholding of {profile.land_size:.1f} ha is within the maximum limit of {rule.land_size_max:.1f} ha."
                    reasons.append(exp)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="land_size",
                        passed=True,
                        rule_value=f"<= {rule.land_size_max} ha",
                        user_value=f"{profile.land_size} ha",
                        explanation=exp
                    ))
                elif rule.land_size_max is not None:
                    disq = f"Landholding of {profile.land_size:.1f} ha exceeds maximum allowed {rule.land_size_max:.1f} ha."
                    disqualifications.append(disq)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="land_size",
                        passed=False,
                        rule_value=f"<= {rule.land_size_max} ha",
                        user_value=f"{profile.land_size} ha",
                        explanation=disq
                    ))
            else:
                # Land size not supplied by user, count as neutral/conditional
                exp = f"Maximum landholding limit is {rule.land_size_max:.1f} ha (landholding not specified by user)."
                reasons.append(exp)
                criteria_passed_count += 1
                criteria_details.append(CriteriaMatchDetail(
                    criterion="land_size",
                    passed=True,
                    rule_value=f"<= {rule.land_size_max} ha",
                    user_value=None,
                    explanation=exp
                ))

        # ----------------------------------------------------
        # 3. Income Verification
        # ----------------------------------------------------
        if rule.income_max is not None:
            total_criteria_checked += 1
            if profile.income is not None:
                if profile.income <= rule.income_max:
                    criteria_passed_count += 1
                    exp = f"Annual income of Rs. {profile.income:,.0f} is within the ceiling of Rs. {rule.income_max:,.0f}."
                    reasons.append(exp)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="income",
                        passed=True,
                        rule_value=f"<= Rs. {rule.income_max:,.0f}",
                        user_value=f"Rs. {profile.income:,.0f}",
                        explanation=exp
                    ))
                else:
                    disq = f"Annual income of Rs. {profile.income:,.0f} exceeds maximum ceiling of Rs. {rule.income_max:,.0f}."
                    disqualifications.append(disq)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="income",
                        passed=False,
                        rule_value=f"<= Rs. {rule.income_max:,.0f}",
                        user_value=f"Rs. {profile.income:,.0f}",
                        explanation=disq
                    ))
            else:
                exp = f"Annual income ceiling is Rs. {rule.income_max:,.0f} (income not specified)."
                reasons.append(exp)
                criteria_passed_count += 1
                criteria_details.append(CriteriaMatchDetail(
                    criterion="income",
                    passed=True,
                    rule_value=f"<= Rs. {rule.income_max:,.0f}",
                    user_value=None,
                    explanation=exp
                ))

        # ----------------------------------------------------
        # 4. Age Verification
        # ----------------------------------------------------
        if rule.age_min is not None or rule.age_max is not None:
            total_criteria_checked += 1
            if profile.age is not None:
                age_ok = True
                age_fail_reasons = []

                if rule.age_min is not None and profile.age < rule.age_min:
                    age_ok = False
                    age_fail_reasons.append(f"Age {profile.age} is below minimum requirement of {rule.age_min} years.")

                if rule.age_max is not None and profile.age > rule.age_max:
                    age_ok = False
                    age_fail_reasons.append(f"Age {profile.age} exceeds maximum limit of {rule.age_max} years.")

                if age_ok:
                    criteria_passed_count += 1
                    bounds = []
                    if rule.age_min: bounds.append(f"min {rule.age_min}")
                    if rule.age_max: bounds.append(f"max {rule.age_max}")
                    exp = f"Farmer age ({profile.age} yrs) satisfies age requirements ({', '.join(bounds)} yrs)."
                    reasons.append(exp)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="age",
                        passed=True,
                        rule_value=" - ".join(bounds),
                        user_value=profile.age,
                        explanation=exp
                    ))
                else:
                    for d in age_fail_reasons:
                        disqualifications.append(d)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="age",
                        passed=False,
                        rule_value=f"min: {rule.age_min}, max: {rule.age_max}",
                        user_value=profile.age,
                        explanation="; ".join(age_fail_reasons)
                    ))
            else:
                criteria_passed_count += 1
                exp = f"Age bracket required: {rule.age_min or 'Any'} to {rule.age_max or 'Any'} years."
                reasons.append(exp)

        # ----------------------------------------------------
        # 5. Social Category Verification
        # ----------------------------------------------------
        rule_cat = (rule.category or "Any").strip()
        user_cat = (profile.category or "General").strip()

        if rule_cat.lower() not in ["any", "all"]:
            total_criteria_checked += 1
            # Special check for economically poor / vulnerable
            if any(k in rule_cat.lower() for k in ["poor", "vulnerable", "bpl"]):
                is_cat_poor = user_cat.lower() in ["poor", "vulnerable", "bpl", "sc", "st"]
                is_income_poor = profile.income is not None and profile.income <= 250000
                if is_cat_poor or is_income_poor:
                    criteria_passed_count += 1
                    exp = f"Farmer satisfies priority category requirement for '{rule_cat}'."
                    reasons.append(exp)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="category",
                        passed=True,
                        rule_value=rule_cat,
                        user_value=user_cat,
                        explanation=exp
                    ))
                else:
                    disq = f"Scheme prioritizes {rule_cat} households; farmer category is '{user_cat}'."
                    disqualifications.append(disq)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="category",
                        passed=False,
                        rule_value=rule_cat,
                        user_value=user_cat,
                        explanation=disq
                    ))
            elif (user_cat.lower() in rule_cat.lower()) or (rule_cat.lower() in user_cat.lower()):
                criteria_passed_count += 1
                exp = f"Farmer social category '{user_cat}' qualifies for target category '{rule_cat}'."
                reasons.append(exp)
                criteria_details.append(CriteriaMatchDetail(
                    criterion="category",
                    passed=True,
                    rule_value=rule_cat,
                    user_value=user_cat,
                    explanation=exp
                ))
            else:
                disq = f"Scheme requires category '{rule_cat}', whereas farmer is in '{user_cat}'."
                disqualifications.append(disq)
                criteria_details.append(CriteriaMatchDetail(
                    criterion="category",
                    passed=False,
                    rule_value=rule_cat,
                    user_value=user_cat,
                    explanation=disq
                ))

        # ----------------------------------------------------
        # 6. Occupation Verification
        # ----------------------------------------------------
        rule_occ = (rule.occupation or "Any").strip()
        user_occ = (profile.occupation or "Farmer").strip()

        if rule_occ.lower() not in ["any", "all"]:
            total_criteria_checked += 1
            # Tokenize rule and user occupations (with harmonization for Agricultural Labourer / Tenant Farmer)
            occ_tokens = [t.strip().lower() for t in rule_occ.replace("/", ",").split(",") if t.strip()]
            user_tokens = [t.strip().lower() for t in user_occ.replace("&", ",").replace("/", ",").split(",") if t.strip()]

            expanded_user_tokens = list(user_tokens)
            for ut in user_tokens:
                if "labour" in ut or "labor" in ut or "worker" in ut:
                    expanded_user_tokens.extend(["unskilled worker", "agricultural labourer", "farm worker"])
                if "tenant" in ut or "sharecropper" in ut:
                    expanded_user_tokens.extend(["farmer", "cultivator", "tenant farmer"])

            # Direct match
            matches_occ = any(
                ut in rt or rt in ut
                for ut in expanded_user_tokens
                for rt in occ_tokens
            ) or ("any" in occ_tokens)

            # Domain Harmonization:
            # 1. KCC is available to crop cultivators, cattle rearers, dairy farmers, and allied sectors
            s_name_lower = (scheme.scheme_name or "").lower()
            if any(k in s_name_lower for k in ["kisan credit card", "kcc"]):
                if any(ut in ["cattle rearer", "dairy", "farmer", "pashupalak", "animal husbandry", "tenant farmer"] for ut in expanded_user_tokens):
                    matches_occ = True

            # 2. DEDS and dairy/livestock schemes accept cattle rearers, dairy farmers, and mixed farmers
            if any(k in s_name_lower for k in ["dairy", "deds", "pashupalan", "livestock"]):
                if any(ut in ["cattle rearer", "dairy", "pashupalak", "farmer", "animal husbandry", "tenant farmer"] for ut in expanded_user_tokens):
                    matches_occ = True

            # 3. Agriculture Infrastructure and Entrepreneurship schemes accept farmers and entrepreneurs
            if any(k in s_name_lower for k in ["infrastructure", "aif", "ami", "entrepreneur", "bhandaran", "agri-clinic"]):
                if any(ut in ["entrepreneur", "farmer", "fpo", "tenant farmer"] for ut in expanded_user_tokens):
                    matches_occ = True

            if matches_occ:
                criteria_passed_count += 1
                exp = f"Occupation '{user_occ}' matches eligible occupation '{rule_occ}'."
                reasons.append(exp)
                criteria_details.append(CriteriaMatchDetail(
                    criterion="occupation",
                    passed=True,
                    rule_value=rule_occ,
                    user_value=user_occ,
                    explanation=exp
                ))
            else:
                disq = f"Scheme is designed for '{rule_occ}', but farmer occupation is listed as '{user_occ}'."
                disqualifications.append(disq)
                criteria_details.append(CriteriaMatchDetail(
                    criterion="occupation",
                    passed=False,
                    rule_value=rule_occ,
                    user_value=user_occ,
                    explanation=disq
                ))

        # ----------------------------------------------------
        # 7. Gender Verification
        # ----------------------------------------------------
        rule_gender = (rule.gender or "Any").strip()
        user_gender = (profile.gender or "Any").strip()

        if rule_gender.lower() not in ["any", "all"]:
            total_criteria_checked += 1
            if user_gender.lower() not in ["any", "all"]:
                if user_gender.lower() == rule_gender.lower():
                    criteria_passed_count += 1
                    exp = f"Gender ({user_gender}) matches target beneficiary gender ({rule_gender})."
                    reasons.append(exp)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="gender",
                        passed=True,
                        rule_value=rule_gender,
                        user_value=user_gender,
                        explanation=exp
                    ))
                else:
                    disq = f"Scheme is specific to {rule_gender} applicants."
                    disqualifications.append(disq)
                    criteria_details.append(CriteriaMatchDetail(
                        criterion="gender",
                        passed=False,
                        rule_value=rule_gender,
                        user_value=user_gender,
                        explanation=disq
                    ))
            else:
                criteria_passed_count += 1

        # Calculate final eligibility and match score
        is_eligible = len(disqualifications) == 0
        match_score = (
            round(criteria_passed_count / total_criteria_checked, 2)
            if total_criteria_checked > 0 else 1.0
        )

        return SchemeMatchResult(
            scheme_id=scheme.id,
            scheme_name=scheme.scheme_name,
            department=scheme.department,
            state=(rule.state if rule and rule.state else "All India"),
            benefit=scheme.benefit,
            application_link=scheme.application_link,
            is_eligible=is_eligible,
            match_score=match_score,
            reasons=reasons,
            disqualification_reasons=disqualifications,
            criteria_details=criteria_details
        )

    @staticmethod
    def check_eligibility(
        profile: EligibilityCheckRequest,
        db: Session
    ) -> EligibilityCheckResponse:
        """
        Evaluates all schemes in the database against the farmer profile.
        Returns segregated lists of eligible and ineligible schemes with ranking.
        """
        _, schemes = SchemeService.get_schemes(db=db, limit=2000)

        eligible_schemes: List[SchemeMatchResult] = []
        ineligible_schemes: List[SchemeMatchResult] = []

        for scheme in schemes:
            result = EligibilityService.evaluate_scheme(scheme, profile)
            if result.is_eligible:
                eligible_schemes.append(result)
            else:
                ineligible_schemes.append(result)

        # Sort eligible schemes by match_score descending, then scheme_name
        eligible_schemes.sort(key=lambda s: (-s.match_score, s.scheme_name))
        ineligible_schemes.sort(key=lambda s: (-s.match_score, s.scheme_name))

        user_summary = {
            "land_size_ha": profile.land_size,
            "income_inr": profile.income,
            "state": profile.state,
            "category": profile.category,
            "age": profile.age,
            "occupation": profile.occupation,
            "gender": profile.gender
        }

        return EligibilityCheckResponse(
            total_schemes_evaluated=len(schemes),
            eligible_count=len(eligible_schemes),
            ineligible_count=len(ineligible_schemes),
            eligible_schemes=eligible_schemes,
            ineligible_schemes=ineligible_schemes,
            user_profile_summary=user_summary
        )
