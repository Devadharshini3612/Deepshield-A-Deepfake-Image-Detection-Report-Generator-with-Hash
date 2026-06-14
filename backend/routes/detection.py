"""
Detection API routes
"""
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
from typing import Optional
import json
from datetime import datetime
import uuid

from ml_models.deepfake_detector import DeepfakeDetector
from utils.hash_generator import generate_image_hash
from models.evidence import Evidence, save_evidence

router = APIRouter()
detector = DeepfakeDetector()

@router.post("/detect-deepfake")
async def detect_deepfake(
    image: UploadFile = File(...),
    metadata: Optional[str] = Form(None)
):
    """
    Detect if an image is a deepfake
    
    Returns:
        - is_deepfake: boolean
        - confidence: float (0-1)
        - detection_type: string
        - case_id: unique identifier
        - image_hash: SHA-256 hash
    """
    try:
        # Read image
        image_bytes = await image.read()
        
        # Generate hash
        image_hash = generate_image_hash(image_bytes)
        
        # Parse metadata
        meta = json.loads(metadata) if metadata else {}
        
        # Run detection
        detection_result = await detector.detect(image_bytes)
        
        # Create case ID
        case_id = str(uuid.uuid4())
        
        # Prepare response
        response = {
            "case_id": case_id,
            "is_deepfake": detection_result["is_deepfake"],
            "confidence": detection_result["confidence"],
            "detection_type": detection_result["type"],
            "image_hash": image_hash,
            "timestamp": datetime.utcnow().isoformat(),
            "artifacts_detected": detection_result.get("artifacts", [])
        }
        
        # Store ALL evidence (deepfake or not) with image data
        evidence = Evidence(
            case_id=case_id,
            image_hash=image_hash,
            detection_result=detection_result,
            metadata=meta,
            image_data=image_bytes,
            timestamp=datetime.utcnow()
        )
        await save_evidence(evidence)
        
        return JSONResponse(content=response)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

@router.get("/evidence/{case_id}")
async def get_evidence(case_id: str):
    """
    Retrieve evidence for a specific case
    """
    from models.evidence import get_evidence_by_case_id
    
    evidence = await get_evidence_by_case_id(case_id)
    
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")
    
    return evidence

@router.post("/store-evidence")
async def store_evidence(
    case_id: str = Form(...),
    image_hash: str = Form(...),
    detection_data: str = Form(...)
):
    """
    Manually store evidence
    """
    try:
        data = json.loads(detection_data)
        
        evidence = Evidence(
            case_id=case_id,
            image_hash=image_hash,
            detection_result=data,
            metadata={},
            timestamp=datetime.utcnow()
        )
        
        await save_evidence(evidence)
        
        return {"status": "success", "case_id": case_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cases")
async def get_all_cases():
    """
    Get all detection cases
    """
    from models.evidence import get_all_evidence
    
    cases = await get_all_evidence()
    return {"cases": cases, "total": len(cases)}

@router.get("/statistics")
async def get_statistics():
    """
    Get dashboard statistics
    """
    from models.evidence import get_all_evidence
    
    all_cases = await get_all_evidence()
    
    deepfakes = [c for c in all_cases if c.get('detection_result', {}).get('is_deepfake', False)]
    
    # Count by detection type
    detection_types = {}
    for case in deepfakes:
        dtype = case.get('detection_result', {}).get('type', 'unknown')
        detection_types[dtype] = detection_types.get(dtype, 0) + 1
    
    return {
        "total_scans": len(all_cases),
        "deepfakes_detected": len(deepfakes),
        "authentic_images": len(all_cases) - len(deepfakes),
        "detection_types": detection_types,
        "pending_complaints": len([c for c in deepfakes if not c.get('reported', False)])
    }
