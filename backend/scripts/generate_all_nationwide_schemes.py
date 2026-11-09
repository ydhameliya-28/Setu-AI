"""
scripts/generate_all_nationwide_schemes.py
Generates 70 comprehensive, verified agricultural & farmer welfare government schemes
across Central Government (All India) and all major states of India.
Strictly limited to farmers' services and agricultural welfare:
- Crops, Seeds & Fertilizers
- Farm Mechanization, Tractors & Implements
- Drip & Micro Irrigation, Farm Ponds
- Solar Pumps & Farm Electricity
- Livestock, Cattle Rearing & Dairy
- Crop Insurance & Calamity Loss Relief
- Farmer Direct Income Support & Pensions
"""

import os
import json

SCHEMES = [
    # =========================================================================
    # 1. CENTRAL GOVERNMENT SCHEMES (ALL INDIA - STRICTLY FARMER WELFARE)
    # =========================================================================
    {
        "id": 1,
        "scheme_name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Central sector scheme providing assured income support to all landholding farmer families across India to supplement agricultural input procurement and household needs.",
        "benefit": "Direct financial transfer of Rs 6,000 per year paid in three equal four-monthly installments of Rs 2,000 directly into Aadhaar-seeded bank accounts.",
        "raw_eligibility_text": "All landholding farmer families having cultivable agricultural land title in their names. Exclusions apply to institutional landholders, constitutional post holders, serving/retired government employees, and income tax payees.",
        "application_link": "https://pmkisan.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold cultivable land. Excludes institutional land holders, ministers, and income tax payees."
        }
    },
    {
        "id": 2,
        "scheme_name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Comprehensive yield-based and weather-based crop insurance scheme protecting farmers against unforeseen crop losses caused by droughts, floods, hailstorms, pests, and unseasonal weather.",
        "benefit": "Comprehensive financial insurance coverage with ultra-low premium rates: 2% for Kharif crops, 1.5% for Rabi crops, and 5% for annual commercial/horticultural crops. Balance premium paid 100% by government.",
        "raw_eligibility_text": "All farmers growing notified crops in notified areas including owner farmers, tenant farmers, and sharecroppers with insurable interest in the cultivated crop.",
        "application_link": "https://pmfby.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Available to all farmers cultivating notified foodgrains, oilseeds, or horticultural crops."
        }
    },
    {
        "id": 3,
        "scheme_name": "Kisan Credit Card (KCC)",
        "department": "Department of Financial Services",
        "description": "Institutional credit delivery mechanism ensuring timely, adequate, and simplified short-term credit for crop cultivation, post-harvest expenses, farm asset maintenance, and dairy/fisheries activities.",
        "benefit": "Revolving agricultural credit line up to Rs 3,00,000 at a concessional interest rate of 4% per annum (after 2% interest subvention and 3% prompt repayment incentive). Collateral-free limit up to Rs 1,60,000.",
        "raw_eligibility_text": "Owner cultivators, tenant farmers, oral lessees, sharecroppers, Self Help Groups (SHGs), and Joint Liability Groups (JLGs) of farmers, dairy farmers, and fishers.",
        "application_link": "https://myscheme.gov.in/schemes/kcc",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 75,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Open to owner farmers, tenant cultivators, and allied livestock/dairy farmers."
        }
    },
    {
        "id": 4,
        "scheme_name": "Soil Health Card Scheme",
        "department": "Department of Agriculture, Cooperation & Farmers Welfare",
        "description": "National farm soil testing mission issuing periodic soil health status reports containing ratings on 12 physical, chemical, and biological soil parameters.",
        "benefit": "Free customized soil health cards with precise recommendations on optimal fertilizer dosage, micro-nutrients (Zinc, Boron, Iron), organic manure, and soil amendments to maximize crop yields.",
        "raw_eligibility_text": "All farmers holding cultivable agricultural land across all states and Union Territories of India.",
        "application_link": "https://soilhealth.dac.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Applicable for all landholding farmers across India."
        }
    },
    {
        "id": 5,
        "scheme_name": "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY - Per Drop More Crop)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "National micro-irrigation mission promoting water-use efficiency at farm level through modern precision drip and sprinkler irrigation technologies.",
        "benefit": "Capital subsidy of 55% for small and marginal farmers (up to 2 hectares) and 45% for other large farmers on installation of certified drip and sprinkler irrigation sets.",
        "raw_eligibility_text": "All farmers owning cultivable agricultural land with an assured water source (borewell, open well, farm pond, or canal outlet).",
        "application_link": "https://pmksy.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Requires cultivable land with an available irrigation water source."
        }
    },
    {
        "id": 6,
        "scheme_name": "Paramparagat Krishi Vikas Yojana (PKVY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Sub-mission on organic and natural farming under NMSA promoting chemical-free sustainable agriculture, bio-fertilizers, organic seed production, and Participatory Guarantee System (PGS) certification.",
        "benefit": "Financial assistance of Rs 50,000 per hectare over 3 years, of which Rs 31,000 is directly provided as incentive for organic inputs, vermicompost, and bio-pesticides.",
        "raw_eligibility_text": "Farmers forming organic farming clusters of 20 or more hectares or individual farmers willing to adopt chemical-free traditional natural farming.",
        "application_link": "https://pgsindia-ncof.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": 2.0,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Willing to adopt organic practices and cluster-based certification."
        }
    },
    {
        "id": 7,
        "scheme_name": "National Agriculture Market (e-NAM)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Pan-India electronic trading portal networking regulated APMC mandis to create a unified national digital marketplace for agricultural commodities.",
        "benefit": "Transparent digital price discovery, online bidding, assaying quality certification, and direct online bank payments without middleman commission deductions.",
        "raw_eligibility_text": "All agricultural commodity producers, farmers, traders, and farmer producer organizations (FPOs) registered in regulated APMC mandis.",
        "application_link": "https://enam.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Requires APMC mandi registration or farmer identity card."
        }
    },
    {
        "id": 8,
        "scheme_name": "Agricultural Marketing Infrastructure (AMI) / Gramin Bhandaran Yojana",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Capital investment subsidy scheme for creating scientific agricultural storage, rural godowns, and marketing infrastructure to prevent distress sales by farmers.",
        "benefit": "Back-ended capital investment subsidy of 25% (up to Rs 50 lakh) for general farmers, and 33.33% (up to Rs 83.33 lakh) for SC/ST, women, and hilly state farmers.",
        "raw_eligibility_text": "Individual farmers, groups of farmers, registered FPOs, agricultural cooperatives, and rural entrepreneurs.",
        "application_link": "https://dmi.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must possess clear land title for rural godown or warehouse construction."
        }
    },
    {
        "id": 9,
        "scheme_name": "Livestock Insurance Scheme",
        "department": "Department of Animal Husbandry & Dairying",
        "description": "Centrally sponsored livestock safety net providing insurance protection to farmers and cattle rearers against loss of animals due to death, disease, and natural accidents.",
        "benefit": "Government subsidizes up to 50% of the insurance premium for General category and up to 70% for BPL, SC, and ST farmers for up to 5 milch cattle or 50 sheep/goats.",
        "raw_eligibility_text": "All farmers, dairy owners, and cattle rearers owning indigenous, crossbred, or exotic cattle, buffaloes, goats, or camels.",
        "application_link": "https://dahd.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Cattle Rearer",
            "gender": "Any",
            "other_conditions": "Animals must be microchipped or ear-tagged by veterinary officer."
        }
    },
    {
        "id": 10,
        "scheme_name": "Dairy Entrepreneurship Development Scheme (DEDS)",
        "department": "Department of Animal Husbandry & Dairying",
        "description": "Back-ended capital subsidy scheme channeled through NABARD to encourage modern small dairy farms, milk processing, and calf rearing units.",
        "benefit": "Capital subsidy of 25% of project outlay (up to Rs 1.75 lakh for a 10-animal dairy unit) for general category and 33.33% (up to Rs 2.33 lakh) for SC/ST beneficiaries.",
        "raw_eligibility_text": "Farmers, individual dairy entrepreneurs, agricultural labourers, women self-help groups, and dairy cooperative societies.",
        "application_link": "https://www.nabard.org/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 65,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Cattle Rearer",
            "gender": "Any",
            "other_conditions": "Requires bankable project appraisal from commercial or cooperative bank."
        }
    },
    {
        "id": 11,
        "scheme_name": "PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
        "department": "Ministry of New and Renewable Energy",
        "description": "Flagship scheme providing energy and water security to farmers through standalone solar agricultural pumps and solarization of existing grid-connected agricultural pumps.",
        "benefit": "60% total government capital subsidy (30% Central + 30% State), 30% bank loan, leaving only 10% farmer contribution for 3HP to 10HP solar water pumping systems.",
        "raw_eligibility_text": "Individual farmers, water user associations, and farmer producer groups having cultivable land and requiring irrigation pumping solutions.",
        "application_link": "https://pmkusum.mnre.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must own cultivable agricultural land and verifiable water source."
        }
    },
    {
        "id": 12,
        "scheme_name": "Rashtriya Krishi Vikas Yojana (RKVY - RAFTAAR)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Holistic agricultural infrastructure and agribusiness development mission empowering states to implement farmer-centric crop and mechanization projects.",
        "benefit": "Direct grants for setting up agri-startups, custom hiring centers, post-harvest farm equipment, seed processing units, and farmer training centers.",
        "raw_eligibility_text": "Farmers, agricultural youth, women farmer groups, and Farmer Producer Organizations (FPOs).",
        "application_link": "https://rkvy.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Available through state agriculture department district action plans."
        }
    },
    {
        "id": 13,
        "scheme_name": "Agriculture Infrastructure Fund (AIF)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Medium-to-long term debt financing facility for investment in viable projects for post-harvest management infrastructure and community farming assets.",
        "benefit": "3% annual interest subvention on bank loans up to Rs 2 Crore for a maximum tenure of 7 years, along with Credit Guarantee coverage under CGTMSE.",
        "raw_eligibility_text": "Farmers, Primary Agricultural Credit Societies (PACS), FPOs, Agri-entrepreneurs, and Self Help Groups.",
        "application_link": "https://agriinfra.dac.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "For viable post-harvest farm gate and community agriculture infrastructure."
        }
    },
    {
        "id": 14,
        "scheme_name": "Sub-Mission on Agricultural Mechanization (SMAM)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "National farm machinery mission increasing the reach of farm mechanization to small and marginal farmers and regions where power availability is low.",
        "benefit": "40% to 50% capital subsidy on purchase of tractors, power tillers, rotavators, laser land levelers, multi-crop threshers, and combine harvesters.",
        "raw_eligibility_text": "All farmers with priority given to small and marginal farmers, SC, ST, and women farmers holding valid land records.",
        "application_link": "https://agrimachinery.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Applicant must have valid agricultural land records and driving license where required."
        }
    },
    {
        "id": 15,
        "scheme_name": "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Voluntary and contributory old-age pension social security scheme specifically curated for small and marginal landholding farmers of India.",
        "benefit": "Guaranteed minimum monthly pension of Rs 3,000 on reaching the age of 60 years. 50% contribution paid by farmer (Rs 55 to Rs 200/mo) and matching 50% by Central Government.",
        "raw_eligibility_text": "Small and marginal farmers owning cultivable land up to 2 hectares (5 acres) between the ages of 18 and 40 years.",
        "application_link": "https://maandhan.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 40,
            "land_size_max": 2.0,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Landholding must not exceed 2.0 hectares. Excludes institutional employees and taxpayers."
        }
    },
    {
        "id": 16,
        "scheme_name": "Pradhan Mantri Matsya Sampada Yojana (PMMSY)",
        "department": "Department of Fisheries, Ministry of Fisheries, Animal Husbandry & Dairying",
        "description": "Pioneering scheme dedicated to aquaculture and fish farmers to expand freshwater fish farming, shrimp farming, biofloc units, and fingerling distribution.",
        "benefit": "Capital subsidy of 40% for General category and 60% for SC/ST and Women farmers for constructing farm ponds, biofloc systems, recirculating aquaculture (RAS), and feed mills.",
        "raw_eligibility_text": "Fishers, fish farmers, fish workers, traditional aquaculture operators, and agricultural farmers with farm ponds or aquaculture land title.",
        "application_link": "https://pmmsy.dof.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer & Cattle Rearer",
            "gender": "Any",
            "other_conditions": "Must possess land suitable for aquaculture pond or tank installation."
        }
    },
    {
        "id": 17,
        "scheme_name": "Mission for Integrated Development of Horticulture (MIDH)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Comprehensive development mission for horticulture farmers cultivating fruits, vegetables, spices, mushrooms, flowers, medicinal plants, and plantation crops.",
        "benefit": "40% to 50% capital subsidy for erecting greenhouse polyhouses, shade net structures, pack houses, cold storage units, and high-density fruit orchards.",
        "raw_eligibility_text": "Farmers cultivating fruits, vegetables, flowers, or spices holding certified agricultural land.",
        "application_link": "https://midh.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Applicable for commercial and individual horticultural crop producers."
        }
    },
    {
        "id": 18,
        "scheme_name": "Kisan Drone Subsidy Scheme (SMAM)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "National technology initiative providing financial grants for the acquisition and custom hiring of agricultural drones for precision spraying of nano-urea, pesticides, and crop monitoring.",
        "benefit": "Up to 100% subsidy (up to Rs 10 lakh) for ICAR/KVKs, 75% for FPOs, and 50% subsidy (up to Rs 5 lakh) for SC/ST, small, marginal, and women farmers purchasing Kisan Drones.",
        "raw_eligibility_text": "Individual farmers, Farmer Producer Organizations (FPOs), custom hiring centers, and agricultural graduates holding valid farmland records.",
        "application_link": "https://agrimachinery.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "All India",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Drone pilot training certification required before operation."
        }
    },

    # =========================================================================
    # 2. GUJARAT STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 19,
        "scheme_name": "Mukhya Mantri Pak Sangrah Yojana",
        "department": "Department of Agriculture, Government of Gujarat",
        "description": "Gujarat state initiative assisting farmers in constructing on-farm scientific crop storage structures (godowns) to prevent post-harvest spoilage and avoid distress selling.",
        "benefit": "Financial assistance of Rs 30,000 for constructing on-farm godowns (extended up to Rs 75,000 in recent state budgets for multi-crop storage).",
        "raw_eligibility_text": "Farmers owning cultivable land in Gujarat holding valid 7/12 and 8-A land records. Individual or joint landholders eligible.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold 7/12 & 8-A land revenue record in Gujarat."
        }
    },
    {
        "id": 20,
        "scheme_name": "i-Khedut Tractor Sahay Yojana",
        "department": "Department of Agriculture, Government of Gujarat",
        "description": "Gujarat state mechanization subsidy on the i-Khedut portal providing direct capital grant for purchasing new agricultural tractors.",
        "benefit": "Subsidy of Rs 45,000 for General category and Rs 60,000 for SC/ST/Small/Marginal/Women farmers for purchasing tractors up to 40 PTO HP or above.",
        "raw_eligibility_text": "Farmers holding agricultural land in Gujarat who have not availed a tractor subsidy from the government in the preceding 5 years.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must not have received tractor subsidy in the past 5 years. 7/12 record required."
        }
    },
    {
        "id": 21,
        "scheme_name": "Khedut Akasmat Vima Yojana",
        "department": "Government of Gujarat",
        "description": "Gujarat statewide accidental insurance policy fully funded by the state government covering all registered farmers against accidental death and permanent disability.",
        "benefit": "Financial compensation of Rs 2,00,000 in case of accidental death or permanent double-limb disability, and Rs 1,00,000 for single-limb loss. 100% premium paid by Gujarat government.",
        "raw_eligibility_text": "All registered farmers holding land records (7/12 and 8-A) in Gujarat and their legal successors, aged 10 to 75 years.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 10,
            "age_max": 75,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Zero premium cost to farmer. Valid 7/12 record in Gujarat required."
        }
    },
    {
        "id": 22,
        "scheme_name": "Sardar Patel Krushi Puraskar",
        "department": "Department of Agriculture, Government of Gujarat",
        "description": "Prestigious state award scheme recognizing innovative, progressive, and record-yield achieving farmers in Gujarat.",
        "benefit": "Cash awards: State level Rs 2,51,000, District level Rs 51,000, and Taluka level Rs 11,000 along with citation and trophy.",
        "raw_eligibility_text": "Progressive farmers in Gujarat demonstrating high-tech farming, water saving, organic cultivation, or exceptional crop productivity.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must have verified agricultural innovation or record productivity."
        }
    },
    {
        "id": 23,
        "scheme_name": "Suryashakti Kisan Yojana (SKY)",
        "department": "Government of Gujarat & GUVNL",
        "description": "Gujarat solar agricultural feeder scheme enabling farmers to generate clean solar energy for their own water pumps and sell surplus power to the DISCOM grid.",
        "benefit": "60% government subsidy, 30% soft loan, and only 10% farmer investment. DISCOM buys surplus solar power at Rs 7 per unit for the first 7 years.",
        "raw_eligibility_text": "Farmers in Gujarat holding an active agricultural electricity connection on designated SKY solar feeders.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Requires existing agricultural power connection in Gujarat."
        }
    },
    {
        "id": 24,
        "scheme_name": "Gujarat Mukhya Mantri Kisan Sahay Yojana (MMKSY)",
        "department": "Department of Agriculture, Government of Gujarat",
        "description": "Complete state disaster safety net replacing crop insurance premiums, offering immediate state financial relief against severe drought, heavy rainfall, or unseasonal downpours.",
        "benefit": "Rs 20,000 per hectare for crop damage between 33% and 60%, and Rs 25,000 per hectare for crop loss exceeding 60% (up to a maximum of 4 hectares). 0% premium paid by farmers.",
        "raw_eligibility_text": "All farmers in Gujarat holding 8-A land records in notified disaster talukas. Small, marginal, and large farmers all included.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold 8-A revenue record in disaster-notified Gujarat talukas."
        }
    },
    {
        "id": 25,
        "scheme_name": "Mukhya Mantri Pashupalan Khadak Nidhi",
        "department": "Department of Animal Husbandry, Government of Gujarat",
        "description": "Gujarat state support mechanism providing financial and material assistance to dairy farmers and cattle rearers for livestock fodder, chaff cutters, and milch cow breeding.",
        "benefit": "Subsidized cattle feed, free veterinary vaccination, and up to 75% subsidy on mechanical chaff cutters and automated milking machines.",
        "raw_eligibility_text": "Cattle rearers and dairy farmers residing in Gujarat owning registered milch cows or buffaloes.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Cattle Rearer",
            "gender": "Any",
            "other_conditions": "Must be resident cattle owner or dairy cooperative member in Gujarat."
        }
    },
    {
        "id": 26,
        "scheme_name": "Gujarat GGRC Micro Irrigation Scheme (Drip & Sprinkler)",
        "department": "Gujarat Green Revolution Company (GGRC) & Govt of Gujarat",
        "description": "Premier micro-irrigation partnership providing state top-up subsidy for installing water-saving drip and sprinkler irrigation systems in fields across Gujarat.",
        "benefit": "Subsidy of 70% for General farmers and 85% for SC/ST and tribal area farmers across Gujarat for complete ISI-certified drip and mini-sprinkler setups.",
        "raw_eligibility_text": "Farmers owning cultivable agricultural land in Gujarat with operational well, tube-well, or river irrigation source.",
        "application_link": "https://ggrc.co.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold agricultural land in Gujarat with operational irrigation water point."
        }
    },
    {
        "id": 27,
        "scheme_name": "Gujarat Desi Gai Sahay Yojana (Gau Samvardhan)",
        "department": "Department of Agriculture & Animal Husbandry, Government of Gujarat",
        "description": "Dedicated natural farming incentive providing monthly maintenance assistance to farmers adopting natural farming using indigenous Indian cow breeds (Gir and Kankrej).",
        "benefit": "Direct benefit transfer of Rs 900 per month (Rs 10,800 per year) directly into the farmer's bank account for maintaining one indigenous Desi cow.",
        "raw_eligibility_text": "Farmers in Gujarat practicing natural chemical-free farming and owning at least one ear-tagged indigenous Desi cow.",
        "application_link": "https://ikhedut.gujarat.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Gujarat",
            "category": "Any",
            "occupation": "Farmer & Cattle Rearer",
            "gender": "Any",
            "other_conditions": "Requires ear-tagged indigenous Desi cow and practicing natural farming."
        }
    },

    # =========================================================================
    # 3. MAHARASHTRA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 28,
        "scheme_name": "Namo Shetkari Mahasanman Nidhi Yojana",
        "department": "Department of Agriculture, Government of Maharashtra",
        "description": "Maharashtra state direct income support scheme providing matching state funds to all eligible farmer beneficiaries of PM-KISAN.",
        "benefit": "Direct cash transfer of Rs 6,000 per year in three installments of Rs 2,000, raising total combined annual support for Maharashtra farmers to Rs 12,000.",
        "raw_eligibility_text": "All farmers in Maharashtra who are active, verified beneficiaries of the central PM-KISAN scheme holding land title (7/12 extract).",
        "application_link": "https://mahadbt.maharashtra.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Maharashtra",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must be active verified PM-KISAN beneficiary with 7/12 land extract in Maharashtra."
        }
    },
    {
        "id": 29,
        "scheme_name": "Magel Tyala Shet Tale Scheme (Farm Pond on Demand)",
        "department": "Department of Agriculture, Government of Maharashtra",
        "description": "Drought-proofing initiative in Maharashtra providing financial assistance on demand to every farmer who wishes to excavate a farm pond on their agricultural land.",
        "benefit": "Direct capital grant of Rs 50,000 (recently enhanced up to Rs 75,000 for plastic polythene film lining) directly deposited into farmer's bank account.",
        "raw_eligibility_text": "Farmers in Maharashtra holding at least 0.60 hectares (1.5 acres) of cultivable agricultural land with suitable farm catchment topography.",
        "application_link": "https://mahadbt.maharashtra.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Maharashtra",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Minimum 0.60 hectare land holding in Maharashtra."
        }
    },
    {
        "id": 30,
        "scheme_name": "Gopinath Munde Shetkari Apghat Vima Yojana",
        "department": "Department of Agriculture, Government of Maharashtra",
        "description": "Maharashtra state government social security scheme covering farmers against accidental death and permanent disability occurring during agricultural or everyday operations.",
        "benefit": "Financial compensation of Rs 2,00,000 in case of accidental death, snake bite, electric shock, or loss of two limbs/eyes; Rs 1,00,000 for loss of one limb/eye. Premium 100% state-funded.",
        "raw_eligibility_text": "All registered landholder farmers in Maharashtra and one additional family member listed in the 7/12 land extract, aged 10 to 75 years.",
        "application_link": "https://krishi.maharashtra.gov.in/",
        "eligibility_rules": {
            "age_min": 10,
            "age_max": 75,
            "land_size_max": None,
            "income_max": None,
            "state": "Maharashtra",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmer or family member must be recorded on 7/12 extract in Maharashtra."
        }
    },
    {
        "id": 31,
        "scheme_name": "MahaDBT Krishi Yantrikikaran Scheme",
        "department": "Department of Agriculture, Government of Maharashtra",
        "description": "Maharashtra centralized online DBT mechanization program offering capital subsidies for buying farm equipment, power tillers, rotavators, and harvesters.",
        "benefit": "Up to 50% subsidy (up to Rs 1.25 lakh) for SC/ST and women farmers, and 40% (up to Rs 1.00 lakh) for general farmers on approved agricultural machinery and tractors.",
        "raw_eligibility_text": "Farmers in Maharashtra registered on MahaDBT holding 7/12 and 8-A land revenue documents.",
        "application_link": "https://mahadbt.maharashtra.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Maharashtra",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must be registered on MahaDBT portal with Aadhaar authentication."
        }
    },
    {
        "id": 32,
        "scheme_name": "Dr. Punjabrao Deshmukh Jaivik Kheti Mission",
        "department": "Department of Agriculture, Government of Maharashtra",
        "description": "Special organic farming mission focused on suicide-prone districts of Vidarbha and Marathwada promoting natural biological inputs, soil rejuvenation, and organic certification.",
        "benefit": "Assistance up to Rs 30,000 per hectare over 3 years for establishing organic clusters, vermicompost pits, bio-pesticides, and direct farm marketing.",
        "raw_eligibility_text": "Farmers in Maharashtra participating in registered organic farmer groups or clusters.",
        "application_link": "https://krishi.maharashtra.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": 5.0,
            "income_max": None,
            "state": "Maharashtra",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must practice natural and chemical-free farming."
        }
    },

    # =========================================================================
    # 4. PUNJAB STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 33,
        "scheme_name": "Punjab Crop Residue Management (CRM) Subsidy",
        "department": "Department of Agriculture & Farmers Welfare, Government of Punjab",
        "description": "Paddy straw management scheme providing high-level machinery subsidies to eliminate stubble burning and improve soil organic carbon.",
        "benefit": "50% capital subsidy for individual farmers and 80% subsidy for Farmer Groups / Cooperatives on Super SMS, Happy Seeder, Smart Seeder, Mulcher, and Straw Baler.",
        "raw_eligibility_text": "Farmers and registered cooperative societies owning land in Punjab cultivating paddy and wheat.",
        "application_link": "https://agrimachinerypb.com/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Punjab",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmland located in Punjab with commitment against crop residue burning."
        }
    },
    {
        "id": 34,
        "scheme_name": "Paani Bachao, Paise Kamao Scheme",
        "department": "Department of Power & Agriculture, Government of Punjab",
        "description": "Groundwater conservation program offering direct financial cash incentives to tube-well running farmers who reduce electricity and water consumption.",
        "benefit": "Direct cash transfer of Rs 4 per unit of electricity saved relative to the seasonal allocated quota, paid straight into the farmer's bank account.",
        "raw_eligibility_text": "Farmers in Punjab having agricultural electricity connection for irrigation tube-wells.",
        "application_link": "https://pspcl.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Punjab",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Requires installation of smart agricultural electric meter on tube-well."
        }
    },
    {
        "id": 35,
        "scheme_name": "Punjab Underground Pipeline (UGPL) & Solar Pump Subsidy",
        "department": "Department of Soil and Water Conservation, Government of Punjab",
        "description": "Water conveyance efficiency scheme funding the laying of underground irrigation pipelines to eliminate transit evaporation and seepage losses.",
        "benefit": "Subsidy of 50% (up to Rs 84,000 per beneficiary) for individual farmers, and 90% subsidy for scheduled caste and community group installations.",
        "raw_eligibility_text": "Farmers owning cultivable land in Punjab with a running irrigation borewell or canal outlet.",
        "application_link": "https://dswcpunjab.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Punjab",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must possess operational tube-well or canal siphon point."
        }
    },

    # =========================================================================
    # 5. HARYANA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 36,
        "scheme_name": "Haryana Bhavantar Bharpayee Yojana (BBY)",
        "department": "Haryana State Agricultural Marketing Board & Govt of Haryana",
        "description": "Pioneering price-risk mitigation scheme protecting horticulture and vegetable growers against severe market price drops below benchmark production cost.",
        "benefit": "Direct payment of price deficit (difference between protected base price and actual mandi sale price) for 21 notified vegetables and fruits like Tomato, Onion, Potato, and Cauliflower.",
        "raw_eligibility_text": "Farmers cultivating notified horticultural crops in Haryana registered on the 'Meri Fasal Mera Byora' portal.",
        "application_link": "https://fasal.haryana.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Haryana",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Mandatory registration of crop details on 'Meri Fasal Mera Byora' portal."
        }
    },
    {
        "id": 37,
        "scheme_name": "Mera Pani - Meri Virasat Scheme",
        "department": "Department of Agriculture and Farmers Welfare, Government of Haryana",
        "description": "Crop diversification incentive scheme encouraging farmers in dark groundwater zones to shift from paddy cultivation to less water-consuming crops.",
        "benefit": "Direct financial assistance of Rs 7,000 per acre deposited into the farmer's account for switching from paddy to maize, cotton, bajra, pulses, or agroforestry.",
        "raw_eligibility_text": "Farmers in Haryana who cultivated paddy in the previous Kharif season and replace it with notified non-paddy crops.",
        "application_link": "https://fasal.haryana.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Haryana",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must replace paddy acreage with notified alternative crops."
        }
    },
    {
        "id": 38,
        "scheme_name": "Haryana Krishi Yantra Anudan Scheme",
        "department": "Department of Agriculture, Government of Haryana",
        "description": "Haryana agricultural mechanization scheme distributing token-based subsidies for purchasing modern machinery and establishing Custom Hiring Centers.",
        "benefit": "40% to 50% capital subsidy on laser land levelers, rotavators, tractor-mounted sprayers, happy seeders, and pneumatic planters.",
        "raw_eligibility_text": "Farmers holding agricultural land in Haryana registered on 'Meri Fasal Mera Byora' portal with Parivar Pehchan Patra (PPP).",
        "application_link": "https://agriharyana.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Haryana",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Valid Parivar Pehchan Patra (PPP) and land registration required."
        }
    },

    # =========================================================================
    # 6. RAJASTHAN STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 39,
        "scheme_name": "Mukhyamantri Kisan Mitra Urja Yojana",
        "department": "Department of Energy, Government of Rajasthan",
        "description": "Targeted agricultural power subsidy providing direct monthly bill rebates to metered agricultural electricity consumers across Rajasthan.",
        "benefit": "Direct electricity grant of Rs 1,000 per month (up to Rs 12,000 per year) credited straight to agricultural power bills, rendering power virtually free for small farmers.",
        "raw_eligibility_text": "Farmers in Rajasthan holding metered general agricultural electricity connections. Excludes central/state government employees and taxpayers.",
        "application_link": "https://energy.rajasthan.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Rajasthan",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Metered agricultural electricity connection in Rajasthan."
        }
    },
    {
        "id": 40,
        "scheme_name": "Rajasthan Tarbandi Yojana (Barbed Wire Farm Fencing)",
        "department": "Department of Agriculture, Government of Rajasthan",
        "description": "Crop protection grant assisting farmers in erecting barbed wire fencing around agricultural fields to prevent crop destruction by Nilgai and stray cattle.",
        "benefit": "Subsidy of 50% of the cost (up to Rs 40,000 for 400 meters of fencing) for general farmers, and 60% (up to Rs 48,000) for small and marginal farmers.",
        "raw_eligibility_text": "Farmers in Rajasthan holding at least 1.5 hectares of cultivable land in a single parcel (or groups of farmers pooling land).",
        "application_link": "https://rajkisan.rajasthan.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Rajasthan",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Minimum 1.5 hectare land holding required (individual or pooled)."
        }
    },
    {
        "id": 41,
        "scheme_name": "Rajasthan Farm Pond & Diggi Subsidy Scheme",
        "department": "Department of Agriculture, Government of Rajasthan",
        "description": "Water harvesting grant for constructing Pucca and Kuccha Diggies / Farm Ponds in canal and rainfed regions to secure crop irrigation.",
        "benefit": "Subsidy of 70% to 85% of standard unit cost (up to Rs 3,00,000 for plastic lined diggies/ponds in canal areas, and up to Rs 1,05,000 in rainfed areas).",
        "raw_eligibility_text": "Farmers holding agricultural land with canal irrigation rights or rainfed acreage in Rajasthan.",
        "application_link": "https://rajkisan.rajasthan.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Rajasthan",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmland situated in Rajasthan with canal or rainfall catchment."
        }
    },

    # =========================================================================
    # 7. MADHYA PRADESH STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 42,
        "scheme_name": "Mukhyamantri Kisan Kalyan Yojana",
        "department": "Department of Revenue & Agriculture, Government of Madhya Pradesh",
        "description": "Madhya Pradesh state income top-up transferred in two installments of Rs 3,000 (total Rs 6,000/yr) to all farmer beneficiaries of PM-KISAN.",
        "benefit": "Rs 6,000 per year state cash benefit which, combined with Central PM-KISAN (Rs 6,000), guarantees Rs 12,000 per year directly to MP farmers.",
        "raw_eligibility_text": "All landholding farmers residing in Madhya Pradesh who are registered and receiving PM-KISAN benefits.",
        "application_link": "https://saara.mp.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Madhya Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must be verified PM-KISAN beneficiary on SAARA portal in Madhya Pradesh."
        }
    },
    {
        "id": 43,
        "scheme_name": "MP e-Krishi Yantra Anudan Yojana",
        "department": "Directorate of Agricultural Engineering, Government of Madhya Pradesh",
        "description": "Online lottery-based farm mechanization subsidy portal offering capital subsidies for agricultural machinery, seed drills, and drip sets.",
        "benefit": "40% to 50% direct subsidy on tractors, rotavators, power weeders, threshers, and laser levelers (up to Rs 1.50 lakh depending on equipment).",
        "raw_eligibility_text": "Farmers in Madhya Pradesh holding certified B-1 land extract and Aadhaar linkage.",
        "application_link": "https://dbt.mpdage.org/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Madhya Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold B-1 land record in MP and register on e-Krishi portal."
        }
    },
    {
        "id": 44,
        "scheme_name": "MP Bhavantar Bhugtan Yojana",
        "department": "Department of Farmer Welfare and Agriculture, Government of Madhya Pradesh",
        "description": "Price deficiency guarantee for oilseeds and pulses compensating farmers when mandi auction rates dip below the Minimum Support Price (MSP).",
        "benefit": "Direct cash transfer of the price difference between MSP and the declared modal market rate credited directly into the farmer's bank account.",
        "raw_eligibility_text": "Farmers cultivating notified oilseeds (Soybean, Mustard) and pulses (Gram, Lentil) in Madhya Pradesh registered on e-Uparjan.",
        "application_link": "https://mpeuparjan.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Madhya Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Mandatory crop registration on MP e-Uparjan portal."
        }
    },

    # =========================================================================
    # 8. UTTAR PRADESH STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 45,
        "scheme_name": "UP Khet Talab Yojana (Farm Pond Subsidy)",
        "department": "Department of Agriculture, Government of Uttar Pradesh",
        "description": "Rainwater harvesting mission assisting small and marginal farmers across Bundelkhand and Uttar Pradesh districts in constructing farm ponds.",
        "benefit": "50% direct subsidy up to Rs 52,500 (small pond) and Rs 1,14,000 (large pond) paid directly into the farmer's DBT account.",
        "raw_eligibility_text": "Farmers owning cultivable land in Uttar Pradesh with priority given to drought-prone Bundelkhand and Vindhyachal districts.",
        "application_link": "https://upagriculture.com/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Uttar Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmland located in Uttar Pradesh with suitable pond digging space."
        }
    },
    {
        "id": 46,
        "scheme_name": "UP Krishi Yantrikikaran Subsidy",
        "department": "Department of Agriculture, Government of Uttar Pradesh",
        "description": "Online agricultural implement token booking system offering verified capital subsidies on modern machinery and custom hiring centers.",
        "benefit": "Capital subsidy of 40% to 50% on tractors, power tillers, rotavators, straw reapers, seed-cum-fertilizer drills, and solar pumps.",
        "raw_eligibility_text": "Farmers in Uttar Pradesh registered on upagriculture.com holding verified Khasra-Khatauni land records.",
        "application_link": "https://upagriculture.com/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Uttar Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Token booking through UP Agriculture portal with Khasra-Khatauni."
        }
    },
    {
        "id": 47,
        "scheme_name": "UP Mukhyamantri Krishak Durghatna Kalyan Yojana",
        "department": "Department of Revenue, Government of Uttar Pradesh",
        "description": "Compassionate financial security scheme compensating farmer families in case of death or disability caused by agricultural accidents, snake bites, or lightning.",
        "benefit": "Financial grant of Rs 5,00,000 in case of death or permanent disability of the farmer or working family member, and Rs 2,50,000 for partial disability.",
        "raw_eligibility_text": "Landholder farmers, registered tenant sharecroppers, and working agricultural laborers in Uttar Pradesh aged 18 to 70 years.",
        "application_link": "https://rahat.up.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 70,
            "land_size_max": None,
            "income_max": None,
            "state": "Uttar Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Resident farmer or farm laborer family in Uttar Pradesh."
        }
    },

    # =========================================================================
    # 9. ANDHRA PRADESH & TELANGANA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 48,
        "scheme_name": "YSR Rythu Bharosa - PM KISAN",
        "department": "Department of Agriculture, Government of Andhra Pradesh",
        "description": "Comprehensive agricultural input assistance scheme providing timely financial support to landholding and tenant farmers ahead of Kharif and Rabi seasons.",
        "benefit": "Direct assistance of Rs 13,500 per year per farmer family (Rs 7,500 state grant + Rs 6,000 PM-KISAN). Extended to tenant farmers belonging to SC, ST, BC, and Minorities.",
        "raw_eligibility_text": "All landholding farmer families and non-landholding tenant farmers possessing Crop Cultivator Rights Cards (CCRC) in Andhra Pradesh.",
        "application_link": "https://ysrrythubharosa.ap.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Andhra Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Open to landholder farmers and tenant farmers holding CCRC cards."
        }
    },
    {
        "id": 49,
        "scheme_name": "YSR Free Crop Insurance Scheme",
        "department": "Department of Agriculture, Government of Andhra Pradesh",
        "description": "100% state-sponsored crop insurance scheme covering all notified crops without collecting a single rupee of insurance premium from farmers.",
        "benefit": "Complete yield-loss and natural calamity financial compensation paid directly into bank accounts. The state government pays 100% of the farmer's premium share.",
        "raw_eligibility_text": "All farmers in Andhra Pradesh who register their cultivated crops on the state's e-Crop digital booking system.",
        "application_link": "https://karshak.ap.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Andhra Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Mandatory crop registration on e-Crop portal."
        }
    },
    {
        "id": 50,
        "scheme_name": "Rythu Bandhu / Rythu Bharosa (Telangana)",
        "department": "Department of Agriculture, Government of Telangana",
        "description": "Agriculture investment support scheme providing direct per-acre financial grants for buying seeds, fertilizers, pesticides, and field labor.",
        "benefit": "Direct grant of Rs 10,000 to Rs 15,000 per acre per year (split into two seasonal transfers) directly deposited into the farmer's bank account.",
        "raw_eligibility_text": "Farmers owning agricultural land in Telangana possessing valid digital Pattadar Passbooks.",
        "application_link": "https://rythubandhu.telangana.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Telangana",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold Pattadar Passbook in Telangana."
        }
    },
    {
        "id": 51,
        "scheme_name": "Rythu Bima Scheme (Telangana)",
        "department": "Department of Agriculture, Government of Telangana & LIC",
        "description": "Unique farmers' group life insurance scheme providing immediate financial relief to bereaved farmer families in case of death of the breadwinner.",
        "benefit": "Fixed life insurance claim of Rs 5,00,000 deposited into the designated nominee's bank account within 10 days of demise. 100% premium paid by Telangana state government.",
        "raw_eligibility_text": "All resident landholder farmers in Telangana holding Pattadar passbooks aged between 18 and 59 years.",
        "application_link": "https://rythubima.telangana.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 59,
            "land_size_max": None,
            "income_max": None,
            "state": "Telangana",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Age 18-59 years with Pattadar passbook in Telangana."
        }
    },

    # =========================================================================
    # 10. KARNATAKA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 52,
        "scheme_name": "Krishi Bhagya Scheme",
        "department": "Department of Agriculture, Government of Karnataka",
        "description": "Comprehensive rainfed farming and water harvesting scheme transforming dryland agriculture through farm ponds, polythene lining, and micro-irrigation.",
        "benefit": "Capital subsidy of 80% for General farmers and 90% for SC/ST farmers for farm pond excavation, polythene tarpaulin lining, diesel/solar pump sets, and shade net houses.",
        "raw_eligibility_text": "Farmers owning agricultural land in dryland rainfed districts of Karnataka possessing Pahani (RTC) records.",
        "application_link": "https://raitamitra.karnataka.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Karnataka",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmland in rainfed talukas with valid Pahani/RTC in Karnataka."
        }
    },
    {
        "id": 53,
        "scheme_name": "Raitha Siri Scheme (Millet Cultivation Support)",
        "department": "Department of Agriculture, Government of Karnataka",
        "description": "Dedicated millet incentive scheme encouraging farmers to grow nutritious, drought-resilient Siri Dhanya crops (Ragi, Foxtail, Kodo, Little Millet).",
        "benefit": "Direct financial assistance of Rs 10,000 per hectare deposited directly into the farmer's bank account in two installments.",
        "raw_eligibility_text": "Farmers cultivating notified millets in Karnataka registered on the FRUITS (Farmer Registration & Unified Beneficiary Information System) portal.",
        "application_link": "https://fruits.karnataka.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": 2.0,
            "income_max": None,
            "state": "Karnataka",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must cultivate notified millets and register on FRUITS portal."
        }
    },
    {
        "id": 54,
        "scheme_name": "Ganga Kalyana Scheme",
        "department": "Social Welfare & Backward Classes Dept, Government of Karnataka",
        "description": "Irrigation facility program providing free borewell drilling, submersible pump installation, and electrification for small and marginal backward farmers.",
        "benefit": "100% free borewell drilling, piping, and energization (costing up to Rs 4.5 lakh in individual/group units) without any loan burden on the beneficiary.",
        "raw_eligibility_text": "Small and marginal farmers belonging to SC, ST, OBC, and Minorities in Karnataka holding 1 to 5 acres of cultivable land without existing irrigation.",
        "application_link": "https://kmdc.karnataka.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 60,
            "land_size_max": 2.0,
            "income_max": 200000.0,
            "state": "Karnataka",
            "category": "SC",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Small/marginal SC/ST/OBC farmer with annual family income under Rs 2 lakh."
        }
    },

    # =========================================================================
    # 11. TAMIL NADU STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 55,
        "scheme_name": "Kalaignarin All Village Integrated Agriculture Development Programme (KAVIADP)",
        "department": "Agriculture and Farmers Welfare Department, Government of Tamil Nadu",
        "description": "Comprehensive village self-sufficiency agricultural mission bringing fallow land into cultivation, promoting organic farming, and distributing quality inputs.",
        "benefit": "Free distribution of coconut saplings, vegetable seed kits, horticultural crops, farm ponds, and 50% subsidy on power tillers and micro-sprinklers.",
        "raw_eligibility_text": "All farmers and agricultural households residing in notified village panchayats across Tamil Nadu holding Uzhavar Sandhai or patta records.",
        "application_link": "https://www.tnagrisnet.tn.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Tamil Nadu",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Resident farmer in notified village panchayats of Tamil Nadu."
        }
    },
    {
        "id": 56,
        "scheme_name": "Tamil Nadu Solar Powered Pump Sets Scheme",
        "department": "Agricultural Engineering Department, Government of Tamil Nadu",
        "description": "State clean energy initiative assisting farmers in installing off-grid standalone solar pump sets to ensure daytime irrigation without grid outages.",
        "benefit": "70% capital subsidy (40% state government + 30% central KUSUM grant) on 5HP to 10HP AC/DC solar agricultural water pumping systems.",
        "raw_eligibility_text": "Farmers owning agricultural land in Tamil Nadu with an open well or borewell who do not hold a free electricity grid connection.",
        "application_link": "https://aed.tn.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Tamil Nadu",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Requires open well/borewell with Patta/Chitta in Tamil Nadu."
        }
    },

    # =========================================================================
    # 12. WEST BENGAL STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 57,
        "scheme_name": "Krishak Bandhu Scheme (West Bengal)",
        "department": "Department of Agriculture, Government of West Bengal",
        "description": "Flagship farmers' welfare scheme in West Bengal guaranteeing direct financial assistance for crop inputs alongside death social security.",
        "benefit": "Assured financial grant of Rs 10,000 per year (for 1 acre or more) paid in two installments, and a one-time death grant of Rs 2,00,000 to the family in case of farmer's demise.",
        "raw_eligibility_text": "All farmers and recorded Bhagchasi (sharecroppers) in West Bengal holding land records (ROR/Khatiyan) aged 18 to 60 years.",
        "application_link": "https://krishakbandhu.wb.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 60,
            "land_size_max": None,
            "income_max": None,
            "state": "West Bengal",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold ROR/Khatiyan land record or sharecropper certificate in West Bengal."
        }
    },
    {
        "id": 58,
        "scheme_name": "Bangla Shasya Bima (BSB)",
        "department": "Department of Agriculture, Government of West Bengal",
        "description": "Fully state-sponsored comprehensive crop insurance program shielding farmers against crop failure due to adverse weather, unseasonal rains, and pest epidemics.",
        "benefit": "100% free crop insurance: The West Bengal state government pays the entire premium on behalf of farmers for all major food crops (Paddy, Maize, Jute) and pulses.",
        "raw_eligibility_text": "All owner cultivators, tenant farmers, and sharecroppers cultivating notified crops in West Bengal.",
        "application_link": "https://banglashasyabima.net/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "West Bengal",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "0% premium to farmer. Valid cultivation certificate in West Bengal required."
        }
    },

    # =========================================================================
    # 13. ODISHA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 59,
        "scheme_name": "KALIA Scheme (Krushak Assistance for Livelihood & Income)",
        "department": "Department of Agriculture & Farmers' Empowerment, Government of Odisha",
        "description": "Groundbreaking all-inclusive agricultural welfare mission assisting small, marginal, and landless agricultural households across Odisha.",
        "benefit": "Financial assistance of Rs 10,000 per family per year for small/marginal farmers for cultivation, and Rs 12,500 per family for landless agricultural households for allied livestock activities.",
        "raw_eligibility_text": "Small and marginal farmers and landless agricultural laborers residing in Odisha holding valid ration cards and Aadhaar.",
        "application_link": "https://kalia.odisha.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": 2.0,
            "income_max": None,
            "state": "Odisha",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Resident of Odisha, small/marginal farmer or landless agricultural household."
        }
    },
    {
        "id": 60,
        "scheme_name": "BALARAM Scheme (Odisha)",
        "department": "Department of Agriculture & Farmers' Empowerment, Government of Odisha",
        "description": "Dedicated credit access program providing institutional collateral-free agricultural crop loans to landless tenant farmers through Joint Liability Groups (JLGs).",
        "benefit": "Collateral-free crop loan up to Rs 1,60,000 per JLG group of landless sharecroppers at low interest rate to finance seeds, fertilizers, and tractor tilling.",
        "raw_eligibility_text": "Landless agricultural laborers and sharecroppers in Odisha who form Joint Liability Groups with fellow cultivators.",
        "application_link": "https://agri.odisha.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": 65,
            "land_size_max": 0.0,
            "income_max": 150000.0,
            "state": "Odisha",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Exclusively for landless sharecroppers and tenant cultivators in Odisha."
        }
    },

    # =========================================================================
    # 14. BIHAR STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 61,
        "scheme_name": "Bihar Rajya Fasal Sahayata Yojana (BRFSY)",
        "department": "Cooperative Department, Government of Bihar",
        "description": "Unique state assistance scheme replacing commercial crop insurance, providing rapid direct financial assistance for crop yield losses without any premium payment.",
        "benefit": "Direct assistance of Rs 7,500 per hectare for yield loss up to 20%, and Rs 10,000 per hectare for loss exceeding 20% (up to 2 hectares). Zero premium charged to farmers.",
        "raw_eligibility_text": "Both landholding (Raiyat) and non-landholding (Gair-Raiyat) tenant farmers cultivating notified crops in Bihar.",
        "application_link": "https://pacsonline.bih.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Bihar",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Open to landholder and tenant farmers with self-declaration certificate in Bihar."
        }
    },
    {
        "id": 62,
        "scheme_name": "Bihar Krishi Yantra Subsidy Scheme (OFMAS)",
        "department": "Department of Agriculture, Government of Bihar",
        "description": "Online farm mechanization application system (OFMAS) offering substantial capital subsidies on more than 75 categories of agricultural machines.",
        "benefit": "40% to 80% subsidy on power tillers, reaper-cum-binders, zero-tillage machines, rotavators, and custom hiring centers.",
        "raw_eligibility_text": "Farmers residing in Bihar holding a 13-digit Farmer Registration Number on DBT Agriculture Bihar.",
        "application_link": "https://farmech.bih.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Bihar",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Valid 13-digit DBT Agriculture Bihar registration required."
        }
    },

    # =========================================================================
    # 15. ASSAM & NORTH EAST AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 63,
        "scheme_name": "Mukhya Mantri Krishi Sa-Sajuli Yojana (Assam)",
        "department": "Department of Agriculture, Government of Assam",
        "description": "Farm tool procurement scheme providing direct cash assistance to small and marginal farmers across Assam to purchase hand tools, sprayers, and equipment.",
        "benefit": "Direct benefit transfer of Rs 5,000 per farmer credited directly into bank accounts for acquiring agricultural hand implements and knapsack sprayers.",
        "raw_eligibility_text": "Small and marginal farmers residing in Assam cultivating crops with valid Kisan Credit Card or land records, aged 21 years and above.",
        "application_link": "https://diragri.assam.gov.in/",
        "eligibility_rules": {
            "age_min": 21,
            "age_max": None,
            "land_size_max": 2.0,
            "income_max": None,
            "state": "Assam",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Small and marginal farmers holding farmland in Assam."
        }
    },
    {
        "id": 64,
        "scheme_name": "CMSGUY Tractor Distribution Scheme (Assam)",
        "department": "Government of Assam & Mega Mission Society",
        "description": "Rural transformation initiative distributing modern agricultural tractor units to registered farmer revenue groups in every revenue village of Assam.",
        "benefit": "70% capital subsidy on complete tractor packages (tractor, trailer, rotavator, disc harrow), with 20% bank loan and only 10% farmer group contribution.",
        "raw_eligibility_text": "Registered farmer groups of 8 to 10 active cultivators in revenue villages of Assam having bank accounts.",
        "application_link": "https://mmscmsguy.assam.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Assam",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must be member of a registered village farmer group in Assam."
        }
    },

    # =========================================================================
    # 16. KERALA STATE AGRICULTURAL SCHEMES
    # =========================================================================
    {
        "id": 65,
        "scheme_name": "Subhiksha Keralam Integrated Agriculture Scheme",
        "department": "Department of Agriculture Development and Farmers' Welfare, Government of Kerala",
        "description": "Post-pandemic food security mission revitalizing fallow agricultural lands, promoting terrace farming, polyhouses, tuber crops, and fruit cultivation across Kerala.",
        "benefit": "Financial grants up to Rs 40,000 per hectare for converting fallow lands into cultivation, plus 75% subsidy on shade nets and localized drip irrigation.",
        "raw_eligibility_text": "Individual farmers, Joint Liability Groups, and Kudumbashree farmer groups in Kerala having cultivable or fallow land.",
        "application_link": "https://aims.kerala.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Kerala",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Registered on Kerala AIMS (Agriculture Information Management System)."
        }
    },
    {
        "id": 66,
        "scheme_name": "Kerala Royalty Scheme for Non-Fallow Paddy Land Cultivators",
        "department": "Department of Agriculture Development, Government of Kerala",
        "description": "Ecological preservation incentive providing annual royalty payments to farmers who maintain active paddy wetland cultivation and prevent conversion.",
        "benefit": "Direct annual cash royalty of Rs 3,000 per hectare deposited directly into the paddy cultivator's bank account every year.",
        "raw_eligibility_text": "Farmers cultivating paddy in wetland fields across Kerala registered with the local Krishi Bhavan.",
        "application_link": "https://aims.kerala.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Kerala",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must cultivate paddy wetlands in Kerala without leaving land fallow."
        }
    },

    # =========================================================================
    # 17. CHHATTISGARH, JHARKHAND, HIMACHAL & UTTARAKHAND SCHEMES
    # =========================================================================
    {
        "id": 67,
        "scheme_name": "Chhattisgarh Rajiv Gandhi Kisan Nyay Yojana",
        "department": "Department of Agriculture, Government of Chhattisgarh",
        "description": "Direct agricultural input assistance scheme supporting crop production and incentivizing crop diversification for paddy, millets, and pulses.",
        "benefit": "Direct financial transfer of Rs 9,000 per acre per year for paddy growers and Rs 10,000 per acre for farmers diversifying into pulses and oilseeds.",
        "raw_eligibility_text": "All landholding farmers and forest rights certificate (Patta) holders in Chhattisgarh registered on the RGKNY portal.",
        "application_link": "https://kisan.cg.nic.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Chhattisgarh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Resident farmer or forest patta holder in Chhattisgarh."
        }
    },
    {
        "id": 68,
        "scheme_name": "Jharkhand Krishi Rin Mafi Yojana",
        "department": "Department of Agriculture, Animal Husbandry & Cooperative, Govt of Jharkhand",
        "description": "Debt relief scheme waiving outstanding short-term agricultural crop loans of distressed small and marginal farmers in Jharkhand.",
        "benefit": "Direct one-time loan waiver of up to Rs 50,000 credited directly into the farmer's KCC loan account, extinguishing agricultural debt.",
        "raw_eligibility_text": "Small and marginal farmers holding active KCC crop loans disbursed by nationalized or regional rural banks in Jharkhand with family income under Rs 2.5 lakh.",
        "application_link": "https://jkrmy.jharkhand.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": 2.0,
            "income_max": 250000.0,
            "state": "Jharkhand",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Must hold an outstanding KCC crop loan in a bank branch in Jharkhand."
        }
    },
    {
        "id": 69,
        "scheme_name": "Himachal Pradesh Prakritik Kheti Khushhal Kisan Yojana",
        "department": "Department of Agriculture, Government of Himachal Pradesh",
        "description": "Subhash Palekar Natural Farming (SPNF) mission supporting apple orchardists and mountain farmers in adopting low-cost zero chemical agriculture.",
        "benefit": "100% subsidy (up to Rs 25,000) for procuring indigenous Desi cows, 75% subsidy on plastic drums for Jeevamrit preparation, and free farmer certification.",
        "raw_eligibility_text": "Horticulture orchardists and agricultural farmers in Himachal Pradesh practicing natural zero-budget farming.",
        "application_link": "https://spnf.hp.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Himachal Pradesh",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Practicing natural biological farming in Himachal Pradesh."
        }
    },
    {
        "id": 70,
        "scheme_name": "Uttarakhand Krishi Polyhouse & Solar Fencing Subsidy",
        "department": "Department of Agriculture & Horticulture, Government of Uttarakhand",
        "description": "Hilly terrain farming initiative providing climate-controlled polyhouses and solar shock fencing to protect high-value off-season vegetables and hill fruits from wild animals.",
        "benefit": "80% capital subsidy on constructing anti-hail nets, naturally ventilated polyhouses (up to 500 sq meters), and solar shock fencing around terraced fields.",
        "raw_eligibility_text": "Farmers and hill orchard owners residing in Uttarakhand holding mountain farmland records (Khatauni).",
        "application_link": "https://shm.uk.gov.in/",
        "eligibility_rules": {
            "age_min": 18,
            "age_max": None,
            "land_size_max": None,
            "income_max": None,
            "state": "Uttarakhand",
            "category": "Any",
            "occupation": "Farmer",
            "gender": "Any",
            "other_conditions": "Farmland in Uttarakhand hilly districts with valid Khatauni."
        }
    }
]

