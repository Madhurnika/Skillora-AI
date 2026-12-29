from sqlalchemy.orm import Session

from app.models import Assessment, LearningRoadmap, RoadmapMilestone, Skill, User

CAREER_ROLES: list[dict] = [
    {
        "id": "java-developer",
        "title": "Java Developer",
        "description": "Builds enterprise backend services, REST APIs, and scalable JVM applications.",
        "required_skills": [
            {"skill": "Java", "expected_level": 80, "weight": 0.25},
            {"skill": "Spring Boot", "expected_level": 75, "weight": 0.20},
            {"skill": "SQL", "expected_level": 75, "weight": 0.15},
            {"skill": "Data Structures & Algorithms", "expected_level": 75, "weight": 0.20},
            {"skill": "REST APIs", "expected_level": 75, "weight": 0.10},
            {"skill": "Git", "expected_level": 70, "weight": 0.10},
        ],
    },
    {
        "id": "python-developer",
        "title": "Python Developer",
        "description": "Develops backend APIs, automation scripts, data pipelines, and scalable services in Python.",
        "required_skills": [
            {"skill": "Python", "expected_level": 85, "weight": 0.30},
            {"skill": "FastAPI", "expected_level": 75, "weight": 0.20},
            {"skill": "SQL", "expected_level": 75, "weight": 0.15},
            {"skill": "Data Structures & Algorithms", "expected_level": 70, "weight": 0.15},
            {"skill": "Docker", "expected_level": 65, "weight": 0.10},
            {"skill": "Git", "expected_level": 70, "weight": 0.10},
        ],
    },
    {
        "id": "full-stack-developer",
        "title": "Full Stack Developer",
        "description": "Designs and ships end-to-end web applications across frontend, backend, and databases.",
        "required_skills": [
            {"skill": "JavaScript", "expected_level": 80, "weight": 0.20},
            {"skill": "React", "expected_level": 80, "weight": 0.20},
            {"skill": "TypeScript", "expected_level": 75, "weight": 0.15},
            {"skill": "Python", "expected_level": 75, "weight": 0.15},
            {"skill": "SQL", "expected_level": 75, "weight": 0.15},
            {"skill": "REST APIs", "expected_level": 75, "weight": 0.15},
        ],
    },
    {
        "id": "frontend-developer",
        "title": "Frontend Developer",
        "description": "Crafts responsive, accessible, high-performance user interfaces with modern web frameworks.",
        "required_skills": [
            {"skill": "JavaScript", "expected_level": 85, "weight": 0.25},
            {"skill": "React", "expected_level": 85, "weight": 0.25},
            {"skill": "TypeScript", "expected_level": 80, "weight": 0.20},
            {"skill": "HTML/CSS", "expected_level": 80, "weight": 0.15},
            {"skill": "Tailwind CSS", "expected_level": 75, "weight": 0.15},
        ],
    },
    {
        "id": "backend-developer",
        "title": "Backend Developer",
        "description": "Architects APIs, database schemas, authentication, and distributed backend systems.",
        "required_skills": [
            {"skill": "Python", "expected_level": 80, "weight": 0.20},
            {"skill": "SQL", "expected_level": 80, "weight": 0.20},
            {"skill": "REST APIs", "expected_level": 80, "weight": 0.20},
            {"skill": "Docker", "expected_level": 70, "weight": 0.15},
            {"skill": "System Design", "expected_level": 70, "weight": 0.15},
            {"skill": "Git", "expected_level": 70, "weight": 0.10},
        ],
    },
    {
        "id": "data-analyst",
        "title": "Data Analyst",
        "description": "Transforms raw datasets into actionable business insights using SQL, Python, and visualization.",
        "required_skills": [
            {"skill": "SQL", "expected_level": 85, "weight": 0.30},
            {"skill": "Python", "expected_level": 75, "weight": 0.25},
            {"skill": "Data Visualization", "expected_level": 80, "weight": 0.20},
            {"skill": "Statistics", "expected_level": 75, "weight": 0.15},
            {"skill": "Excel", "expected_level": 75, "weight": 0.10},
        ],
    },
    {
        "id": "ai-ml-engineer",
        "title": "AI/ML Engineer",
        "description": "Builds, trains, evaluates, and deploys machine learning and generative AI models.",
        "required_skills": [
            {"skill": "Python", "expected_level": 85, "weight": 0.25},
            {"skill": "Machine Learning", "expected_level": 80, "weight": 0.25},
            {"skill": "Deep Learning", "expected_level": 75, "weight": 0.20},
            {"skill": "Statistics", "expected_level": 75, "weight": 0.15},
            {"skill": "SQL", "expected_level": 70, "weight": 0.15},
        ],
    },
    {
        "id": "software-engineer",
        "title": "Software Engineer",
        "description": "Solves complex engineering problems with strong CS fundamentals, clean code, and system design.",
        "required_skills": [
            {"skill": "Data Structures & Algorithms", "expected_level": 85, "weight": 0.25},
            {"skill": "Python", "expected_level": 75, "weight": 0.20},
            {"skill": "System Design", "expected_level": 75, "weight": 0.20},
            {"skill": "SQL", "expected_level": 75, "weight": 0.15},
            {"skill": "Git", "expected_level": 75, "weight": 0.10},
            {"skill": "REST APIs", "expected_level": 75, "weight": 0.10},
        ],
    },
]


