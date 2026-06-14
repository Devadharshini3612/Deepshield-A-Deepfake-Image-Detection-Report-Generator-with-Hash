// Content script for Telegram Web deepfake detection

const API_BASE_URL = 'http://localhost:8000';
const SCAN_INTERVAL = 2000; // Check for new images every 2 seconds
let processedImages = new Set();

// Initialize the extension
console.log('🛡️ Deepfake Guardian: Extension loaded');
console.log('📡 API endpoint:', API_BASE_URL);
console.log('⏱️ Scan interval:', SCAN_INTERVAL, 'ms');

// Check if we're on Telegram Web
if (window.location.hostname.includes('telegram.org')) {
  console.log('✅ Telegram Web detected - Starting monitoring...');
  
  // Start monitoring after page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMonitoring);
  } else {
    initMonitoring();
  }
} else {
  console.log('⚠️ Not on Telegram Web - Extension inactive');
}

function initMonitoring() {
  console.log('🔍 Deepfake Guardian: Monitoring started');
  
  // Start monitoring
  setInterval(monitorImages, SCAN_INTERVAL);
  monitorImages(); // Initial scan
}

// Monitor for new images in the chat
function monitorImages() {
  const images = document.querySelectorAll('img.media-photo, img.thumbnail, div.media-container img, img[class*="Avatar"], img[class*="Message"], .media-inner img, .media-photo img, img.full-media');
  
  console.log(`🔎 Scanning... Found ${images.length} images on page`);
  
  let newImages = 0;
  
  images.forEach(img => {
    const imgSrc = img.src || img.dataset.src;
    
    if (imgSrc && !processedImages.has(imgSrc) && !imgSrc.includes('data:image')) {
      processedImages.add(imgSrc);
      newImages++;
      console.log(`📸 New image detected: ${imgSrc.substring(0, 50)}...`);
      analyzeImage(img, imgSrc);
    }
  });
  
  if (newImages > 0) {
    console.log(`✨ Processing ${newImages} new images`);
  }
}

// Analyze image for deepfake
async function analyzeImage(imgElement, imgSrc) {
  try {
    console.log('Analyzing image:', imgSrc);
    
    // Skip data URLs and blob URLs for now (Telegram uses these)
    if (imgSrc.startsWith('data:') || imgSrc.startsWith('blob:')) {
      console.log('Skipping data/blob URL - converting from canvas');
      
      // Try to convert image to blob using canvas
      const blob = await imageToBlob(imgElement);
      if (!blob) {
        console.log('Could not convert image to blob');
        return;
      }
      
      await sendToBackend(blob, imgElement);
      return;
    }
    
    // For regular URLs, try to fetch
    try {
      const response = await fetch(imgSrc, {
        mode: 'cors',
        credentials: 'omit'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const blob = await response.blob();
      await sendToBackend(blob, imgElement);
      
    } catch (fetchError) {
      console.log('Fetch failed, trying canvas method:', fetchError.message);
      const blob = await imageToBlob(imgElement);
      if (blob) {
        await sendToBackend(blob, imgElement);
      }
    }
    
  } catch (error) {
    console.error('Deepfake detection error:', error);
  }
}

// Convert image element to blob using canvas
async function imageToBlob(imgElement) {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = imgElement.naturalWidth || imgElement.width;
    canvas.height = imgElement.naturalHeight || imgElement.height;
    
    ctx.drawImage(imgElement, 0, 0);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/jpeg', 0.95);
    });
  } catch (error) {
    console.error('Canvas conversion error:', error);
    return null;
  }
}

