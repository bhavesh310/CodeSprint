from fastapi import APIRouter, HTTPException, Request
from typing import List
from models.contest import Contest, ContestCreate, ContestLeaderboard
from routes.auth import get_current_user
from datetime import datetime, timezone
import uuid

router = APIRouter()

@router.get("/contests", response_model=List[Contest])
async def get_contests(
    request: Request,
    status: str = "upcoming"
):
    db = request.app.state.db
    now = datetime.now(timezone.utc)
    
    query = {}
    if status == "upcoming":
        query["start_time"] = {"$gt": now}
    elif status == "active":
        query["start_time"] = {"$lte": now}
        query["end_time"] = {"$gte": now}
    elif status == "past":
        query["end_time"] = {"$lt": now}
    
    contests = await db.contests.find(query, {"_id": 0}).sort("start_time", -1).to_list(100)
    
    return [Contest(**contest) for contest in contests]

@router.get("/contests/{contest_id}")
async def get_contest(
    contest_id: str,
    request: Request
):
    db = request.app.state.db
    contest_doc = await db.contests.find_one(
        {"contest_id": contest_id},
        {"_id": 0}
    )
    
    if not contest_doc:
        raise HTTPException(status_code=404, detail="Contest not found")
    
    return Contest(**contest_doc)

@router.post("/contests/{contest_id}/join")
async def join_contest(
    contest_id: str,
    request: Request
):
    db = request.app.state.db
    user = await get_current_user(request, db)
    
    contest_doc = await db.contests.find_one({"contest_id": contest_id})
    if not contest_doc:
        raise HTTPException(status_code=404, detail="Contest not found")
    
    existing = await db.contest_participants.find_one({
        "contest_id": contest_id,
        "user_id": user.user_id
    })
    
    if existing:
        return {"message": "Already joined"}
    
    participant_doc = {
        "user_id": user.user_id,
        "contest_id": contest_id,
        "score": 0,
        "problems_solved": 0,
        "joined_at": datetime.now(timezone.utc)
    }
    
    await db.contest_participants.insert_one(participant_doc)
    
    await db.contests.update_one(
        {"contest_id": contest_id},
        {"$inc": {"participants_count": 1}}
    )
    
    return {"message": "Joined contest successfully"}

@router.get("/contests/{contest_id}/leaderboard", response_model=List[ContestLeaderboard])
async def get_contest_leaderboard(
    contest_id: str,
    request: Request
):
    db = request.app.state.db
    participants = await db.contest_participants.find(
        {"contest_id": contest_id},
        {"_id": 0}
    ).sort("score", -1).to_list(100)
    
    user_ids = [p["user_id"] for p in participants]
    users = await db.users.find(
        {"user_id": {"$in": user_ids}},
        {"_id": 0, "user_id": 1, "name": 1, "picture": 1}
    ).to_list(100)
    users_dict = {u["user_id"]: u for u in users}
    
    leaderboard = []
    rank = 1
    
    for participant in participants:
        user_data = users_dict.get(participant["user_id"], {"name": "Unknown", "picture": None})
        
        leaderboard.append(ContestLeaderboard(
            user_id=participant["user_id"],
            name=user_data["name"],
            picture=user_data.get("picture"),
            score=participant["score"],
            problems_solved=participant["problems_solved"],
            rank=rank
        ))
        rank += 1
    
    return leaderboard

@router.post("/contests", response_model=Contest)
async def create_contest(
    contest_data: ContestCreate,
    request: Request
):
    db = request.app.state.db
    user = await get_current_user(request, db)
    
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    from datetime import timedelta
    
    contest_id = f"contest_{uuid.uuid4().hex[:12]}"
    contest_doc = {
        "contest_id": contest_id,
        "title": contest_data.title,
        "description": contest_data.description,
        "start_time": contest_data.start_time,
        "end_time": contest_data.start_time + timedelta(minutes=contest_data.duration_minutes),
        "duration_minutes": contest_data.duration_minutes,
        "problems": contest_data.problems,
        "participants_count": 0,
        "is_active": False,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.contests.insert_one(contest_doc)
    
    return Contest(**contest_doc)