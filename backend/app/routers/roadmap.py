from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.roadmap import (
    RoadmapCreate,
    RoadmapGenerateRequest,
    RoadmapItemResponse,
    RoadmapStatusUpdate,
)
from app.services.roadmap_service import (
    create_custom_roadmap_item,
    delete_roadmap_item,
    generate_roadmap_for_user,
    list_user_roadmaps,
    update_roadmap_status,
)

router = APIRouter(prefix="/api/roadmap", tags=["Learning Roadmap"])


@router.get("")
@router.get("/", include_in_schema=False)
def get_user_roadmap(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_user_roadmaps(db, current_user.id)


@router.post("/generate")
def generate_personalized_roadmap(
    payload: RoadmapGenerateRequest = RoadmapGenerateRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return generate_roadmap_for_user(
        db,
        user_id=current_user.id,
        required_level=payload.required_level,
    )


@router.post("", response_model=RoadmapItemResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=RoadmapItemResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_roadmap_item(
    payload: RoadmapCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_custom_roadmap_item(db, current_user.id, payload)


@router.patch("/{roadmap_id}", response_model=RoadmapItemResponse)
def patch_roadmap_status(
    roadmap_id: int,
    payload: RoadmapStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_roadmap_status(db, current_user.id, roadmap_id, payload.status)


@router.delete("/{roadmap_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_roadmap_item(
    roadmap_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    delete_roadmap_item(db, current_user.id, roadmap_id)
    return None
