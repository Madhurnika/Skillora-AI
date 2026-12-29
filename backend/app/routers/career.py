from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.services.analytics_service import get_skill_growth_analytics
from app.services.career_assistant_service import ask_career_assistant
from app.services.role_service import (
    CAREER_ROLES,
    evaluate_placement_readiness,
    evaluate_role_match,
    get_role_by_id,
)

router = APIRouter(prefix="/api/career", tags=["Career & Analytics"])


class SelectRoleRequest(BaseModel):
    role_id: str


class AssistantRequest(BaseModel):
    message: str
    role_id: str | None = None


@router.get("/roles")
def list_roles():
    return CAREER_ROLES


@router.post("/select-role")
def select_role(
    payload: SelectRoleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = get_role_by_id(payload.role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Career role not found")
    current_user.selected_role = role["id"]
    db.commit()
    return {"selected_role": role["id"], "role_title": role["title"]}


@router.get("/match")
def get_role_match(
    role_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    effective_role = role_id or current_user.selected_role or "full-stack-developer"
    result = evaluate_role_match(db, current_user.id, effective_role)
    if not result:
        raise HTTPException(status_code=404, detail="Career role not found")
    return result


@router.get("/readiness")
def get_placement_readiness(
    role_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return evaluate_placement_readiness(db, current_user.id, role_id)


@router.get("/analytics")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_skill_growth_analytics(db, current_user.id)


@router.post("/assistant")
async def career_assistant(
    payload: AssistantRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    return await ask_career_assistant(
        db, current_user.id, payload.message.strip(), payload.role_id
    )
