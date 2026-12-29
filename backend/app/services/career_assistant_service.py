from sqlalchemy.orm import Session

from app.models import User
from app.services.ai_provider import generate_ai_response
from app.services.analytics_service import get_skill_growth_analytics
from app.services.role_service import evaluate_placement_readiness, evaluate_role_match


async def ask_career_assistant(
    db: Session,
    user_id: int,
    message: str,
    role_id: str | None = None,
) -> dict:
    user = db.query(User).filter(User.id == user_id).first()
    effective_role = role_id or (user.selected_role if user and user.selected_role else "full-stack-developer")

    role_match = evaluate_role_match(db, user_id, effective_role) or evaluate_role_match(
        db, user_id, "full-stack-developer"
    )
    readiness = evaluate_placement_readiness(db, user_id, effective_role)
    analytics = get_skill_growth_analytics(db, user_id)

    context_summary = (
        f"Target Role: {role_match['role_title']}\n"
        f"Role Skill Match: {role_match['match_percentage']}%\n"
        f"Placement Readiness Score: {readiness['readiness_score']}% ({readiness['readiness_level']})\n"
        f"Strong Skills: {', '.join(s['skill'] for s in role_match['strong_skills']) or 'None yet'}\n"
        f"Missing Skills: {', '.join(s['skill'] for s in role_match['missing_skills']) or 'None'}\n"
        f"Needs Improvement: {', '.join(s['skill'] for s in role_match['skills_requiring_improvement']) or 'None'}\n"
        f"Roadmap Completion: {analytics['roadmap_completion']['percentage']}%\n"
    )

    ai_text, ai_powered = await generate_ai_response(
        (
            "You are Skillora AI Career Assistant. Give concise, actionable, placement-oriented "
            "guidance grounded strictly in the user's competency data below."
        ),
        f"User Context:\n{context_summary}\n\nUser Question: {message}",
    )

    if ai_powered and ai_text:
        return {
            "reply": ai_text,
            "ai_powered": True,
            "source_label": "AI-Powered Guidance",
            "context_role": role_match["role_title"],
        }

    # Clearly labelled rule-based fallback
    missing = [s["skill"] for s in role_match["missing_skills"]]
    weak = [s["skill"] for s in role_match["skills_requiring_improvement"]]
    strong = [s["skill"] for s in role_match["strong_skills"]]

    lower_msg = message.lower()
    if "gap" in lower_msg or "missing" in lower_msg or "weak" in lower_msg:
        reply = (
            f"Based on your **{role_match['role_title']}** target (current match: {role_match['match_percentage']}%):\n"
            f"- **Missing Skills**: {', '.join(missing) if missing else 'None'}\n"
            f"- **Skills to Improve**: {', '.join(weak) if weak else 'None'}\n"
            f"- **Next Step**: {role_match['recommended_next_steps'][0]}"
        )
    elif "roadmap" in lower_msg or "learn" in lower_msg or "study" in lower_msg:
        focus = missing[:2] + weak[:2]
        reply = (
            f"Your learning roadmap completion is **{analytics['roadmap_completion']['percentage']}%**.\n"
            f"Focus your next study block on: **{', '.join(focus) if focus else 'Advanced System Design & Mock Interviews'}**.\n"
            f"Generate a structured roadmap in the Learning Roadmap tab to track weekly milestones."
        )
    elif "ready" in lower_msg or "placement" in lower_msg or "interview" in lower_msg:
        reply = (
            f"Your Placement Readiness Score for **{role_match['role_title']}** is **{readiness['readiness_score']}% ({readiness['readiness_level']})**.\n"
            f"- Role Match: {readiness['breakdown']['role_skill_match']}%\n"
            f"- Avg Assessment: {readiness['breakdown']['average_assessment_score']}%\n"
            f"- Roadmap Completion: {readiness['breakdown']['roadmap_completion_rate']}%\n"
            f"Recommended action: {readiness['recommended_improvements'][0]}"
        )
    else:
        reply = (
            f"For **{role_match['role_title']}**, your current skill match is **{role_match['match_percentage']}%** "
            f"and readiness is **{readiness['readiness_score']}%**.\n"
            f"- **Strengths**: {', '.join(strong) if strong else 'Complete an assessment to establish your baseline.'}\n"
            f"- **Top Priority**: {', '.join(missing[:2] or weak[:2]) or 'Take a Hard-level adaptive assessment.'}"
        )

    return {
        "reply": reply,
        "ai_powered": False,
        "source_label": "Rule-Based Guidance (AI API key not configured)",
        "context_role": role_match["role_title"],
    }
