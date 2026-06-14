# 🚀 Quick Start Guide - Deepfake Guardian

Get up and running in 10 minutes!

---

## Prerequisites

- Python 3.9+
- Node.js 16+
- MongoDB (or Docker)
- Chrome/Edge browser

---

## Installation

### Option 1: Automated Setup (Recommended)

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

**Windows:**
```bash
setup.bat
```

### Option 2: Manual Setup

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file
echo "MONGODB_URL=mongodb://localhost:27017" > .env
echo "DATABASE_NAME=deepfake_guardian" >> .env
```

#### 2. Dashboard Setup
```bash
cd dashboard
npm install
```

#### 3. MongoDB Setup
```bash
# Option A: Local installation
mongod --dbpath /path/to/data

# Option B: Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Running the Application

### 1. Start Backend
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
python main.py
```
Backend runs on: http://localhost:8000

### 2. Start Dashboard
```bash
cd dashboard
npm start
```
Dashboard runs on: http://localhost:3000

### 3. Load Extension
1. Open Chrome → `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension` folder

---

## Testing

### Quick Test

1. **Test Backend:**
```bash
curl http://localhost:8000/health
```

2. **Test Detection:**
```bash
curl -X POST http://localhost:8000/api/detect-deepfake \
  -F "image=@test_image.jpg"
```

3. **Test Extension:**
- Navigate to https://web.telegram.org
- Open any chat with images
- Check browser console for: "Deepfake Guardian: Monitoring..."

---

## Demo Flow

### 5-Minute Demo

**Minute 1: Setup**
- Show extension installed
- Open Telegram Web
- Display dashboard

**Minute 2: Detection**
- Upload test deepfake image
- Show real-time detection
- Display warning overlay

**Minute 3: Evidence**
- Click "View Evidence"
- Show metadata collection
- Display confidence scores

**Minute 4: Reporting**
- Click "Report to Cybercrime"
- Generate PDF report
- Download and show report

**Minute 5: Dashboard**
- Show statistics
- Display case list
- Demonstrate analytics

---

## Test Images

### Where to Get Test Images

1. **FaceForensics++ Dataset**
   - Download: https://github.com/ondyari/FaceForensics
   - Contains real and fake images

2. **DFDC Dataset**
   - Download: https://ai.facebook.com/datasets/dfdc/
   - Large-scale deepfake dataset

3. **Create Your Own**
   - Use FaceSwap: https://github.com/deepfakes/faceswap
   - Use DeepFaceLab: https://github.com/iperov/DeepFaceLab

---

## Troubleshooting

### Backend Issues

**Problem: ModuleNotFoundError**
```bash
# Solution: Activate virtual environment
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Problem: MongoDB connection error**
```bash
# Solution: Check if MongoDB is running
mongod --version
# Or start Docker container
docker start mongodb
```

**Problem: Model not found**
```bash
# Solution: Model will use pre-trained weights
# For production, train your own model:
cd ml_training
python train_model.py --train-dir ./data/train --val-dir ./data/val
```

### Extension Issues

**Problem: Extension not loading**
- Solution: Check manifest.json syntax
- Ensure all files are in extension folder
- Check Chrome console for errors

**Problem: Images not detected**
- Solution: Check API_BASE_URL in content.js
- Verify backend is running
- Check browser console for errors

**Problem: CORS errors**
- Solution: Backend has CORS enabled
- Check if backend URL is correct
- Verify API is accessible

### Dashboard Issues

**Problem: npm install fails**
```bash
# Solution: Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Problem: Dashboard not loading**
- Solution: Check if port 3000 is available
- Verify backend API is running
- Check browser console for errors

---

## Configuration

### Backend Configuration (.env)

```env
# Database
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=deepfake_guardian

# Model
MODEL_PATH=./ml_models/efficientnet_deepfake.pth
CONFIDENCE_THRESHOLD=0.7

# Storage
UPLOAD_DIR=./uploads
EVIDENCE_DIR=./evidence
REPORTS_DIR=./reports

# Security
SECRET_KEY=your-secret-key-here
```

### Extension Configuration (content.js)

```javascript
// Change API endpoint
const API_BASE_URL = 'http://localhost:8000';  // Development
// const API_BASE_URL = 'https://api.deepfakeguardian.com';  // Production
```

---

## Docker Deployment

### Quick Start with Docker

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Services

- **Backend**: http://localhost:8000
- **Dashboard**: http://localhost:3000
- **MongoDB**: localhost:27017

---

## API Endpoints

### Health Check
```bash
GET http://localhost:8000/health
```

### Detect Deepfake
```bash
POST http://localhost:8000/api/detect-deepfake
Content-Type: multipart/form-data

image: <file>
metadata: <json>
```

### Get Evidence
```bash
GET http://localhost:8000/api/evidence/{case_id}
```

### Generate Report
```bash
POST http://localhost:8000/api/generate-report/{case_id}
```

### Get Statistics
```bash
GET http://localhost:8000/api/statistics
```

---

## Development Workflow

### 1. Make Changes

**Backend:**
```bash
cd backend
# Edit files
# Server auto-reloads with uvicorn --reload
```

**Dashboard:**
```bash
cd dashboard
# Edit files
# React auto-reloads
```

**Extension:**
```bash
cd extension
# Edit files
# Reload extension in chrome://extensions/
```

### 2. Test Changes

```bash
# Run backend tests
cd backend
pytest tests/ -v

# Run extension tests
cd extension
npm test
```

### 3. Commit Changes

```bash
git add .
git commit -m "Description of changes"
git push
```

---

## Production Deployment

### 1. Backend (AWS EC2)

```bash
# SSH to EC2 instance
ssh -i key.pem ubuntu@your-ec2-ip

# Clone repository
git clone https://github.com/your-repo/deepfake-guardian.git
cd deepfake-guardian/backend

# Install dependencies
pip3 install -r requirements.txt

# Run with Gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### 2. Database (MongoDB Atlas)

1. Create account: https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Update MONGODB_URL in .env

### 3. Extension (Chrome Web Store)

```bash
# Package extension
cd extension
zip -r deepfake-guardian.zip *

# Upload to Chrome Web Store
# https://chrome.google.com/webstore/devconsole
```

---

## Performance Tips

### Backend Optimization

1. **Use GPU for inference**
```python
# In deepfake_detector.py
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
```

2. **Enable caching**
```python
from functools import lru_cache

@lru_cache(maxsize=1000)
def get_cached_detection(image_hash):
    # Return cached result
    pass
```

3. **Batch processing**
```python
# Process multiple images together
results = model.predict_batch(images)
```

### Extension Optimization

1. **Reduce scan frequency**
```javascript
const SCAN_INTERVAL = 5000; // 5 seconds instead of 2
```

2. **Limit processed images**
```javascript
let processedImages = new Set();
// Clear old entries periodically
if (processedImages.size > 1000) {
    processedImages.clear();
}
```

---

## Support

### Documentation
- README.md - Project overview
- IMPLEMENTATION_GUIDE.md - Detailed setup
- TESTING_GUIDE.md - Testing instructions
- SYSTEM_FLOW.md - Architecture details
- HACKATHON_PITCH.md - Pitch deck

### Community
- GitHub Issues: Report bugs
- Discussions: Ask questions
- Discord: Join community (coming soon)

### Contact
- Email: support@deepfakeguardian.com
- Twitter: @DeepfakeGuardian
- Website: https://deepfakeguardian.com

---

## Next Steps

1. ✅ Complete setup
2. ✅ Test all features
3. ✅ Review documentation
4. 🚀 Start building!

---

**Happy Hacking! 🛡️**
