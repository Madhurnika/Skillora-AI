from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import LearningRoadmap, RoadmapMilestone, User
from app.services.adaptive_assessment_service import (
    evaluate_adaptive_submission,
    get_adaptive_questions,
)
from app.services.role_service import evaluate_role_match

router = APIRouter(prefix="/api/adaptive", tags=["Adaptive Assessment & Roadmap"])


class AnswerItem(BaseModel):
    question_id: str
    selected_index: int


class AdaptiveSubmitRequest(BaseModel):
    skill_name: str
    difficulty: str = "Medium"
    answers: list[AnswerItem]


class GenerateRoadmapRequest(BaseModel):
    role_id: str | None = None


class ToggleMilestoneRequest(BaseModel):
    is_completed: bool


@router.get("/questions")
def fetch_adaptive_questions(
    topic: str | None = None,
    difficulty: str = "Medium",
    current_user: User = Depends(get_current_user),
):
    questions = get_adaptive_questions(topic, difficulty)
    return [
        {
            "id": q["id"],
            "topic": q["topic"],
            "difficulty": q["difficulty"],
            "question": q["question"],
            "options": q["options"],
        }
        for q in questions
    ]


@router.post("/submit")
def submit_adaptive_assessment(
    payload: AdaptiveSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.answers:
        raise HTTPException(status_code=400, detail="At least one answer is required")
    return evaluate_adaptive_submission(
        db=db,
        user_id=current_user.id,
        skill_name=payload.skill_name,
        difficulty=payload.difficulty,
        answers=[a.model_dump() for a in payload.answers],
    )


@router.post("/roadmap/generate")
def generate_personalized_roadmap(
    payload: GenerateRoadmapRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    effective_role = payload.role_id or current_user.selected_role or "full-stack-developer"
    match = evaluate_role_match(db, current_user.id, effective_role)
    if not match:
        raise HTTPException(status_code=404, detail="Career role not found")

    gaps = match["missing_skills"] + match["skills_requiring_improvement"]
    if not gaps:
        gaps = [{"skill": "System Design", "gap": 15}, {"skill": "Mock Interviews", "gap": 10}]

    roadmap = LearningRoadmap(
        user_id=current_user.id,
        skill_name=match["role_title"],
        title=f"{match['role_title']} Personalized Roadmap",
        description=f"Targeted learning path to close {len(gaps)} skill gaps for {match['role_title']}.",
        priority="High",
        estimated_duration=f"{max(len(gaps), 2) * 2} Weeks",
        status="In Progress",
    )
    db.add(roadmap)
    db.commit()
    db.refresh(roadmap)

    stages = ["Foundation", "Core Mastery", "Applied Projects", "Placement Prep"]
    created_milestones = []
    for idx, gap in enumerate(gaps[:6]):
        skill_name = gap["skill"]
        stage = stages[min(idx, len(stages) - 1)]
        milestone = RoadmapMilestone(
            roadmap_id=roadmap.id,
            stage=stage,
            title=f"Master {skill_name} Fundamentals & Patterns",
            topic=skill_name,
            resource_url=f"https://roadmap.sh/search?q={skill_name.replace(' ', '+')}",
            project_idea=f"Build a portfolio-ready {skill_name} mini-project with unit tests and README.",
            week_number=idx + 1,
            is_completed=False,
        )
        db.add(milestone)
        created_milestones.append(milestone)

    db.commit()
    for m in created_milestones:
        db.refresh(m)

    return {
        "roadmap_id": roadmap.id,
        "title": roadmap.title,
        "role_title": match["role_title"],
        "milestones": [
            {
                "id": m.id,
                "stage": m.stage,
                "title": m.title,
                "topic": m.topic,
                "resource_url": m.resource_url,
                "project_idea": m.project_idea,
                "week_number": m.week_number,
                "is_completed": m.is_completed,
            }
            for m in created_milestones
        ],
    }


@router.get("/roadmap/milestones")
def list_user_milestones(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    milestones = (
        db.query(RoadmapMilestone)
        .join(LearningRoadmap, RoadmapMilestone.roadmap_id == LearningRoadmap.id)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(RoadmapMilestone.week_number.asc(), RoadmapMilestone.id.asc())
        .all()
    )
    return [
        {
            "id": m.id,
            "roadmap_id": m.roadmap_id,
            "stage": m.stage,
            "title": m.title,
            "topic": m.topic,
            "resource_url": m.resource_url,
            "project_idea": m.project_idea,
            "week_number": m.week_number,
            "is_completed": m.is_completed,
        }
        for m in milestones
    ]


@router.patch("/roadmap/milestones/{milestone_id}")
def toggle_milestone(
    milestone_id: int,
    payload: ToggleMilestoneRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    milestone = (
        db.query(RoadmapMilestone)
        .join(LearningRoadmap, RoadmapMilestone.roadmap_id == LearningRoadmap.id)
        .filter(
            RoadmapMilestone.id == milestone_id,
            LearningRoadmap.user_id == current_user.id,
        )
        .first()
    )
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    milestone.is_completed = payload.is_completed
    milestone.completed_at = datetime.now(timezone.utc) if payload.is_completed else None
    db.commit()
    return {"id": milestone.id, "is_completed": milestone.is_completed}
