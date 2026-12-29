from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import SessionLocal
from app.init_db import ensure_schema
from app.models import Skill
from app.routers.adaptive import router as adaptive_router
from app.routers.assessments import router as assessments_router
from app.routers.auth import router as auth_router
from app.routers.career import router as career_router
from app.routers.resume import router as resume_router
from app.routers.roadmap import router as roadmap_router
from app.routers.skill_gap import router as skill_gap_router
from app.routers.skills import router as skills_router
from app.seed.seed_skills import skills_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_schema()
    db = SessionLocal()
    try:
        if db.query(Skill).count() == 0:
            for skill_data in skills_data:
                db.add(Skill(**skill_data))
            db.commit()
    finally:
        db.close()
    yield


app = FastAPI(
    title="Skillora AI API",
    description="AI-Powered Competency Assessment and Personalized Learning Platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(skills_router)
app.include_router(assessments_router)
app.include_router(skill_gap_router)
app.include_router(roadmap_router)
app.include_router(career_router)
app.include_router(resume_router)
app.include_router(adaptive_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
