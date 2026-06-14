// Popup script for Deepfake Guardian

document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  
  document.getElementById('scanNow').addEventListener('click', scanCurrentPage);
  document.getElementById('viewDashboard').addEventListener('click', openDashboard);
  document.getElementById('settings').addEventListener('click', openSettings);
});

// Load statistics
async function loadStats() {
  chrome.storage.local.get(['scannedCount', 'detectedCount', 'reportedCount'], (result) => {
    document.getElementById('scannedCount').textContent = result.scannedCount || 0;
    document.getElementById('detectedCount').textContent = result.detectedCount || 0;
    document.getElementById('reportedCount').textContent = result.reportedCount || 0;
  });
}

// Trigger scan on current page
function scanCurrentPage() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'scanCurrentPage' }, (response) => {
      if (response && response.status === 'scanning') {
        document.getElementById('statusText').textContent = '🔍 Scanning...';
        setTimeout(() => {
          document.getElementById('statusText').textContent = '✓ Protection Active';
        }, 2000);
      }
    });
  });
}

// Open dashboard
function openDashboard() {
  chrome.tabs.create({ url: 'https://dashboard.deepfakeguardian.com' });
}

// Open settings
function openSettings() {
  chrome.runtime.openOptionsPage();
}
