"""
AI Service - Handles summarization, explanation, translation, eligibility checking
Uses HuggingFace models with fallback to rule-based processing
"""
import logging
import re
from typing import Optional, List, Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)

# Try to load HuggingFace models (graceful fallback if not available)
_summarizer = None
_translator_cache = {}


def _get_summarizer():
    global _summarizer
    if _summarizer is None:
        try:
            from transformers import pipeline
            _summarizer = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                device=-1  # CPU
            )
            logger.info("✅ BART summarizer loaded")
        except Exception as e:
            logger.warning(f"⚠️ Could not load BART model: {e}. Using fallback.")
    return _summarizer


class AIService:
    """Core AI processing service for government schemes"""

    @staticmethod
    def summarize(text: str, max_length: int = 500) -> str:
        """Summarize scheme text using BART or extractive fallback"""
        if not text or len(text.strip()) < 50:
            return text

        # Try HuggingFace BART
        summarizer = _get_summarizer()
        if summarizer:
            try:
                # Chunk text if too long
                chunks = AIService._chunk_text(text, max_chunk=1024)
                summaries = []
                for chunk in chunks[:3]:  # Limit to 3 chunks
                    result = summarizer(
                        chunk,
                        max_length=150,
                        min_length=50,
                        do_sample=False
                    )
                    summaries.append(result[0]["summary_text"])
                return " ".join(summaries)
            except Exception as e:
                logger.warning(f"BART summarization failed: {e}")

        # Fallback: Extractive summarization
        return AIService._extractive_summary(text, max_sentences=8)

    @staticmethod
    def explain_simple(text: str) -> str:
        """Convert complex government language to simple explanation"""
        if not text:
            return ""

        # Pattern-based simplification + key info extraction
        explanation_parts = []

        # Extract key info using patterns
        patterns = {
            "What is this scheme?": [
                r"(?:this scheme|the scheme|it) (?:aims?|intends?|seeks?) to ([^.]+)",
                r"(?:provides?|offers?|gives?) ([^.]+?) to (?:eligible|beneficiaries|citizens)",
            ],
            "Who can apply?": [
                r"(?:eligible|eligibility)[^\n]*?(?:who are|for)[^\n]*?([^.]+)",
                r"(?:applicants?|beneficiaries|citizens?) (?:who|between|aged|with)[^.]+",
            ],
            "What benefit will you get?": [
                r"(?:benefit|financial assistance|subsidy|grant|loan)[^\n]*?(?:of|worth|upto?|up to)[^\n]*?(₹[\d,]+|Rs\.?\s*[\d,]+)",
                r"(?:provides?|gives?|offers?) ([^.]*?(?:₹|rupees|lakh|crore)[^.]*)",
            ],
        }

        for section, section_patterns in patterns.items():
            found = []
            for pattern in section_patterns:
                matches = re.findall(pattern, text, re.IGNORECASE)
                found.extend(matches[:2])
            if found:
                explanation_parts.append(f"**{section}**\n" + "\n".join(f"• {m.strip()}" for m in found[:3]))

        if explanation_parts:
            return "\n\n".join(explanation_parts)

        # Generic fallback
        sentences = AIService._split_sentences(text)
        key_sentences = [s for s in sentences if any(
            kw in s.lower() for kw in ["benefit", "eligible", "apply", "provide", "scheme", "assist", "₹", "rupee"]
        )][:8]

        return "This government scheme:\n\n" + "\n".join(f"• {s.strip()}" for s in (key_sentences or sentences[:6]))

    @staticmethod
    def check_eligibility(scheme_text: str, user_profile: Dict[str, Any]) -> Dict[str, Any]:
        """Check if user is eligible based on scheme criteria"""
        criteria_met = []
        criteria_not_met = []
        criteria_unknown = []

        text_lower = scheme_text.lower()

        checks = [
            # Income checks
            {
                "pattern": r"annual income (?:below|less than|not exceeding|upto?) (?:₹|rs\.?)?\s*([\d,]+)",
                "field": "annual_income",
                "label": "Income Limit",
                "comparator": "less_than",
                "value_key": "limit"
            },
            # Age checks
            {
                "pattern": r"age (?:between|from)?\s*(\d+)\s*(?:to|-)\s*(\d+)",
                "field": "age",
                "label": "Age Range",
                "comparator": "between",
            },
        ]

        # Income eligibility
        income_match = re.search(r"annual income (?:below|less than|not exceeding|upto?) (?:₹|rs\.?)?\s*([\d,]+)", text_lower)
        if income_match and user_profile.get("annual_income"):
            limit = int(income_match.group(1).replace(",", ""))
            if user_profile["annual_income"] <= limit:
                criteria_met.append({"criterion": "Income Limit", "detail": f"Your income (₹{user_profile['annual_income']:,}) is within the limit of ₹{limit:,}"})
            else:
                criteria_not_met.append({"criterion": "Income Limit", "detail": f"Your income (₹{user_profile['annual_income']:,}) exceeds the limit of ₹{limit:,}"})

        # Age eligibility
        age_match = re.search(r"age (?:between|from)?\s*(\d+)\s*(?:to|-|and)\s*(\d+)", text_lower)
        if age_match and user_profile.get("age"):
            min_age, max_age = int(age_match.group(1)), int(age_match.group(2))
            if min_age <= user_profile["age"] <= max_age:
                criteria_met.append({"criterion": "Age Range", "detail": f"Your age ({user_profile['age']}) is within {min_age}-{max_age} years"})
            else:
                criteria_not_met.append({"criterion": "Age Range", "detail": f"Your age ({user_profile['age']}) is not within {min_age}-{max_age} years"})

        # State eligibility
        state_match = re.search(r"residents? of ([A-Za-z\s]+?)(?:\s+state|\s+only|\s+are|\.|,)", scheme_text)
        if state_match and user_profile.get("state"):
            required_state = state_match.group(1).strip()
            if required_state.lower() in user_profile["state"].lower() or user_profile["state"].lower() in required_state.lower():
                criteria_met.append({"criterion": "State", "detail": f"You are a resident of {user_profile['state']}"})
            else:
                criteria_not_met.append({"criterion": "State", "detail": f"This scheme is for residents of {required_state}"})

        # Occupation checks
        if user_profile.get("occupation"):
            occ_lower = user_profile["occupation"].lower()
            occ_keywords = {
                "farmer": ["farmer", "agricultural", "kisan", "cultivator"],
                "student": ["student", "education", "scholar"],
                "woman": ["women", "woman", "female", "mahila"],
            }
            for occ_type, keywords in occ_keywords.items():
                if any(kw in text_lower for kw in keywords):
                    if any(kw in occ_lower for kw in keywords) or occ_type in occ_lower:
                        criteria_met.append({"criterion": "Occupation", "detail": f"This scheme is for {occ_type}s like you"})
                    else:
                        criteria_not_met.append({"criterion": "Occupation", "detail": f"This scheme is primarily for {occ_type}s"})

        # Determine overall eligibility
        if criteria_not_met:
            eligible = False
            score = max(0, len(criteria_met) / max(len(criteria_met) + len(criteria_not_met), 1) * 100)
        elif criteria_met:
            eligible = True
            score = 100.0
        else:
            eligible = None  # Unknown
            score = 50.0

        return {
            "eligible": eligible,
            "score": round(score, 1),
            "criteria_met": criteria_met,
            "criteria_not_met": criteria_not_met,
            "criteria_unknown": criteria_unknown,
            "summary": (
                f"✅ You appear eligible for this scheme ({len(criteria_met)} criteria met)" if eligible
                else f"❌ You may not be eligible ({len(criteria_not_met)} criteria not met)" if eligible is False
                else "ℹ️ Unable to determine eligibility with the provided information"
            )
        }

    @staticmethod
    def translate(text: str, target_language: str) -> str:
        """Translate text to target language using deep-translator"""
        if target_language == "en" or not text:
            return text

        try:
            from deep_translator import GoogleTranslator
            # Chunk for long texts
            if len(text) > 4000:
                chunks = [text[i:i+4000] for i in range(0, len(text), 4000)]
                translated_chunks = []
                for chunk in chunks:
                    translated = GoogleTranslator(source='auto', target=target_language).translate(chunk)
                    translated_chunks.append(translated)
                return " ".join(translated_chunks)
            else:
                return GoogleTranslator(source='auto', target=target_language).translate(text)
        except Exception as e:
            logger.error(f"Translation error: {e}")
            return text  # Return original on failure

    @staticmethod
    def extract_eligibility_criteria(text: str) -> List[str]:
        """Extract eligibility criteria as bullet points"""
        criteria = []
        patterns = [
            r"(?:eligibility|eligible|criteria)[^\n]*\n((?:[-•*]\s*.+\n?)+)",
            r"(?:who can apply)[^\n]*\n((?:[-•*]\s*.+\n?)+)",
        ]
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                items = re.findall(r"[-•*]\s*(.+)", match)
                criteria.extend(items)

        if not criteria:
            # Sentence-level extraction
            sentences = AIService._split_sentences(text)
            for s in sentences:
                if any(kw in s.lower() for kw in ["must be", "should be", "required", "eligible", "below", "above", "between"]):
                    criteria.append(s.strip())
        return criteria[:10]

    @staticmethod
    def extract_benefits(text: str) -> List[str]:
        """Extract benefits from scheme text"""
        benefits = []
        patterns = [
            r"(?:benefits?|assistance|subsidy|grant|loan)[^\n]*[:\-]\s*\n?((?:[^\n]+\n?)+?)(?:\n\n|\Z)",
        ]
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                items = re.findall(r"[-•*]?\s*(.+)", match)
                benefits.extend([i.strip() for i in items if len(i.strip()) > 10])

        # Extract monetary benefits
        money_sentences = [s for s in AIService._split_sentences(text)
                          if re.search(r"₹|rs\.?|lakh|crore|rupees", s, re.IGNORECASE)]
        benefits.extend(money_sentences[:3])
        return list(set(benefits))[:8]

    @staticmethod
    def generate_chat_response(
        question: str,
        scheme_context: str,
        conversation_history: List[Dict],
        language: str = "en"
    ) -> str:
        """Generate contextual chat response about a scheme"""
        question_lower = question.lower()

        # Rule-based Q&A for common questions
        if any(kw in question_lower for kw in ["eligib", "qualify", "who can", "who is"]):
            criteria = AIService.extract_eligibility_criteria(scheme_context)
            if criteria:
                response = "Based on the scheme document, the eligibility criteria are:\n\n"
                response += "\n".join(f"• {c}" for c in criteria[:5])
                return response

        if any(kw in question_lower for kw in ["benefit", "get", "receive", "amount", "money", "₹"]):
            benefits = AIService.extract_benefits(scheme_context)
            if benefits:
                response = "The benefits provided under this scheme include:\n\n"
                response += "\n".join(f"• {b}" for b in benefits[:5])
                return response

        if any(kw in question_lower for kw in ["apply", "application", "how to", "process", "register"]):
            # Find application process
            apply_match = re.search(
                r"(?:how to apply|application process|to apply)[^\n]*\n?((?:[^\n]+\n?){1,8})",
                scheme_context, re.IGNORECASE
            )
            if apply_match:
                return f"To apply for this scheme:\n\n{apply_match.group(1).strip()}"
            return "To apply for this scheme, please visit the official government portal or your nearest district office with required documents."

        if any(kw in question_lower for kw in ["document", "required", "needed", "papers"]):
            # Find documents
            doc_match = re.search(
                r"(?:documents? required|required documents?)[^\n]*\n?((?:[-•*]?.+\n?){1,10})",
                scheme_context, re.IGNORECASE
            )
            if doc_match:
                return f"Documents required for this scheme:\n\n{doc_match.group(1).strip()}"
            return "Common documents required: Aadhaar Card, Income Certificate, Address Proof, Bank Passbook, Passport-size photos."

        if any(kw in question_lower for kw in ["summary", "explain", "what is", "tell me about", "describe"]):
            summary = AIService._extractive_summary(scheme_context, max_sentences=5)
            return f"Here's a brief overview:\n\n{summary}"

        # Generic fallback using context
        sentences = AIService._split_sentences(scheme_context)
        relevant = [s for s in sentences if any(
            word in s.lower() for word in question_lower.split() if len(word) > 3
        )]

        if relevant:
            return f"Based on the scheme information:\n\n" + "\n".join(f"• {s.strip()}" for s in relevant[:4])

        return ("I can help you understand this government scheme. You can ask me about:\n\n"
                "• **Eligibility criteria** - Who can apply?\n"
                "• **Benefits** - What will you receive?\n"
                "• **How to apply** - Application process\n"
                "• **Documents** - What documents are needed?\n\n"
                "What would you like to know?")

    # ── Private helpers ───────────────────────────────────────────────────────

    @staticmethod
    def _chunk_text(text: str, max_chunk: int = 1024) -> List[str]:
        words = text.split()
        chunks = []
        current = []
        current_len = 0
        for word in words:
            if current_len + len(word) > max_chunk:
                chunks.append(" ".join(current))
                current = [word]
                current_len = len(word)
            else:
                current.append(word)
                current_len += len(word) + 1
        if current:
            chunks.append(" ".join(current))
        return chunks

    @staticmethod
    def _split_sentences(text: str) -> List[str]:
        sentences = re.split(r'(?<=[.!?])\s+', text)
        return [s.strip() for s in sentences if len(s.strip()) > 20]

    @staticmethod
    def _extractive_summary(text: str, max_sentences: int = 8) -> str:
        sentences = AIService._split_sentences(text)
        if not sentences:
            return text[:500]

        # Score sentences by keyword frequency
        keywords = ["scheme", "benefit", "eligible", "apply", "government", "provide",
                   "assist", "₹", "rupee", "lakh", "crore", "objective", "purpose"]

        scored = []
        for i, sentence in enumerate(sentences):
            score = sum(kw in sentence.lower() for kw in keywords)
            score += 2 if i < 3 else 0  # Prefer early sentences
            scored.append((score, i, sentence))

        scored.sort(key=lambda x: (-x[0], x[1]))
        top_sentences = sorted(scored[:max_sentences], key=lambda x: x[1])
        return " ".join(s[2] for s in top_sentences)


# Singleton instance
ai_service = AIService()
