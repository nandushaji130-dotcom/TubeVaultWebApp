// Handles YouTube's SPA navigation — content.js is auto-injected via
// manifest `content_scripts`, but YouTube switches videos without a full
// reload. On each URL change we re-run the content script so the new
// video also gets saved.

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (
    changeInfo.status === 'complete' &&
    tab.url &&
    tab.url.includes('youtube.com/watch')
  ) {
    chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    }).catch((err) => {
      // Usually a no-op if the tab navigated away before injection completed.
      console.debug('[Watch Later] inject failed', err);
    });
  }
});