def get_role_by_id(role_id: str) -> dict | None:
    for role in CAREER_ROLES:
        if role["id"] == role_id or role["title"].lower() == role_id.lower():
            return role
    return None


def _get_user_latest_skill_scores(db: Session, user_id: int) -> dict[str, float]:
    """Return {skill_name_lower: latest_percentage} from user's assessments."""
    rows = (
        db.query(Assessment, Skill.name)
        .join(Skill, Assessment.skill_id == Skill.id)
        .filter(Assessment.user_id == user_id)
        .order_by(Assessment.assessed_at.asc())
        .all()
    )
    scores: dict[str, float] = {}
    for assessment, skill_name in rows:
        pct = round((assessment.score / assessment.max_score) * 100, 1) if assessment.max_score else 0.0
        scores[skill_name.lower()] = pct
    return scores


def evaluate_role_match(db: Session, user_id: int, role_id: str) -> dict | None:
    role = get_role_by_id(role_id)
    if not role:
        return None

    user_scores = _get_user_latest_skill_scores(db, user_id)
    strong_skills = []
    missing_skills = []
    needs_improvement = []
    weighted_sum = 0.0
    total_weight = 0.0

    for req in role["required_skills"]:
        skill_name = req["skill"]
        expected = req["expected_level"]
        weight = req["weight"]
        total_weight += weight

        current = user_scores.get(skill_name.lower())
        if current is None:
            missing_skills.append(
                {
                    "skill": skill_name,
                    "current_level": 0,
                    "expected_level": expected,
                    "gap": expected,
                }
            )
            contribution = 0.0
        else:
            ratio = min(current / expected, 1.0)
            contribution = ratio * 100.0
            if current >= expected:
                strong_skills.append(
                    {
                        "skill": skill_name,
                        "current_level": current,
                        "expected_level": expected,
                        "surplus": round(current - expected, 1),
                    }
                )
            else:
                needs_improvement.append(
                    {
                        "skill": skill_name,
                        "current_level": current,
                        "expected_level": expected,
                        "gap": round(expected - current, 1),
                    }
                )
        weighted_sum += contribution * weight

    match_percentage = round(weighted_sum / total_weight, 1) if total_weight > 0 else 0.0

    next_steps = []
    if missing_skills:
        top_missing = ", ".join(s["skill"] for s in missing_skills[:3])
        next_steps.append(f"Take baseline assessments for missing skills: {top_missing}.")
    if needs_improvement:
        top_weak = sorted(needs_improvement, key=lambda x: x["gap"], reverse=True)[:2]
        next_steps.append(
            "Prioritize closing skill gaps in: "
            + ", ".join(f"{s['skill']} (-{s['gap']}%)" for s in top_weak)
            + "."
        )
    if not next_steps:
        next_steps.append(
            f"You meet all target levels for {role['title']}. Focus on Hard-difficulty assessments and system design projects."
        )

    return {
        "role_id": role["id"],
        "role_title": role["title"],
        "description": role["description"],
        "match_percentage": match_percentage,
        "strong_skills": strong_skills,
        "missing_skills": missing_skills,
        "skills_requiring_improvement": needs_improvement,
        "recommended_next_steps": next_steps,
        "formula_explanation": (
            "Weighted average of min(assessed_score / expected_level, 1.0) × 100 across all required role competencies."
        ),
    }


