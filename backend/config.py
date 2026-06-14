"""
Configuration settings for Deepfake Guardian
"""
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # API Settings
    API_TITLE: str = "Deepfake Guardian API"
    API_VERSION: str = "1.0.0"
    
    # Database
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "deepfake_guardian"
    
    # ML Model
    MODEL_PATH: str = "./ml_models/efficientnet_deepfake.pth"
    CONFIDENCE_THRESHOLD: float = 0.7
    
    # Storage
    UPLOAD_DIR: str = "./uploads"
    EVIDENCE_DIR: str = "./evidence"
    REPORTS_DIR: str = "./reports"
    
    # AWS S3 (optional)
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_BUCKET_NAME: Optional[str] = None
    AWS_REGION: str = "us-east-1"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
