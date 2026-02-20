from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Submission(BaseModel):
    submission_id: str
    user_id: str
    problem_id: str
    language: str
    code: str
    status: str
    runtime: Optional[int] = None
    memory: Optional[int] = None
    test_cases_passed: int = 0
    total_test_cases: int = 0
    error_message: Optional[str] = None
    created_at: datetime

class SubmissionCreate(BaseModel):
    problem_id: str
    language: str
    code: str

class SubmissionResult(BaseModel):
    submission_id: str
    status: str
    runtime: Optional[int] = None
    memory: Optional[int] = None
    test_cases_passed: int
    total_test_cases: int
    error_message: Optional[str] = None
    is_accepted: bool