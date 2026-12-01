import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.api.v1.router import api_router
from app.database import Base, engine
import app.models  # ensure models are discovered

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("jobhunter")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up AI Job Hunting Agent Backend (Env: %s)", settings.ENVIRONMENT)
    # Ensure tables are created if running on SQLite or dev
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified.")
    except Exception as exc:
        logger.warning("Could not auto-create tables: %s", exc)
    yield
    logger.info("Shutting down AI Job Hunting Agent Backend.")


app = FastAPI(
    title="AI Job Hunting Agent API",
    description="Production-grade API for Job Discovery, Candidate Factsheet Matching, and Application Pipeline Tracking.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/api/v1/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled exception processing %s %s: %s", request.method, request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Please contact system support."}
    )


@app.get("/", tags=["Root"])
def root():
    return {
        "name": "AI Job Hunting Agent API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/v1/health"
    }


app.include_router(api_router, prefix="/api/v1")
