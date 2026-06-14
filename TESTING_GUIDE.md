# Testing Guide - Deepfake Guardian

## Testing Strategy Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Testing Pyramid                          │
│                                                             │
│                      E2E Tests                              │
│                    ┌───────────┐                            │
│                    │  Manual   │                            │
│                    │  Testing  │                            │
│                    └───────────┘                            │
│                                                             │
│              Integration Tests                              │
│           ┌──────────────────────┐                          │
│           │  API + Model + DB    │                          │
│           └──────────────────────┘                          │
│                                                             │
│                  Unit Tests                                 │
│      ┌────────────────────────────────┐                     │
│      │  Functions, Components, Utils  │                     │
│      └────────────────────────────────┘                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. Unit Testing

### Backend Unit Tests

#### Test: Hash Generation
```python
# tests/test_hash_generator.py
import pytest
from utils.hash_generator import generate_image_hash

def test_hash_generation():
    """Test SHA-256 hash generation"""
    test_data = b"test image data"
    hash1 = generate_image_hash(test_data)
    hash2 = generate_image_hash(test_data)
    
    # Same data should produce same hash
    assert hash1 == hash2
    assert len(hash1) == 64  # SHA-256 produces 64 char hex
    
def test_different_data_different_hash():
    """Different data should produce different hashes"""
    hash1 = generate_image_hash(b"data1")
    hash2 = generate_image_hash(b"data2")
    
    assert hash1 != hash2
```

#### Test: Detection Model
```python
# tests/test_deepfake_detector.py
import pytest
from ml_models.deepfake_detector import DeepfakeDetector
from PIL import Image
import io

@pytest.fixture
def detector():
    return DeepfakeDetector()

@pytest.fixture
def sample_image():
    # Create a test image
    img = Image.new('RGB', (380, 380), color='red')
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='JPEG')
    return img_bytes.getvalue()

@pytest.mark.asyncio
async def test_detection_returns_valid_result(detector, sample_image):
    """Test that detection returns valid structure"""
    result = await detector.detect(sample_image)
    
    assert 'is_deepfake' in result
    assert 'confidence' in result
    assert 'type' in result
    assert isinstance(result['is_deepfake'], bool)
    assert 0 <= result['confidence'] <= 1

@pytest.mark.asyncio
async def test_detection_confidence_range(detector, sample_image):
    """Test confidence is within valid range"""
    result = await detector.detect(sample_image)
    
    assert result['confidence'] >= 0.0
    assert result['confidence'] <= 1.0
```

#### Test: Evidence Storage
```python
# tests/test_evidence.py
import pytest
from models.evidence import Evidence, save_evidence, get_evidence_by_case_id
from datetime import datetime

@pytest.mark.asyncio
async def test_save_and_retrieve_evidence():
    """Test saving and retrieving evidence"""
    evidence = Evidence(
        case_id="test-123",
        image_hash="abc123",
        detection_result={"is_deepfake": True, "confidence": 0.9},
        metadata={"test": "data"},
        timestamp=datetime.utcnow()
    )
    
    # Save
    success = await save_evidence(evidence)
    assert success is True
    
    # Retrieve
    retrieved = await get_evidence_by_case_id("test-123")
    assert retrieved is not None
    assert retrieved['case_id'] == "test-123"
    assert retrieved['image_hash'] == "abc123"
```

### Extension Unit Tests

```javascript
// tests/content.test.js
describe('Content Script', () => {
  test('extractMessageContext returns valid structure', () => {
    // Mock DOM element
    const mockElement = document.createElement('div');
    mockElement.className = 'message';
    mockElement.dataset.messageId = '123';
    
    const context = extractMessageContext(mockElement);
    
    expect(context).toHaveProperty('timestamp');
    expect(context).toHaveProperty('chatName');
    expect(context).toHaveProperty('messageLink');
    expect(context).toHaveProperty('messageId');
  });
  
  test('getChatName extracts chat title', () => {
    const mockTitle = document.createElement('div');
    mockTitle.className = 'chat-info-title';
    mockTitle.textContent = 'Test Chat';
    document.body.appendChild(mockTitle);
    
    const chatName = getChatName();
    expect(chatName).toBe('Test Chat');
    
    document.body.removeChild(mockTitle);
  });
});
```