// Send image to backend
async function sendToBackend(blob, imgElement) {
  // Create FormData
  const formData = new FormData();
  formData.append('image', blob, 'telegram_image.jpg');
  
  // Get message context
  const messageContext = extractMessageContext(imgElement);
  formData.append('metadata', JSON.stringify(messageContext));
  
  console.log('Sending to backend:', API_BASE_URL);
  
  // Send to backend API
  const apiResponse = await fetch(`${API_BASE_URL}/api/detect-deepfake`, {
    method: 'POST',
    body: formData
  });
  
  if (!apiResponse.ok) {
    throw new Error(`API error: ${apiResponse.status}`);
  }
  
  const result = await apiResponse.json();
  console.log('Detection result:', result);
  
  if (result.is_deepfake && result.confidence > 0.7) {
    console.log('🚨 DEEPFAKE DETECTED! Showing warning...', result);
    showDeepfakeWarning(imgElement, result);
    notifyUser(result);
  } else {
    console.log('✅ Image is authentic or low confidence');
  }
}

// Extract message context from Telegram
function extractMessageContext(imgElement) {
  const messageContainer = imgElement.closest('.message, .Message');
  
  // Try to get chat name from image alt attribute (for avatars/channel icons)
  let chatName = getChatName();
  if (chatName === 'Telegram Chat' && imgElement.alt) {
    chatName = imgElement.alt;
    console.log('📍 Using chat name from image alt:', chatName);
  }
  
  const metadata = {
    timestamp: new Date().toISOString(),
    chatName: chatName,
    messageLink: window.location.href,
    messageId: messageContainer?.dataset?.messageId || 'unknown',
    sender: getSenderName(messageContainer)
  };
  
  console.log('📋 Collected metadata:', metadata);
  return metadata;
}

function getChatName() {
  // Try multiple selectors for Telegram Web
  const selectors = [
    '.chat-info-title',
    '.ChatInfo .title',
    '.top-row .peer-title',
    '.chat-title',
    '.peer-title',
    '[class*="title"]',
    '.chat-info .name',
    '.conversation-title',
    '.chat-name',
    'h3.dialog-title'
  ];
  
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      console.log('📍 Found chat name:', element.textContent.trim(), 'using selector:', selector);
      return element.textContent.trim();
    }
  }
  
  // Try to get from page title
  const pageTitle = document.title;
  if (pageTitle && !pageTitle.includes('Telegram')) {
    console.log('📍 Chat name from page title:', pageTitle);
    return pageTitle;
  }
  
  // Fallback: try to get from URL
  const urlMatch = window.location.href.match(/\/([^\/]+)$/);
  if (urlMatch) {
    console.log('📍 Chat name from URL:', urlMatch[1]);
    return urlMatch[1];
  }
  
  console.log('⚠️ Could not find chat name');
  return 'Telegram Chat';
}

function getSenderName(messageContainer) {
  if (!messageContainer) return 'Unknown Sender';
  
  // Try multiple selectors for sender name
  const selectors = [
    '.sender-name',
    '.message-author',
    '.peer-title',
    '.name',
    '[class*="author"]',
    '[class*="sender"]'
  ];
  
  for (const selector of selectors) {
    const senderElement = messageContainer.querySelector(selector);
    if (senderElement && senderElement.textContent.trim()) {
      console.log('👤 Found sender:', senderElement.textContent.trim());
      return senderElement.textContent.trim();
    }
  }
  
  console.log('⚠️ Could not find sender name');
  return 'Unknown Sender';
}

