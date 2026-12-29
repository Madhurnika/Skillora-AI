from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


# 1. Users Table
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    selected_role = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    assessments = relationship(
        "Assessment", back_populates="user", cascade="all, delete-orphan"
    )
    roadmaps = relationship(
        "LearningRoadmap", back_populates="user", cascade="all, delete-orphan"
    )
    resume_analyses = relationship(
        "ResumeAnalysis", back_populates="user", cascade="all, delete-orphan"
    )


# 2. Skills Table
class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(100))
    description = Column(Text)

    assessments = relationship("Assessment", back_populates="skill")
    roadmaps = relationship("LearningRoadmap", back_populates="skill")


# 3. Assessments Table
class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    score = Column(Float, nullable=False)
    max_score = Column(Float, nullable=False)
    difficulty = Column(String(20), default="Medium")
    details_json = Column(Text, nullable=True)
    assessed_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="assessments")
    skill = relationship("Skill", back_populates="assessments")


# 4. Learning Roadmaps Table
class LearningRoadmap(Base):
    __tablename__ = "learning_roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=True)
    skill_name = Column(String(100), nullable=True)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    priority = Column(String(30), default="Medium")
    estimated_duration = Column(String(50), nullable=True)
    topics = Column(Text, nullable=True)
    resources = Column(Text, nullable=True)
    status = Column(String(50), default="Not Started")
    target_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="roadmaps")
    skill = relationship("Skill", back_populates="roadmaps")
    milestones = relationship(
        "RoadmapMilestone", back_populates="roadmap", cascade="all, delete-orphan"
    )


# 5. Roadmap Milestones Table
class RoadmapMilestone(Base):
    __tablename__ = "roadmap_milestones"

    id = Column(Integer, primary_key=True, index=True)
    roadmap_id = Column(Integer, ForeignKey("learning_roadmaps.id"), nullable=False)
    stage = Column(String(100), nullable=False)
    title = Column(String(200), nullable=False)
    topic = Column(String(200), nullable=True)
    resource_url = Column(String(500), nullable=True)
    project_idea = Column(Text, nullable=True)
    week_number = Column(Integer, default=1)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    roadmap = relationship("LearningRoadmap", back_populates="milestones")


# 6. Resume Analyses Table
class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    target_role = Column(String(100), nullable=True)
    detected_skills_json = Column(Text, nullable=False)
    missing_skills_json = Column(Text, nullable=False)
    insights_json = Column(Text, nullable=False)
    suggestions_json = Column(Text, nullable=False)
    ai_powered = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="resume_analyses")
