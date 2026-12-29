from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Assessment, LearningRoadmap, Skill, User
from app.schemas.assessment import AnswerCheckRequest, AssessmentSubmit
from app.services.assessment_service import (
    check_single_answer,
    evaluate_assessment,
    get_proficiency_level,
    get_questions_for_skill,
)
from app.services.skill_gap_service import calculate_skill_gap

router = APIRouter(
    prefix="/api/assessments",
    tags=["Assessments"],
)


def _serialize_assessment(item: Assessment) -> dict:
    percentage = (
        round((item.score / item.max_score) * 100, 1) if item.max_score else 0.0
    )
    return {
        "assessment_id": item.id,
        "skill_id": item.skill_id,
        "skill_name": item.skill.name if item.skill else f"Skill #{item.skill_id}",
        "category": item.skill.category if item.skill else "General",
        "score": item.score,
        "max_score": item.max_score,
        "score_percentage": percentage,
        "proficiency_level": get_proficiency_level(percentage),
        "assessed_at": item.assessed_at,
    }


@router.get("/dashboard")
def get_dashboard_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    assessments = (
        db.query(Assessment)
        .options(joinedload(Assessment.skill))
        .filter(Assessment.user_id == current_user.id)
        .order_by(Assessment.assessed_at.desc())
        .all()
    )

    history = [_serialize_assessment(item) for item in assessments]

    # Latest score per unique skill
    latest_by_skill: dict[int, dict] = {}
    for entry in history:
        if entry["skill_id"] not in latest_by_skill:
            latest_by_skill[entry["skill_id"]] = entry

    latest_skills = list(latest_by_skill.values())
    skills_assessed = len(latest_skills)
    competency_score = (
        round(
            sum(s["score_percentage"] for s in latest_skills) / skills_assessed,
            1,
        )
        if skills_assessed
        else 0.0
    )
    skills_to_improve = sum(
        1 for s in latest_skills if s["score_percentage"] < 80
    )

    roadmaps = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .all()
    )
    roadmap_total = len(roadmaps)
    roadmap_completed = sum(1 for r in roadmaps if r.status == "Completed")
    learning_progress = (
        round((roadmap_completed / roadmap_total) * 100, 1)
        if roadmap_total > 0
        else 0.0
    )

    # Recommended learning activities based on lowest-scoring or unassessed skills
    recommended_activities = []
    weak_skills = sorted(
        [s for s in latest_skills if s["score_percentage"] < 80],
        key=lambda s: s["score_percentage"],
    )
    for ws in weak_skills[:3]:
        recommended_activities.append(
            {
                "type": "improve",
                "skill_id": ws["skill_id"],
                "skill_name": ws["skill_name"],
                "title": f"Improve {ws['skill_name']} ({ws['score_percentage']}%)",
                "description": f"Current level: {ws['proficiency_level']}. Review core concepts and practice to reach 80%+.",
                "action_path": "/roadmap",
            }
        )

    if len(recommended_activities) < 3:
        assessed_ids = set(latest_by_skill.keys())
        unassessed = (
            db.query(Skill)
            .filter(~Skill.id.in_(assessed_ids) if assessed_ids else True)
            .order_by(Skill.id.asc())
            .limit(3 - len(recommended_activities))
            .all()
        )
        for skill in unassessed:
            recommended_activities.append(
                {
                    "type": "assess",
                    "skill_id": skill.id,
                    "skill_name": skill.name,
                    "title": f"Assess {skill.name}",
                    "description": f"Evaluate your {skill.category or 'technical'} competency in {skill.name}.",
                    "action_path": "/assessment",
                }
            )

    skill_progress_chart = [
        {
            "skill_name": s["skill_name"],
            "score_percentage": s["score_percentage"],
            "target_percentage": 80,
            "proficiency_level": s["proficiency_level"],
        }
        for s in latest_skills
    ]

    return {
        "total_assessments": len(history),
        "skills_assessed": skills_assessed,
        "competency_score": competency_score,
        "skills_to_improve": skills_to_improve,
        "learning_progress": learning_progress,
        "roadmap_total": roadmap_total,
        "roadmap_completed": roadmap_completed,
        "assessment_history": history,
        "skill_progress_chart": skill_progress_chart,
        "recommended_activities": recommended_activities,
    }


@router.get("/history")
def get_assessment_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    assessments = (
        db.query(Assessment)
        .options(joinedload(Assessment.skill))
        .filter(Assessment.user_id == current_user.id)
        .order_by(Assessment.assessed_at.desc())
        .all()
    )
    return [_serialize_assessment(item) for item in assessments]


@router.get("/{skill_id}/questions")
def get_assessment_questions(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found",
        )

    questions = get_questions_for_skill(skill.name)
    if not questions:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No questions available for this skill",
        )

    return {
        "skill_id": skill.id,
        "skill_name": skill.name,
        "category": skill.category,
        "questions": questions,
    }


@router.post("/{skill_id}/check-answer")
def check_practice_answer(
    skill_id: int,
    payload: AnswerCheckRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found",
        )

    result = check_single_answer(
        skill.name, payload.question_id, payload.selected_answer
    )
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found for this skill",
        )
    return result


@router.post("/{skill_id}/submit")
def submit_assessment(
    skill_id: int,
    submission: AssessmentSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if submission.skill_id != skill_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Skill ID mismatch",
        )

    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found",
        )

    try:
        result = evaluate_assessment(skill.name, submission.answers)
        total_questions = result["total_questions"]
        correct_answers = result["correct_answers"]
        if total_questions == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No questions configured for this skill",
            )

        current_level = result["proficiency_level"]
        assessment = Assessment(
            user_id=current_user.id,
            skill_id=skill_id,
            score=correct_answers,
            max_score=total_questions,
        )

        db.add(assessment)
        db.commit()
        db.refresh(assessment)

        skill_gap = calculate_skill_gap(
            current_level=current_level,
            required_level="Advanced",
        )

        return {
            **result,
            "assessment_id": assessment.id,
            "user_id": current_user.id,
            "skill_id": skill.id,
            "skill_name": skill.name,
            "assessment_percentage": result["score_percentage"],
            "current_level": current_level,
            "skill_gap": skill_gap,
            "assessed_at": assessment.assessed_at,
            "message": "Assessment submitted successfully",
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as error:
        db.rollback()
        print("Assessment submission error:", error)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to submit assessment",
        )
