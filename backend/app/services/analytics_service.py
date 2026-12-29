from collections import defaultdict
from sqlalchemy.orm import Session

from app.models import Assessment, LearningRoadmap, RoadmapMilestone, Skill


def get_skill_growth_analytics(db: Session, user_id: int) -> dict:
    rows = (
        db.query(Assessment, Skill.name)
        .join(Skill, Assessment.skill_id == Skill.id)
        .filter(Assessment.user_id == user_id)
        .order_by(Assessment.assessed_at.asc())
        .all()
    )

    by_skill: dict[str, list[dict]] = defaultdict(list)
    progress_over_time: list[dict] = []

    for assessment, skill_name in rows:
        pct = round((assessment.score / assessment.max_score) * 100, 1) if assessment.max_score else 0.0
        entry = {
            "id": assessment.id,
            "skill": skill_name,
            "score": pct,
            "difficulty": assessment.difficulty or "Medium",
            "assessed_at": assessment.assessed_at.isoformat() if assessment.assessed_at else None,
        }
        by_skill[skill_name].append(entry)
        progress_over_time.append(entry)

    skill_competencies = []
    previous_vs_latest = []

    for skill_name, entries in by_skill.items():
        latest = entries[-1]["score"]
        previous = entries[-2]["score"] if len(entries) > 1 else latest
        first = entries[0]["score"]
        improvement = round(latest - previous, 1)
        overall_delta = round(latest - first, 1)

        skill_competencies.append(
            {
                "skill": skill_name,
                "latest_score": latest,
                "attempts": len(entries),
            }
        )
        previous_vs_latest.append(
            {
                "skill": skill_name,
                "previous_score": previous,
                "latest_score": latest,
                "improvement_pct": improvement,
                "overall_delta_pct": overall_delta,
            }
        )

    sorted_skills = sorted(skill_competencies, key=lambda x: x["latest_score"], reverse=True)
    strongest_skills = sorted_skills[:3]
    weakest_skills = sorted(skill_competencies, key=lambda x: x["latest_score"])[:3]

    # Roadmap completion
    milestones = (
        db.query(RoadmapMilestone)
        .join(LearningRoadmap, RoadmapMilestone.roadmap_id == LearningRoadmap.id)
        .filter(LearningRoadmap.user_id == user_id)
        .all()
    )
    if milestones:
        completed_count = sum(1 for m in milestones if m.is_completed)
        total_count = len(milestones)
    else:
        roadmaps = db.query(LearningRoadmap).filter(LearningRoadmap.user_id == user_id).all()
        completed_count = sum(1 for r in roadmaps if r.status == "Completed")
        total_count = len(roadmaps)

    roadmap_completion_pct = (
        round((completed_count / total_count) * 100, 1) if total_count > 0 else 0.0
    )

    overall_latest = (
        round(sum(s["latest_score"] for s in skill_competencies) / len(skill_competencies), 1)
        if skill_competencies
        else 0.0
    )
    overall_previous = (
        round(sum(s["previous_score"] for s in previous_vs_latest) / len(previous_vs_latest), 1)
        if previous_vs_latest
        else 0.0
    )

    return {
        "total_assessments": len(rows),
        "overall_latest_score": overall_latest,
        "overall_previous_score": overall_previous,
        "overall_improvement_pct": round(overall_latest - overall_previous, 1),
        "previous_vs_latest": previous_vs_latest,
        "skill_competencies": skill_competencies,
        "strongest_skills": strongest_skills,
        "weakest_skills": weakest_skills,
        "roadmap_completion": {
            "completed": completed_count,
            "total": total_count,
            "percentage": roadmap_completion_pct,
        },
        "progress_over_time": progress_over_time,
    }
