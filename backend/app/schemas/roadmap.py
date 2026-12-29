from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


RoadmapStatus = Literal["Not Started", "In Progress", "Completed"]


class LearningResource(BaseModel):
    title: str
    type: str
    url: str


class RoadmapGenerateRequest(BaseModel):
    required_level: str = "Advanced"


class RoadmapStatusUpdate(BaseModel):
    status: RoadmapStatus


class RoadmapCreate(BaseModel):
    skill_id: Optional[int] = None
    skill_name: Optional[str] = None
    title: str = Field(min_length=2, max_length=200)
    description: Optional[str] = None
    priority: str = "Medium"
    estimated_duration: Optional[str] = "2 weeks"
    topics: list[str] = []
    resources: list[LearningResource] = []


class RoadmapItemResponse(BaseModel):
    id: int
    user_id: int
    skill_id: Optional[int] = None
    skill_name: Optional[str] = None
    title: str
    description: Optional[str] = None
    priority: str = "Medium"
    estimated_duration: Optional[str] = None
    topics: list[str] = []
    resources: list[LearningResource] = []
    status: str = "Not Started"
    target_date: Optional[datetime] = None
    created_at: Optional[datetime] = None
