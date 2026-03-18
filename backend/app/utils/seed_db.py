"""
Database seeder - populates the database with sample government schemes
Run: python -m app.utils.seed_db
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from app.core.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.scheme import Scheme, SchemeCategory, SchemeStatus
from app.core.security import get_password_hash
from app.core.config import settings
import logging
import uuid

logger = logging.getLogger(__name__)

SAMPLE_SCHEMES = [
    {
        "title": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "summary": "PM-KISAN provides income support of ₹6,000 per year to all landholding farmer families across India. The amount is paid in three equal installments of ₹2,000 directly to the bank accounts of the beneficiaries.",
        "simple_explanation": "**What is this scheme?**\n• The government gives ₹6,000 per year directly to farmers\n• Money is sent in 3 payments of ₹2,000 each\n• Amount is transferred directly to bank account\n\n**Who can apply?**\n• All farmer families who own farmland\n• Both small and big farmers are eligible\n• Farmer must have land records in their name\n\n**What benefit will you get?**\n• ₹6,000 per year in financial support\n• 3 installments of ₹2,000 every 4 months",
        "eligibility_criteria": [
            "Must be a farmer family with landholding",
            "Should have a bank account linked with Aadhaar",
            "Land should be in farmer's name or family name",
            "Income tax payers are not eligible",
            "Government employees not eligible"
        ],
        "benefits": [
            "₹6,000 per year direct income support",
            "3 equal installments of ₹2,000",
            "Direct Bank Transfer (DBT) to farmer's account"
        ],
        "how_to_apply": "Apply at your nearest Common Service Centre (CSC) or visit pmkisan.gov.in. Required: Aadhaar card, land records, bank passbook.",
        "documents_required": ["Aadhaar Card", "Land Records / Khasra-Khatauni", "Bank Account Passbook", "Passport Size Photo"],
        "category": SchemeCategory.AGRICULTURE,
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "is_featured": True,
        "tags": ["farmer", "income support", "direct benefit", "agriculture"],
    },
    {
        "title": "Ayushman Bharat – Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
        "summary": "PM-JAY is the world's largest health insurance scheme providing health coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalization to over 10.74 crore poor and vulnerable families.",
        "simple_explanation": "**What is this scheme?**\n• Free health insurance of ₹5 lakh per family every year\n• Covers hospital treatment for serious illnesses\n• Available at government and empanelled private hospitals\n\n**Who can apply?**\n• Poor and lower-middle class families\n• Families listed in SECC-2011 data\n• No age limit – covers all family members\n\n**What benefit will you get?**\n• ₹5,00,000 health cover per family per year\n• Cashless treatment at 25,000+ hospitals\n• Covers 1,500+ medical procedures",
        "eligibility_criteria": [
            "Family must be listed in SECC-2011 (Socio Economic Caste Census)",
            "No age restriction on family members",
            "Covers all pre-existing conditions from day one",
            "Annual income below ₹2.5 lakh (state-wise variation)"
        ],
        "benefits": [
            "₹5 lakh cashless health insurance per family/year",
            "Covers 1,500+ medical and surgical procedures",
            "Available at 25,000+ empanelled hospitals",
            "Pre and post hospitalization expenses covered",
            "No premium to be paid by beneficiary"
        ],
        "how_to_apply": "Check eligibility at pmjay.gov.in or call 14555. Visit your nearest Ayushman Mitra at government hospitals.",
        "documents_required": ["Aadhaar Card", "Ration Card", "Income Certificate"],
        "category": SchemeCategory.HEALTH,
        "ministry": "Ministry of Health and Family Welfare",
        "is_featured": True,
        "tags": ["health", "insurance", "hospital", "free treatment", "BPL"],
    },
    {
        "title": "Pradhan Mantri Awas Yojana – Urban (PMAY-U)",
        "summary": "PMAY-U aims to provide housing for all in urban areas by 2022. It provides interest subsidy on home loans for EWS/LIG/MIG categories, helping urban poor and middle-class families own their homes.",
        "simple_explanation": "**What is this scheme?**\n• Government helps you buy or build your own house\n• Provides interest subsidy on home loans\n• Covers economically weaker and middle-income families\n\n**Who can apply?**\n• Families with annual income up to ₹18 lakh\n• Should not own a pucca house anywhere in India\n• Must be an Indian citizen\n\n**What benefit will you get?**\n• Interest subsidy of 3-6.5% on home loans\n• Subsidy up to ₹2.67 lakh credited to loan account\n• Loan tenure up to 20 years",
        "eligibility_criteria": [
            "Annual household income: EWS up to ₹3L, LIG ₹3-6L, MIG-I ₹6-12L, MIG-II ₹12-18L",
            "Should not own a pucca house in India",
            "First-time home buyer",
            "For MIG, at least one female family member must be co-owner"
        ],
        "benefits": [
            "6.5% interest subsidy for EWS/LIG on loans up to ₹6 lakh",
            "4% subsidy for MIG-I on loans up to ₹9 lakh",
            "3% subsidy for MIG-II on loans up to ₹12 lakh",
            "Maximum subsidy amount: ₹2.67 lakh (EWS/LIG)"
        ],
        "how_to_apply": "Apply through banks, housing finance companies, or visit pmaymis.gov.in",
        "documents_required": ["Aadhaar Card", "Income Proof", "Address Proof", "Bank Statements", "Property Documents"],
        "category": SchemeCategory.HOUSING,
        "ministry": "Ministry of Housing and Urban Affairs",
        "is_featured": True,
        "tags": ["housing", "home loan", "subsidy", "urban", "shelter"],
    },
    {
        "title": "PM Mudra Yojana (PMMY)",
        "summary": "Pradhan Mantri MUDRA Yojana provides micro-finance loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises. It helps small businesses access formal credit without collateral.",
        "simple_explanation": "**What is this scheme?**\n• Government loans for small businesses and self-employment\n• No collateral required for loans\n• Three categories: Shishu (₹50K), Kishor (₹5L), Tarun (₹10L)\n\n**Who can apply?**\n• Anyone starting a small business\n• Existing small business owners needing funds\n• Street vendors, shopkeepers, artisans, farmers for allied activities\n\n**What benefit will you get?**\n• Loan up to ₹10 lakh without collateral\n• Competitive interest rates\n• MUDRA card for working capital",
        "eligibility_criteria": [
            "Non-farm income generating activities",
            "Business in manufacturing, trading, or services",
            "Good credit history (for higher amounts)",
            "Age 18 years and above",
            "Indian citizenship"
        ],
        "benefits": [
            "Shishu: Loans up to ₹50,000",
            "Kishor: Loans from ₹50,001 to ₹5 lakh",
            "Tarun: Loans from ₹5 lakh to ₹10 lakh",
            "No collateral required",
            "MUDRA Debit Card for working capital management"
        ],
        "how_to_apply": "Apply at any bank, MFI, or NBFC. Visit mudra.org.in for more information.",
        "documents_required": ["Aadhaar Card", "PAN Card", "Business Proof", "Address Proof", "Bank Statements (6 months)"],
        "category": SchemeCategory.FINANCIAL,
        "ministry": "Ministry of Finance",
        "is_featured": True,
        "tags": ["business", "loan", "entrepreneur", "self-employment", "mudra"],
    },
    {
        "title": "Sukanya Samriddhi Yojana (SSY)",
        "summary": "Sukanya Samriddhi Yojana is a small deposit savings scheme for the girl child, designed to meet education and marriage expenses. It offers high interest rates (currently 8.2% p.a.) with tax benefits.",
        "simple_explanation": "**What is this scheme?**\n• Special savings account for girl child's future\n• High interest rate – currently 8.2% per year\n• Tax-free returns and deposits\n\n**Who can apply?**\n• Parents or guardians of girl child\n• Girl child must be below 10 years of age\n• Maximum 2 girl children per family (3 if twins)\n\n**What benefit will you get?**\n• 8.2% annual interest (revised quarterly)\n• Tax deduction under Section 80C up to ₹1.5 lakh\n• Maturity after 21 years from account opening",
        "eligibility_criteria": [
            "Girl child below 10 years of age",
            "Indian citizenship",
            "Maximum 2 accounts per family (1 per girl child)",
            "Parent or legal guardian must open the account"
        ],
        "benefits": [
            "High interest rate: 8.2% per annum",
            "Tax deduction under Section 80C up to ₹1.5 lakh",
            "Maturity amount fully tax-free",
            "Minimum deposit: ₹250 per year",
            "Maximum deposit: ₹1.5 lakh per year"
        ],
        "how_to_apply": "Open account at any Post Office or authorized bank with girl child's birth certificate and Aadhaar.",
        "documents_required": ["Girl Child's Birth Certificate", "Parent's Aadhaar", "Parent's PAN Card", "Address Proof"],
        "category": SchemeCategory.WOMEN,
        "ministry": "Ministry of Finance",
        "is_featured": True,
        "tags": ["girl child", "savings", "education", "women", "tax benefit"],
    },
    {
        "title": "National Scholarship Portal (NSP)",
        "summary": "The National Scholarship Portal is a one-stop solution for students to apply for various central government scholarships. It covers pre-matric, post-matric, and merit-cum-means scholarships for SC/ST/OBC and minority students.",
        "simple_explanation": "**What is this scheme?**\n• One platform for all government scholarships\n• Covers school and college students\n• Multiple scholarships for different categories\n\n**Who can apply?**\n• SC/ST/OBC/Minority students\n• Students with annual family income below ₹2.5 lakh\n• Students with good academic performance\n\n**What benefit will you get?**\n• Scholarships ranging from ₹1,000 to ₹20,000 per year\n• Direct transfer to student's bank account\n• Covers tuition and living expenses",
        "eligibility_criteria": [
            "Indian student studying in recognized institution",
            "Family annual income below ₹2.5 lakh (varies by scheme)",
            "Minimum 50% marks in previous examination",
            "SC/ST/OBC/Minority category (for category-specific scholarships)",
            "Not receiving any other scholarship"
        ],
        "benefits": [
            "Pre-matric: ₹1,000-3,500 per annum",
            "Post-matric: Up to ₹20,000 per annum",
            "Covers tuition, hostel, and book allowances",
            "Direct bank transfer",
            "Available for studies abroad for meritorious students"
        ],
        "how_to_apply": "Register at scholarships.gov.in with your educational and personal details.",
        "documents_required": ["Aadhaar Card", "Income Certificate", "Caste Certificate (if applicable)", "Mark Sheets", "Bank Passbook", "Institution Admission Proof"],
        "category": SchemeCategory.EDUCATION,
        "ministry": "Ministry of Education",
        "is_featured": False,
        "tags": ["scholarship", "student", "education", "SC/ST", "minority", "OBC"],
    },
]


def seed_database():
    """Seed the database with initial data"""
    # Create tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Create admin user
        admin_exists = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
        if not admin_exists:
            admin = User(
                id=str(uuid.uuid4()),
                email=settings.ADMIN_EMAIL,
                full_name="Admin User",
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
                role=UserRole.ADMIN,
                is_active=True,
                is_verified=True,
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            logger.info(f"✅ Admin user created: {settings.ADMIN_EMAIL}")
        else:
            admin = admin_exists

        # Create sample schemes
        from slugify import slugify
        for scheme_data in SAMPLE_SCHEMES:
            title = scheme_data["title"]
            slug = slugify(title)

            existing = db.query(Scheme).filter(Scheme.slug == slug).first()
            if existing:
                continue

            scheme = Scheme(
                id=str(uuid.uuid4()),
                title=title,
                slug=slug,
                summary=scheme_data["summary"],
                simple_explanation=scheme_data.get("simple_explanation", ""),
                eligibility_criteria=scheme_data.get("eligibility_criteria", []),
                benefits=scheme_data.get("benefits", []),
                how_to_apply=scheme_data.get("how_to_apply", ""),
                documents_required=scheme_data.get("documents_required", []),
                category=scheme_data["category"],
                ministry=scheme_data.get("ministry", ""),
                is_featured=scheme_data.get("is_featured", False),
                tags=scheme_data.get("tags", []),
                status=SchemeStatus.ACTIVE,
                ai_processed=True,
                uploaded_by=admin.id,
                original_text=scheme_data["summary"],
            )
            db.add(scheme)

        db.commit()
        logger.info(f"✅ Seeded {len(SAMPLE_SCHEMES)} sample schemes")
        print("✅ Database seeded successfully!")
        print(f"   Admin: {settings.ADMIN_EMAIL} / {settings.ADMIN_PASSWORD}")

    except Exception as e:
        db.rollback()
        logger.error(f"❌ Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    seed_database()
