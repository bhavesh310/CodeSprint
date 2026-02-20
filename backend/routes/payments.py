from fastapi import APIRouter, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from services.payment_service import PaymentService
from routes.auth import get_current_user
from pydantic import BaseModel

router = APIRouter()

class CheckoutRequest(BaseModel):
    package_id: str

@router.post("/checkout")
async def create_checkout(
    checkout_data: CheckoutRequest,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    payment_service = PaymentService(db)
    session = await payment_service.create_checkout_session(
        checkout_data.package_id,
        user.user_id,
        request
    )
    
    return session

@router.get("/verify/{session_id}")
async def verify_payment(
    session_id: str,
    request: Request,
    db: AsyncIOMotorDatabase
):
    user = await get_current_user(request, db)
    
    payment_service = PaymentService(db)
    is_verified = await payment_service.verify_payment(session_id)
    
    return {"verified": is_verified}