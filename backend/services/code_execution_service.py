import aiohttp
from typing import List, Dict, Any
from datetime import datetime, timezone
import uuid
from motor.motor_asyncio import AsyncIOMotorDatabase
from fastapi import HTTPException
from models.submission import Submission, SubmissionResult
from models.problem import Problem
import math

LANGUAGE_MAP = {
    "python": {"language": "python", "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "cpp": {"language": "c++", "version": "10.2.0"},
    "java": {"language": "java", "version": "15.0.2"},
}

class CodeExecutionService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.piston_url = "https://emkc.org/api/v2/piston"
    
    async def execute_code(self, language: str, code: str, test_input: str = "") -> Dict[str, Any]:
        if language not in LANGUAGE_MAP:
            raise HTTPException(status_code=400, detail="Unsupported language")
        
        lang_config = LANGUAGE_MAP[language]
        
        payload = {
            "language": lang_config["language"],
            "version": lang_config["version"],
            "files": [
                {
                    "name": "main",
                    "content": code
                }
            ],
            "stdin": test_input,
            "compile_timeout": 10000,
            "run_timeout": 3000,
            "compile_memory_limit": -1,
            "run_memory_limit": -1
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(f"{self.piston_url}/execute", json=payload) as response:
                    if response.status != 200:
                        return {"error": "Execution service error", "output": ""}
                    
                    result = await response.json()
                    
                    if "run" in result:
                        output = result["run"].get("stdout", "")
                        stderr = result["run"].get("stderr", "")
                        
                        if stderr:
                            return {"error": stderr, "output": output}
                        
                        return {"output": output.strip(), "error": None}
                    
                    return {"error": "Unknown execution error", "output": ""}
        except Exception as e:
            return {"error": str(e), "output": ""}
    
    async def submit_solution(
        self, 
        user_id: str, 
        problem_id: str, 
        language: str, 
        code: str
    ) -> SubmissionResult:
        problem_doc = await self.db.problems.find_one(
            {"problem_id": problem_id},
            {"_id": 0}
        )
        
        if not problem_doc:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        problem = Problem(**problem_doc)
        test_cases = problem.test_cases
        
        passed = 0
        total = len(test_cases)
        error_message = None
        
        for test_case in test_cases:
            result = await self.execute_code(language, code, test_case.input)
            
            if result["error"]:
                error_message = result["error"]
                break
            
            if result["output"] == test_case.expected_output.strip():
                passed += 1
            else:
                error_message = f"Expected: {test_case.expected_output}, Got: {result['output']}"
                break
        
        is_accepted = passed == total
        status = "Accepted" if is_accepted else "Wrong Answer"
        
        if error_message and "error" in error_message.lower():
            status = "Runtime Error"
        
        submission_id = f"sub_{uuid.uuid4().hex[:12]}"
        submission_doc = {
            "submission_id": submission_id,
            "user_id": user_id,
            "problem_id": problem_id,
            "language": language,
            "code": code,
            "status": status,
            "test_cases_passed": passed,
            "total_test_cases": total,
            "error_message": error_message,
            "created_at": datetime.now(timezone.utc)
        }
        
        await self.db.submissions.insert_one(submission_doc)
        
        await self.db.problems.update_one(
            {"problem_id": problem_id},
            {"$inc": {
                "total_submissions": 1,
                "successful_submissions": 1 if is_accepted else 0
            }}
        )
        
        problem_doc = await self.db.problems.find_one(
            {"problem_id": problem_id},
            {"_id": 0}
        )
        if problem_doc:
            total_subs = problem_doc["total_submissions"]
            success_subs = problem_doc["successful_submissions"]
            acceptance_rate = (success_subs / total_subs * 100) if total_subs > 0 else 0
            await self.db.problems.update_one(
                {"problem_id": problem_id},
                {"$set": {"acceptance_rate": round(acceptance_rate, 2)}}
            )
        
        if is_accepted:
            already_solved = await self.db.submissions.find_one({
                "user_id": user_id,
                "problem_id": problem_id,
                "status": "Accepted",
                "submission_id": {"$ne": submission_id}
            })
            
            if not already_solved:
                xp_map = {"Easy": 10, "Medium": 25, "Hard": 50}
                xp_earned = xp_map.get(problem.difficulty, 10)
                
                difficulty_field = f"problems_solved_{problem.difficulty.lower()}"
                
                user_doc = await self.db.users.find_one(
                    {"user_id": user_id},
                    {"_id": 0}
                )
                
                new_xp = user_doc["xp"] + xp_earned
                new_level = int(math.sqrt(new_xp / 50)) + 1
                
                today = datetime.now(timezone.utc).date()
                last_activity = user_doc.get("last_activity_date")
                
                current_streak = user_doc["current_streak"]
                
                if last_activity:
                    if isinstance(last_activity, str):
                        last_activity = datetime.fromisoformat(last_activity).date()
                    elif isinstance(last_activity, datetime):
                        last_activity = last_activity.date()
                    
                    if (today - last_activity).days == 1:
                        current_streak += 1
                    elif (today - last_activity).days > 1:
                        current_streak = 1
                else:
                    current_streak = 1
                
                longest_streak = max(user_doc["longest_streak"], current_streak)
                
                await self.db.users.update_one(
                    {"user_id": user_id},
                    {"$inc": {
                        "problems_solved": 1,
                        difficulty_field: 1,
                        "xp": xp_earned
                    },
                    "$set": {
                        "level": new_level,
                        "current_streak": current_streak,
                        "longest_streak": longest_streak,
                        "last_activity_date": datetime.now(timezone.utc)
                    }}
                )
                
                await self._check_and_award_badges(user_id, current_streak, new_xp)
        
        return SubmissionResult(
            submission_id=submission_id,
            status=status,
            test_cases_passed=passed,
            total_test_cases=total,
            error_message=error_message,
            is_accepted=is_accepted
        )
    
    async def _check_and_award_badges(self, user_id: str, streak: int, total_problems: int):
        badges_to_award = []
        
        if streak >= 7:
            badges_to_award.append("badge_7day_streak")
        if streak >= 30:
            badges_to_award.append("badge_30day_streak")
        if total_problems >= 100:
            badges_to_award.append("badge_100_problems")
        
        for badge_id in badges_to_award:
            exists = await self.db.user_badges.find_one({
                "user_id": user_id,
                "badge_id": badge_id
            })
            
            if not exists:
                await self.db.user_badges.insert_one({
                    "user_id": user_id,
                    "badge_id": badge_id,
                    "earned_at": datetime.now(timezone.utc)
                })