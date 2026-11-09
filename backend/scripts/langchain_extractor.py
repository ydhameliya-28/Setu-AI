import os
import json
try:
    from langchain_core.prompts import PromptTemplate
except ImportError:
    from langchain.prompts import PromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

# 1. Define JSON Schema for Structured Eligibility Rules
class EligibilityRules(BaseModel):
    age_min: int = Field(default=None, description="Minimum age requirement (if any)")
    age_max: int = Field(default=None, description="Maximum age requirement (if any)")
    land_size_max: float = Field(default=None, description="Maximum land holding size in hectares (if any)")
    income_max: float = Field(default=None, description="Maximum annual income in INR (if any)")
    state: str = Field(default="All India", description="State requirement (e.g., 'Gujarat', or 'All India')")
    category: str = Field(default=None, description="Social category requirement (e.g., 'SC/ST', 'General', 'OBC', or 'Any')")
    occupation: str = Field(default="Farmer", description="Occupation requirement (e.g., 'Farmer', 'Cattle Rearer', 'Any')")
    gender: str = Field(default=None, description="Gender requirement (e.g., 'Female', 'Male', 'Any')")
    other_conditions: str = Field(default=None, description="Any other specific eligibility conditions")

# 2. Write LangChain + Gemini Prompt
def get_extractor_chain():
    # Initialize the LLM
    llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", temperature=0)
    
    # Create an extractor with function calling (structured output)
    structured_llm = llm.with_structured_output(EligibilityRules)
    
    prompt = PromptTemplate.from_template(
        """
        You are an expert AI assistant helping Indian farmers understand agricultural schemes.
        Your task is to extract structured eligibility rules from the raw eligibility text of a government scheme.
        
        Scheme Name: {scheme_name}
        Raw Eligibility Text: {raw_eligibility}
        
        Extract the rules according to the schema provided. If a specific condition is not mentioned in the text, leave the field empty or null.
        If it's a Gujarat specific scheme, make sure state="Gujarat".
        """
    )
    
    chain = prompt | structured_llm
    return chain

# 3. Test on 3 Schemes (Manual Test Function)
def test_extractor():
    chain = get_extractor_chain()
    
    test_cases = [
        {
            "scheme_name": "PM-KISAN",
            "raw_eligibility": "All landholding farmers' families, which have cultivable landholding in their names. Exclusions apply for pensioners receiving Rs 10000 or more."
        },
        {
            "scheme_name": "PM-KMY",
            "raw_eligibility": "Small and Marginal Farmers holding cultivable land up to 2 hectares. Entry age between 18 to 40 years."
        },
        {
            "scheme_name": "i-Khedut Tractor Sahay",
            "raw_eligibility": "Farmers holding agricultural land in Gujarat. Priority to small/marginal farmers."
        }
    ]
    
    for case in test_cases:
        print(f"\nExtracting for: {case['scheme_name']}")
        result = chain.invoke(case)
        print(result.model_dump_json(indent=2) if hasattr(result, "model_dump_json") else result.json(indent=2))

if __name__ == "__main__":
    if "GOOGLE_API_KEY" in os.environ:
        test_extractor()
    else:
        print("GOOGLE_API_KEY not set. Skipping real API call. The Langchain + Gemini script is ready.")
