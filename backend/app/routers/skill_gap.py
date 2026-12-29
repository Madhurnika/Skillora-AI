from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.services.skill_gap_service import (
    analyze_user_skill_gaps,
    calculate_skill_gap,
)

router = APIRouter(
    prefix="/api/skill-gap",
    tags=["Skill Gap Analysis"],
)


class SkillGapRequest(BaseModel):
    current_level: str
    required_level: str = "Advanced"


@router.post("/calculate")
def calculate_gap(
    request: SkillGapRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        return calculate_skill_gap(
            request.current_level,
            request.required_level,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/analysis")
def get_user_skill_gap_analysis(
    required_level: str = Query(default="Advanced"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return analyze_user_skill_gaps(
            db,
            user_id=current_user.id,
            required_level=required_level,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
