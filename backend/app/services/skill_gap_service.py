from sqlalchemy.orm import Session, joinedload

from app.models import Assessment, Skill
from app.services.assessment_service import get_proficiency_level

PROFICIENCY_SCORES = {
    "Needs Improvement": 1,
    "Beginner": 2,
    "Intermediate": 3,
    "Advanced": 4,
}

TARGET_PERCENTAGES = {
    "Needs Improvement": 25.0,
    "Beginner": 40.0,
    "Intermediate": 60.0,
    "Advanced": 80.0,
}


def calculate_skill_gap(current_level: str, required_level: str = "Advanced"):
    """Compare current proficiency with required proficiency and calculate the skill gap."""
    current_score = PROFICIENCY_SCORES.get(current_level)
    required_score = PROFICIENCY_SCORES.get(required_level)

    if current_score is None:
        raise ValueError("Invalid current proficiency level")

    if required_score is None:
        raise ValueError("Invalid required proficiency level")

    gap = max(0, required_score - current_score)
    gap_percentage = round((gap / required_score) * 100, 2)

    if gap == 0:
        status = "No Gap"
    elif gap == 1:
        status = "Low Gap"
    elif gap == 2:
        status = "Moderate Gap"
    else:
        status = "High Gap"

    return {
        "current_level": current_level,
        "required_level": required_level,
        "gap_score": gap,
        "gap_percentage": gap_percentage,
        "status": status,
    }


def _build_recommendation(skill_name: str, gap_score: int, current_level: str, required_level: str) -> str:
    if gap_score == 0:
        return (
            f"Strong mastery in {skill_name} ({current_level}). "
            "Maintain proficiency with real-world projects or mentor others."
        )
    if gap_score == 1:
        return (
            f"Close to target in {skill_name}. Focus on intermediate-to-{required_level.lower()} "
            "patterns and practical exercises to close the remaining gap."
        )
    if gap_score == 2:
        return (
            f"Moderate gap in {skill_name}. Review core concepts, build guided mini-projects, "
            "and retake the assessment once comfortable."
        )
    return (
        f"High priority focus area: {skill_name}. Start from foundational tutorials, "
        "complete structured practice problems, and follow a personalized roadmap."
    )


def _priority_for_gap(gap_score: int) -> str:
    if gap_score >= 3:
        return "High"
    if gap_score == 2:
        return "Medium"
    if gap_score == 1:
        return "Low"
    return "Completed"


def analyze_user_skill_gaps(
    db: Session,
    user_id: int,
    required_level: str = "Advanced",
) -> dict:
    """Analyze a user's saved assessments against the required proficiency level."""
    if required_level not in PROFICIENCY_SCORES:
        raise ValueError("Invalid required proficiency level")

    required_percentage = TARGET_PERCENTAGES[required_level]

    assessments = (
        db.query(Assessment)
        .options(joinedload(Assessment.skill))
        .filter(Assessment.user_id == user_id)
        .order_by(Assessment.assessed_at.desc())
        .all()
    )

    all_skills = db.query(Skill).order_by(Skill.id.asc()).all()

    latest_by_skill: dict[int, Assessment] = {}
    attempts_by_skill: dict[int, int] = {}
    for item in assessments:
        attempts_by_skill[item.skill_id] = attempts_by_skill.get(item.skill_id, 0) + 1
        if item.skill_id not in latest_by_skill:
            latest_by_skill[item.skill_id] = item

    skill_gaps = []
    strengths = []
    weaknesses = []

    for skill_id, assessment in latest_by_skill.items():
        skill = assessment.skill
        skill_name = skill.name if skill else f"Skill #{skill_id}"
        category = skill.category if skill else "General"
        score_pct = round(
            (assessment.score / assessment.max_score) * 100 if assessment.max_score else 0.0,
            1,
        )
        current_level = get_proficiency_level(score_pct)
        gap_info = calculate_skill_gap(current_level, required_level)
        numeric_gap = round(max(0.0, required_percentage - score_pct), 1)
        priority = _priority_for_gap(gap_info["gap_score"])

        entry = {
            "skill_id": skill_id,
            "skill_name": skill_name,
            "category": category,
            "latest_score": score_pct,
            "required_score": required_percentage,
            "raw_score": assessment.score,
            "max_score": assessment.max_score,
            "current_level": current_level,
            "required_level": required_level,
            "gap_score": gap_info["gap_score"],
            "gap_percentage": gap_info["gap_percentage"],
            "score_gap": numeric_gap,
            "status": gap_info["status"],
            "priority": priority,
            "attempts": attempts_by_skill[skill_id],
            "assessed_at": assessment.assessed_at,
            "recommendation": _build_recommendation(
                skill_name, gap_info["gap_score"], current_level, required_level
            ),
        }
        skill_gaps.append(entry)

        if gap_info["gap_score"] == 0:
            strengths.append(entry)
        else:
            weaknesses.append(entry)

    # Sort weaknesses by highest gap (lowest score) first
    weaknesses.sort(key=lambda x: (-x["gap_score"], x["latest_score"]))
    strengths.sort(key=lambda x: -x["latest_score"])
    skill_gaps.sort(key=lambda x: (-x["gap_score"], x["latest_score"]))

    unassessed_skills = [
        {
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "description": s.description,
        }
        for s in all_skills
        if s.id not in latest_by_skill
    ]

    total_assessed = len(skill_gaps)
    avg_score = (
        round(sum(item["latest_score"] for item in skill_gaps) / total_assessed, 1)
        if total_assessed
        else 0.0
    )
    avg_gap_pct = (
        round(sum(item["gap_percentage"] for item in skill_gaps) / total_assessed, 1)
        if total_assessed
        else 0.0
    )
    readiness_score = round(max(0.0, min(100.0, (avg_score / required_percentage) * 100)), 1) if total_assessed else 0.0

    return {
        "required_level": required_level,
        "required_score": required_percentage,
        "summary": {
            "total_skills_assessed": total_assessed,
            "total_available_skills": len(all_skills),
            "average_score": avg_score,
            "overall_gap_percentage": avg_gap_pct,
            "strengths_count": len(strengths),
            "weaknesses_count": len(weaknesses),
            "readiness_score": readiness_score,
        },
        "strengths": strengths,
        "weaknesses": weaknesses,
        "skill_gaps": skill_gaps,
        "unassessed_skills": unassessed_skills,
    }
