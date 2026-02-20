from fastapi import APIRouter, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List
from models.submission import SubmissionCreate, SubmissionResult, Submission
from services.code_execution_service import CodeExecutionService
from routes.auth import get_current_user
from pydantic import BaseModel

router = APIRouter()

class RunCodeRequest(BaseModel):
    language: str
    code: str
    test_input: str = ""

@router.post("/run")
async def run_code(
    request_data: RunCodeRequest,
    db: AsyncIOMotorDatabase
):
    execution_service = CodeExecutionService(db)
    result = await execution_service.execute_code(
        request_data.language,
        request_data.code,
        request_data.test_input
    )
    
    return result

@router.post("/submit", response_model=SubmissionResult)
async def submit_code(
    submission: SubmissionCreate,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    execution_service = CodeExecutionService(db)
    result = await execution_service.submit_solution(
        user.user_id,
        submission.problem_id,
        submission.language,
        submission.code
    )
    
    return result

@router.get("/submissions", response_model=List[Submission])
async def get_submissions(
    request: Request,
    db: AsyncIOMotorDatabase,
    problem_id: str = None
):
    user = await get_current_user(request, db)
    
    query = {"user_id": user.user_id}
    if problem_id:
        query["problem_id"] = problem_id
    
    submissions = await db.submissions.find(
        query,
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    return [Submission(**sub) for sub in submissions]