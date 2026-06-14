// Background service worker for Deepfake Guardian

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'showNotification':
      showNotification(request.title, request.message);
      break;
      
    case 'openEvidence':
      openEvidenceTab(request.data);
      break;
      
    case 'downloadReport':
      downloadReport(request.url, request.filename);
      break;
  }
  
  return true;
});

// Show browser notification
function showNotification(title, message) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: title,
    message: message,
    priority: 2
  });
}

// Open evidence in new tab
function openEvidenceTab(evidenceData) {
  const evidenceUrl = `https://dashboard.deepfakeguardian.com/evidence/${evidenceData.case_id}`;
  chrome.tabs.create({ url: evidenceUrl });
}

// Download report
function downloadReport(url, filename) {
  try {
    if (chrome.downloads) {
      chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
      });
    } else {
      // Fallback: open in new tab
      chrome.tabs.create({ url: url });
    }
  } catch (error) {
    console.error('Download error:', error);
    // Fallback: open in new tab
    chrome.tabs.create({ url: url });
  }
}

// Extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Deepfake Guardian installed successfully');
  
  // Set default settings
  chrome.storage.sync.set({
    enabled: true,
    confidenceThreshold: 0.7,
    autoReport: false
  });
});
