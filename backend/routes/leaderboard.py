from fastapi import APIRouter
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List
from models.user import UserProfile

router = APIRouter()

@router.get("/leaderboard", response_model=List[UserProfile])
async def get_leaderboard(
    db: AsyncIOMotorDatabase,
    country: str = None,
    limit: int = 100
):
    query = {}
    if country:
        query["country"] = country
    
    users = await db.users.find(
        query,
        {"_id": 0}
    ).sort("xp", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for user_doc in users:
        badges = await db.user_badges.find(
            {"user_id": user_doc["user_id"]},
            {"_id": 0}
        ).to_list(100)
        
        user_doc["badges"] = badges
        leaderboard.append(UserProfile(**user_doc))
    
    return leaderboard