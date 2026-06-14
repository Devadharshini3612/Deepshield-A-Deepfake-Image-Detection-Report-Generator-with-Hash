# Deepfake Guardian - Telegram Web Extension

## Project Structure

```
deepfake-guardian/
├── extension/                      # Chrome Extension
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── popup.html
│   ├── popup.js
│   ├── styles.css
│   └── icons/
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
│
├── backend/                        # FastAPI Backend
│   ├── main.py
│   ├── requirements.txt
│   ├── config.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── deepfake_detector.py
│   │   └── evidence.py
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── detection.py
│   │   └── reports.py
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── hash_generator.py
│   │   └── pdf_generator.py
│   └── ml_models/
│       ├── efficientnet_model.py
│       └── preprocessing.py
│
├── dashboard/                      # Admin Dashboard
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── components/
│   │   │   ├── Dashboard.js
│   │   │   ├── CaseList.js
│   │   │   ├── Analytics.js
│   │   │   └── ReportViewer.js
│   │   └── services/
│   │       └── api.js
│   ├── package.json
│   └── README.md
│
├── ml_training/                    # AI Model Training
│   ├── train_model.py
│   ├── dataset_loader.py
│   ├── augmentation.py
│   └── evaluate.py
│
├── docker-compose.yml
├── README.md
└── IMPLEMENTATION_GUIDE.md
```

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Telegram Web (web.telegram.org)             │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              Chrome Extension (Content Script)                   │
│  • Monitors image elements                                       │
│  • Captures image data                                           │
│  • Shows detection alerts                                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API (FastAPI)                         │
│  • /api/detect-deepfake                                          │
│  • /api/store-evidence                                           │
│  • /api/generate-report                                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│   AI Detection Model     │  │   MongoDB Database       │
│  • EfficientNet-B4       │  │  • Evidence Collection   │
│  • Face Analysis         │  │  • Case Records          │
│  • Artifact Detection    │  │  • Report Metadata       │
└──────────────────────────┘  └──────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────────┐
│              Evidence & Report Generation                        │
│  • SHA-256 Hash                                                  │
│  • Metadata Collection                                           │
│  • PDF Report Export                                             │
└─────────────────────────────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────────┐
│              Admin Dashboard (React)                             │
│  • Case Management                                               │
│  • Analytics & Trends                                            │
│  • Report Downloads                                              │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

- **Extension**: JavaScript, Chrome Extension API v3
- **Backend**: Python 3.9+, FastAPI, Uvicorn
- **AI Model**: PyTorch, EfficientNet-B4, OpenCV
- **Database**: MongoDB
- **Dashboard**: React, Chart.js, Axios
- **Cloud**: AWS S3 (image storage), EC2 (hosting)
- **Security**: JWT tokens, HTTPS, encrypted storage
