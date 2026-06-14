"""
Image hash generation utilities
"""
import hashlib
from typing import Union

def generate_image_hash(image_data: Union[bytes, str]) -> str:
    """
    Generate SHA-256 hash of image data
    
    Args:
        image_data: Image bytes or file path
        
    Returns:
        SHA-256 hash string
    """
    if isinstance(image_data, str):
        with open(image_data, 'rb') as f:
            image_data = f.read()
    
    sha256_hash = hashlib.sha256(image_data).hexdigest()
    return sha256_hash

def generate_case_hash(case_data: dict) -> str:
    """
    Generate hash for case metadata
    """
    import json
    case_string = json.dumps(case_data, sort_keys=True)
    return hashlib.sha256(case_string.encode()).hexdigest()
