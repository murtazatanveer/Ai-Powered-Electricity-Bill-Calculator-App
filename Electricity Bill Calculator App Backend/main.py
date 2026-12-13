# main.py
import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from Configuration.config import settings
from Configuration.firestore_client import get_db, close_db
from Configuration.firebase_client import get_firebase_app
from Configuration.gemini_client import get_gemini_client
from Configuration.redis_client import (
    get_redis,
    close_redis,
    describeRedisTarget,
)
from Dependencies.rateLimiter import rateLimitIp
from TariffDataExtraction.tariffDataScheduler import scheduler, registerJobs
from Services.Shared.mlModelLoader import loadModel
from Utils.responseHelper import errorResponse, serverErrorResponse

from Routes import billDataRoutes
from Routes import credentialsRoutes
from Routes import billCalculationRoutes
from Routes import predictionRoutes
from Routes import recommendationRoutes


# Logging configuration (must be set before other imports run)
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s  %(levelname)-8s  %(name)s  —  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# Lifespan — startup / shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Firestore (async) ──
    get_db()
    logger.info("✅ Firestore client ready → %s", settings.gcp_project_id)

    # ── Firebase Admin (sync) ──
    get_firebase_app()
    firebase_project = settings.firebase_project_id or settings.gcp_project_id
    logger.info("✅ Firebase Admin ready → %s", firebase_project)

    # ── Gemini API (lazy singleton) ──
    get_gemini_client()
    logger.info("✅ Gemini client ready → %s", settings.gemini_model)

    # ── Redis (async) ──
    redisTarget = describeRedisTarget()
    try:
        await get_redis().ping()
        logger.info("✅ Redis client ready → %s", redisTarget)
    except Exception:
        logger.error(
            "❌ Redis unreachable → %s; caching and rate limiting are degraded",
            redisTarget,
            exc_info=True,
        )

    # ── ML model (load once) ──
    loadModel()
    logger.info("✅ ML model loaded")

    # ── Scheduler ──
    registerJobs()
    scheduler.start()
    logger.info("✅ Scheduler started, waiting for the time")

    yield

    # ── Shutdown ──
    scheduler.shutdown(wait=False)
    logger.info("🛑 Scheduler stopped")

    await close_redis()
    logger.info("🔌 Redis client closed")

    await close_db()
    logger.info("🔌 Firestore client closed")


# App
app = FastAPI(
    title="Electricity Bill Calculator API",
    version="1.0.0",
    lifespan=lifespan,
)


# ── CORS ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],           
    allow_credentials=False,       
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(StarletteHTTPException)
async def httpExceptionHandler(request: Request, exc: StarletteHTTPException):
    extra = getattr(exc, "extra", None) or {}
    response = errorResponse(
        exc.status_code,
        str(exc.detail),
        displayUi=getattr(exc, "displayUi", False),
        **extra,
    )
    if exc.headers:
        response.headers.update(exc.headers)
    return response


@app.exception_handler(RequestValidationError)
async def validationExceptionHandler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    firstError = errors[0] if errors else {}
    location = [str(part) for part in firstError.get("loc", []) if part != "body"]
    message = firstError.get("msg", "Invalid request data")
    if message.startswith("Value error, "):
        message = message[len("Value error, "):]
    if location:
        message = f"{'.'.join(location)}: {message}"
    return errorResponse(422, message, displayUi=False)


@app.exception_handler(Exception)
async def unhandledExceptionHandler(request: Request, exc: Exception):
    return serverErrorResponse(f"Unhandled exception on {request.method} {request.url.path}")


@app.get("/", dependencies=[Depends(rateLimitIp("health", 60, 60))])
def welcome_message():
    return {
        "message": "Welcome to Electricity Bill Calculator App Backend. And Fast Api Server is working fine and satisfactory",
        "success": True,
    }


# ── Routers ──
app.include_router(billDataRoutes.router)
app.include_router(credentialsRoutes.router)
app.include_router(billCalculationRoutes.router)
app.include_router(predictionRoutes.router)
app.include_router(recommendationRoutes.router)