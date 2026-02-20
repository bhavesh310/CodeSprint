from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class User(BaseModel):
    user_id: str
    email: EmailStr
    name: str
    picture: Optional[str] = None
    bio: Optional[str] = None
    country: Optional[str] = None
    college: Optional[str] = None
    role: str = "user"
    xp: int = 0
    level: int = 1
    current_streak: int = 0
    longest_streak: int = 0
    last_activity_date: Optional[datetime] = None
    problems_solved: int = 0
    problems_solved_easy: int = 0
    problems_solved_medium: int = 0
    problems_solved_hard: int = 0
    subscription_type: str = "free"
    subscription_expires_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

class UserProfile(BaseModel):
    user_id: str
    name: str
    email: EmailStr
    picture: Optional[str] = None
    bio: Optional[str] = None
    country: Optional[str] = None
    college: Optional[str] = None
    xp: int
    level: int
    current_streak: int
    longest_streak: int
    problems_solved: int
    problems_solved_easy: int
    problems_solved_medium: int
    problems_solved_hard: int
    subscription_type: str
    badges: List[dict] = []
    created_at: datetime

class UserUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    country: Optional[str] = None
    college: Optional[str] = None