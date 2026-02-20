from datetime import datetime, timezone, timedelta
from typing import Optional
import uuid
from motor.motor_asyncio import AsyncIOMotorDatabase
from fastapi import HTTPException, Response, Request
from models.user import User, UserProfile

class AuthService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
    
    def get_auth_token(self, request: Request) -> Optional[str]:
        token = request.cookies.get("session_token")
        if token:
            return token
        
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            return auth_header.replace("Bearer ", "")
        
        return None
    
    async def verify_session(self, session_token: str) -> Optional[User]:
        if not session_token:
            return None
        
        session_doc = await self.db.user_sessions.find_one(
            {"session_token": session_token},
            {"_id": 0}
        )
        
        if not session_doc:
            return None
        
        expires_at = session_doc["expires_at"]
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at)
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        
        if expires_at < datetime.now(timezone.utc):
            await self.db.user_sessions.delete_one({"session_token": session_token})
            return None
        
        user_doc = await self.db.users.find_one(
            {"user_id": session_doc["user_id"]},
            {"_id": 0}
        )
        
        if not user_doc:
            return None
        
        return User(**user_doc)
    
    async def create_session(self, session_id: str) -> tuple[User, str]:
        import aiohttp
        
        async with aiohttp.ClientSession() as session:
            headers = {"X-Session-ID": session_id}
            async with session.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers=headers
            ) as response:
                if response.status != 200:
                    raise HTTPException(status_code=401, detail="Invalid session ID")
                
                data = await response.json()
        
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        session_token = data["session_token"]
        
        existing_user = await self.db.users.find_one(
            {"email": data["email"]},
            {"_id": 0}
        )
        
        if existing_user:
            user_id = existing_user["user_id"]
            await self.db.users.update_one(
                {"user_id": user_id},
                {"$set": {
                    "name": data["name"],
                    "picture": data["picture"],
                    "updated_at": datetime.now(timezone.utc)
                }}
            )
        else:
            user_doc = {
                "user_id": user_id,
                "email": data["email"],
                "name": data["name"],
                "picture": data["picture"],
                "role": "user",
                "xp": 0,
                "level": 1,
                "current_streak": 0,
                "longest_streak": 0,
                "problems_solved": 0,
                "problems_solved_easy": 0,
                "problems_solved_medium": 0,
                "problems_solved_hard": 0,
                "subscription_type": "free",
                "created_at": datetime.now(timezone.utc)
            }
            await self.db.users.insert_one(user_doc)
        
        session_doc = {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
            "created_at": datetime.now(timezone.utc)
        }
        await self.db.user_sessions.insert_one(session_doc)
        
        user_doc = await self.db.users.find_one(
            {"user_id": user_id},
            {"_id": 0}
        )
        
        return User(**user_doc), session_token
    
    def set_session_cookie(self, response: Response, session_token: str):
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=7 * 24 * 60 * 60
        )
    
    async def logout(self, session_token: str, response: Response):
        await self.db.user_sessions.delete_one({"session_token": session_token})
        response.delete_cookie("session_token", path="/", samesite="none")