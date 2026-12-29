import io
import json
import re
from docx import Document
from pypdf import PdfReader
from sqlalchemy.orm import Session

from app.models import ResumeAnalysis
from app.services.ai_provider import generate_ai_response
from app.services.role_service import get_role_by_id

SKILL_CATALOG = [
    "Python", "Java", "JavaScript", "TypeScript", "React", "Angular", "Vue",
    "Node.js", "Express", "FastAPI", "Django", "Flask", "Spring Boot",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL",
    "REST APIs", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
    "Git", "CI/CD", "Linux", "HTML/CSS", "Tailwind CSS",
    "Data Structures & Algorithms", "System Design", "Machine Learning",
    "Deep Learning", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas",
    "NumPy", "Data Visualization", "Power BI", "Tableau", "Statistics", "Excel",
]

SKILL_ALIASES = {
    "rest api": "REST APIs",
    "restful": "REST APIs",
    "dsa": "Data Structures & Algorithms",
    "data structures": "Data Structures & Algorithms",
    "algorithms": "Data Structures & Algorithms",
    "tailwind": "Tailwind CSS",
    "html": "HTML/CSS",
    "css": "HTML/CSS",
    "postgres": "PostgreSQL",
    "spring": "Spring Boot",
    "ml": "Machine Learning",
    "dl": "Deep Learning",
}


def extract_text_from_file(filename: str, content: bytes) -> str:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages).strip()
    if lower.endswith(".docx"):
        doc = Document(io.BytesIO(content))
        parts = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                parts.append(" ".join(cell.text.strip() for cell in row.cells))
        return "\n".join(parts).strip()
    raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")


def extract_skills_from_text(text: str) -> list[str]:
    lower_text = text.lower()
    found: set[str] = set()

    for skill in SKILL_CATALOG:
        pattern = r"(?<![a-z0-9])" + re.escape(skill.lower()) + r"(?![a-z0-9])"
        if re.search(pattern, lower_text):
            found.add(skill)

    for alias, canonical in SKILL_ALIASES.items():
        pattern = r"(?<![a-z0-9])" + re.escape(alias) + r"(?![a-z0-9])"
        if re.search(pattern, lower_text):
            found.add(canonical)

    return sorted(found)


async def analyze_resume(
    db: Session,
    user_id: int,
    filename: str,
    content: bytes,
    target_role_id: str | None = None,
) -> dict:
    text = extract_text_from_file(filename, content)
    if not text:
        raise ValueError("Could not extract readable text from the uploaded resume.")

    detected_skills = extract_skills_from_text(text)
    role = get_role_by_id(target_role_id or "full-stack-developer") or get_role_by_id("full-stack-developer")
    required_names = [r["skill"] for r in role["required_skills"]]

    detected_lower = {s.lower() for s in detected_skills}
    missing_skills = [s for s in required_names if s.lower() not in detected_lower]
    matched_skills = [s for s in required_names if s.lower() in detected_lower]

    role_match_pct = (
        round((len(matched_skills) / len(required_names)) * 100, 1)
        if required_names
        else 0.0
    )

    word_count = len(text.split())
    insights = [
        f"Detected {len(detected_skills)} technical skills across {word_count} words.",
        f"Matches {len(matched_skills)} of {len(required_names)} core competencies for {role['title']} ({role_match_pct}%).",
    ]
    if word_count < 150:
        insights.append("Resume appears brief; consider expanding project impact and technical depth.")

    suggestions = []
    if missing_skills:
        suggestions.append(
            f"Add projects or hands-on experience demonstrating: {', '.join(missing_skills)}."
        )
    if "git" not in detected_lower:
        suggestions.append("Include version control (Git/GitHub) and collaborative workflow experience.")
    suggestions.append("Quantify project outcomes (e.g., latency reduction, test coverage, or user scale).")

    ai_powered = False
    ai_prompt = (
        f"Target Role: {role['title']}\n"
        f"Detected Skills: {', '.join(detected_skills) or 'None'}\n"
        f"Missing Role Skills: {', '.join(missing_skills) or 'None'}\n"
        f"Resume Excerpt:\n{text[:2500]}\n\n"
        "Provide 3 concise resume improvement suggestions tailored to this role."
    )
    ai_text, ai_powered = await generate_ai_response(
        "You are a senior technical recruiter and career coach. Be concise and specific.",
        ai_prompt,
    )
    if ai_powered and ai_text:
        ai_lines = [line.lstrip("-•0123456789. ").strip() for line in ai_text.splitlines() if line.strip()]
        if ai_lines:
            suggestions = ai_lines[:5]

    record = ResumeAnalysis(
        user_id=user_id,
        filename=filename,
        target_role=role["title"],
        detected_skills_json=json.dumps(detected_skills),
        missing_skills_json=json.dumps(missing_skills),
        insights_json=json.dumps(insights),
        suggestions_json=json.dumps(suggestions),
        ai_powered=ai_powered,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "filename": record.filename,
        "target_role": record.target_role,
        "role_match_percentage": role_match_pct,
        "detected_skills": detected_skills,
        "missing_skills": missing_skills,
        "insights": insights,
        "suggestions": suggestions,
        "ai_powered": ai_powered,
        "created_at": record.created_at.isoformat() if record.created_at else None,
    }
