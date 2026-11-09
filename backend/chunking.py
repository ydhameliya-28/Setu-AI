"""
backend/chunking.py - Scheme text formatting and token-aware chunking for Setu AI.
Splits each scheme's full text into ~500-token chunks with slight overlap.
Comprehensive coverage of Central Government and all State-Specific agricultural welfare schemes.
Strictly limited to farmers' services and agricultural welfare.
"""

import os
import json
import sys
from typing import List, Dict, Any, Optional
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Multilingual keywords and aliases across Central and State agricultural schemes
SCHEME_MULTILINGUAL_ALIASES = {
    # Central Schemes
    "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)": [
        "પીએમ કિસાન", "પ્રધાનમંત્રી કિસાન સન્માન નિધિ યોજના", "पीएम किसान", "पीएम किसान सम्मान निधि",
        "नमो शेतकरी", "પીએમ કિસાન હપ્તો", "6000 financial assistance", "annual income support",
        "वाषिर्क 6000 सहायता", "કિસાન સહાય", "3 installments", "రైతు భరోసా", "ಕಿಸಾನ್ ಸಮ್ಮಾನ್"
    ],
    "Pradhan Mantri Fasal Bima Yojana (PMFBY)": [
        "પાક વીમો", "પ્રધાનમંત્રી ફસલ બીમા યોજના", "ફસલ બીમા", "फसल बीमा", "पीक विमा",
        "crop insurance", "drought flood natural calamities", "unseasonal rain",
        "કમોસમી વરસાદ", "દુષ્કાળ", "પાક નુકસાન વળતર", "नुकसान मुआवजा", "फसल नुकसान भरपाई", "పంట బీమా"
    ],
    "Kisan Credit Card (KCC)": [
        "કિસાન ક્રેડિટ કાર્ડ", "કિસાન લોન", "किसान क्रेडिट कार्ड", "केसीसी", "किसान कर्ज",
        "crop loan", "agricultural credit", "low interest farming loan", "short term credit",
        "seeds and fertilizers loan", "4 percent interest loan", "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್", "കിസാൻ ക്രെഡിറ്റ് കാർഡ്"
    ],
    "Soil Health Card Scheme": [
        "સોઈલ હેલ્થ કાર્ડ", "જમીન આરોગ્ય કાર્ડ", "मृदा स्वास्थ्य कार्ड", "माती आरोग्य पत्रिका",
        "soil testing laboratory", "nutrient deficiency", "fertilizer recommendations", "NPK dosage",
        "જમીન ચકાસણી", "માટી પરીક્ષણ", "खाद की सही मात्रा", "భూసార పరీక్ష"
    ],
    "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)": [
        "પ્રધાનમંત્રી કૃષિ સિંચાઈ યોજના", "ટપક સિંચાઈ", "ફુવારા પદ્ધતિ", "प्रधानमंत्री कृषि सिंचाई योजना",
        "micro irrigation subsidy", "drip irrigation", "sprinkler system", "per drop more crop",
        "ડ્રીપ ઇરીગેશન", "सूक्ष्म सिंचाई", "ठिबक सिंचन", "తుంపర సేద్యం"
    ],
    "Paramparagat Krishi Vikas Yojana (PKVY)": [
        "પરંપરાગત કૃષિ વિકાસ યોજના", "પ્રાકૃતિક ખેતી", "સજીવ ખેતી", "जैविक खेती", "सेंद्रिय शेती",
        "organic farming cluster", "50000 financial assistance", "natural farming", "bio-fertilizers",
        "દેશી ખાતર", "जीवामृत", "प्राकृतिक खेती"
    ],
    "National Agriculture Market (e-NAM)": [
        "ઈ-નામ", "રાષ્ટ્રીય કૃષિ બજાર", "ઇ-નામ પોર્ટલ", "राष्ट्रीय कृषि बाजार", "ई-नाम",
        "e-nam mandi", "online agricultural trading", "apmc mandi prices", "fair price crop sale",
        "મંડી ભાવ", "ऑनलाइन मंडी भाव", "थेट बाजार भाव"
    ],
    "Agricultural Marketing Infrastructure (AMI) / Gramin Bhandaran Yojana": [
        "ગ્રામીણ ભંડારણ યોજના", "કૃષિ માર્કેટિંગ ઇન્ફ્રાસ્ટ્રક્ચર", "ग्रामीण भंडारण योजना", "कृषि गोदाम",
        "rural godown subsidy", "warehouse subsidy", "cold storage infrastructure", "post-harvest storage",
        "ગોડાઉન સહાય", "अनाज गोदाम सब्सिडी", "धान्य साठवणूक गोदाम"
    ],
    "Livestock Insurance Scheme": [
        "પશુ વીમો", "પશુધન વીમા યોજના", "ગાય ભેંસ વીમો", "पशु बीमा योजना", "जनावर विमा",
        "milch cattle insurance", "dairy animal insurance", "cow buffalo death compensation",
        "દૂધાળા પશુ વીમો", "पशुधन सुरक्षा"
    ],
    "Dairy Entrepreneurship Development Scheme (DEDS)": [
        "ડેરી ઉદ્યોગ સાહસિકતા યોજના", "ડેરી ફાર્મ સહાય", "डेयरी उद्यमिता विकास योजना", "दुग्ध व्यवसाय",
        "dairy farm subsidy", "nabard dairy loan", "milk chiller setup", "cattle purchase loan",
        "દૂધાળી ગાય ભેંસ ડેરી લોન", "डेयरी फार्म सब्सिडी"
    ],
    "PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)": [
        "પીએમ કુસુમ યોજના", "સોલાર પંપ યોજના", "સૂર્ય ઉર્જા ખેતી", "पीएम कुसुम", "सौर कृषि पंप योजना",
        "solar agriculture pump", "60 percent solar pump subsidy", "off-grid solar water pump",
        "ખેતરમાં સોલાર પંપ", "सौर ऊर्जा पंप", "सौर कृषी पंप"
    ],
    "Rashtriya Krishi Vikas Yojana (RKVY)": [
        "રાષ્ટ્રીય કૃષિ વિકાસ યોજના", "આરકેવીવાય", "राष्ट्रीय कृषि विकास योजना",
        "agri infrastructure grant", "custom hiring centers", "post harvest farm equipment",
        "ખેતી વિકાસ અનુદાન", "कृषि विकास योजना"
    ],
    "Agriculture Infrastructure Fund (AIF)": [
        "કૃષિ ઇન્ફ્રાસ્ટ્રક્ચર ફંડ", "એઆઈએફ", "कृषि अवसंरचना कोष",
        "post-harvest management loan", "3 percent interest subvention", "cold chain warehouse",
        "પ્રોસેસિંગ યુનિટ લોન", "सस्ता कृषि बुनियादी ढांचा ऋण"
    ],
    "Sub-Mission on Agricultural Mechanization (SMAM)": [
        "કૃષિ યાંત્રીકીકરણ યોજના", "ખેતી ઓજારો સહાય", "સ્મામ", "कृषि यंत्रीकरण उप-मिशन",
        "farm machinery subsidy", "tractor implement subsidy", "custom hiring center grant",
        "રોટાવેટર થ્રેશર સબસિડી", "कृषि उपकरण अनुदान"
    ],
    "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)": [
        "પીએમ કિસાન માનધન યોજના", "ખેડૂત પેન્શન યોજના", "વૃદ્ધાવસ્થા પેન્શન", "किसान मानधन योजना", "किसान पेंशन",
        "small marginal farmer pension", "3000 monthly pension after 60 years", "voluntary pension",
        "માસિક 3000 પેન્શન", "वृद्धावस्था किसान पेंशन"
    ],
    "Pradhan Mantri Matsya Sampada Yojana (PMMSY)": [
        "મત્સ્ય સંપદા યોજના", "માછીમારી યોજના", "પીએમએમએસવાય", "मत्स्य संपदा योजना", "मत्स्यपालन अनुदान",
        "fisheries aquaculture subsidy", "fish pond construction", "biofloc fish farming", "fingerling subsidy",
        "તળાવ માછલી ઉછેર", "मछली पालन सब्सिडी"
    ],
    "Mission for Integrated Development of Horticulture (MIDH)": [
        "બાગાયત વિકાસ મિશન", "પોલીહાઉસ સબસિડી", "ગ્રીનહાઉસ સહાય", "बागवानी मिशन", "पॉलीहाउस अनुदान",
        "polyhouse shade net subsidy", "cold room packhouse", "commercial vegetable fruit cultivation",
        "શાકભાજી ફળ બાગાયત", "हरितगृह शेडनेट सब्सिडी"
    ],
    "Kisan Drone Subsidy Scheme (SMAM)": [
        "કિસાન ડ્રોન સબસિડી", "ખેતી ડ્રોન યોજના", "किसान ड्रोन योजना", "कृषि ड्रोन सब्सिडी",
        "agricultural drone subsidy", "drone spraying nano urea pesticides", "50 to 100 percent drone grant",
        "ડ્રોન દવાનો છંટકાવ", "ड्रोन छिड़काव सब्सिडी"
    ],

    # Gujarat State Schemes
    "Mukhya Mantri Pak Sangrah Yojana": [
        "મુખ્યમંત્રી પાક સંગ્રહ યોજના", "ખેત ગોડાઉન સહાય", "मुख्यमंत्री पाक संग्रह योजना",
        "gujarat on-farm crop storage godown", "30000 75000 godown subsidy", "crop loss prevention"
    ],
    "i-Khedut Tractor Sahay Yojana": [
        "આઈ-ખેડૂત ટ્રેક્ટર સહાય", "ગુજરાત ટ્રેક્ટર સબસિડી", "ट्रैक्टर सहायता गुजरात",
        "ikhedut tractor subsidy 45000 60000", "new agricultural tractor purchase assistance"
    ],
    "Khedut Akasmat Vima Yojana": [
        "ખેડૂત અકસ્માત વીમા યોજના", "ગુજરાત ખેડૂત અકસ્માત સહાય", "किसान दुर्घटना बीमा गुजरात",
        "gujarat 2 lakh accidental death disability insurance", "khatedar khedut 7-12 insurance"
    ],
    "Sardar Patel Krushi Puraskar": [
        "સરદાર પટેલ કૃષિ પુરસ્કાર", "શ્રેષ્ઠ ખેડૂત એવોર્ડ", "सरदार पटेल कृषि पुरस्कार",
        "progressive farmer cash award gujarat", "agricultural excellence state award"
    ],
    "Suryashakti Kisan Yojana (SKY)": [
        "સૂર્યશક્તિ કિસાન યોજના", "સ્કાય યોજના", "सूर्यशक्ति किसान योजना",
        "grid connected solar feeder gujarat", "sell solar power to discom", "solar farm tube-well"
    ],
    "Gujarat Mukhya Mantri Kisan Sahay Yojana (MMKSY)": [
        "મુખ્યમંત્રી કિસાન સહાય યોજના", "અતિવૃષ્ટિ અનાવૃષ્ટિ સહાય", "मुख्यमंत्री किसान सहाय योजना",
        "gujarat zero premium crop disaster compensation", "20000 25000 per hectare calamity relief"
    ],
    "Mukhya Mantri Pashupalan Khadak Nidhi": [
        "મુખ્યમંત્રી પશુપાલન ખડક નિધિ", "પશુ આહાર ઘાસચારો સહાય", "पशुपालन खड़क निधि",
        "cattle feed fodder subsidy gujarat", "chaff cutter machine assistance"
    ],
    "Gujarat GGRC Micro Irrigation Scheme (Drip & Sprinkler)": [
        "જીજીઆરસી ટપક સિંચાઈ", "ગુજરાત ગ્રીન રિવોલ્યુશન", "जीजीआरसी ड्रिप सिंचाई",
        "ggrc drip sprinkler subsidy 70 to 85 percent", "micro irrigation gujarat farmers"
    ],
    "Gujarat Desi Gai Sahay Yojana (Gau Samvardhan)": [
        "દેશી ગાય નિભાવ સહાય", "ગીર કાંકરેજ ગાય સહાય", "देशी गाय पोषण सहायता",
        "900 rupees per month indigenous cow maintenance", "natural farming cow rearing assistance"
    ],

    # Maharashtra State Schemes
    "Namo Shetkari Mahasanman Nidhi Yojana": [
        "नमो शेतकरी योजना", "नमो शेतकरी महासन्मान निधी", "महाराष्ट्र शेतकरी ६०००",
        "namo shetkari maharashtra 6000 topup", "pm kisan matching state grant maharashtra"
    ],
    "Magel Tyala Shet Tale Scheme (Farm Pond on Demand)": [
        "मागेल त्याला शेततळे", "शेततळे अनुदान", "महाराष्ट्र शेततळे योजना",
        "farm pond on demand maharashtra", "50000 75000 shet tale grant"
    ],
    "Gopinath Munde Shetkari Apghat Vima Yojana": [
        "गोपीनाथ मुंडे शेतकरी अपघात विमा", "महाराष्ट्र शेतकरी विमा २ लाख",
        "gopinath munde farmer accidental insurance 2 lakh", "maharashtra 7-12 accident relief"
    ],
    "MahaDBT Krishi Yantrikikaran Scheme": [
        "महाडीबीटी कृषी यांत्रिकीकरण", "महाराष्ट्र ट्रॅक्टर औजारे अनुदान",
        "mahadbt tractor farm machinery subsidy", "rotavator power tiller subsidy maharashtra"
    ],
    "Dr. Punjabrao Deshmukh Jaivik Kheti Mission": [
        "डॉ. पंजाबराव देशमुख जैविक शेती मिशन", "सेंद्रिय शेती अनुदान महाराष्ट्र",
        "organic cluster subsidy maharashtra", "natural farming inputs 30000 per hectare"
    ],

    # Punjab State Schemes
    "Punjab Crop Residue Management (CRM) Subsidy": [
        "ਪੰਜਾਬ ਪਰਾਲੀ ਸਬਸਿਡੀ", "ਹੈਪੀ ਸੀਡਰ ਸਬਸਿਡੀ", "पंजाब पराली प्रबंधन सब्सिडी",
        "punjab crm stubble management subsidy", "super sms happy seeder mulcher 50 to 80 percent"
    ],
    "Paani Bachao, Paise Kamao Scheme": [
        "ਪਾਣੀ ਬਚਾਓ ਪੈਸੇ ਕਮਾਓ", "ਪੰਜਾਬ ਟਿਊਬਵੈਲ ਬਿਜਲੀ ਸਕੀਮ", "पानी बचाओ पैसे कमाओ",
        "punjab groundwater electricity saving cash incentive", "4 rupees per unit cash reward"
    ],
    "Punjab Underground Pipeline (UGPL) & Solar Pump Subsidy": [
        "ਪੰਜਾਬ ਅੰਡਰਗਰਾਊਂਡ ਪਾਈਪਲਾਈਨ", "ਸੋਲਰ ਪੰਪ ਪੰਜਾਬ", "भूमिगत पाइपलाइन सब्सिडी पंजाब",
        "punjab ugpl pipeline subsidy 50 to 90 percent", "water conservation canal tubewell"
    ],

    # Haryana State Schemes
    "Haryana Bhavantar Bharpayee Yojana (BBY)": [
        "भावांतर भरपाई योजना हरियाणा", "सब्जी फल एमएसपी सुरक्षा",
        "haryana bby price deficit compensation", "21 horticulture vegetable price security"
    ],
    "Mera Pani - Meri Virasat Scheme": [
        "मेरा पानी मेरी विरासत", "धान की जगह मक्का दाल सब्सिडी",
        "haryana 7000 per acre crop diversification", "shift from paddy to maize pulses cotton"
    ],
    "Haryana Krishi Yantra Anudan Scheme": [
        "हरियाणा कृषि यंत्र अनुदान", "लेजर लैंड लेवलर सब्सिडी",
        "haryana farm machinery subsidy 40 to 50 percent", "custom hiring centers haryana"
    ],

    # Rajasthan State Schemes
    "Mukhyamantri Kisan Mitra Urja Yojana": [
        "मुख्यमंत्री किसान मित्र ऊर्जा योजना", "राजस्थान कृषि बिजली सब्सिडी",
        "rajasthan 1000 per month agricultural electricity bill rebate", "12000 per year power grant"
    ],
    "Rajasthan Tarbandi Yojana (Barbed Wire Farm Fencing)": [
        "राजस्थान तारबंदी योजना", "खेत तारबंदी सब्सिडी ४००००",
        "rajasthan farm fencing subsidy 40000", "protect crops from nilgai stray animals"
    ],
    "Rajasthan Farm Pond & Diggi Subsidy Scheme": [
        "राजस्थान डिग्गी फार्म पौंड योजना", "नहर क्षेत्र डिग्गी निर्माण अनुदान",
        "rajasthan farm pond diggi subsidy up to 3 lakh", "canal rainfed water storage"
    ],

    # Madhya Pradesh State Schemes
    "Mukhyamantri Kisan Kalyan Yojana": [
        "मुख्यमंत्री किसान कल्याण योजना", "मध्य प्रदेश ६००० किसान सम्मान",
        "mp kisan kalyan 6000 direct benefit", "total 12000 per year with pm kisan"
    ],
    "MP e-Krishi Yantra Anudan Yojana": [
        "एमपी ई-कृषि यंत्र अनुदान", "मध्य प्रदेश ट्रैक्टर कृषि यंत्र सब्सिडी",
        "mp dbt agriculture machinery subsidy 50 percent", "rotavator thresher seed drill"
    ],
    "MP Bhavantar Bhugtan Yojana": [
        "भावांतर भुगतान योजना मध्य प्रदेश", "सोयाबीन चना उड़द भाव अंतर",
        "mp bhavantar price deficit compensation", "direct transfer msp difference"
    ],

    # Uttar Pradesh State Schemes
    "UP Khet Talab Yojana (Farm Pond Subsidy)": [
        "यूपी खेत तालाब योजना", "उत्तर प्रदेश तालाब सब्सिडी ५२५००",
        "up khet talab 50 percent grant", "bundelkhand rain water harvesting farm pond"
    ],
    "UP Krishi Yantrikikaran Subsidy": [
        "यूपी कृषि यंत्रीकरण टोकन व्यवस्था", "उत्तर प्रदेश ट्रैक्टर कृषि यंत्र अनुदान",
        "up agriculture token booking machinery subsidy", "power tiller rotavator laser leveler"
    ],
    "UP Mukhyamantri Krishak Durghatna Kalyan Yojana": [
        "मुख्यमंत्री कृषक दुर्घटना कल्याण योजना यूपी", "उत्तर प्रदेश किसान दुर्घटना सहायता ५ लाख",
        "up farmer accidental death compensation 5 lakh", "disability assistance farm families"
    ],

    # Andhra Pradesh & Telangana Schemes
    "YSR Rythu Bharosa - PM KISAN": [
        "వైఎస్ఆర్ రైతు భరోసా", "రైతు భరోసా 13500", "ఆంధ్రప్రదేశ్ రైతు పథకం",
        "ysr rythu bharosa 13500 direct input assistance", "andhra pradesh tenant and owner farmers"
    ],
    "YSR Free Crop Insurance Scheme": [
        "ఉచిత పంటల బీమా", "వైఎస్ఆర్ ఉచిత పంట బీమా",
        "andhra pradesh 100 percent free crop insurance", "zero premium farmer coverage"
    ],
    "Rythu Bandhu / Rythu Bharosa (Telangana)": [
        "రైతు బంధు", "తెలంగాణ రైతు భరోసా 10000",
        "telangana rythu bandhu 10000 to 15000 per acre", "direct agricultural investment support"
    ],
    "Rythu Bima Scheme (Telangana)": [
        "రైతు బీమా", "తెలంగాణ రైతు బీమా 5 లక్షలు",
        "telangana rythu bima 5 lakh life insurance", "100 percent state funded farmer nominee grant"
    ],

    # Karnataka State Schemes
    "Krishi Bhagya Scheme": [
        "ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ", "ಕರ್ನಾಟಕ ಕೃಷಿ ಹೊಂಡ ಸಬ್ಸಿಡಿ",
        "karnataka krishi bhagya 80 to 90 percent subsidy", "farm pond polythene lining diesel pump"
    ],
    "Raitha Siri Scheme (Millet Cultivation Support)": [
        "ರೈತ ಸಿರಿ ಯೋಜನೆ", "ಸಿರಿ ಧಾನ್ಯ ಪ್ರೋತ್ಸಾಹ ಧನ 10000",
        "karnataka raitha siri 10000 per hectare millet subsidy", "ragi foxtail kodo millet incentive"
    ],
    "Ganga Kalyana Scheme": [
        "ಗಂಗಾ ಕಲ್ಯಾಣ ಯೋಜನೆ", "ಉಚಿತ ಕೊಳವೆ ಬಾವಿ ಸಬ್ಸಿಡಿ",
        "karnataka ganga kalyana free borewell drilling", "sc st obc small farmer irrigation energization"
    ],

    # Tamil Nadu State Schemes
    "Kalaignarin All Village Integrated Agriculture Development Programme (KAVIADP)": [
        "கலைஞரின் அனைத்து கிராம ஒருங்கிணைந்த வேளாண் வளர்ச்சி திட்டம்",
        "tamil nadu kaviadp village agriculture mission", "coconut sapling farm pond power tiller subsidy"
    ],
    "Tamil Nadu Solar Powered Pump Sets Scheme": [
        "தமிழ்நாடு சூரிய மின்சார பம்புசெட் திட்டம்", "70 சதவீத மானியம் சோலார் பம்ப்",
        "tamil nadu 70 percent solar pump subsidy", "5hp to 10hp solar agricultural water pump"
    ],

    # West Bengal State Schemes
    "Krishak Bandhu Scheme (West Bengal)": [
        "কৃষক বন্ধু প্রকল্প", "পশ্চিমবঙ্গ কৃষক বন্ধু ১০,০০০ টাকা",
        "west bengal krishak bandhu 10000 annual assistance", "2 lakh death benefit for farmers"
    ],
    "Bangla Shasya Bima (BSB)": [
        "বাংলা শস্য বীমা", "বিএসবি পশ্চিমবঙ্গ ফসল বীমা",
        "bangla shasya bima 100 percent state paid crop insurance", "zero premium paddy jute pulses"
    ],

    # Odisha State Schemes
    "KALIA Scheme (Krushak Assistance for Livelihood & Income)": [
        "କାଳିଆ ଯୋଜନା", "ଓଡ଼ିଶା କାଳିଆ ୧୦,୦୦୦ ଟଙ୍କା",
        "odisha kalia 10000 per year livelihood support", "small marginal and landless agriculture assistance"
    ],
    "BALARAM Scheme (Odisha)": [
        "ବଳରାମ ଯୋଜନା", "ଭୂମିହୀନ ଚାଷୀ ଋଣ",
        "odisha balaram collateral free crop loan", "joint liability groups landless sharecroppers"
    ],

    # Bihar State Schemes
    "Bihar Rajya Fasal Sahayata Yojana (BRFSY)": [
        "बिहार राज्य फसल सहायता योजना", "फसल क्षति मुआवजा बिहार",
        "bihar zero premium crop damage assistance", "7500 to 10000 per hectare compensation"
    ],
    "Bihar Krishi Yantra Subsidy Scheme (OFMAS)": [
        "बिहार कृषि यंत्र अनुदान", "ओफमास कृषि यंत्र सब्सिडी",
        "bihar ofmas farm machinery 40 to 80 percent subsidy", "power tiller reaper rotavator"
    ],

    # Assam & North East Schemes
    "Mukhya Mantri Krishi Sa-Sajuli Yojana (Assam)": [
        "মুখ্যমন্ত্ৰী কৃষি সা-সঁজুলি যোজনা", "অসম কৃষক ৫,০০০ টকা",
        "assam 5000 farm tool implement grant", "knapsack sprayer hand tools assistance"
    ],
    "CMSGUY Tractor Distribution Scheme (Assam)": [
        "চিএমএছজিইউৱাই ট্ৰেক্টৰ বিতৰণ", "অসম গাঁও ট্ৰেক্টৰ ৭০% ৰেহাই",
        "assam cmsguy 70 percent tractor package subsidy", "revenue village farmer group tractor"
    ],

    # Kerala State Schemes
    "Subhiksha Keralam Integrated Agriculture Scheme": [
        "സുഭിക്ഷ കേരളം പദ്ധതി", "തരിശുഭൂമി കൃഷി സഹായം",
        "kerala subhiksha keralam fallow land cultivation", "vegetable farming polyhouse subsidy"
    ],
    "Kerala Royalty Scheme for Non-Fallow Paddy Land Cultivators": [
        "നെൽവയൽ റോയൽറ്റി പദ്ധതി", "ഹെക്ടറിന് 3000 രൂപ റോയൽറ്റി",
        "kerala 3000 per hectare paddy wetland royalty", "non fallow paddy conservation reward"
    ],

    # Chhattisgarh, Jharkhand, Himachal, Uttarakhand
    "Chhattisgarh Rajiv Gandhi Kisan Nyay Yojana": [
        "राजीव गांधी किसान न्याय योजना", "छत्तीसगढ़ धान इनपुट सब्सिडी ९०००",
        "chhattisgarh 9000 per acre paddy input subsidy", "crop diversification incentive"
    ],
    "Jharkhand Krishi Rin Mafi Yojana": [
        "झारखंड कृषि ऋण माफी योजना", "५०,००० कर्ज माफी झारखंड",
        "jharkhand 50000 crop loan waiver", "kcc debt relief small marginal farmers"
    ],
    "Himachal Pradesh Prakritik Kheti Khushhal Kisan Yojana": [
        "प्राकृतिक खेती खुशहाल किसान योजना हिमाचल", "सुभाष पालेकर प्राकृतिक खेती",
        "himachal pradesh 100 percent natural farming grant", "desi cow jeevamrit drum subsidy"
    ],
    "Uttarakhand Krishi Polyhouse & Solar Fencing Subsidy": [
        "उत्तराखंड पॉलीहाउस सौर बाड़ सब्सिडी", "पर्वतीय सब्जी संरक्षित खेती",
        "uttarakhand 80 percent polyhouse solar fencing subsidy", "hill vegetable off-season cultivation"
    ]
}


