import json
import os

schemes = [
    {
        "scheme_name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "A central sector scheme to provide income support to all landholding farmers' families in the country to supplement their financial needs for procuring various inputs related to agriculture.",
        "benefit": "Financial benefit of Rs 6000 per year in three equal installments, directly into the bank accounts of eligible farmers.",
        "raw_eligibility_text": "All landholding farmers' families, which have cultivable landholding in their names. Exclusions apply for institutional land holders, former and present holders of constitutional posts, former and present Ministers, and pensioners receiving Rs 10000 or more.",
        "application_link": "https://pmkisan.gov.in/"
    },
    {
        "scheme_name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "A crop insurance scheme that integrates multiple stakeholders on a single platform to provide insurance coverage and financial support to farmers in the event of failure of any of the notified crops as a result of natural calamities, pests & diseases.",
        "benefit": "Provides comprehensive insurance cover against failure of the crop thus helping in stabilizing the income of the farmers.",
        "raw_eligibility_text": "All farmers growing notified crops in a notified area during the season who have insurable interest in the crop are eligible. Compulsory for loanee farmers obtaining Crop Loan/KCC account for notified crops.",
        "application_link": "https://pmfby.gov.in/"
    },
    {
        "scheme_name": "Kisan Credit Card (KCC)",
        "department": "Department of Financial Services",
        "description": "The scheme aims to provide adequate and timely credit support from the banking system to the farmers for their cultivation and other needs.",
        "benefit": "Flexible and cost-effective credit support to farmers. Coverage includes risk of loss of crops, post-harvest expenses, produce marketing loan, and consumption requirements.",
        "raw_eligibility_text": "All Farmers - Individuals / Joint borrowers who are owner cultivators, tenant farmers, oral lessees & share croppers, SHGs or Joint Liability Groups of farmers.",
        "application_link": "https://myscheme.gov.in/schemes/kcc"
    },
    {
        "scheme_name": "Soil Health Card Scheme",
        "department": "Department of Agriculture, Cooperation & Farmers Welfare",
        "description": "Scheme to provide every farmer a Soil Health Card containing the status of his soil with respect to 12 parameters.",
        "benefit": "Helps farmers understand soil health, gives recommendations on appropriate dosage of nutrients and fertilizers, improving crop yield and saving costs.",
        "raw_eligibility_text": "All farmers are eligible. The card is issued after soil testing of their land.",
        "application_link": "https://soilhealth.dac.gov.in/"
    },
    {
        "scheme_name": "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Formulated with the vision of extending the coverage of irrigation and improving water use efficiency in a focused manner with end to end solution on source creation, distribution, management, field application.",
        "benefit": "Financial assistance for micro-irrigation systems (drip and sprinkler), water conservation, and enhancement of ground water recharge.",
        "raw_eligibility_text": "All farmers owning land are eligible. Groups of farmers/cooperative societies/trusts are also eligible.",
        "application_link": "https://pmksy.gov.in/"
    },
    {
        "scheme_name": "Paramparagat Krishi Vikas Yojana (PKVY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "An elaborated component of Soil Health Management (SHM) of major project National Mission of Sustainable Agriculture (NMSA). Aims at supporting and promoting organic farming.",
        "benefit": "Financial assistance of Rs. 50,000 per hectare for 3 years, out of which Rs. 31,000 is given as incentives to a farmer towards organic inputs.",
        "raw_eligibility_text": "Farmers should form a cluster of at least 20 hectares. All farmers willing to adopt organic farming.",
        "application_link": "https://pgsindia-ncof.gov.in/pkvy/index.aspx"
    },
    {
        "scheme_name": "National Agriculture Market (e-NAM)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "A pan-India electronic trading portal which networks the existing APMC mandis to create a unified national market for agricultural commodities.",
        "benefit": "Better price discovery, transparency, and access to a wider market for farmers' produce.",
        "raw_eligibility_text": "Any farmer, trader, or FPO willing to trade in agricultural commodities in connected APMC mandis.",
        "application_link": "https://enam.gov.in/"
    },
    {
        "scheme_name": "Agricultural Marketing Infrastructure (AMI) / Gramin Bhandaran Yojana",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Scheme for the creation of scientific storage capacity with allied facilities in rural areas.",
        "benefit": "Subsidy provided to build godowns and storage facilities, helping farmers avoid distress sale.",
        "raw_eligibility_text": "Individuals, farmers, group of farmers, companies, corporations, NGOs, SHGs, cooperatives.",
        "application_link": "https://sfacindia.com/"
    },
    {
        "scheme_name": "Livestock Insurance Scheme",
        "department": "Department of Animal Husbandry & Dairying",
        "description": "Designed to provide protection mechanism to the farmers and cattle rearers against any eventual loss of their animals due to death.",
        "benefit": "Insurance cover to cattle, subsidised premium payments (up to 50%).",
        "raw_eligibility_text": "Farmers and cattle rearers having crossbred and high yielding cattle and buffaloes.",
        "application_link": "https://dahd.nic.in/"
    },
    {
        "scheme_name": "Dairy Entrepreneurship Development Scheme (DEDS)",
        "department": "Department of Animal Husbandry & Dairying",
        "description": "Aims to generate self-employment and provide infrastructure for the dairy sector.",
        "benefit": "Back-ended capital subsidy of 25% of the project cost for General category and 33.33% for SC/ST farmers.",
        "raw_eligibility_text": "Farmers, individual entrepreneurs, NGOs, companies, groups of unorganised and organised sector.",
        "application_link": "https://www.nabard.org/"
    },
    {
        "scheme_name": "PM KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
        "department": "Ministry of New and Renewable Energy",
        "description": "Scheme for farmers for installation of solar pumps and grid connected solar and other renewable power plants in the country.",
        "benefit": "Subsidies up to 60% on standalone solar pumps. Extra income by selling surplus power to the grid.",
        "raw_eligibility_text": "Individual farmers, water user associations, FPOs, and primary agriculture credit societies.",
        "application_link": "https://pmkusum.mnre.gov.in/"
    },
    {
        "scheme_name": "Rashtriya Krishi Vikas Yojana (RKVY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Aims at making farming a remunerative economic activity through strengthening the farmer’s effort, risk mitigation and promoting agri-business entrepreneurship.",
        "benefit": "Provides funding to states to implement state-specific agricultural strategies and projects.",
        "raw_eligibility_text": "Implemented through State Governments. Farmers benefit from local infrastructure and specific state initiatives funded by RKVY.",
        "application_link": "https://rkvy.nic.in/"
    },
    {
        "scheme_name": "Agriculture Infrastructure Fund (AIF)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "A medium-long term debt financing facility for investment in viable projects for post-harvest management Infrastructure and community farming assets.",
        "benefit": "Interest subvention of 3% per annum up to a limit of Rs. 2 crore. Credit guarantee coverage.",
        "raw_eligibility_text": "Primary Agricultural Credit Societies (PACS), Marketing Cooperative Societies, FPOs, SHGs, Farmers, Joint Liability Groups.",
        "application_link": "https://agriinfra.dac.gov.in/"
    },
    {
        "scheme_name": "Sub-Mission on Agricultural Mechanization (SMAM)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "Aims to reach the unreached by bringing agricultural mechanization to small and marginal farmers.",
        "benefit": "Financial assistance (subsidy) for purchasing agricultural machinery and equipment.",
        "raw_eligibility_text": "All farmers. Higher subsidy for small, marginal, SC/ST, and women farmers.",
        "application_link": "https://agrimachinery.nic.in/"
    },
    {
        "scheme_name": "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)",
        "department": "Ministry of Agriculture and Farmers Welfare",
        "description": "A voluntary and contributory pension scheme for Small and Marginal Farmers (SMF) in the country.",
        "benefit": "Assured monthly pension of Rs. 3000/- after attaining the age of 60 years.",
        "raw_eligibility_text": "Small and Marginal Farmers holding cultivable land up to 2 hectares. Entry age between 18 to 40 years.",
        "application_link": "https://pmkmy.gov.in/"
    },
    {
        "scheme_name": "Ayushman Bharat PM-JAY",
        "department": "Ministry of Health and Family Welfare",
        "description": "Provides health insurance coverage to poor and vulnerable families for secondary and tertiary care hospitalization.",
        "benefit": "Health cover of Rs. 5 lakhs per family per year for inpatient care.",
        "raw_eligibility_text": "Poor and vulnerable families identified based on SECC database criteria.",
        "application_link": "https://pmjay.gov.in/"
    },
    {
        "scheme_name": "Pradhan Mantri Awas Yojana - Gramin (PMAY-G)",
        "department": "Ministry of Rural Development",
        "description": "Aims to provide a pucca house with basic amenities to all houseless households and households living in kutcha and dilapidated houses in rural areas.",
        "benefit": "Financial assistance of Rs. 1.20 lakh in plains and Rs. 1.30 lakh in hilly areas to build houses.",
        "raw_eligibility_text": "Houseless rural families or those living in zero, one or two room houses with kutcha walls and kutcha roof.",
        "application_link": "https://pmayg.nic.in/"
    },
    {
        "scheme_name": "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)",
        "department": "Ministry of Rural Development",
        "description": "Enhances livelihood security in rural areas by providing at least 100 days of guaranteed wage employment in a financial year.",
        "benefit": "Guaranteed wage employment of at least 100 days per household. Often utilized for rural infrastructure like ponds and wells.",
        "raw_eligibility_text": "Any rural household whose adult members volunteer to do unskilled manual work.",
        "application_link": "https://nrega.nic.in/"
    },
    {
        "scheme_name": "Mukhya Mantri Pak Sangrah Yojana",
        "department": "Government of Gujarat",
        "description": "Provides financial assistance to farmers for constructing on-farm storage structures to prevent crop spoilage and enable holding produce for better prices.",
        "benefit": "Subsidy up to Rs 30,000 for constructing a godown on the farm.",
        "raw_eligibility_text": "All farmers in Gujarat holding agricultural land.",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    },
    {
        "scheme_name": "i-Khedut Tractor Sahay",
        "department": "Government of Gujarat",
        "description": "Financial assistance scheme to promote mechanization among farmers by subsidizing the purchase of tractors.",
        "benefit": "Financial assistance ranging from Rs 45,000 to Rs 60,000 based on tractor horsepower and farmer category.",
        "raw_eligibility_text": "Farmers holding agricultural land in Gujarat. Priority to small/marginal farmers.",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    },
    {
        "scheme_name": "Khedut Akasmat Vima Yojana",
        "department": "Government of Gujarat",
        "description": "Accidental insurance scheme for farmers to support the family in case of accidental death or permanent disability of the farmer.",
        "benefit": "Insurance cover of Rs 2,000,000 in case of death or permanent disability due to accident. Premium paid by the state government.",
        "raw_eligibility_text": "All registered farmers holding agricultural land in Gujarat (Khatedar kheduts).",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    },
    {
        "scheme_name": "Sardar Patel Krushi Puraskar",
        "department": "Government of Gujarat",
        "description": "State level awards recognizing progressive farmers for their outstanding contribution and innovation in agriculture.",
        "benefit": "Cash prize, citation, and shawl to recognize exceptional agricultural achievements.",
        "raw_eligibility_text": "Progressive farmers of Gujarat implementing innovative and successful farming practices.",
        "application_link": "https://agri.gujarat.gov.in/"
    },
    {
        "scheme_name": "Suryashakti Kisan Yojana (SKY)",
        "department": "Government of Gujarat",
        "description": "Solar scheme allowing farmers to generate electricity using solar panels on their farms, use it for irrigation, and sell the surplus to the grid.",
        "benefit": "Subsidized solar panels (60% state subsidy, 30% loan, 10% farmer contribution) and income from selling surplus power.",
        "raw_eligibility_text": "Existing agricultural electricity connection holding farmers in Gujarat.",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    },
    {
        "scheme_name": "Gujarat Mukhya Mantri Kisan Sahay Yojana",
        "department": "Government of Gujarat",
        "description": "Crop protection scheme providing compensation for crop loss due to drought, heavy rain, or unseasonal rain without any premium payment from farmers.",
        "benefit": "Assistance up to Rs 25,000 per hectare (max 2 hectares) for crop loss between 33% to 60%, and Rs 20,000 per hectare for loss above 60%.",
        "raw_eligibility_text": "All farmers in Gujarat holding land records (8-A). State bears the entire cost.",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    },
    {
        "scheme_name": "Mukhya Mantri Pashupalan Khadak Nidhi",
        "department": "Government of Gujarat",
        "description": "Provides financial support to cattle rearers for procuring fodder during scarcity situations and improving cattle health.",
        "benefit": "Subsidized fodder supply and veterinary support for livestock during droughts.",
        "raw_eligibility_text": "Livestock owners and cattle rearers residing in Gujarat.",
        "application_link": "https://ikhedut.gujarat.gov.in/"
    }
]

os.makedirs('data/cleaned', exist_ok=True)
os.makedirs('data/raw', exist_ok=True)

# Generate raw files
for idx, scheme in enumerate(schemes, 1):
    filename = f"scheme_{idx:02d}.txt"
    with open(os.path.join('data/raw', filename), 'w', encoding='utf-8') as f:
        f.write(f"Scheme Name: {scheme['scheme_name']}\n")
        f.write(f"Department: {scheme['department']}\n")
        f.write(f"Description: {scheme['description']}\n")
        f.write(f"Benefit: {scheme['benefit']}\n")
        f.write(f"Eligibility: {scheme['raw_eligibility_text']}\n")
        f.write(f"Link: {scheme['application_link']}\n")

# Generate cleaned json files
for idx, scheme in enumerate(schemes, 1):
    filename = f"scheme_{idx:02d}.json"
    with open(os.path.join('data/cleaned', filename), 'w', encoding='utf-8') as f:
        json.dump(scheme, f, indent=4)

print(f"Successfully generated {len(schemes)} scheme files in raw and cleaned directories.")
