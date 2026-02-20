from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Badge(BaseModel):
    badge_id: str
    name: str
    description: str
    icon: str
    requirement_type: str
    requirement_value: int
    created_at: datetime

class UserBadge(BaseModel):
    user_id: str
    badge_id: str
    earned_at: datetime