def evaluate_placement_readiness(db: Session, user_id: int, role_id: str | None = None) -> dict:
    user = db.query(User).filter(User.id == user_id).first()
    effective_role_id = role_id or (user.selected_role if user and user.selected_role else "full-stack-developer")
    role_match = evaluate_role_match(db, user_id, effective_role_id)
    if not role_match:
        role_match = evaluate_role_match(db, user_id, "full-stack-developer")

    assessments = db.query(Assessment).filter(Assessment.user_id == user_id).all()
    if assessments:
        avg_assessment = round(
            sum((a.score / a.max_score) * 100 for a in assessments if a.max_score) / len(assessments),
            1,
        )
    else:
        avg_assessment = 0.0

    milestones = (
        db.query(RoadmapMilestone)
        .join(LearningRoadmap, RoadmapMilestone.roadmap_id == LearningRoadmap.id)
        .filter(LearningRoadmap.user_id == user_id)
        .all()
    )
    if milestones:
        completed = sum(1 for m in milestones if m.is_completed)
        roadmap_rate = round((completed / len(milestones)) * 100, 1)
    else:
        roadmaps = db.query(LearningRoadmap).filter(LearningRoadmap.user_id == user_id).all()
        if roadmaps:
            done_rm = sum(1 for r in roadmaps if r.status == "Completed")
            roadmap_rate = round((done_rm / len(roadmaps)) * 100, 1)
        else:
            roadmap_rate = 0.0

    readiness_score = round(
        (role_match["match_percentage"] * 0.50)
        + (avg_assessment * 0.30)
        + (roadmap_rate * 0.20),
        1,
    )

    if readiness_score >= 80:
        level = "Placement Ready"
    elif readiness_score >= 60:
        level = "Competitive"
    elif readiness_score >= 40:
        level = "Developing"
    else:
        level = "Foundational"

    recommendations = list(role_match["recommended_next_steps"])
    if roadmap_rate < 50:
        recommendations.append("Complete more milestones in your personalized learning roadmap to boost readiness.")
    if avg_assessment < 70 and assessments:
        recommendations.append("Retake Medium/Hard assessments to raise your average competency score above 70%.")

    return {
        "role_id": role_match["role_id"],
        "role_title": role_match["role_title"],
        "readiness_score": readiness_score,
        "readiness_level": level,
        "breakdown": {
            "role_skill_match": role_match["match_percentage"],
            "role_skill_match_weight": "50%",
            "average_assessment_score": avg_assessment,
            "average_assessment_weight": "30%",
            "roadmap_completion_rate": roadmap_rate,
            "roadmap_completion_weight": "20%",
        },
        "strong_skills": role_match["strong_skills"],
        "missing_skills": role_match["missing_skills"],
        "skills_requiring_improvement": role_match["skills_requiring_improvement"],
        "recommended_improvements": recommendations,
        "methodology": (
            "Readiness Score = (0.50 × Role Skill Match) + (0.30 × Avg Assessment Score) + "
            "(0.20 × Learning Roadmap Completion). This is an objective competency indicator, not a guarantee of employment."
        ),
    }
