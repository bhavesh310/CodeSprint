from fastapi import APIRouter, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from routes.auth import get_current_user
from models.user import UserProfile
from datetime import datetime, timezone
from typing import Dict, List

router = APIRouter()

@router.get("/dashboard")
async def get_dashboard(
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    recent_submissions = await db.submissions.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(10).to_list(10)
    
    badges = await db.user_badges.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).to_list(100)
    
    activity_dates = []
    if user.last_activity_date:
        submissions_by_date = await db.submissions.aggregate([
            {"$match": {"user_id": user.user_id}},
            {"$group": {
                "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
                "count": {"$sum": 1}
            }},
            {"$sort": {"_id": -1}},
            {"$limit": 365}
        ]).to_list(365)
        
        activity_dates = [{"date": item["_id"], "count": item["count"]} for item in submissions_by_date]
    
    return {
        "user": user.model_dump(),
        "recent_submissions": recent_submissions,
        "badges": badges,
        "activity_heatmap": activity_dates
    }

@router.get("/profile/{user_id}")
async def get_user_profile(
    user_id: str,
    db: AsyncIOMotorDatabase
):
    user_doc = await db.users.find_one(
        {"user_id": user_id},
        {"_id": 0}
    )
    
    if not user_doc:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="User not found")
    
    badges = await db.user_badges.find(
        {"user_id": user_id},
        {"_id": 0}
    ).to_list(100)
    
    user_doc["badges"] = badges
    
    return UserProfile(**user_doc)