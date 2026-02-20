from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest, CheckoutSessionResponse
import os
from datetime import datetime, timezone, timedelta
import uuid
from motor.motor_asyncio import AsyncIOMotorDatabase
from fastapi import HTTPException, Request

PACKAGES = {
    "pro_monthly": {"amount": 9.99, "duration_days": 30},
    "pro_yearly": {"amount": 99.99, "duration_days": 365}
}

class PaymentService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.stripe_api_key = os.environ.get("STRIPE_API_KEY")
    
    async def create_checkout_session(
        self, 
        package_id: str, 
        user_id: str,
        http_request: Request
    ) -> CheckoutSessionResponse:
        if package_id not in PACKAGES:
            raise HTTPException(status_code=400, detail="Invalid package")
        
        package = PACKAGES[package_id]
        amount = package["amount"]
        
        host_url = str(http_request.base_url).rstrip("/")
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(
            api_key=self.stripe_api_key,
            webhook_url=webhook_url
        )
        
        success_url = f"{host_url}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{host_url}/subscription"
        
        checkout_request = CheckoutSessionRequest(
            amount=amount,
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "user_id": user_id,
                "package_id": package_id
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        payment_doc = {
            "payment_id": f"pay_{uuid.uuid4().hex[:12]}",
            "user_id": user_id,
            "session_id": session.session_id,
            "package_id": package_id,
            "amount": amount,
            "currency": "usd",
            "payment_status": "pending",
            "created_at": datetime.now(timezone.utc)
        }
        
        await self.db.payment_transactions.insert_one(payment_doc)
        
        return session
    
    async def verify_payment(self, session_id: str) -> bool:
        payment_doc = await self.db.payment_transactions.find_one(
            {"session_id": session_id},
            {"_id": 0}
        )
        
        if not payment_doc:
            raise HTTPException(status_code=404, detail="Payment not found")
        
        if payment_doc["payment_status"] == "completed":
            return True
        
        host_url = os.environ.get("REACT_APP_BACKEND_URL", "http://localhost:8001")
        webhook_url = f"{host_url}/api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(
            api_key=self.stripe_api_key,
            webhook_url=webhook_url
        )
        
        status = await stripe_checkout.get_checkout_status(session_id)
        
        if payment_doc["payment_status"] == "completed":
            return True
        
        if status.payment_status == "paid":
            await self.db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": "completed"}}
            )
            
            package_id = payment_doc["package_id"]
            package = PACKAGES[package_id]
            
            expires_at = datetime.now(timezone.utc) + timedelta(days=package["duration_days"])
            
            await self.db.users.update_one(
                {"user_id": payment_doc["user_id"]},
                {"$set": {
                    "subscription_type": "pro",
                    "subscription_expires_at": expires_at
                }}
            )
            
            subscription_doc = {
                "subscription_id": f"sub_{uuid.uuid4().hex[:12]}",
                "user_id": payment_doc["user_id"],
                "plan_type": "pro",
                "amount": payment_doc["amount"],
                "currency": payment_doc["currency"],
                "stripe_session_id": session_id,
                "status": "active",
                "started_at": datetime.now(timezone.utc),
                "expires_at": expires_at,
                "created_at": datetime.now(timezone.utc)
            }
            
            await self.db.subscriptions.insert_one(subscription_doc)
            
            return True
        
        return False