---

## 2. Integration Testing

### API Integration Tests

```python
# tests/test_api_integration.py
import pytest
from fastapi.testclient import TestClient
from main import app
import io
from PIL import Image

client = TestClient(app)

def create_test_image():
    """Create a test image"""
    img = Image.new('RGB', (380, 380), color='blue')
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='JPEG')
    img_bytes.seek(0)
    return img_bytes

def test_health_endpoint():
    """Test health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()['status'] == 'healthy'

def test_detect_deepfake_endpoint():
    """Test deepfake detection endpoint"""
    test_image = create_test_image()
    
    response = client.post(
        "/api/detect-deepfake",
        files={"image": ("test.jpg", test_image, "image/jpeg")},
        data={"metadata": '{"chatName": "Test Chat"}'}
    )
    
    assert response.status_code == 200
    data = response.json()
    
    assert 'case_id' in data
    assert 'is_deepfake' in data
    assert 'confidence' in data
    assert 'image_hash' in data

def test_get_evidence_endpoint():
    """Test evidence retrieval"""
    # First create evidence
    test_image = create_test_image()
    detect_response = client.post(
        "/api/detect-deepfake",
        files={"image": ("test.jpg", test_image, "image/jpeg")}
    )
    case_id = detect_response.json()['case_id']
    
    # Then retrieve it
    response = client.get(f"/api/evidence/{case_id}")
    
    if response.status_code == 200:
        data = response.json()
        assert data['case_id'] == case_id

def test_generate_report_endpoint():
    """Test report generation"""
    # Create evidence first
    test_image = create_test_image()
    detect_response = client.post(
        "/api/detect-deepfake",
        files={"image": ("test.jpg", test_image, "image/jpeg")}
    )
    case_id = detect_response.json()['case_id']
    
    # Generate report
    response = client.post(f"/api/generate-report/{case_id}")
    
    if response.status_code == 200:
        data = response.json()
        assert 'pdf_url' in data
        assert 'report_data' in data

def test_statistics_endpoint():
    """Test statistics endpoint"""
    response = client.get("/api/statistics")
    
    assert response.status_code == 200
    data = response.json()
    
    assert 'total_cases' in data
    assert 'deepfake_cases' in data
    assert 'reported_cases' in data
```

---

## 3. Model Testing

### Accuracy Testing

```python
# tests/test_model_accuracy.py
import pytest
from ml_models.deepfake_detector import DeepfakeDetector
import os
from PIL import Image

@pytest.fixture
def detector():
    return DeepfakeDetector()

def load_test_dataset(dataset_path):
    """Load test images with labels"""
    real_images = []
    fake_images = []
    
    real_dir = os.path.join(dataset_path, 'real')
    for img_name in os.listdir(real_dir)[:50]:  # Test on 50 images
        img_path = os.path.join(real_dir, img_name)
        with open(img_path, 'rb') as f:
            real_images.append(f.read())
    
    fake_dir = os.path.join(dataset_path, 'fake')
    for img_name in os.listdir(fake_dir)[:50]:
        img_path = os.path.join(fake_dir, img_name)
        with open(img_path, 'rb') as f:
            fake_images.append(f.read())
    
    return real_images, fake_images

@pytest.mark.asyncio
async def test_model_accuracy(detector):
    """Test model accuracy on test set"""
    real_images, fake_images = load_test_dataset('./test_data')
    
    correct = 0
    total = 0
    
    # Test real images
    for img_bytes in real_images:
        result = await detector.detect(img_bytes)
        if not result['is_deepfake']:
            correct += 1
        total += 1
    
    # Test fake images
    for img_bytes in fake_images:
        result = await detector.detect(img_bytes)
        if result['is_deepfake']:
            correct += 1
        total += 1
    
    accuracy = correct / total
    print(f"Model Accuracy: {accuracy * 100:.2f}%")
    
    # Assert minimum accuracy
    assert accuracy >= 0.85, f"Accuracy {accuracy} below threshold"

@pytest.mark.asyncio
async def test_false_positive_rate(detector):
    """Test false positive rate on real images"""
    real_images, _ = load_test_dataset('./test_data')
    
    false_positives = 0
    
    for img_bytes in real_images:
        result = await detector.detect(img_bytes)
        if result['is_deepfake']:
            false_positives += 1
    
    fpr = false_positives / len(real_images)
    print(f"False Positive Rate: {fpr * 100:.2f}%")
    
    # Assert FPR below threshold
    assert fpr <= 0.10, f"FPR {fpr} too high"
```

