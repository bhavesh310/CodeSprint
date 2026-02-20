from fastapi import APIRouter, HTTPException, Request, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional
from models.problem import Problem, ProblemCreate, ProblemList
from routes.auth import get_current_user
from datetime import datetime, timezone
import uuid
import re

router = APIRouter()

@router.get("/problems", response_model=List[ProblemList])
async def get_problems(
    request: Request,
    db: AsyncIOMotorDatabase,
    difficulty: Optional[str] = Query(None),
    tags: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    try:
        user = await get_current_user(request, db)
        user_id = user.user_id
    except:
        user_id = None
    
    query = {}
    
    if difficulty:
        query["difficulty"] = difficulty
    
    if tags:
        tag_list = tags.split(",")
        query["tags"] = {"$in": tag_list}
    
    if search:
        query["title"] = {"$regex": search, "$options": "i"}
    
    problems = await db.problems.find(query, {"_id": 0}).to_list(1000)
    
    solved_problems = set()
    if user_id:
        solved_submissions = await db.submissions.find(
            {"user_id": user_id, "status": "Accepted"},
            {"_id": 0, "problem_id": 1}
        ).to_list(1000)
        solved_problems = {sub["problem_id"] for sub in solved_submissions}
    
    result = []
    for problem in problems:
        result.append(ProblemList(
            problem_id=problem["problem_id"],
            title=problem["title"],
            slug=problem["slug"],
            difficulty=problem["difficulty"],
            tags=problem["tags"],
            acceptance_rate=problem["acceptance_rate"],
            is_premium=problem["is_premium"],
            is_solved=problem["problem_id"] in solved_problems
        ))
    
    return result

@router.get("/problems/{problem_id}")
async def get_problem(
    problem_id: str,
    request: Request,
    db: AsyncIOMotorDatabase
):
    problem_doc = await db.problems.find_one(
        {"problem_id": problem_id},
        {"_id": 0}
    )
    
    if not problem_doc:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    problem = Problem(**problem_doc)
    
    if problem.is_premium:
        try:
            user = await get_current_user(request, db)
            if user.subscription_type != "pro":
                raise HTTPException(status_code=403, detail="Premium subscription required")
        except HTTPException as e:
            if e.status_code == 401:
                raise HTTPException(status_code=401, detail="Authentication required")
            raise
    
    visible_test_cases = [tc for tc in problem.test_cases if not tc.is_hidden]
    
    response = problem.model_dump()
    response["test_cases"] = visible_test_cases
    
    return response

@router.post("/problems", response_model=Problem)
async def create_problem(
    problem_data: ProblemCreate,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    slug = re.sub(r'[^a-z0-9]+', '-', problem_data.title.lower()).strip('-')
    
    problem_id = f"prob_{uuid.uuid4().hex[:12]}"
    problem_doc = {
        "problem_id": problem_id,
        "title": problem_data.title,
        "slug": slug,
        "difficulty": problem_data.difficulty,
        "description": problem_data.description,
        "examples": problem_data.examples,
        "constraints": problem_data.constraints,
        "tags": problem_data.tags,
        "test_cases": [tc.model_dump() for tc in problem_data.test_cases],
        "acceptance_rate": 0.0,
        "total_submissions": 0,
        "successful_submissions": 0,
        "is_premium": problem_data.is_premium,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.problems.insert_one(problem_doc)
    
    return Problem(**problem_doc)

@router.delete("/problems/{problem_id}")
async def delete_problem(
    problem_id: str,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.problems.delete_one({"problem_id": problem_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    return {"message": "Problem deleted successfully"}