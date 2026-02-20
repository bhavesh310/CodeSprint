from fastapi import APIRouter, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from routes.auth import get_current_user
from services.ai_hint_service import AIHintService
from pydantic import BaseModel

router = APIRouter()

class HintRequest(BaseModel):
    problem_id: str
    hint_level: int = 1

@router.post("/hint")
async def get_hint(
    request_data: HintRequest,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    hint_service = AIHintService(db)
    hint = await hint_service.generate_hint(
        request_data.problem_id,
        user.user_id,
        request_data.hint_level
    )
    
    return {"hint": hint}