def build_scheme_full_text(scheme: Dict[str, Any], scheme_id: int) -> str:
    """
    Synthesizes a rich, authoritative, and farmer-oriented full text for a scheme,
    including eligibility criteria, benefits, keywords, state documents, and application channels.
    """
    name = scheme.get("scheme_name", "").strip()
    department = scheme.get("department", "Government of India / State Agriculture Dept").strip()
    description = scheme.get("description", "").strip()
    benefit = scheme.get("benefit", "").strip()
    raw_eligibility = scheme.get("raw_eligibility_text", "").strip()
    link = scheme.get("application_link", "Official government portal").strip()
    
    rules = scheme.get("eligibility_rules", {})
    state = rules.get("state", "All India")
    age_min = rules.get("age_min")
    age_max = rules.get("age_max")
    land_max = rules.get("land_size_max")
    income_max = rules.get("income_max")
    category = rules.get("category", "Any")
    occupation = rules.get("occupation", "Farmer")
    gender = rules.get("gender", "Any")
    other_conditions = rules.get("other_conditions", "")

    # Format structured eligibility summary
    age_str = f"{age_min} to {age_max} years" if (age_min and age_max) else (f"Min {age_min} years" if age_min else (f"Max {age_max} years" if age_max else "No age restriction"))
    land_str = f"Up to {land_max} hectares" if land_max else "No maximum land size limit (open to all eligible farmers)"
    income_str = f"Up to Rs {income_max:,.0f} per year" if income_max else "No specific income ceiling"

    # Multilingual search anchors
    aliases = SCHEME_MULTILINGUAL_ALIASES.get(name, [])
    alias_str = " | ".join(aliases) if aliases else name

    # State-specific revenue records & documentation guidance
    st_lower = state.lower()
    if "gujarat" in st_lower:
        land_doc = "1. Gujarat 7/12 & 8-A land revenue extract (જમીન નકલ / સાત બાર અને આઠ અ)."
        portal_guidance = f"Online Portal: i-Khedut Portal (https://ikhedut.gujarat.gov.in/) or {link}"
    elif "maharashtra" in st_lower:
        land_doc = "1. Maharashtra 7/12 & 8-A land revenue record (सातबारा आणि आठ-अ उतारा)."
        portal_guidance = f"Online Portal: MahaDBT Farmer Portal (https://mahadbt.maharashtra.gov.in/) or {link}"
    elif "punjab" in st_lower or "haryana" in st_lower:
        land_doc = "1. Jamabandi / Fard / Khasra Girdawari land title document."
        portal_guidance = f"Online Portal: State Agriculture Portal / Meri Fasal Mera Byora or {link}"
    elif "rajasthan" in st_lower or "madhya pradesh" in st_lower or "uttar pradesh" in st_lower:
        land_doc = "1. Khasra-Khatauni / B-1 revenue record / Land Possession Certificate (LPC)."
        portal_guidance = f"Online Portal: State Farmer DBT Portal (SAARA/RajKisan/UPAgri) or {link}"
    elif "andhra" in st_lower or "telangana" in st_lower:
        land_doc = "1. Digital Pattadar Passbook / 1-B Namuna / CCRC Tenant Card."
        portal_guidance = f"Online Portal: State Rythu Portal / Dharani or {link}"
    elif "karnataka" in st_lower:
        land_doc = "1. Pahani / RTC (Record of Rights, Tenancy and Crops) / FRUITS ID."
        portal_guidance = f"Online Portal: FRUITS Karnataka (https://fruits.karnataka.gov.in/) or {link}"
    elif "tamil nadu" in st_lower:
        land_doc = "1. Patta / Chitta revenue records / Uzhavar Sandhai ID."
        portal_guidance = f"Online Portal: TNAgrisnet Portal (https://www.tnagrisnet.tn.gov.in/) or {link}"
    elif "west bengal" in st_lower or "odisha" in st_lower or "bihar" in st_lower or "assam" in st_lower:
        land_doc = "1. Record of Rights (RoR) / Khatiyan / Jamabandi / Self-declaration."
        portal_guidance = f"Online Portal: State Agriculture DBT Portal (Krishak Bandhu / KALIA / DBT Bihar) or {link}"
    elif "kerala" in st_lower:
        land_doc = "1. Land Tax Receipt / Thandaper / Krishi Bhavan certificate."
        portal_guidance = f"Online Portal: Kerala AIMS Portal (https://aims.kerala.gov.in/) or {link}"
    else:
        land_doc = "1. Valid Agricultural Land Ownership Title / Khasra-Khatauni / RoR / 7-12 record."
        portal_guidance = f"Official Portal: {link}"

    docs_required = (
        f"{land_doc}\n"
        "2. Aadhaar Card of the applicant farmer (Identity & Address proof).\n"
        "3. Active Bank Account Passbook with IFSC code (Aadhaar linked for DBT).\n"
        "4. Active Mobile Number registered with Aadhaar (for OTP verification).\n"
        "5. Social Category Certificate (for SC/ST/OBC priority subsidies)."
    )

    how_to_apply = (
        f"{portal_guidance}\n"
        "Offline Assistance: Gram Panchayat Village Computer Center (VCE/CSC), "
        "nearest Taluka/Block Agriculture Extension Officer, or Krishi Vigyan Kendra (KVK).\n"
        "National Kisan Helpline: 1800-180-1551 (Toll-Free, 22 languages)."
    )

    text_parts = [
        f"SCHEME NAME: {name}",
        f"SCHEME ID: {scheme_id}",
        f"MINISTRY / DEPARTMENT: {department}",
        f"APPLICABLE STATE / REGION: {state}",
        f"SEARCH KEYWORDS & MULTILINGUAL ALIASES: {alias_str}",
        "",
        "OVERVIEW & OBJECTIVE:",
        description,
        "",
        "BENEFITS & FINANCIAL ASSISTANCE:",
        benefit,
        "",
        "ELIGIBILITY CRITERIA & RULES:",
        f"- Target Beneficiary Occupation: {occupation}",
        f"- Target State/Region: {state}",
        f"- Age Eligibility: {age_str}",
        f"- Land Holding Requirement: {land_str}",
        f"- Income Ceiling: {income_str}",
        f"- Social Category: {category}",
        f"- Gender Eligibility: {gender}",
        f"- Specific Exclusions & Conditions: {other_conditions}" if other_conditions else "",
        f"- Detailed Eligibility Description: {raw_eligibility}",
        "",
        "DOCUMENTS REQUIRED FOR APPLICATION:",
        docs_required,
        "",
        "HOW TO APPLY & ASSISTANCE CHANNELS:",
        how_to_apply,
        f"Official Application URL: {link}"
    ]

    return "\n".join(p for p in text_parts if p is not None)


