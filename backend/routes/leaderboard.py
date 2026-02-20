from fastapi import APIRouter, Request
from typing import List
from models.user import UserProfile

router = APIRouter()

@router.get("/leaderboard", response_model=List[UserProfile])
async def get_leaderboard(
    request: Request,
    country: str = None,
    limit: int = 100
):
    db = request.app.state.db
    query = {}
    if country:
        query["country"] = country
    
    users = await db.users.find(
        query,
        {"_id": 0}
    ).sort("xp", -1).limit(limit).to_list(limit)
    
    user_ids = [user["user_id"] for user in users]
    
    all_badges = await db.user_badges.find(
        {"user_id": {"$in": user_ids}},
        {"_id": 0}
    ).to_list(1000)
    
    badges_by_user = {}
    for badge in all_badges:
        user_id = badge["user_id"]
        if user_id not in badges_by_user:
            badges_by_user[user_id] = []
        badges_by_user[user_id].append(badge)
    
    leaderboard = []
    for user_doc in users:
        user_doc["badges"] = badges_by_user.get(user_doc["user_id"], [])
        leaderboard.append(UserProfile(**user_doc))
    
    return leaderboard