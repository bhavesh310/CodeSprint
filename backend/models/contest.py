from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class Contest(BaseModel):
    contest_id: str
    title: str
    description: str
    start_time: datetime
    end_time: datetime
    duration_minutes: int
    problems: List[str]
    participants_count: int = 0
    is_active: bool = False
    created_at: datetime

class ContestCreate(BaseModel):
    title: str
    description: str
    start_time: datetime
    duration_minutes: int
    problems: List[str]

class ContestParticipant(BaseModel):
    user_id: str
    contest_id: str
    score: int = 0
    problems_solved: int = 0
    rank: Optional[int] = None
    joined_at: datetime

class ContestLeaderboard(BaseModel):
    user_id: str
    name: str
    picture: Optional[str]
    score: int
    problems_solved: int
    rank: int