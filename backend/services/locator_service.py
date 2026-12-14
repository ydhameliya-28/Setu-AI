"""
backend/services/locator_service.py - Center and equipment dealer locator for Gujarat & Indian districts.
Locates nearest Krishi Vigyan Kendra (KVK), CSC Centers, and authorized tractor/solar dealers.
"""

from typing import Dict, Any, List, Optional
from backend.services.indian_cities import ALL_INDIA_CITIES, parse_city_and_state

GUJARAT_DISTRICTS_DATA = {
    "Rajkot": {
        "kvk": {
            "name": "ICAR - Krishi Vigyan Kendra, Targhadia (Rajkot)",
            "institution": "Junagadh Agricultural University (JAU)",
            "address": "Targhadia Farm, Jamnagar Road, Rajkot - 360003",
            "contact_person": "Senior Scientist & Head",
            "phone": "0281-2784242 / 1800-180-1551",
            "email": "kvk.rajkot@jau.in"
        },
        "csc_centers": [
            {
                "name": "Gondal Taluka Panchayat Jan Seva Kendra",
                "type": "Jan Seva Kendra / e-Gram",
                "address": "Taluka Panchayat Office, Station Road, Gondal - 360311",
                "services": "i-Khedut Application, 7/12 RoR, Aadhaar E-KYC, Digital Signatures",
                "phone": "02825-220044"
            },
            {
                "name": "Rajkot District CSC Digital Seva Kendra",
                "type": "Common Service Center (CSC)",
                "address": "Opp. Collector Office, Court Road, Rajkot - 360001",
                "services": "PM-KISAN E-KYC, PMFBY Crop Insurance, KCC Application",
                "phone": "0281-2473800"
            }
        ],
        "authorized_dealers": [
            {
                "name": "Patel Tractor & Machinery (Mahindra Authorized)",
                "type": "Tractor & Farm Machinery",
                "scheme_covered": "i-Khedut Tractor Sahay & SMAM",
                "address": "Gondal Road, Near Punit Nagar Water Tank, Rajkot",
                "phone": "+91 98250 12345"
            },
            {
                "name": "Saurashtra Solar Irrigation Solutions",
                "type": "Solar Agriculture Pumps",
                "scheme_covered": "PM-KUSUM & Suryashakti Kisan Yojana (SKY)",
                "address": "Aji GIDC Phase-2, Rajkot",
                "phone": "+91 98980 54321"
            }
        ]
    },
    "Mehsana": {
        "kvk": {
            "name": "Krishi Vigyan Kendra, Ganpat University (Mehsana)",
            "institution": "SDAU / Ganpat University",
            "address": "Mehsana-Gozaria Highway, Kherva, Mehsana - 384017",
            "contact_person": "Programme Coordinator",
            "phone": "02762-286080",
            "email": "kvk.mehsana@ganpatuniversity.ac.in"
        },
        "csc_centers": [
            {
                "name": "Mehsana Jan Seva Kendra & e-Gram",
                "type": "Taluka Seva Sadan",
                "address": "Collector Compound, Radhanpur Road, Mehsana - 384002",
                "services": "i-Khedut Portal Form Submission, Farmer Certificate, 7/12 & 8-A",
                "phone": "02762-222200"
            }
        ],
        "authorized_dealers": [
            {
                "name": "Kadi Agro Tractors (Swaraj & TAFE)",
                "type": "Tractor Dealership",
                "scheme_covered": "i-Khedut Tractor Subsidy",
                "address": "Station Road, Kadi, Mehsana",
                "phone": "+91 97240 88990"
            },
            {
                "name": "Shakti Solar Agri Pumps",
                "type": "Solar Water Pumps",
                "scheme_covered": "PM KUSUM Component-B",
                "address": "Highway Road, Mehsana",
                "phone": "+91 98252 66778"
            }
        ]
    },
    "Anand": {
        "kvk": {
            "name": "Krishi Vigyan Kendra, Anand Agricultural University",
            "institution": "Anand Agricultural University (AAU)",
            "address": "AAU Campus, B.A. College of Agriculture, Anand - 388110",
            "contact_person": "Head & Senior Scientist",
            "phone": "02692-261830",
            "email": "kvkanand@aau.in"
        },
        "csc_centers": [
            {
                "name": "Anand e-Gram Panchayat Citizen Seva Kendra",
                "type": "CSC / Jan Seva Kendra",
                "address": "Near Old Bus Stand, Anand - 388001",
                "services": "Dairy Subsidies, Soil Health Card, i-Khedut Applications",
                "phone": "02692-240120"
            }
        ],
        "authorized_dealers": [
            {
                "name": "Amul Dairy Equipment & Pashu Sahay Kendra",
                "type": "Dairy & Cattle Equipment",
                "scheme_covered": "Dairy Entrepreneurship Development Scheme (DEDS)",
                "address": "Amul Dairy Road, Anand",
                "phone": "+91 99090 33445"
            }
        ]
    },
    "Junagadh": {
        "kvk": {
            "name": "Krishi Vigyan Kendra, JAU Junagadh",
            "institution": "Junagadh Agricultural University",
            "address": "Moti Baug Campus, Junagadh - 362001",
            "contact_person": "Senior Scientist & Head",
            "phone": "0285-2672080",
            "email": "kvkjunagadh@jau.in"
        },
        "csc_centers": [
            {
                "name": "Junagadh Taluka Panchayat e-Gram Kendra",
                "type": "CSC Center",
                "address": "Sardar Baug, Junagadh - 362001",
                "services": "Khedut Akasmat Vima, PMFBY, i-Khedut Storage Godown Form",
                "phone": "0285-2630500"
            }
        ],
        "authorized_dealers": [
            {
                "name": "Girnar Farm Machinery & Solar Pumps",
                "type": "Solar Pumps & Implements",
                "scheme_covered": "SKY Solar Scheme & SMAM",
                "address": "Zanzarda Road, Junagadh",
                "phone": "+91 94260 77112"
            }
        ]
    },
    "Ahmedabad": {
        "kvk": {
            "name": "Krishi Vigyan Kendra, Dhandhuka (Ahmedabad)",
            "institution": "ICAR / AAU",
            "address": "Agriculture Research Station, Dhandhuka, Ahmedabad - 382460",
            "contact_person": "Senior Scientist",
            "phone": "02713-222444",
            "email": "kvkdhandhuka@aau.in"
        },
        "csc_centers": [
            {
                "name": "Sanand Taluka Panchayat Seva Kendra",
                "type": "Jan Seva Kendra",
                "address": "Near Bus Station, Sanand, Ahmedabad - 382110",
                "services": "All Gujarat Central & State Scheme Registrations",
                "phone": "02717-223344"
            }
        ],
        "authorized_dealers": [
            {
                "name": "Gujarat Agro Machinery Mart",
                "type": "Tractor & Drip Irrigation",
                "scheme_covered": "GGRC Drip Subsidy & Tractor Sahay",
                "address": "Sarkhej-Bavla Highway, Ahmedabad",
                "phone": "+91 98240 55667"
            }
        ]
    }
}

