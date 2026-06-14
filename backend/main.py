"""
FastAPI Backend for Deepfake Guardian
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from typing import Optional
import uvicorn
from datetime import datetime
import json

from routes.detection import router as detection_router
from routes.reports import router as reports_router
from config import settings
from models.evidence import init_db

app = FastAPI(
    title="Deepfake Guardian API",
    description="API for detecting deepfakes and generating cybercrime reports",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(detection_router, prefix="/api", tags=["Detection"])
app.include_router(reports_router, prefix="/api", tags=["Reports"])

@app.on_event("startup")
async def startup_event():
    """Initialize database and models on startup"""
    await init_db()
    print("✓ Database initialized")
    print("✓ Deepfake Guardian API is running")

@app.get("/")
async def root():
    return {
        "service": "Deepfake Guardian API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "detection": "/api/detect-deepfake",
            "evidence": "/api/evidence/{case_id}",
            "report": "/api/generate-report/{case_id}"
        }
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
