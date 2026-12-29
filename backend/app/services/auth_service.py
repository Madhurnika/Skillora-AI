from fastapi import HTTPException, status
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.models import Assessment, LearningRoadmap, User
from app.schemas.user import UserRegister, UserUpdate

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password)


def register_user(db: Session, user_data: UserRegister):
    email = user_data.email.lower().strip()

    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        return None

    new_user = User(
        name=user_data.name.strip(),
        email=email,
        hashed_password=hash_password(user_data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def authenticate_user(db: Session, email: str, password: str):
    email = email.lower().strip()

    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user


def get_user_profile_summary(db: Session, user: User) -> dict:
    """Return user details combined with assessment and roadmap progress counts."""
    assessments = (
        db.query(Assessment)
        .filter(Assessment.user_id == user.id)
        .order_by(Assessment.assessed_at.desc())
        .all()
    )

    latest_by_skill: dict[int, float] = {}
    for item in assessments:
        if item.skill_id not in latest_by_skill:
            pct = (item.score / item.max_score) * 100 if item.max_score else 0.0
            latest_by_skill[item.skill_id] = pct

    average_score = (
        round(sum(latest_by_skill.values()) / len(latest_by_skill), 1)
        if latest_by_skill
        else 0.0
    )

    roadmaps = (
        db.query(LearningRoadmap).filter(LearningRoadmap.user_id == user.id).all()
    )
    roadmap_completed = sum(1 for r in roadmaps if r.status == "Completed")

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "total_assessments": len(assessments),
        "skills_assessed": len(latest_by_skill),
        "average_score": average_score,
        "roadmap_total": len(roadmaps),
        "roadmap_completed": roadmap_completed,
    }


def update_user_profile(db: Session, user: User, payload: UserUpdate) -> User:
    """Update authenticated user's name, email, or password with validation."""
    if payload.name is not None:
        cleaned_name = payload.name.strip()
        if len(cleaned_name) < 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Name must be at least 2 characters",
            )
        user.name = cleaned_name

    if payload.email is not None and payload.email != user.email:
        conflict = (
            db.query(User)
            .filter(User.email == payload.email, User.id != user.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already in use by another account",
            )
        user.email = payload.email

    if payload.new_password is not None:
        if not payload.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is required to set a new password",
            )
        if not verify_password(payload.current_password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )
        user.hashed_password = hash_password(payload.new_password)

    db.commit()
    db.refresh(user)
    return user
