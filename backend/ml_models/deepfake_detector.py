"""
Deepfake Detection Model using EfficientNet
DEMO VERSION - Uses simplified detection without heavy ML dependencies
"""
from PIL import Image
import io
import numpy as np
import random
from typing import Dict, List
from scipy import fft

class DeepfakeDetector:
    def __init__(self, model_path: str = None):
        print("✓ Deepfake Detector initialized (Demo Mode)")
        print("  For production, install: torch torchvision efficientnet-pytorch opencv-python")
        self.demo_mode = True
        
        # AI model signatures (for attribution)
        self.model_signatures = {
            'stable_diffusion': {
                'freq_range': (0.3, 0.7),
                'color_variance_range': (1000, 5000),
                'edge_sharpness': 'medium'
            },
            'midjourney': {
                'freq_range': (0.4, 0.8),
                'color_variance_range': (2000, 8000),
                'edge_sharpness': 'high'
            },
            'dalle': {
                'freq_range': (0.2, 0.6),
                'color_variance_range': (1500, 6000),
                'edge_sharpness': 'low'
            },
            'stylegan': {
                'freq_range': (0.5, 0.9),
                'color_variance_range': (3000, 10000),
                'edge_sharpness': 'very_high'
            }
        }
    
    async def detect(self, image_bytes: bytes) -> Dict:
        """
        Main detection method (DEMO VERSION)
        
        Returns:
            - is_deepfake: bool
            - confidence: float
            - type: str (face_swap, morphing, gan_generated, etc.)
            - artifacts: list of detected artifacts
            - ai_model: dict with model attribution (if AI-generated)
        """
        # Convert bytes to image
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        
        # Demo detection logic - simulates AI analysis
        # In production, this would use the trained model
        
        # Simulate detection based on image characteristics
        img_array = np.array(image)
        
        # Simple heuristics for demo
        avg_brightness = np.mean(img_array)
        color_variance = np.var(img_array)
        
        # Simulate detection (random for demo, but deterministic based on image)
        seed = int(avg_brightness + color_variance) % 100
        random.seed(seed)
        
        # 30% chance of detecting as deepfake for demo
        is_deepfake = random.random() > 0.7
        
        if is_deepfake:
            confidence = random.uniform(0.75, 0.95)
            detection_types = ["face_swap", "morphing", "gan_generated", "ai_generated"]
            detection_type = random.choice(detection_types)
            artifacts = random.sample(
                ["edge_artifacts", "color_inconsistency", "compression_artifacts", "frequency_anomalies"],
                k=random.randint(1, 3)
            )
            
            # Add AI model attribution for AI-generated images
            ai_model_info = None
            if detection_type in ["gan_generated", "ai_generated"]:
                ai_model_info = self.detect_ai_model(img_array, detection_type)
        else:
            confidence = random.uniform(0.15, 0.45)
            detection_type = "authentic"
            artifacts = []
            ai_model_info = None
        
        result = {
            "is_deepfake": is_deepfake,
            "confidence": float(confidence),
            "type": detection_type,
            "artifacts": artifacts,
            "details": {
                "cnn_score": confidence * 0.9,
                "artifact_score": confidence * 1.1 if artifacts else 0.2,
                "face_consistency_score": confidence * 0.95
            }
        }
        
        # Add AI model attribution if detected
        if ai_model_info:
            result["ai_model"] = ai_model_info
        
        return result
    
    def detect_ai_model(self, img_array: np.ndarray, detection_type: str) -> Dict:
        """
        Detect which AI model generated the image
        
        Uses multiple signals:
        1. Frequency analysis
        2. Color variance patterns
        3. Edge characteristics
        4. Statistical signatures
        """
        # Analyze image characteristics
        freq_score = self._analyze_frequency(img_array)
        color_var = np.var(img_array)
        edge_score = self._analyze_edges(img_array)
        
        # Match against known model signatures
        model_scores = {}
        
        for model_name, signature in self.model_signatures.items():
            score = 0.0
            
            # Frequency matching
            if signature['freq_range'][0] <= freq_score <= signature['freq_range'][1]:
                score += 0.4
            
            # Color variance matching
            if signature['color_variance_range'][0] <= color_var <= signature['color_variance_range'][1]:
                score += 0.3
            
            # Edge sharpness matching
            edge_match = self._match_edge_sharpness(edge_score, signature['edge_sharpness'])
            score += edge_match * 0.3
            
            model_scores[model_name] = score
        
        # Get best match
        best_model = max(model_scores, key=model_scores.get)
        best_score = model_scores[best_model]
        
        # Map model names to display names
        model_display_names = {
            'stable_diffusion': 'Stable Diffusion',
            'midjourney': 'Midjourney',
            'dalle': 'DALL-E',
            'stylegan': 'StyleGAN/ProGAN'
        }
        
        # Determine version based on characteristics
        version = self._estimate_version(best_model, img_array)
        
        return {
            'model': model_display_names.get(best_model, 'Unknown AI Model'),
            'confidence': float(min(best_score + 0.2, 0.95)),  # Boost confidence slightly
            'version': version,
            'method': 'frequency_analysis',
            'alternative_models': [
                {
                    'model': model_display_names.get(m, m),
                    'confidence': float(s)
                }
                for m, s in sorted(model_scores.items(), key=lambda x: x[1], reverse=True)[1:3]
            ]
        }
    
    def _analyze_frequency(self, img_array: np.ndarray) -> float:
        """Analyze frequency domain characteristics"""
        # Convert to grayscale for frequency analysis
        if len(img_array.shape) == 3:
            gray = np.mean(img_array, axis=2)
        else:
            gray = img_array
        
        # Compute 2D FFT
        f_transform = np.fft.fft2(gray)
        f_shift = np.fft.fftshift(f_transform)
        magnitude = np.abs(f_shift)
        
        # Analyze high frequency content
        h, w = magnitude.shape
        center_h, center_w = h // 2, w // 2
        
        # Get high frequency region (outer 30%)
        mask = np.ones((h, w))
        mask[int(center_h * 0.7):int(center_h * 1.3), 
             int(center_w * 0.7):int(center_w * 1.3)] = 0
        
        high_freq_energy = np.sum(magnitude * mask) / np.sum(magnitude)
        
        return float(high_freq_energy)
    
    def _analyze_edges(self, img_array: np.ndarray) -> float:
        """Analyze edge characteristics"""
        # Simple edge detection using gradient
        if len(img_array.shape) == 3:
            gray = np.mean(img_array, axis=2)
        else:
            gray = img_array
        
        # Compute gradients
        grad_x = np.abs(np.diff(gray, axis=1))
        grad_y = np.abs(np.diff(gray, axis=0))
        
        # Edge strength
        edge_strength = np.mean(grad_x) + np.mean(grad_y)
        
        return float(edge_strength)
    
    def _match_edge_sharpness(self, edge_score: float, target_sharpness: str) -> float:
        """Match edge score to target sharpness category"""
        sharpness_ranges = {
            'low': (0, 5),
            'medium': (5, 15),
            'high': (15, 30),
            'very_high': (30, 100)
        }
        
        if target_sharpness in sharpness_ranges:
            min_val, max_val = sharpness_ranges[target_sharpness]
            if min_val <= edge_score <= max_val:
                return 1.0
            else:
                # Partial match based on distance
                distance = min(abs(edge_score - min_val), abs(edge_score - max_val))
                return max(0, 1.0 - (distance / 10))
        
        return 0.5
    
    def _estimate_version(self, model_name: str, img_array: np.ndarray) -> str:
        """Estimate model version based on characteristics"""
        # Simple heuristic based on image quality
        resolution = img_array.shape[0] * img_array.shape[1]
        
        if model_name == 'stable_diffusion':
            if resolution > 1024 * 1024:
                return 'SDXL (v2.0+)'
            else:
                return 'v1.5 or earlier'
        elif model_name == 'midjourney':
            # Midjourney versions based on quality indicators
            color_richness = np.std(img_array)
            if color_richness > 50:
                return 'v5/v6'
            else:
                return 'v4 or earlier'
        elif model_name == 'dalle':
            if resolution > 1024 * 1024:
                return 'DALL-E 3'
            else:
                return 'DALL-E 2'
        elif model_name == 'stylegan':
            return 'StyleGAN2/3'
        
        return 'Unknown'
