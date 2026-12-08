"""
backend/models/db_models.py - SQLAlchemy ORM models mapping to PostgreSQL tables.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from backend.database import Base


class Scheme(Base):
    """
    Represents an agricultural government scheme stored in the database.
    """
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True)
    scheme_name = Column(String(255), nullable=False, index=True)
    department = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    benefit = Column(Text, nullable=True)
    raw_eligibility_text = Column(Text, nullable=True)
    application_link = Column(String(255), nullable=True)

    # Relationship to structured eligibility rules (1-to-1)
    eligibility_rules = relationship(
        "EligibilityRule",
        back_populates="scheme",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="joined"
    )

    def __repr__(self):
        return f"<Scheme(id={self.id}, name='{self.scheme_name}')>"


class EligibilityRule(Base):
    """
    Structured rule constraints for a scheme (land, income, state, age, category, etc.)
    """
    __tablename__ = "eligibility_rules"

    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id"), nullable=True, unique=True)
    age_min = Column(Integer, nullable=True)
    age_max = Column(Integer, nullable=True)
    land_size_max = Column(Float, nullable=True)
    income_max = Column(Float, nullable=True)
    state = Column(String(100), nullable=True)
    category = Column(String(100), nullable=True)
    occupation = Column(String(100), nullable=True)
    gender = Column(String(50), nullable=True)
    other_conditions = Column(Text, nullable=True)

    # Back-reference to scheme
    scheme = relationship("Scheme", back_populates="eligibility_rules")

    def __repr__(self):
        return f"<EligibilityRule(id={self.id}, scheme_id={self.scheme_id}, state='{self.state}')>"


class User(Base):
    """
    Farmer / User entity identified by phone number.
    Supports secure authentication via password/PIN and mobile OTP.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    phone_number = Column(String(20), unique=True, nullable=False, index=True)
    full_name = Column(String(150), nullable=True)
    email = Column(String(150), nullable=True)
    password_hash = Column(String(255), nullable=True)
    state = Column(String(100), nullable=True, default="Gujarat")
    district = Column(String(100), nullable=True, default="Rajkot")
    role = Column(String(50), default="farmer")
    is_active = Column(Boolean, default=True)
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # 1-to-1 relationship with UserProfile
    profile = relationship(
        "UserProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="joined"
    )

    def __repr__(self):
        return f"<User(id={self.id}, phone='{self.phone_number}', name='{self.full_name}')>"


class UserProfile(Base):
    """
    Detailed farmer demographics, farm profile, and socioeconomic indicators.
    """
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, unique=True)
    age = Column(Integer, nullable=True)
    land_size = Column(Float, nullable=True)
    income = Column(Float, nullable=True)
    state = Column(String(100), nullable=True)
    category = Column(String(100), nullable=True)
    occupation = Column(String(100), nullable=True)
    gender = Column(String(50), nullable=True)

    # Back-reference to user
    user = relationship("User", back_populates="profile")

    def __repr__(self):
        return f"<UserProfile(id={self.id}, user_id={self.user_id}, state='{self.state}')>"


class SchemeApplication(Base):
    """
    Farmer online scheme applications filed through Setu AI.
    """
    __tablename__ = "scheme_applications"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(String(50), unique=True, index=True, nullable=False)
    scheme_id = Column(Integer, nullable=True)
    scheme_name = Column(String(255), nullable=False)
    farmer_name = Column(String(150), nullable=False)
    phone_number = Column(String(20), nullable=False, index=True)
    aadhaar_number = Column(String(20), nullable=True)
    state = Column(String(100), nullable=True, default="Gujarat")
    district = Column(String(100), nullable=True, default="Rajkot")
    taluka = Column(String(100), nullable=True)
    village = Column(String(100), nullable=True)
    land_size = Column(Float, nullable=True)
    survey_number = Column(String(50), nullable=True)
    bank_account = Column(String(50), nullable=True)
    ifsc_code = Column(String(20), nullable=True)
    documents_json = Column(Text, nullable=True)
    status = Column(String(50), default="Submitted")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<SchemeApplication(id={self.id}, app_id='{self.application_id}', scheme='{self.scheme_name}')>"


class UserReview(Base):
    """
    Farmer & citizen feedback and star ratings submitted on Setu AI.
    """
    __tablename__ = "user_reviews"

    id = Column(Integer, primary_key=True, index=True)
    reviewer_name = Column(String(100), nullable=False)
    location = Column(String(120), nullable=True)
    rating = Column(Integer, nullable=False)
    category = Column(String(60), nullable=False, default="Overall Platform")
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    def __repr__(self):
        return f"<UserReview(id={self.id}, rating={self.rating}, category='{self.category}')>"


