from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

class TestCase(BaseModel):
    input: str
    expected_output: str
    is_hidden: bool = False

class Problem(BaseModel):
    problem_id: str
    title: str
    slug: str
    difficulty: str
    description: str
    examples: List[Dict[str, str]]
    constraints: List[str]
    tags: List[str]
    test_cases: List[TestCase]
    acceptance_rate: float = 0.0
    total_submissions: int = 0
    successful_submissions: int = 0
    is_premium: bool = False
    created_at: datetime
    updated_at: Optional[datetime] = None

class ProblemCreate(BaseModel):
    title: str
    difficulty: str
    description: str
    examples: List[Dict[str, str]]
    constraints: List[str]
    tags: List[str]
    test_cases: List[TestCase]
    is_premium: bool = False

class ProblemList(BaseModel):
    problem_id: str
    title: str
    slug: str
    difficulty: str
    tags: List[str]
    acceptance_rate: float
    is_premium: bool
    is_solved: bool = False