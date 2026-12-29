import json
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import ResumeAnalysis, User
from app.services.resume_service import analyze_resume

router = APIRouter(prefix="/api/resume", tags=["Resume Intelligence"])


@router.post("/analyze")
async def upload_and_analyze_resume(
    file: UploadFile = File(...),
    target_role: str | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be under 5 MB")

    effective_role = target_role or current_user.selected_role or "full-stack-developer"
    try:
        return await analyze_resume(
            db, current_user.id, file.filename, content, effective_role
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/history")
def get_resume_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .limit(10)
        .all()
    )
    return [
        {
            "id": r.id,
            "filename": r.filename,
            "target_role": r.target_role,
            "detected_skills": json.loads(r.detected_skills_json),
            "missing_skills": json.loads(r.missing_skills_json),
            "insights": json.loads(r.insights_json),
            "suggestions": json.loads(r.suggestions_json),
            "ai_powered": r.ai_powered,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in records
    ]