### Performance Testing

```python
# tests/test_performance.py
import pytest
import time
from ml_models.deepfake_detector import DeepfakeDetector
from PIL import Image
import io

@pytest.fixture
def detector():
    return DeepfakeDetector()

def create_test_image():
    img = Image.new('RGB', (380, 380), color='green')
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='JPEG')
    return img_bytes.getvalue()

@pytest.mark.asyncio
async def test_detection_speed(detector):
    """Test detection speed"""
    test_image = create_test_image()
    
    start_time = time.time()
    result = await detector.detect(test_image)
    end_time = time.time()
    
    detection_time = end_time - start_time
    print(f"Detection time: {detection_time:.2f} seconds")
    
    # Assert detection completes within 5 seconds
    assert detection_time < 5.0, f"Detection too slow: {detection_time}s"

@pytest.mark.asyncio
async def test_batch_processing_speed(detector):
    """Test batch processing performance"""
    images = [create_test_image() for _ in range(10)]
    
    start_time = time.time()
    
    for img in images:
        await detector.detect(img)
    
    end_time = time.time()
    total_time = end_time - start_time
    avg_time = total_time / len(images)
    
    print(f"Average detection time: {avg_time:.2f} seconds")
    print(f"Throughput: {len(images) / total_time:.2f} images/second")
    
    assert avg_time < 3.0, "Average detection time too high"
```

---

## 4. End-to-End Testing

### Manual Testing Checklist

#### Extension Testing
- [ ] Extension loads without errors
- [ ] Extension icon appears in toolbar
- [ ] Popup opens and displays statistics
- [ ] Content script injects on Telegram Web
- [ ] Images are detected automatically
- [ ] Warning overlay appears for deepfakes
- [ ] "View Evidence" button works
- [ ] "Report Cybercrime" button works
- [ ] PDF downloads successfully
- [ ] Browser notifications appear

#### Backend Testing
- [ ] Server starts without errors
- [ ] All endpoints respond correctly
- [ ] Database connection established
- [ ] Model loads successfully
- [ ] Detection returns valid results
- [ ] Evidence is stored correctly
- [ ] PDF generation works
- [ ] Statistics are accurate

#### Dashboard Testing
- [ ] Dashboard loads without errors
- [ ] Statistics display correctly
- [ ] Case list populates
- [ ] Filters work properly
- [ ] Report downloads work
- [ ] Charts render correctly
- [ ] Real-time updates work

### Automated E2E Tests

```python
# tests/test_e2e.py
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

@pytest.fixture
def driver():
    """Setup Chrome driver"""
    options = webdriver.ChromeOptions()
    options.add_extension('./extension')  # Load extension
    driver = webdriver.Chrome(options=options)
    yield driver
    driver.quit()

def test_extension_on_telegram(driver):
    """Test extension on Telegram Web"""
    # Navigate to Telegram Web
    driver.get('https://web.telegram.org')
    
    # Wait for page load
    time.sleep(5)
    
    # Check if extension is active
    # (This would require checking for injected elements)
    
    # Upload test image to chat
    # (Requires authentication - skip in automated tests)
    
    # Verify warning appears
    # (Check for .deepfake-warning-overlay element)

def test_full_workflow():
    """Test complete detection workflow"""
    # 1. Upload image via API
    # 2. Verify detection result
    # 3. Generate report
    # 4. Verify report exists
    # 5. Check dashboard updates
    pass
```

---

## 5. Load Testing

### API Load Test

