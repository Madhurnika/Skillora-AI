# Skillora AI 2.0

**AI-Powered Competency Assessment and Personalized Learning Platform**

Skillora AI 2.0 helps students and job seekers evaluate their technical competencies, analyze resumes, match skills against industry career roles, follow personalized learning roadmaps, and measure placement readiness.

---

## Key Features

1. **AI Resume Intelligence (`/resume`)**
   - Upload PDF or DOCX resumes (`pypdf` / `python-docx`).
   - Extracts technical skills, compares against target career roles, and provides competency insights & improvement suggestions.
   - Uses configured AI provider (`openai` or `gemini`) when available, with a clearly labelled rule-based fallback.
2. **Career Role Matching (`/career-match`)**
   - Supports 8 industry roles: Java Developer, Python Developer, Full Stack Developer, Frontend Developer, Backend Developer, Data Analyst, AI/ML Engineer, Software Engineer.
   - Transparent weighted skill-match calculation with strong, missing, and improvement-needed skills.
3. **Personalized AI Learning Roadmap (`/roadmap` & `/api/adaptive/roadmap/*`)**
   - Generates structured weekly milestones with stages, topics, resources, and practical project ideas.
   - Tracks completed vs. pending milestones.
4. **Adaptive Technical Assessment (`/assessment` & `/api/adaptive/*`)**
   - Topic-based Easy, Medium, and Hard questions with answer explanations and performance-based difficulty progression.
5. **Skill Growth Analytics (`/analytics`)**
   - Recharts visualizations for previous vs. latest scores, progress over time, strongest/weakest skills, and roadmap completion.
6. **Placement Readiness Analyzer (`/readiness`)**
   - Transparent formula: `(0.50 × Role Skill Match) + (0.30 × Avg Assessment Score) + (0.20 × Roadmap Completion)`.
7. **AI Career Assistant (`/assistant`)**
   - Context-aware career guidance grounded in the user's real assessment and role data.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Axios, React Router, Recharts, Lucide React
- **Backend:** Python, FastAPI, SQLAlchemy, PyJWT, pwdlib[argon2], pypdf, python-docx, httpx
- **Database:** PostgreSQL

---

## Setup & Installation

### 1. Backend Setup
```bash
cd "Skill Gap Analyzer/backend"
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
pip install pypdf python-docx python-multipart httpx
```
Copy `.env.example` to `.env` and configure `DATABASE_URL` and `JWT_SECRET_KEY` (and optional `AI_PROVIDER` / `AI_API_KEY`).

Start the backend:
```bash
uvicorn app.main:app --reload
```
API docs available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
```bash
cd "Skill Gap Analyzer/frontend"
npm install
npm run dev
```
Open `http://localhost:5173`.