PINCODE_TO_DISTRICT = {
    "360": "Rajkot",
    "361": "Jamnagar",
    "362": "Junagadh",
    "363": "Surendranagar",
    "364": "Bhavnagar",
    "365": "Amreli",
    "370": "Kutch",
    "380": "Ahmedabad",
    "382": "Ahmedabad",
    "383": "Sabarkantha",
    "384": "Mehsana",
    "385": "Banaskantha",
    "387": "Kheda",
    "388": "Anand",
    "389": "Panchmahal",
    "390": "Vadodara",
    "392": "Bharuch",
    "393": "Narmada",
    "394": "Surat",
    "395": "Surat",
    "396": "Valsad",
}


class LocatorService:
    @staticmethod
    def get_centers_by_district(
        district: Optional[str] = "Rajkot",
        pincode: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Returns nearest KVK, CSC centers, and authorized equipment dealers for a district or pincode.
        """
        matched_dist = (district or "").strip() or "Rajkot"

        if pincode and len(pincode.strip()) >= 3:
            prefix = pincode.strip()[:3]
            matched_dist = PINCODE_TO_DISTRICT.get(prefix, matched_dist)

        city, state = parse_city_and_state(matched_dist)

        # Check if city belongs to Gujarat before matching Gujarat dataset keys
        dist_key = city
        if state in ("Gujarat", "India"):
            for d in GUJARAT_DISTRICTS_DATA.keys():
                if city.lower() == d.lower() or (state == "Gujarat" and (city.lower() in d.lower() or d.lower() in city.lower())):
                    dist_key = d
                    break

        if dist_key in GUJARAT_DISTRICTS_DATA:
            data = GUJARAT_DISTRICTS_DATA[dist_key]
        else:
            # Regional fallback for any city or district across India
            data = {
                "kvk": {
                    "name": f"ICAR - Krishi Vigyan Kendra ({city})",
                    "institution": f"ICAR / State Agricultural University ({state})",
                    "address": f"Krishi Vigyan Kendra, Near District Collectorate / Taluka Seva Sadan, {city}, {state}",
                    "contact_person": "Senior Scientist & Head",
                    "phone": "1800-180-1551",
                    "email": f"kvk.{city.lower().replace(' ', '')}@icar.gov.in"
                },
                "csc_centers": [
                    {
                        "name": f"{city} Taluka / Tehsil Jan Seva Kendra",
                        "type": "Jan Seva Kendra / CSC Digital Seva",
                        "address": f"Taluka Panchayat / Tehsil Complex, Station Road, {city}",
                        "services": "Central & State Scheme Application, Land RoR 7/12, Aadhaar E-KYC, Digital Signatures",
                        "phone": "1800-180-1551"
                    },
                    {
                        "name": f"{city} District CSC Digital Seva Kendra",
                        "type": "Common Service Center (CSC)",
                        "address": f"Opp. Collector Office, Court Road, {city}",
                        "services": "PM-KISAN E-KYC, PMFBY Crop Insurance, KCC Application, Soil Health Cards",
                        "phone": "1800-180-1551"
                    }
                ],
                "authorized_dealers": [
                    {
                        "name": f"{city} Agro Machinery & Tractor Hub",
                        "type": "Tractor & Farm Implements Dealership",
                        "scheme_covered": "Sub-Mission on Agricultural Mechanization (SMAM) & State Tractor Sahay",
                        "address": f"Main Highway Road, {city}",
                        "phone": "+91 98250 00000"
                    },
                    {
                        "name": f"{city} Solar Irrigation & Pump Solutions",
                        "type": "Solar Agri Water Pumps",
                        "scheme_covered": "PM-KUSUM & State Solar Pump Subsidies",
                        "address": f"Industrial Area, {city}",
                        "phone": "+91 98980 00000"
                    }
                ]
            }

        return {
            "district": f"{city} ({state})" if state != "Gujarat" else city,
            "pincode_searched": pincode,
            "kvk": data.get("kvk"),
            "csc_centers": data.get("csc_centers", []),
            "authorized_dealers": data.get("authorized_dealers", []),
            "all_districts": ALL_INDIA_CITIES,
            "kisan_helpline": "1800-180-1551"
        }

