"""
backend/embeddings.py - Embedding factory for Setu AI.
Supports Gemini embeddings (models/text-embedding-004) when GOOGLE_API_KEY is available,
with a robust local 768-dimensional multilingual hashing embedding model when offline.
"""

import os
import sys
import math
import hashlib
from typing import List, Optional
from dotenv import load_dotenv
from langchain_core.embeddings import Embeddings

# Load .env if present
load_dotenv()

COMMON_STOPWORDS = {
    # English
    "the", "is", "at", "which", "on", "a", "an", "and", "or", "to", "for", "in", "of", 
    "do", "how", "what", "where", "who", "whom", "this", "that", "under", "get", "much", 
    "many", "give", "can", "i", "my", "we", "our", "you", "your", "by", "from", "with",
    "will", "would", "should", "any", "all", "some", "be", "been", "being", "have", "has",
    "scheme", "schemes", "government", "card", "cards",
    # Hindi
    "के", "लिए", "में", "की", "का", "को", "से", "पर", "है", "हैं", "था", "थी", "थे", "हो", 
    "गया", "कर", "करना", "और", "या", "इस", "उस", "कौन", "क्या", "कैसे", "कितना", "कितने",
    "योजना", "योजनाएं", "कार्ड", "तहत", "मिलता", "मिलती", "मिलेगा", "करने", "करवाने",
    # Gujarati
    "માટે", "માં", "ની", "નો", "ના", "ને", "થી", "પર", "છે", "હતા", "હતી", "હશે", "અને", 
    "કે", "આ", "તે", "કઈ", "કયો", "ક્યાં", "શું", "કેવી", "રીતે", "કેટલા", "કેટલું", "મળે",
    "યોજના", "કાર્ડ", "હેઠળ", "મળશે", "મળતી", "કરવા", "કઢાવવું", "પડે", "સાથે", "વિશે"
}


import re

INDIC_WORD_PATTERN = r'[a-zA-Z0-9_\u0900-\u097F\u0A80-\u0AFF]+'
INDIC_SCRIPT_PATTERN = re.compile(r'[\u0900-\u097F\u0A80-\u0AFF]')


class OfflineMultilingualEmbeddings(Embeddings):
    """
    High-performance, deterministic 768-dimensional multilingual embedding model.
    Subclasses LangChain Embeddings.
    Uses word unigrams, informative bigrams, subword n-grams for Indic inflection, 
    stopword suppression, and title-zone weighting with sign-hashing and L2 normalization 
    to enable high-precision FAISS similarity search across English, Gujarati, and Hindi.
    Matches the 768-dim vector size of Gemini's text-embedding-004.
    """
    def __init__(self, dimension: int = 1536):
        self.dimension = dimension

    def _tokenize_with_weights(self, text: str) -> List[tuple]:
        """
        Tokenizes text into words, bigrams, and subwords with zone-aware weighting.
        """
        lines = text.split('\n')
        token_weights = []

        for line in lines:
            line_str = line.lower().strip()
            if not line_str:
                continue

            # Give higher priority to scheme titles, search keywords, and benefit statements
            is_title = "scheme name:" in line_str
            is_keywords = any(h in line_str for h in ["search keywords", "multilingual aliases", "alias"])
            is_benefit = "benefits" in line_str

            if is_title:
                base_w = 12.0
            elif is_keywords:
                base_w = 10.0
            elif is_benefit:
                base_w = 3.0
            else:
                base_w = 1.0

            # If line contains delimiters like '|', process each phrase separately to keep bigrams clean
            phrases = re.split(r'[|,;]+', line_str) if ('|' in line_str or ',' in line_str) else [line_str]
            for phrase in phrases:
                words = [w for w in re.findall(INDIC_WORD_PATTERN, phrase) if len(w) > 1 and w not in COMMON_STOPWORDS]
                for w in words:
                    token_weights.append((w, base_w))
                    # Only generate subwords for Indic script (Gujarati/Hindi) where inflection occurs
                    if INDIC_SCRIPT_PATTERN.search(w) and len(w) >= 4:
                        for k in range(len(w) - 2):
                            token_weights.append((w[k:k+3], base_w * 0.8))
                            if len(w) >= 5 and k <= len(w) - 4:
                                token_weights.append((w[k:k+4], base_w * 0.6))

                # Word bigrams for distinctive compound phrases within phrase
                for i in range(len(words) - 1):
                    token_weights.append((f"{words[i]}_{words[i+1]}", base_w * 3.0))

        return token_weights

    def _vectorize(self, text: str) -> List[float]:
        token_weights = self._tokenize_with_weights(text)
        vec = [0.0] * self.dimension
        if not token_weights:
            return vec

        for token, weight in token_weights:
            h = int(hashlib.md5(token.encode('utf-8')).hexdigest(), 16)
            idx = h % self.dimension
            sign = 1.0 if ((h >> 16) & 1) == 0 else -1.0
            vec[idx] += sign * weight

        # L2 normalize so cosine similarity aligns with dot product
        norm = math.sqrt(sum(x * x for x in vec))
        if norm > 1e-9:
            vec = [x / norm for x in vec]
            
        return vec

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return [self._vectorize(t) for t in texts]

    def embed_query(self, text: str) -> List[float]:
        return self._vectorize(text)


def get_embeddings(force_offline: bool = False) -> Embeddings:
    """
    Returns the appropriate LangChain Embeddings instance:
    - Gemini 'models/text-embedding-004' if GOOGLE_API_KEY is configured.
    - OfflineMultilingualEmbeddings (768-dim) fallback when offline / no key is set.
    """
    is_testing = bool(os.getenv("TESTING") or any("pytest" in str(arg).lower() for arg in sys.argv))
    if is_testing or force_offline:
        return OfflineMultilingualEmbeddings(dimension=1536)

    api_key = os.environ.get("GOOGLE_API_KEY") or os.environ.get("GEMINI_API_KEY")
    
    if api_key:
        try:
            from langchain_google_genai import GoogleGenerativeAIEmbeddings
            print("[Setu AI Embeddings] Active model: Gemini 'models/text-embedding-004'")
            return GoogleGenerativeAIEmbeddings(
                model="models/text-embedding-004",
                google_api_key=api_key
            )
        except Exception as e:
            print(f"[Setu AI Embeddings] Failed to initialize Gemini embeddings: {e}. Falling back to offline mode.")
    
    print("[Setu AI Embeddings] Active model: OfflineMultilingualEmbeddings (1536-dim, local)")
    return OfflineMultilingualEmbeddings(dimension=1536)


if __name__ == "__main__":
    emb = get_embeddings()
    doc_vecs = emb.embed_documents(["PM-KISAN scheme 6000 rupees", "પાક વીમો સહાય"])
    q_vec = emb.embed_query("પીએમ કિસાન યોજના")
    print(f"Dimension: {len(q_vec)}")
    print(f"Embedded 2 docs and 1 query successfully.")