def load_raw_and_structured_schemes(structured_dir: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Loads all structured scheme JSON files from backend/data/structured or data/structured.
    """
    if structured_dir is None:
        candidate_backend = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "structured"))
        candidate_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "structured"))
        if os.path.exists(candidate_backend):
            structured_dir = candidate_backend
        elif os.path.exists(candidate_root):
            structured_dir = candidate_root
        else:
            structured_dir = "data/structured"

    if not os.path.exists(structured_dir):
        raise FileNotFoundError(f"Structured schemes directory not found at: {structured_dir}")

    scheme_files = sorted(
        [f for f in os.listdir(structured_dir) if f.startswith("scheme_") and f.endswith(".json")],
        key=lambda x: int(x.replace("scheme_", "").replace(".json", ""))
    )

    schemes = []
    for f in scheme_files:
        path = os.path.join(structured_dir, f)
        with open(path, "r", encoding="utf-8") as fp:
            data = json.load(fp)
            schemes.append(data)

    return schemes


def create_scheme_chunks(
    schemes: List[Dict[str, Any]],
    chunk_size_tokens: int = 500,
    chunk_overlap_tokens: int = 50
) -> List[Document]:
    """
    Creates token-aware chunks from synthesized scheme full texts.
    ~1 token ≈ 4 characters for Latin, 1-2 chars for Indic.
    Target ~500 tokens ≈ 1800 characters with 180 character overlap.
    """
    char_chunk_size = chunk_size_tokens * 4
    char_overlap = chunk_overlap_tokens * 4

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=char_chunk_size,
        chunk_overlap=char_overlap,
        separators=["\n\n", "\n", ". ", "। ", " "]
    )

    all_docs = []

    for idx, s in enumerate(schemes, start=1):
        scheme_id = s.get("id", idx)
        full_text = build_scheme_full_text(s, scheme_id)
        name = s.get("scheme_name", "")
        department = s.get("department", "")
        rules = s.get("eligibility_rules", {})
        state = rules.get("state", "All India")
        category = rules.get("category", "Any")
        occupation = rules.get("occupation", "Farmer")
        link = s.get("application_link", "")

        chunks = text_splitter.split_text(full_text)

        for chunk_idx, chunk_text in enumerate(chunks, start=1):
            metadata = {
                "scheme_id": scheme_id,
                "scheme_name": name,
                "department": department,
                "state": state,
                "category": category,
                "occupation": occupation,
                "application_link": link,
                "chunk_index": chunk_idx,
                "total_chunks": len(chunks)
            }
            all_docs.append(Document(page_content=chunk_text, metadata=metadata))

    return all_docs
