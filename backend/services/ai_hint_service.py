from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
from motor.motor_asyncio import AsyncIOMotorDatabase
from fastapi import HTTPException

class AIHintService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.api_key = os.environ.get("EMERGENT_LLM_KEY")
    
    async def generate_hint(self, problem_id: str, user_id: str, hint_level: int = 1) -> str:
        user_doc = await self.db.users.find_one(
            {"user_id": user_id},
            {"_id": 0}
        )
        
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        
        if user_doc["subscription_type"] == "free" and hint_level > 1:
            raise HTTPException(
                status_code=403, 
                detail="Premium subscription required for advanced hints"
            )
        
        problem_doc = await self.db.problems.find_one(
            {"problem_id": problem_id},
            {"_id": 0}
        )
        
        if not problem_doc:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        chat = LlmChat(
            api_key=self.api_key,
            session_id=f"hint_{user_id}_{problem_id}",
            system_message="You are a helpful coding mentor. Provide hints without giving away the complete solution."
        )
        chat.with_model("openai", "gpt-4o")
        
        hint_prompts = {
            1: "Give a subtle hint about the approach without revealing the solution",
            2: "Provide a more detailed hint about the data structures or algorithms to use",
            3: "Give a step-by-step breakdown of the approach without actual code"
        }
        
        prompt = f"""Problem: {problem_doc['title']}
        
Description: {problem_doc['description']}

Hint Level: {hint_level}
Task: {hint_prompts.get(hint_level, hint_prompts[1])}

Provide a concise, helpful hint."""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return response