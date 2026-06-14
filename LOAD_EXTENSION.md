# 🔧 How to Load the Chrome Extension

## ✅ Icons Created Successfully!

The extension icons have been created and are ready to use.

---

## 📋 Step-by-Step Instructions

### 1. Open Chrome Extensions Page
- Open Google Chrome
- Type in the address bar: `chrome://extensions/`
- Press Enter

**OR**

- Click the three dots menu (⋮) in the top right
- Go to: **More tools** → **Extensions**

---

### 2. Enable Developer Mode
- Look for the **"Developer mode"** toggle in the top right corner
- Click to **turn it ON** (it should turn blue)

---

### 3. Load the Extension
- Click the **"Load unpacked"** button (appears after enabling Developer mode)
- A file browser will open
- Navigate to: `C:\Users\dhars\OneDrive\Desktop\Ai for her\extension`
- Select the **extension** folder
- Click **"Select Folder"**

---

### 4. Verify Installation
You should see:
- ✅ **Deepfake Guardian** extension card
- ✅ Extension icon (red shield) in your toolbar
- ✅ Status: "Enabled"

---

## 🎯 Test the Extension

### Quick Test:
1. Click the extension icon in your toolbar
2. You should see a popup with:
   - "Deepfake Guardian" title
   - Statistics (Images Scanned, Deepfakes Detected, Reports Filed)
   - Buttons: "Scan Current Page", "View Dashboard", "Settings"

### Full Test on Telegram:
1. Navigate to: https://web.telegram.org
2. Log in to your Telegram account
3. Open any chat with images
4. The extension will automatically monitor images
5. Check browser console (F12) for logs: "Deepfake Guardian: Monitoring..."

---

## 🔍 Troubleshooting

### If you see "Failed to load extension":
1. Make sure you selected the correct folder: `extension`
2. Check that all files are present:
   - manifest.json
   - content.js
   - background.js
   - popup.html
   - popup.js
   - styles.css
   - icons/ folder with icon files

### If icons are missing:
✅ **Already fixed!** Icons have been created in `extension/icons/`

### If extension doesn't work on Telegram:
1. Make sure the backend is running: http://localhost:8000
2. Check browser console (F12) for errors
3. Verify the extension is enabled in `chrome://extensions/`
4. Try refreshing the Telegram Web page

---

## 📱 Extension Features

Once loaded, the extension will:

### Automatic Monitoring
- ✅ Scans images on Telegram Web every 2 seconds
- ✅ Detects new images automatically
- ✅ Sends images to backend for AI analysis

### Visual Warnings
- ⚠️ Shows warning overlay on detected deepfakes
- 📊 Displays confidence percentage
- 🏷️ Shows detection type (face_swap, morphing, etc.)

### Action Buttons
- 👁️ **View Evidence**: See detailed detection results
- 📝 **Report to Cybercrime**: Generate and download PDF report
- ❌ **Dismiss**: Close the warning

### Browser Notifications
- 🔔 Desktop notifications for detected deepfakes
- 📊 Real-time statistics in popup

---

## 🎬 Demo Workflow

### For Hackathon Presentation:

1. **Show Extension Installation** (30 seconds)
   - Open `chrome://extensions/`
   - Show the loaded extension
   - Click the icon to show popup

2. **Navigate to Telegram** (30 seconds)
   - Go to https://web.telegram.org
   - Open a chat
   - Show console logs

3. **Test Detection** (1 minute)
   - Upload a test image to Telegram
   - Wait for detection
   - Show warning overlay

4. **Generate Report** (1 minute)
   - Click "Report to Cybercrime"
   - Download PDF
   - Open and show report

5. **Show Dashboard** (30 seconds)
   - Click "View Dashboard"
   - Show statistics updated
   - Show case in case list

---

## 🔗 Quick Links

- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Dashboard**: http://localhost:3000
- **Telegram Web**: https://web.telegram.org

---

## ⚙️ Extension Settings

### Current Configuration:
- **API Endpoint**: http://localhost:8000
- **Scan Interval**: 2 seconds
- **Confidence Threshold**: 0.7 (70%)
- **Auto-scan**: Enabled

### To Change Settings:
Edit `extension/content.js`:
```javascript
const API_BASE_URL = 'http://localhost:8000';  // Change API endpoint
const SCAN_INTERVAL = 2000;  // Change scan frequency (milliseconds)
```

---

## 🎉 You're Ready!

The extension is now ready to use. Follow the steps above to load it in Chrome and start detecting deepfakes on Telegram Web!

**Next Steps:**
1. Load the extension in Chrome
2. Test on Telegram Web
3. View results in dashboard
4. Prepare your demo!

---

## 📞 Need Help?

If you encounter any issues:
1. Check that backend is running: `curl http://localhost:8000/health`
2. Check browser console for errors (F12)
3. Verify all extension files are present
4. Try reloading the extension in `chrome://extensions/`

**System Status**: 🟢 Ready to Load!
