@echo off
REM Deepfake Guardian - Quick Setup Script for Windows
REM This script sets up the entire project for development

echo ========================================
echo 🛡️  Deepfake Guardian - Setup Script
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python 3 is not installed. Please install Python 3.9 or higher.
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16 or higher.
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Setup Backend
echo 📦 Setting up Backend...
cd backend

REM Create virtual environment
python -m venv venv
echo ✅ Virtual environment created

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
pip install -r requirements.txt
echo ✅ Backend dependencies installed

REM Create .env file
if not exist .env (
    (
        echo MONGODB_URL=mongodb://localhost:27017
        echo DATABASE_NAME=deepfake_guardian
        echo MODEL_PATH=./ml_models/efficientnet_deepfake.pth
        echo CONFIDENCE_THRESHOLD=0.7
        echo SECRET_KEY=change-this-in-production
    ) > .env
    echo ✅ .env file created
)

REM Create necessary directories
if not exist uploads mkdir uploads
if not exist evidence mkdir evidence
if not exist reports mkdir reports
if not exist ml_models mkdir ml_models
echo ✅ Backend directories created

cd ..

REM Setup Dashboard
echo.
echo 📦 Setting up Dashboard...
cd dashboard

REM Install dependencies
call npm install
echo ✅ Dashboard dependencies installed

cd ..

REM Setup Extension
echo.
echo 📦 Setting up Extension...
echo ✅ Extension files ready (no build required)

echo.
echo ========================================
echo ✅ Setup Complete!
echo.
echo Next Steps:
echo.
echo 1. Start MongoDB (if not running):
echo    Download from: https://www.mongodb.com/try/download/community
echo    OR use Docker:
echo    docker run -d -p 27017:27017 --name mongodb mongo:latest
echo.
echo 2. Start Backend:
echo    cd backend
echo    venv\Scripts\activate
echo    python main.py
echo.
echo 3. Start Dashboard (in new terminal):
echo    cd dashboard
echo    npm start
echo.
echo 4. Load Extension in Chrome:
echo    - Open chrome://extensions/
echo    - Enable 'Developer mode'
echo    - Click 'Load unpacked'
echo    - Select the 'extension' folder
echo.
echo 5. Test on Telegram Web:
echo    - Navigate to https://web.telegram.org
echo    - Upload test images
echo    - Watch for detection alerts!
echo.
echo 📚 Documentation:
echo    - README.md - Project overview
echo    - IMPLEMENTATION_GUIDE.md - Detailed setup
echo    - TESTING_GUIDE.md - Testing instructions
echo    - HACKATHON_PITCH.md - Pitch deck
echo.
echo 🎉 Happy Hacking!
echo.
pause
