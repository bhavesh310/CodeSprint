from fastapi import APIRouter, HTTPException, Response, Request, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from services.auth_service import AuthService
from models.user import User, UserUpdate
from pydantic import BaseModel

router = APIRouter()

class SessionRequest(BaseModel):
    session_id: str

async def get_current_user(
    request: Request,
    db: AsyncIOMotorDatabase
) -> User:
    auth_service = AuthService(db)
    token = auth_service.get_auth_token(request)
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    user = await auth_service.verify_session(token)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    
    return user

@router.post("/session")
async def create_session(
    request: SessionRequest,
    response: Response,
    db: AsyncIOMotorDatabase
):
    auth_service = AuthService(db)
    user, session_token = await auth_service.create_session(request.session_id)
    auth_service.set_session_cookie(response, session_token)
    
    return {
        "user": user.model_dump(),
        "message": "Session created successfully"
    }

@router.get("/me")
async def get_current_user_info(
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    return user.model_dump()

@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncIOMotorDatabase
):
    auth_service = AuthService(db)
    token = auth_service.get_auth_token(request)
    
    if token:
        await auth_service.logout(token, response)
    
    return {"message": "Logged out successfully"}

@router.patch("/profile")
async def update_profile(
    update_data: UserUpdate,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if update_dict:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": update_dict}
        )
    
    updated_user = await db.users.find_one(
        {"user_id": user.user_id},
        {"_id": 0}
    )
    
    return User(**updated_user).model_dump()