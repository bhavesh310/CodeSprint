import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_database():
    print("Seeding database...")
    
    await db.problems.delete_many({})
    
    problems = [
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Two Sum",
            "slug": "two-sum",
            "difficulty": "Easy",
            "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
            "examples": [
                {
                    "input": "nums = [2,7,11,15], target = 9",
                    "output": "[0,1]",
                    "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
                }
            ],
            "constraints": [
                "2 <= nums.length <= 10^4",
                "-10^9 <= nums[i] <= 10^9",
                "Only one valid answer exists."
            ],
            "tags": ["Array", "Hash Table"],
            "test_cases": [
                {"input": "2 7 11 15\n9", "expected_output": "0 1", "is_hidden": False},
                {"input": "3 2 4\n6", "expected_output": "1 2", "is_hidden": False},
                {"input": "3 3\n6", "expected_output": "0 1", "is_hidden": True}
            ],
            "acceptance_rate": 45.5,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Valid Parentheses",
            "slug": "valid-parentheses",
            "difficulty": "Easy",
            "description": "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order.",
            "examples": [
                {
                    "input": "s = '()'",
                    "output": "true"
                },
                {
                    "input": "s = '()[]{}'",
                    "output": "true"
                },
                {
                    "input": "s = '(]'",
                    "output": "false"
                }
            ],
            "constraints": [
                "1 <= s.length <= 10^4",
                "s consists of parentheses only '()[]{}'"
            ],
            "tags": ["String", "Stack"],
            "test_cases": [
                {"input": "()", "expected_output": "true", "is_hidden": False},
                {"input": "()[]{}", "expected_output": "true", "is_hidden": False},
                {"input": "(]", "expected_output": "false", "is_hidden": False}
            ],
            "acceptance_rate": 38.2,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Longest Substring Without Repeating Characters",
            "slug": "longest-substring-without-repeating-characters",
            "difficulty": "Medium",
            "description": "Given a string s, find the length of the longest substring without repeating characters.",
            "examples": [
                {
                    "input": "s = 'abcabcbb'",
                    "output": "3",
                    "explanation": "The answer is 'abc', with the length of 3."
                },
                {
                    "input": "s = 'bbbbb'",
                    "output": "1",
                    "explanation": "The answer is 'b', with the length of 1."
                }
            ],
            "constraints": [
                "0 <= s.length <= 5 * 10^4",
                "s consists of English letters, digits, symbols and spaces."
            ],
            "tags": ["String", "Sliding Window", "Hash Table"],
            "test_cases": [
                {"input": "abcabcbb", "expected_output": "3", "is_hidden": False},
                {"input": "bbbbb", "expected_output": "1", "is_hidden": False},
                {"input": "pwwkew", "expected_output": "3", "is_hidden": True}
            ],
            "acceptance_rate": 32.1,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Median of Two Sorted Arrays",
            "slug": "median-of-two-sorted-arrays",
            "difficulty": "Hard",
            "description": "Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).",
            "examples": [
                {
                    "input": "nums1 = [1,3], nums2 = [2]",
                    "output": "2.00000",
                    "explanation": "merged array = [1,2,3] and median is 2."
                },
                {
                    "input": "nums1 = [1,2], nums2 = [3,4]",
                    "output": "2.50000",
                    "explanation": "merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5."
                }
            ],
            "constraints": [
                "nums1.length == m",
                "nums2.length == n",
                "0 <= m <= 1000",
                "0 <= n <= 1000"
            ],
            "tags": ["Array", "Binary Search", "Divide and Conquer"],
            "test_cases": [
                {"input": "1 3\n2", "expected_output": "2.0", "is_hidden": False},
                {"input": "1 2\n3 4", "expected_output": "2.5", "is_hidden": False}
            ],
            "acceptance_rate": 28.5,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Reverse Linked List",
            "slug": "reverse-linked-list",
            "difficulty": "Easy",
            "description": "Given the head of a singly linked list, reverse the list, and return the reversed list.",
            "examples": [
                {
                    "input": "head = [1,2,3,4,5]",
                    "output": "[5,4,3,2,1]"
                }
            ],
            "constraints": [
                "The number of nodes in the list is the range [0, 5000].",
                "-5000 <= Node.val <= 5000"
            ],
            "tags": ["Linked List", "Recursion"],
            "test_cases": [
                {"input": "1 2 3 4 5", "expected_output": "5 4 3 2 1", "is_hidden": False},
                {"input": "1 2", "expected_output": "2 1", "is_hidden": False}
            ],
            "acceptance_rate": 65.3,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Binary Tree Maximum Path Sum",
            "slug": "binary-tree-maximum-path-sum",
            "difficulty": "Hard",
            "description": "A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them. A node can only appear in the sequence at most once. Given the root of a binary tree, return the maximum path sum of any non-empty path.",
            "examples": [
                {
                    "input": "root = [1,2,3]",
                    "output": "6",
                    "explanation": "The optimal path is 2 -> 1 -> 3 with a path sum of 2 + 1 + 3 = 6."
                }
            ],
            "constraints": [
                "The number of nodes in the tree is in the range [1, 3 * 10^4].",
                "-1000 <= Node.val <= 1000"
            ],
            "tags": ["Tree", "Depth-First Search", "Dynamic Programming"],
            "test_cases": [
                {"input": "1 2 3", "expected_output": "6", "is_hidden": False},
                {"input": "-10 9 20 null null 15 7", "expected_output": "42", "is_hidden": False}
            ],
            "acceptance_rate": 35.8,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Climbing Stairs",
            "slug": "climbing-stairs",
            "difficulty": "Easy",
            "description": "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
            "examples": [
                {
                    "input": "n = 2",
                    "output": "2",
                    "explanation": "There are two ways to climb to the top. 1. 1 step + 1 step 2. 2 steps"
                },
                {
                    "input": "n = 3",
                    "output": "3",
                    "explanation": "There are three ways to climb to the top. 1. 1 step + 1 step + 1 step 2. 1 step + 2 steps 3. 2 steps + 1 step"
                }
            ],
            "constraints": [
                "1 <= n <= 45"
            ],
            "tags": ["Dynamic Programming", "Math"],
            "test_cases": [
                {"input": "2", "expected_output": "2", "is_hidden": False},
                {"input": "3", "expected_output": "3", "is_hidden": False},
                {"input": "5", "expected_output": "8", "is_hidden": True}
            ],
            "acceptance_rate": 48.7,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "problem_id": f"prob_{uuid.uuid4().hex[:12]}",
            "title": "Container With Most Water",
            "slug": "container-with-most-water",
            "difficulty": "Medium",
            "description": "You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]). Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.",
            "examples": [
                {
                    "input": "height = [1,8,6,2,5,4,8,3,7]",
                    "output": "49",
                    "explanation": "The vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water the container can contain is 49."
                }
            ],
            "constraints": [
                "n == height.length",
                "2 <= n <= 10^5",
                "0 <= height[i] <= 10^4"
            ],
            "tags": ["Array", "Two Pointers", "Greedy"],
            "test_cases": [
                {"input": "1 8 6 2 5 4 8 3 7", "expected_output": "49", "is_hidden": False},
                {"input": "1 1", "expected_output": "1", "is_hidden": False}
            ],
            "acceptance_rate": 52.3,
            "total_submissions": 0,
            "successful_submissions": 0,
            "is_premium": False,
            "created_at": datetime.now(timezone.utc)
        }
    ]
    
    await db.problems.insert_many(problems)
    print(f"Inserted {len(problems)} problems")
    
    badges = [
        {
            "badge_id": "badge_7day_streak",
            "name": "Week Warrior",
            "description": "Solve problems for 7 consecutive days",
            "icon": "🔥",
            "requirement_type": "streak",
            "requirement_value": 7,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "badge_id": "badge_30day_streak",
            "name": "Monthly Master",
            "description": "Solve problems for 30 consecutive days",
            "icon": "🏆",
            "requirement_type": "streak",
            "requirement_value": 30,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "badge_id": "badge_100_problems",
            "name": "Century Solver",
            "description": "Solve 100 problems",
            "icon": "💯",
            "requirement_type": "problems_solved",
            "requirement_value": 100,
            "created_at": datetime.now(timezone.utc)
        }
    ]
    
    await db.badges.delete_many({})
    await db.badges.insert_many(badges)
    print(f"Inserted {len(badges)} badges")
    
    print("Database seeded successfully!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())