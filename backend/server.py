from fastapi import FastAPI, APIRouter, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from contextlib import asynccontextmanager

from routes import auth, problems, submissions, hints, contests, payments, leaderboard, users

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.db = db
    yield
    client.close()

app = FastAPI(lifespan=lifespan)

api_router = APIRouter(prefix="/api")

@api_router.get("/")
async def root():
    return {"message": "CodeSprint API v1.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

from fastapi import Depends

def get_db(request: Request):
    return request.app.state.db

for route_module in [auth, problems, submissions, hints, contests, payments, leaderboard, users]:
    for route in route_module.router.routes:
        route.dependencies.append(Depends(get_db))

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(problems.router, prefix="/problems", tags=["problems"])
api_router.include_router(submissions.router, prefix="/submissions", tags=["submissions"])
api_router.include_router(hints.router, prefix="/hints", tags=["hints"])
api_router.include_router(contests.router, prefix="/contests", tags=["contests"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])
api_router.include_router(users.router, prefix="/users", tags=["users"])

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)