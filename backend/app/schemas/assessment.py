from pydantic import BaseModel


class AssessmentQuestion(BaseModel):
    id: int
    skill_id: int
    question: str
    options: list[str]


class AssessmentSubmit(BaseModel):
    skill_id: int
    answers: dict[int, str]


class AnswerCheckRequest(BaseModel):
    question_id: int
    selected_answer: str


class AssessmentResult(BaseModel):
    skill_name: str
    total_questions: int
    correct_answers: int
    score_percentage: float
    proficiency_level: str
