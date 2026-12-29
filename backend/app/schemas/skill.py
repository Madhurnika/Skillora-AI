from typing import Optional

from pydantic import BaseModel


class SkillResponse(BaseModel):
    id: int
    name: str
    category: Optional[str] = None
    description: Optional[str] = None

    model_config = {"from_attributes": True}
