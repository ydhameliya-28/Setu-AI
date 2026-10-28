"""
frontend/translations.py - Comprehensive multilingual dictionary for Setu AI.
Supports English, Gujarati (ગુજરાતી), and Hindi (हिंदी).
"""

TRANSLATIONS = {
    "English": {
        # App Header
        "app_title": "Setu AI",
        "app_tagline": "Empowering Indian & Gujarati Farmers with Government Scheme Intelligence",
        "badge_tag": "Agritech Scheme Assistant",
        "api_online": "API Connected",
        "api_offline": "API Disconnected",
        "language_select": "Language / ભાષા / भाषा",
        
        # Navigation
        "nav_eligibility": "Check Eligibility",
        "nav_chat": "Ask Setu Assistant",
        "nav_explore": "All Schemes Directory",
        
        # Form
        "form_title": "Farmer Profile Information",
        "form_subtitle": "Enter your details to find all central and state government agricultural schemes you qualify for.",
        "prefill_title": "Quick Demo Profiles (1-Click)",
        "prefill_small_gujarat": "🌱 Gujarat Small Farmer (1.5 ha)",
        "prefill_cattle_rearer": "🐄 Gujarat Cattle Rearer (Pashupalak)",
        "prefill_large_farmer": "🌾 Large Landholder (5.0 ha)",
        
        "field_state": "State of Residence",
        "field_state_help": "Select your state. Gujarat schemes are specially curated.",
        "field_land_size": "Cultivable Land Size",
        "field_land_unit": "Unit",
        "field_land_unit_ha": "Hectares",
        "field_land_unit_acre": "Acres",
        "field_land_help": "1 Hectare ≈ 2.47 Acres. Backend evaluates in hectares.",
        "field_income": "Annual Household Income (₹)",
        "field_income_help": "Approximate total yearly family income from all sources.",
        "field_category": "Social Category",
        "field_occupation": "Primary Occupation",
        "field_age": "Farmer's Age (Years)",
        "field_gender": "Gender",
        "gender_any": "Any",
        "gender_male": "Male",
        "gender_female": "Female",
        
        "category_general": "General",
        "category_obc": "OBC (Other Backward Class)",
        "category_sc": "SC (Scheduled Caste)",
        "category_st": "ST (Scheduled Tribe)",
        "category_poor": "Poor / BPL / Vulnerable",
        
        "occupation_farmer": "Farmer (Cultivator)",
        "occupation_cattle": "Cattle Rearer / Animal Husbandry",
        "occupation_mixed": "Farmer & Cattle Rearer (Mixed Farming)",
        "occupation_worker": "Agricultural / Unskilled Worker",
        "occupation_entrepreneur": "Agri-Entrepreneur / FPO Member",
        
        "profile_storage_title": "Save / Load Profile with Phone Number (Optional)",
        "field_phone": "Mobile Phone Number",
        "field_phone_placeholder": "e.g. 9876543210",
        "btn_save_profile": "Save Profile",
        "btn_load_profile": "Load Profile",
        "profile_saved_success": "Profile saved successfully to database!",
        "profile_loaded_success": "Profile loaded successfully!",
        "profile_load_not_found": "No profile found for this mobile number.",
        
        "btn_check_eligibility": "Find Matching Schemes",
        
        # Results
        "results_title": "Scheme Eligibility Evaluation Results",
        "metric_evaluated": "Total Schemes Evaluated",
        "metric_eligible": "Eligible Schemes",
        "metric_ineligible": "Ineligible / Partial",
        "tab_eligible": "Fully Eligible Schemes",
        "tab_ineligible": "Other / Ineligible Schemes",
        "no_eligible_found": "No 100% matching schemes found for this exact profile. Check the 'Other Schemes' tab to see what criteria did not match.",
        "no_ineligible_found": "Great news! You satisfy all evaluated schemes.",
        
        "card_department": "Department",
        "card_benefits": "Benefits & Financial Assistance",
        "card_why_eligible": "Why You Qualify",
        "card_why_ineligible": "Unmet Criteria / Disqualification Reasons",
        "card_criteria_details": "Detailed Criteria Breakdown",
        "card_btn_apply": "Apply on Official Portal ↗",
        "card_btn_ask": "Ask Setu about this scheme 💬",
        "card_btn_docs": "Documents Required 📄",
        "card_btn_process": "How to Apply 🌐",
        "search_results_placeholder": "Filter evaluated schemes (e.g. Drip, KCC, Subsidy)...",
        "filter_category_all": "All Schemes",
        "filter_financial": "Income Support & Pension",
        "filter_credit": "Loans & Credit (KCC / AIF)",
        "filter_livestock": "Animal Husbandry & Dairy",
        "btn_copy_summary": "📋 Copy Eligible Schemes Summary",
        "summary_copied_msg": "Summary generated! You can copy and share this with your local Gram Panchayat VCE or family.",
        "badge_match": "Match",
        "badge_eligible": "Eligible",
        "badge_ineligible": "Not Eligible",
        
        # Chat
        "chat_title": "Conversational Scheme Assistant",
        "chat_subtitle": "Ask any question regarding scheme benefits, required documents, or application procedures in your preferred language.",
        "chat_input_placeholder": "Ask a question about government schemes (e.g. How to apply for PM KISAN?)...",
        "chat_quick_prompts": "Frequently Asked Questions:",
        "prompt_1": "How much financial assistance is given under PM KISAN?",
        "prompt_2": "What documents are required for drip irrigation subsidy in Gujarat?",
        "prompt_3": "How can cattle rearers get assistance on i-Khedut portal?",
        "prompt_4": "What is the Kisan Credit Card (KCC) loan interest rate?",
        "chat_sources_label": "Official Scheme Sources Grounding Answer:",
        "chat_primary_scheme": "Primary Scheme Reference:",
        "chat_btn_clear": "Clear Chat History",
        "chat_welcome": "Namaste! I am Setu AI, your agricultural scheme assistant. Ask me anything about government farming schemes, subsidies, and eligibility criteria.",
        
        # Scheme Directory
        "dir_title": "Explore All Government Schemes",
        "dir_subtitle": "Browse official central and Gujarat state agricultural welfare programs.",
        "search_placeholder": "Search by scheme name, benefits, or keywords...",
        "filter_state": "Filter by State",
        "filter_department": "Filter by Department",
        "total_schemes_found": "schemes found",
        
        # Alerts & Errors
        "error_backend_offline": "FastAPI backend is currently offline. Please ensure the backend server is running at http://localhost:8000.",
        "error_general": "An unexpected error occurred. Please try again.",
        "footer_disclaimer": "Setu AI provides guidance based on official government documentation. Always verify specific terms and conditions on official state or central portals before applying.",
    },
    
    "Gujarati": {
        # App Header
        "app_title": "સેતુ AI",
        "app_tagline": "ભારતીય અને ગુજરાતના ખેડૂતો માટે સરકારી યોજના માર્ગદર્શક",
        "badge_tag": "કૃષિ યોજના સહાયક",
        "api_online": "API જોડાયેલ છે",
        "api_offline": "API બંધ છે",
        "language_select": "Language / ભાષા / भाषा",
        
        # Navigation
        "nav_eligibility": "યોજના પાત્રતા ચકાસો",
        "nav_chat": "સેતુ AI સાથે વાતચીત",
        "nav_explore": "તમામ સરકારી યોજનાઓ",
        
        # Form
        "form_title": "ખેડૂત પ્રોફાઇલ માહિતી",
        "form_subtitle": "તમારી વિગતો દાખલ કરો જેથી તમે કઈ કઈ સરકારી કૃષિ યોજનાઓ માટે પાત્ર છો તે જાણી શકાય.",
        "prefill_title": "ડેમો પ્રોફાઇલ પસંદ કરો (૧-ક્લિક)",
        "prefill_small_gujarat": "🌱 ગુજરાત નાના ખેડૂત (૧.૫ હેક્ટર)",
        "prefill_cattle_rearer": "🐄 ગુજરાત પશુપાલક મિત્ર",
        "prefill_large_farmer": "🌾 મોટા જમીનદાર (૫.૦ હેક્ટર)",
        
        "field_state": "રહેઠાણનું રાજ્ય",
        "field_state_help": "તમારું રાજ્ય પસંદ કરો. ગુજરાત માટે ખાસ યોજનાઓ ઉપલબ્ધ છે.",
        "field_land_size": "ખેતીલાયક જમીનનું ક્ષેત્રફળ",
        "field_land_unit": "એકમ",
        "field_land_unit_ha": "હેક્ટર",
        "field_land_unit_acre": "એકર",
        "field_land_help": "૧ હેક્ટર ≈ ૨.૪૭ એકર. સિસ્ટમ હેક્ટરમાં ગણતરી કરે છે.",
        "field_income": "વાર્ષિક કૌટુંબિક આવક (₹)",
        "field_income_help": "તમામ સ્ત્રોતોમાંથી પરિવારની અંદાજિત વાર્ષિક આવક.",
        "field_category": "સામાજિક કેટેગરી",
        "field_occupation": "મુખ્ય વ્યવસાય",
        "field_age": "ખેડૂતની ઉંમર (વર્ષ)",
        "field_gender": "જાતિ",
        "gender_any": "કોઈપણ",
        "gender_male": "પુરુષ",
        "gender_female": "સ્ત્રી",
        
        "category_general": "સામાન્ય (General)",
        "category_obc": "ઓબીસી (OBC - અન્ય પછાત વર્ગ)",
        "category_sc": "એસસી (SC - અનુસૂચિત જાતિ)",
        "category_st": "એસટી (ST - અનુસૂચિત જનજાતિ)",
        "category_poor": "ગરીબ / બીપીએલ (BPL)",
        
        "occupation_farmer": "ખેડૂત (ખેતી)",
        "occupation_cattle": "પશુપાલક / ડેરી વ્યવસાય",
        "occupation_mixed": "ખેડૂત અને પશુપાલક (મિશ્ર ખેતી)",
        "occupation_worker": "ખેતમજૂર / શ્રમિક",
        "occupation_entrepreneur": "કૃષિ ઉદ્યોગસાહસિક / એફપીઓ સભ્ય",
        
        "profile_storage_title": "મોબાઇલ નંબર સાથે પ્રોફાઇલ સાચવો / મેળવો (વૈકલ્પિક)",
        "field_phone": "મોબાઇલ નંબર",
        "field_phone_placeholder": "દા.ત. 9876543210",
        "btn_save_profile": "પ્રોફાઇલ સાચવો",
        "btn_load_profile": "પ્રોફાઇલ લોડ કરો",
        "profile_saved_success": "પ્રોફાઇલ ડેટાબેઝમાં સફળતાપૂર્વક સંગ્રહિત થઈ!",
        "profile_loaded_success": "પ્રોફાઇલ સફળતાપૂર્વક લોડ થઈ!",
        "profile_load_not_found": "આ મોબાઇલ નંબર માટે કોઈ પ્રોફાઇલ મળી નથી.",
        
        "btn_check_eligibility": "પાત્ર યોજનાઓ શોધો",
        
        # Results
        "results_title": "યોજના પાત્રતા મૂલ્યાંકન પરિણામો",
        "metric_evaluated": "કુલ મૂલ્યાંકિત યોજનાઓ",
        "metric_eligible": "પાત્ર યોજનાઓ",
        "metric_ineligible": "અપાત્ર / આંશિક",
        "tab_eligible": "સંપૂર્ણ પાત્ર યોજનાઓ",
        "tab_ineligible": "અન્ય / અપાત્ર યોજનાઓ",
        "no_eligible_found": "આ પ્રોફાઇલ માટે કોઈ ૧૦૦% પાત્ર યોજના મળી નથી. ક્યા નિયમમાં તફાવત છે તે જોવા 'અન્ય યોજનાઓ' ટેબ તપાસો.",
        "no_ineligible_found": "અભિનંદન! તમે ચકાસેલી તમામ યોજનાઓ માટે પાત્ર છો.",
        
        "card_department": "વિભાગ",
        "card_benefits": "મળવાપાત્ર લાભો અને સહાય",
        "card_why_eligible": "તમે શા માટે પાત્ર છો (લાયકાતના કારણો)",
        "card_why_ineligible": "અપૂર્ણ માપદંડો / અપાત્રતાના કારણો",
        "card_criteria_details": "નિયમોનું વિગતવાર વિશ્લેષણ",
        "card_btn_apply": "સત્તાવાર પોર્ટલ પર અરજી કરો ↗",
        "card_btn_ask": "સેતુ AI ને આ યોજના વિશે પૂછો 💬",
        "card_btn_docs": "જરૂરી દસ્તાવેજો 📄",
        "card_btn_process": "અરજી પ્રક્રિયા 🌐",
        "search_results_placeholder": "મૂલ્યાંકિત યોજનાઓમાં ફિલ્ટર કરો (દા.ત. ટપક, KCC, સબસિડી)...",
        "filter_category_all": "તમામ યોજનાઓ",
        "filter_financial": "આર્થિક સહાય અને પેન્શન",
        "filter_credit": "ધિરાણ અને લોન (KCC / AIF)",
        "filter_livestock": "પશુપાલન અને ડેરી",
        "btn_copy_summary": "📋 પાત્ર યોજનાઓની યાદી કોપી કરો",
        "summary_copied_msg": "સારાંશ તૈયાર છે! તમે તેને ગ્રામ પંચાયત વીસીઈ અથવા પરિવાર સાથે શેર કરી શકો છો.",
        "badge_match": "મેળ",
        "badge_eligible": "પાત્ર છે",
        "badge_ineligible": "પાત્ર નથી",
        
        # Chat
        "chat_title": "કૃષિ યોજના સહાયક (ચેટ)",
        "chat_subtitle": "યોજનાના લાભો, જરૂરી દસ્તાવેજો અથવા અરજી પ્રક્રિયા વિશે તમારી ભાષામાં પ્રશ્ન પૂછો.",
        "chat_input_placeholder": "સરકારી યોજનાઓ વિશે પ્રશ્ન પૂછો (દા.ત. પીએમ કિસાન માટે કેવી રીતે અરજી કરવી?)...",
        "chat_quick_prompts": "વારંવાર પૂછાતા પ્રશ્નો:",
        "prompt_1": "પીએમ કિસાન યોજનામાં કેટલી આર્થિક સહાય મળે છે?",
        "prompt_2": "ગુજરાતમાં ટપક સિંચાઈ સબસિડી માટે કયા દસ્તાવેજો જોઈએ?",
        "prompt_3": "આઇ-ખેડૂત પોર્ટલ પર પશુપાલકો માટે કઈ યોજનાઓ છે?",
        "prompt_4": "કિસાન ક્રેડિટ કાર્ડ (KCC) લોનનો વ્યાજ દર કેટલો છે?",
        "chat_sources_label": "સત્તાવાર સરકારી યોજના સંદર્ભો:",
        "chat_primary_scheme": "મુખ્ય યોજના સંદર્ભ:",
        "chat_btn_clear": "ચેટ ઇતિહાસ સાફ કરો",
        "chat_welcome": "નમસ્તે ખેડૂત મિત્ર! હું સેતુ AI છું. સરકારી યોજનાઓ, સબસિડી અને નિયમો વિશે તમારો પ્રશ્ન અહીં પૂછો.",
        
        # Scheme Directory
        "dir_title": "તમામ સરકારી યોજનાઓ જુઓ",
        "dir_subtitle": "કેન્દ્ર અને ગુજરાત રાજ્ય સરકારની તમામ કૃષિ કલ્યાણકારી યોજનાઓની યાદી.",
        "search_placeholder": "યોજનાનું નામ, લાભ અથવા કીવર્ડ દ્વારા શોધો...",
        "filter_state": "રાજ્ય મુજબ ફિલ્ટર",
        "filter_department": "વિભાગ મુજબ ફિલ્ટર",
        "total_schemes_found": "યોજનાઓ મળી",
        
        # Alerts & Errors
        "error_backend_offline": "FastAPI બેકએન્ડ હાલમાં બંધ છે. કૃપા કરીને ચકાસો કે સર્વર http://localhost:8000 પર ચાલુ છે.",
        "error_general": "ક્ષતિ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.",
        "footer_disclaimer": "સેતુ AI સત્તાવાર સરકારી દસ્તાવેજોના આધારે માહિતી આપે છે. અરજી કરતા પહેલા હંમેશા સત્તાવાર પોર્ટલ પર નિયમો ચકાસો.",
    },
    
    "Hindi": {
        # App Header
        "app_title": "सेतु AI",
        "app_tagline": "भारतीय और गुजरात के किसानों के लिए सरकारी योजना मार्गदर्शक",
        "badge_tag": "कृषि योजना सहायक",
        "api_online": "API कनेक्टेड है",
        "api_offline": "API डिस्कनेक्टेड है",
        "language_select": "Language / ભાષા / भाषा",
        
        # Navigation
        "nav_eligibility": "योजना पात्रता जांचें",
        "nav_chat": "सेतु सहायक से पूछें",
        "nav_explore": "सभी सरकारी योजनाएं",
        
        # Form
        "form_title": "किसान प्रोफ़ाइल जानकारी",
        "form_subtitle": "अपने विवरण दर्ज करें ताकि यह पता लगाया जा सके कि आप किन-किन सरकारी कृषि योजनाओं के पात्र हैं।",
        "prefill_title": "डेमो प्रोफ़ाइल चुनें (१-क्लिक)",
        "prefill_small_gujarat": "🌱 गुजरात लघु किसान (१.५ हेक्टेयर)",
        "prefill_cattle_rearer": "🐄 गुजरात पशुपालक मित्र",
        "prefill_large_farmer": "🌾 बड़े ज़मींदार (५.० हेक्टेयर)",
        
        "field_state": "निवास का राज्य",
        "field_state_help": "अपना राज्य चुनें। गुजरात के लिए विशेष योजनाएं उपलब्ध हैं।",
        "field_land_size": "कृषि योग्य भूमि का क्षेत्रफल",
        "field_land_unit": "इकाई",
        "field_land_unit_ha": "हेक्टेयर",
        "field_land_unit_acre": "एकड़",
        "field_land_help": "१ हेक्टेयर ≈ २.४७ एकड़। प्रणाली हेक्टेयर में गणना करती है।",
        "field_income": "वार्षिक पारिवारिक आय (₹)",
        "field_income_help": "सभी स्रोतों से परिवार की अनुमानित वार्षिक आय।",
        "field_category": "सामाजिक श्रेणी",
        "field_occupation": "मुख्य व्यवसाय",
        "field_age": "किसान की आयु (वर्ष)",
        "field_gender": "लिंग",
        "gender_any": "कोई भी",
        "gender_male": "पुरुष",
        "gender_female": "महिला",
        
        "category_general": "सामान्य (General)",
        "category_obc": "ओबीसी (OBC - अन्य पिछड़ा वर्ग)",
        "category_sc": "एससी (SC - अनुसूचित जाति)",
        "category_st": "एसटी (ST - अनुसूचित जनजाति)",
        "category_poor": "गरीब / बीपीएल (BPL)",
        
        "occupation_farmer": "किसान (खेती)",
        "occupation_cattle": "पशुपालक / डेयरी व्यवसाय",
        "occupation_mixed": "किसान और पशुपालक (मिश्रित खेती)",
        "occupation_worker": "कृषि श्रमिक / मजदूर",
        "occupation_entrepreneur": "कृषि उद्यमी / एफपीओ सदस्य",
        
        "profile_storage_title": "मोबाइल नंबर के साथ प्रोफ़ाइल सहेजें / लोड करें (वैकल्पिक)",
        "field_phone": "मोबाइल नंबर",
        "field_phone_placeholder": "उदा. 9876543210",
        "btn_save_profile": "प्रोफ़ाइल सहेजें",
        "btn_load_profile": "प्रोफ़ाइल लोड करें",
        "profile_saved_success": "प्रोफ़ाइल डेटाबेस में सफलतापूर्वक सहेज ली गई!",
        "profile_loaded_success": "प्रोफ़ाइल सफलतापूर्वक लोड हो गई!",
        "profile_load_not_found": "इस मोबाइल नंबर के लिए कोई प्रोफ़ाइल नहीं मिली।",
        
        "btn_check_eligibility": "पात्र योजनाएं खोजें",
        
        # Results
        "results_title": "योजना पात्रता मूल्यांकन परिणाम",
        "metric_evaluated": "कुल मूल्यांकित योजनाएं",
        "metric_eligible": "पात्र योजनाएं",
        "metric_ineligible": "अपात्र / आंशिक",
        "tab_eligible": "पूर्णतः पात्र योजनाएं",
        "tab_ineligible": "अन्य / अपात्र योजनाएं",
        "no_eligible_found": "इस प्रोफ़ाइल के लिए कोई १००% पात्र योजना नहीं मिली। कौन सा नियम पूरा नहीं हुआ यह देखने के लिए 'अन्य योजनाएं' टैब देखें।",
        "no_ineligible_found": "बधाई हो! आप जांची गई सभी योजनाओं के लिए पात्र हैं।",
        
        "card_department": "विभाग",
        "card_benefits": "मिलने वाले लाभ और सहायता",
        "card_why_eligible": "आप क्यों पात्र हैं (पात्रता के कारण)",
        "card_why_ineligible": "अपूर्ण मानदंड / अपात्रता के कारण",
        "card_criteria_details": "नियमों का विस्तृत विश्लेषण",
        "card_btn_apply": "आधिकारिक पोर्टल पर आवेदन करें ↗",
        "card_btn_ask": "सेतु AI से इस योजना के बारे में पूछें 💬",
        "card_btn_docs": "आवश्यक दस्तावेज 📄",
        "card_btn_process": "आवेदन प्रक्रिया 🌐",
        "search_results_placeholder": "मूल्यांकित योजनाओं में फ़िल्टर करें (उदा. ड्रिप, KCC, सब्सिडी)...",
        "filter_category_all": "सभी योजनाएं",
        "filter_financial": "आय सहायता और पेंशन",
        "filter_credit": "ऋण और क्रेडिट (KCC / AIF)",
        "filter_livestock": "पशुपालन और डेयरी",
        "btn_copy_summary": "📋 पात्र योजनाओं की सूची कॉपी करें",
        "summary_copied_msg": "सारांश तैयार है! आप इसे ग्राम पंचायत वीसीई या परिवार के साथ साझा कर सकते हैं.",
        "badge_match": "मेल",
        "badge_eligible": "पात्र है",
        "badge_ineligible": "पात्र नहीं",
        
        # Chat
        "chat_title": "कृषि योजना सहायक (चैट)",
        "chat_subtitle": "योजना के लाभ, आवश्यक दस्तावेज अथवा आवेदन प्रक्रिया के बारे में अपनी भाषा में प्रश्न पूछें।",
        "chat_input_placeholder": "सरकारी योजनाओं के बारे में प्रश्न पूछें (उदा. पीएम किसान के लिए आवेदन कैसे करें?)...",
        "chat_quick_prompts": "अक्सर पूछे जाने वाले प्रश्न:",
        "prompt_1": "पीएम किसान योजना में कितने रुपये की आर्थिक सहायता मिलती है?",
        "prompt_2": "गुजरात में ड्रिप सिंचाई सब्सिडी के लिए कौन-से दस्तावेज चाहिए?",
        "prompt_3": "आई-खेड़ूत पोर्टल पर पशुपालकों के लिए क्या सुविधाएं हैं?",
        "prompt_4": "किसान क्रेडिट कार्ड (KCC) लोन की ब्याज दर कितनी है?",
        "chat_sources_label": "आधिकारिक सरकारी योजना स्रोत:",
        "chat_primary_scheme": "मुख्य योजना संदर्भ:",
        "chat_btn_clear": "चैट इतिहास साफ़ करें",
        "chat_welcome": "नमस्ते किसान भाई! मैं सेतु AI हूँ। सरकारी योजनाओं, सब्सिडी और नियमों के बारे में अपना प्रश्न यहाँ पूछें।",
        
        # Scheme Directory
        "dir_title": "सभी सरकारी योजनाएं देखें",
        "dir_subtitle": "केंद्र और गुजरात राज्य सरकार की सभी कृषि कल्याणकारी योजनाओं की सूची।",
        "search_placeholder": "योजना का नाम, लाभ अथवा कीवर्ड से खोजें...",
        "filter_state": "राज्य अनुसार फ़िल्टर",
        "filter_department": "विभाग अनुसार फ़िल्टर",
        "total_schemes_found": "योजनाएं मिलीं",
        
        # Alerts & Errors
        "error_backend_offline": "FastAPI बैकएंड वर्तमान में ऑफ़लाइन है। कृपया सुनिश्चित करें कि सर्वर http://localhost:8000 पर चल रहा है।",
        "error_general": "त्रुटि हुई। कृपया पुन: प्रयास करें।",
        "footer_disclaimer": "सेतु AI आधिकारिक सरकारी दस्तावेजों के आधार पर मार्गदर्शन प्रदान करता है। आवेदन करने से पहले हमेशा आधिकारिक पोर्टल पर नियमों की पुष्टि करें।",
    }
}


def get_text(key: str, lang: str = "English") -> str:
    """Safely retrieves translated string with fallback to English."""
    lang_dict = TRANSLATIONS.get(lang, TRANSLATIONS["English"])
    return lang_dict.get(key, TRANSLATIONS["English"].get(key, key))