// Show warning overlay on detected deepfake
function showDeepfakeWarning(imgElement, detectionResult) {
  console.log('🎨 Creating warning overlay for image...', imgElement);
  
  // AGGRESSIVELY hide the image with multiple effects
  imgElement.style.filter = 'blur(50px) brightness(0.3) contrast(0.5)';
  imgElement.style.opacity = '0.1';
  imgElement.style.transition = 'filter 0.3s ease, opacity 0.3s ease';
  imgElement.style.pointerEvents = 'none'; // Prevent clicking/saving
  imgElement.style.border = '5px solid red';
  imgElement.style.outline = '3px solid #ff0000';
  
  // Add watermark to prevent screenshots
  imgElement.setAttribute('data-blocked', 'deepfake-detected');
  
  const warningDiv = document.createElement('div');
  warningDiv.className = 'deepfake-warning-overlay';
  warningDiv.style.cssText = `
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: rgba(0, 0, 0, 0.95) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 999999 !important;
    backdrop-filter: blur(10px) !important;
  `;
  
  warningDiv.innerHTML = `
    <div class="deepfake-alert" style="
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
      border-radius: 12px;
      padding: 20px;
      max-width: 400px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      color: white;
      text-align: center;
    ">
      <div class="alert-icon" style="font-size: 48px; margin-bottom: 10px;">🚫</div>
      <div class="alert-content">
        <h3 style="margin: 0 0 10px 0; font-size: 20px;">Content Blocked</h3>
        <p style="margin: 5px 0; font-size: 14px;">This image has been blocked to prevent circulation of harmful content</p>
        <p style="margin: 5px 0; font-size: 14px;">Confidence: ${(detectionResult.confidence * 100).toFixed(1)}%</p>
        <p style="margin: 5px 0; font-size: 14px;">Type: ${detectionResult.detection_type}</p>
        <div class="alert-actions" style="margin-top: 20px; display: flex; flex-direction: column; gap: 10px;">
          <button class="btn-report" data-case-id="${detectionResult.case_id}" style="
            padding: 12px 20px;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            background: #4CAF50;
            color: white;
          ">
            🚨 Report to Authorities
          </button>
          <button class="btn-evidence" data-case-id="${detectionResult.case_id}" style="
            padding: 12px 20px;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            background: white;
            color: #ff6b6b;
          ">
            View Evidence Details
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Position overlay
  const imgContainer = imgElement.closest('.media-container, .message-media, .Message, .media-inner, .full-media') || imgElement.parentElement;
  if (imgContainer) {
    imgContainer.style.position = 'relative';
    imgContainer.style.overflow = 'hidden';
    imgContainer.appendChild(warningDiv);
    
    // AGGRESSIVELY blur ALL related images in the container
    const allImages = imgContainer.querySelectorAll('img');
    allImages.forEach(img => {
      img.style.filter = 'blur(50px) brightness(0.3) contrast(0.5)';
      img.style.opacity = '0.1';
      img.style.border = '5px solid red';
      img.style.outline = '3px solid #ff0000';
      img.style.pointerEvents = 'none';
    });
    
    // Also add red border to container
    imgContainer.style.border = '3px solid red';
    imgContainer.style.boxShadow = '0 0 20px rgba(255, 0, 0, 0.8)';
    
    console.log('✅ Warning overlay added to:', imgContainer);
  } else {
    console.error('❌ Could not find container for image');
  }
  
  // Add event listeners
  warningDiv.querySelector('.btn-evidence').addEventListener('click', () => {
    viewEvidence(detectionResult.case_id);
  });
  
  warningDiv.querySelector('.btn-report').addEventListener('click', () => {
    reportToCybercrime(detectionResult.case_id);
  });
}

// View evidence details
async function viewEvidence(caseId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/evidence/${caseId}`);
    const evidence = await response.json();
    
    // Open evidence in new tab or modal
    chrome.runtime.sendMessage({
      action: 'openEvidence',
      data: evidence
    });
  } catch (error) {
    console.error('Error fetching evidence:', error);
  }
}

// Report to cybercrime authorities
async function reportToCybercrime(caseId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-report/${caseId}`, {
      method: 'POST'
    });
    
    const report = await response.json();
    
    // Download PDF report
    if (report.pdf_url) {
      chrome.runtime.sendMessage({
        action: 'downloadReport',
        url: report.pdf_url,
        filename: `cybercrime_report_${caseId}.pdf`
      });
    }
    
    alert('Cybercrime report generated successfully. Please submit to your local authorities.');
    
  } catch (error) {
    console.error('Error generating report:', error);
    alert('Failed to generate report. Please try again.');
  }
}

// Show browser notification
function notifyUser(result) {
  chrome.runtime.sendMessage({
    action: 'showNotification',
    title: 'Deepfake Detected',
    message: `Potential deepfake image detected with ${(result.confidence * 100).toFixed(1)}% confidence.`
  });
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanCurrentPage') {
    console.log('📢 Manual scan triggered');
    monitorImages();
    sendResponse({ status: 'scanning' });
  }
  return true;
});
