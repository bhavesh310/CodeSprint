from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Subscription(BaseModel):
    subscription_id: str
    user_id: str
    plan_type: str
    amount: float
    currency: str
    stripe_session_id: str
    status: str
    started_at: datetime
    expires_at: datetime
    created_at: datetime

class SubscriptionCreate(BaseModel):
    plan_type: str