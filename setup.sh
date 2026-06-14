#!/bin/bash

# Deepfake Guardian - Quick Setup Script
# This script sets up the entire project for development

echo "🛡️  Deepfake Guardian - Setup Script"
echo "===================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.9 or higher."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB or use Docker."
    echo "   Docker command: docker run -d -p 27017:27017 --name mongodb mongo:latest"
fi

echo "✅ Prerequisites check passed"
echo ""

# Setup Backend
echo "📦 Setting up Backend..."
cd backend

# Create virtual environment
python3 -m venv venv
echo "✅ Virtual environment created"

# Activate virtual environment
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

# Install dependencies
pip install -r requirements.txt
echo "✅ Backend dependencies installed"

# Create .env file
if [ ! -f .env ]; then
    cat > .env << EOF
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=deepfake_guardian
MODEL_PATH=./ml_models/efficientnet_deepfake.pth
CONFIDENCE_THRESHOLD=0.7
SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
EOF
    echo "✅ .env file created"
fi

# Create necessary directories
mkdir -p uploads evidence reports ml_models
echo "✅ Backend directories created"

cd ..

# Setup Dashboard
echo ""
echo "📦 Setting up Dashboard..."
cd dashboard

# Install dependencies
npm install
echo "✅ Dashboard dependencies installed"

cd ..

# Setup Extension
echo ""
echo "📦 Setting up Extension..."
echo "✅ Extension files ready (no build required)"

echo ""
echo "===================================="
echo "✅ Setup Complete!"
echo ""
echo "Next Steps:"
echo ""
echo "1. Start MongoDB (if not running):"
echo "   mongod --dbpath /path/to/data"
echo "   OR"
echo "   docker run -d -p 27017:27017 --name mongodb mongo:latest"
echo ""
echo "2. Start Backend:"
echo "   cd backend"
echo "   source venv/bin/activate  # On Windows: venv\\Scripts\\activate"
echo "   python main.py"
echo ""
echo "3. Start Dashboard (in new terminal):"
echo "   cd dashboard"
echo "   npm start"
echo ""
echo "4. Load Extension in Chrome:"
echo "   - Open chrome://extensions/"
echo "   - Enable 'Developer mode'"
echo "   - Click 'Load unpacked'"
echo "   - Select the 'extension' folder"
echo ""
echo "5. Test on Telegram Web:"
echo "   - Navigate to https://web.telegram.org"
echo "   - Upload test images"
echo "   - Watch for detection alerts!"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Project overview"
echo "   - IMPLEMENTATION_GUIDE.md - Detailed setup"
echo "   - TESTING_GUIDE.md - Testing instructions"
echo "   - HACKATHON_PITCH.md - Pitch deck"
echo ""
echo "🎉 Happy Hacking!"