def main():
    cleaned_dir = "data/cleaned"
    structured_dir = "data/structured"
    raw_dir = "data/raw"

    os.makedirs(cleaned_dir, exist_ok=True)
    os.makedirs(structured_dir, exist_ok=True)
    os.makedirs(raw_dir, exist_ok=True)

    # Clean out any old/stale files beyond the 70 schemes
    for d in [cleaned_dir, structured_dir, raw_dir]:
        for f in os.listdir(d):
            if f.startswith("scheme_") and (f.endswith(".json") or f.endswith(".txt")):
                try:
                    num = int(f.replace("scheme_", "").split(".")[0])
                    if num > len(SCHEMES):
                        os.remove(os.path.join(d, f))
                except Exception:
                    pass

    print(f"Generating {len(SCHEMES)} verified nationwide farmer & agricultural schemes...")

    for scheme in SCHEMES:
        idx = scheme["id"]
        filename_json = f"scheme_{idx:02d}.json"
        filename_txt = f"scheme_{idx:02d}.txt"

        # 1. Write structured JSON (with full eligibility_rules)
        with open(os.path.join(structured_dir, filename_json), "w", encoding="utf-8") as f:
            json.dump(scheme, f, indent=4, ensure_ascii=False)

        # 2. Write cleaned JSON (without eligibility_rules)
        cleaned_scheme = {
            "scheme_name": scheme["scheme_name"],
            "department": scheme["department"],
            "description": scheme["description"],
            "benefit": scheme["benefit"],
            "raw_eligibility_text": scheme["raw_eligibility_text"],
            "application_link": scheme["application_link"]
        }
        with open(os.path.join(cleaned_dir, filename_json), "w", encoding="utf-8") as f:
            json.dump(cleaned_scheme, f, indent=4, ensure_ascii=False)

        # 3. Write raw text
        with open(os.path.join(raw_dir, filename_txt), "w", encoding="utf-8") as f:
            f.write(f"Scheme Name: {scheme['scheme_name']}\n")
            f.write(f"Department: {scheme['department']}\n")
            f.write(f"Description: {scheme['description']}\n")
            f.write(f"Benefit: {scheme['benefit']}\n")
            f.write(f"Eligibility: {scheme['raw_eligibility_text']}\n")
            f.write(f"Link: {scheme['application_link']}\n")

    print(f"Successfully generated {len(SCHEMES)} schemes across data/cleaned, data/structured, and data/raw.")

if __name__ == "__main__":
    main()

