"""
Evidence data models and database operations
"""
from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel, Field
from config import settings

# In-memory database for demo (replace with MongoDB in production)
evidence_store = {}

class Evidence(BaseModel):
    case_id: str
    image_hash: str
    detection_result: Dict
    metadata: Dict
    image_data: Optional[bytes] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    reported: bool = False
    report_generated: bool = False

async def init_db():
    """Initialize database connection"""
    print("✓ Using in-memory database for demo")
    print("  (Install MongoDB for production use)")

async def save_evidence(evidence: Evidence) -> bool:
    """Save evidence to database"""
    try:
        evidence_dict = evidence.dict()
        
        # Convert image_data to base64 if present
        if evidence_dict.get("image_data"):
            import base64
            evidence_dict["image_data"] = base64.b64encode(evidence_dict["image_data"]).decode()
        
        # Store in memory
        evidence_store[evidence.case_id] = evidence_dict
        return True
    except Exception as e:
        print(f"Error saving evidence: {e}")
        return False

async def get_evidence_by_case_id(case_id: str) -> Optional[Dict]:
    """Retrieve evidence by case ID"""
    try:
        evidence = evidence_store.get(case_id)
        
        # Return evidence with image_data as base64 string (already encoded when saved)
        return evidence
    except Exception as e:
        print(f"Error retrieving evidence: {e}")
        return None

async def get_all_cases(skip: int = 0, limit: int = 50) -> List[Dict]:
    """Get all cases with pagination"""
    try:
        cases = list(evidence_store.values())
        # Sort by timestamp
        cases.sort(key=lambda x: x.get('timestamp', datetime.min), reverse=True)
        
        # Remove image_data for list view
        for case in cases:
            case.pop("image_data", None)
        
        return cases[skip:skip+limit]
    except Exception as e:
        print(f"Error retrieving cases: {e}")
        return []

async def update_report_status(case_id: str, reported: bool = True) -> bool:
    """Update report status"""
    try:
        if case_id in evidence_store:
            evidence_store[case_id]["reported"] = reported
            evidence_store[case_id]["report_generated"] = True
            return True
        return False
    except Exception as e:
        print(f"Error updating report status: {e}")
        return False

async def get_statistics() -> Dict:
    """Get detection statistics"""
    try:
        cases = list(evidence_store.values())
        total_cases = len(cases)
        deepfake_cases = sum(1 for c in cases if c.get("detection_result", {}).get("is_deepfake"))
        reported_cases = sum(1 for c in cases if c.get("reported"))
        
        # Get cases by type
        type_distribution = {}
        for case in cases:
            det_type = case.get("detection_result", {}).get("type", "unknown")
            type_distribution[det_type] = type_distribution.get(det_type, 0) + 1
        
        # Get recent trend (last 7 days)
        from datetime import timedelta
        week_ago = datetime.utcnow() - timedelta(days=7)
        
        recent_cases = sum(1 for c in cases if c.get("timestamp", datetime.min) >= week_ago)
        
        return {
            "total_cases": total_cases,
            "deepfake_cases": deepfake_cases,
            "reported_cases": reported_cases,
            "authentic_cases": total_cases - deepfake_cases,
            "type_distribution": type_distribution,
            "recent_cases_7days": recent_cases
        }
    except Exception as e:
        print(f"Error getting statistics: {e}")
        return {}

async def get_all_evidence() -> List[Dict]:
    """Get all evidence records"""
    try:
        cases = list(evidence_store.values())
        # Sort by timestamp
        cases.sort(key=lambda x: x.get('timestamp', datetime.min), reverse=True)
        return cases
    except Exception as e:
        print(f"Error retrieving all evidence: {e}")
        return []

async def update_feedback(case_id: str, feedback_data: Dict) -> bool:
    """Update user feedback for a case"""
    try:
        if case_id in evidence_store:
            if 'feedback' not in evidence_store[case_id]:
                evidence_store[case_id]['feedback'] = []
            
            evidence_store[case_id]['feedback'].append(feedback_data)
            return True
        return False
    except Exception as e:
        print(f"Error updating feedback: {e}")
        return False