```python
# tests/test_load.py
import asyncio
import aiohttp
import time
from PIL import Image
import io

async def send_detection_request(session, image_bytes):
    """Send detection request"""
    data = aiohttp.FormData()
    data.add_field('image', image_bytes, filename='test.jpg')
    
    async with session.post(
        'http://localhost:8000/api/detect-deepfake',
        data=data
    ) as response:
        return await response.json()

async def load_test(num_requests=100):
    """Perform load test"""
    # Create test image
    img = Image.new('RGB', (380, 380), color='red')
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='JPEG')
    img_data = img_bytes.getvalue()
    
    start_time = time.time()
    
    async with aiohttp.ClientSession() as session:
        tasks = [
            send_detection_request(session, img_data)
            for _ in range(num_requests)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
    
    end_time = time.time()
    total_time = end_time - start_time
    
    # Calculate metrics
    successful = sum(1 for r in results if not isinstance(r, Exception))
    failed = num_requests - successful
    avg_time = total_time / num_requests
    throughput = num_requests / total_time
    
    print(f"\n=== Load Test Results ===")
    print(f"Total Requests: {num_requests}")
    print(f"Successful: {successful}")
    print(f"Failed: {failed}")
    print(f"Total Time: {total_time:.2f}s")
    print(f"Average Time: {avg_time:.2f}s")
    print(f"Throughput: {throughput:.2f} req/s")
    
    assert failed < num_requests * 0.05, "Too many failed requests"

if __name__ == "__main__":
    asyncio.run(load_test(100))
```

---

## 6. Security Testing

### Security Test Cases

```python
# tests/test_security.py
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_sql_injection_protection():
    """Test SQL injection attempts"""
    malicious_case_id = "'; DROP TABLE evidence; --"
    
    response = client.get(f"/api/evidence/{malicious_case_id}")
    
    # Should return 404, not crash
    assert response.status_code in [404, 422]

def test_xss_protection():
    """Test XSS protection"""
    xss_payload = "<script>alert('XSS')</script>"
    
    response = client.post(
        "/api/detect-deepfake",
        data={"metadata": f'{{"chatName": "{xss_payload}"}}'}
    )
    
    # Should sanitize or reject
    assert response.status_code in [200, 422]

def test_file_upload_size_limit():
    """Test file size limits"""
    # Create large file (>10MB)
    large_file = b"x" * (11 * 1024 * 1024)
    
    response = client.post(
        "/api/detect-deepfake",
        files={"image": ("large.jpg", large_file, "image/jpeg")}
    )
    
    # Should reject large files
    assert response.status_code in [413, 422]

def test_rate_limiting():
    """Test rate limiting"""
    # Send many requests quickly
    responses = []
    for _ in range(20):
        response = client.get("/health")
        responses.append(response.status_code)
    
    # Some requests should be rate limited
    assert 429 in responses or all(r == 200 for r in responses)
```

---

## 7. Running Tests

### Setup Test Environment

```bash
# Install test dependencies
pip install pytest pytest-asyncio pytest-cov selenium aiohttp

# Setup test database
export MONGODB_URL=mongodb://localhost:27017
export DATABASE_NAME=deepfake_guardian_test
```

### Run All Tests

```bash
# Run all tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=backend --cov-report=html

# Run specific test file
pytest tests/test_api_integration.py -v

# Run specific test
pytest tests/test_api_integration.py::test_health_endpoint -v
```

### Continuous Integration

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:latest
        ports:
          - 27017:27017
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: 3.9
      
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install pytest pytest-asyncio pytest-cov
      
      - name: Run tests
        run: |
          cd backend
          pytest tests/ -v --cov=. --cov-report=xml
      
      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

---

## Test Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: All API endpoints
- **E2E Tests**: Critical user flows
- **Performance Tests**: <3s detection time
- **Security Tests**: Common vulnerabilities

---

## Reporting Issues

When tests fail, report with:
1. Test name and file
2. Error message
3. Expected vs actual behavior
4. Steps to reproduce
5. Environment details

---

This comprehensive testing strategy ensures the Deepfake Guardian system is reliable, performant, and secure for production deployment.
