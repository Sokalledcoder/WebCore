// Default server URL
const DEFAULT_SERVER = 'http://localhost:3000';

// Create context menu items
chrome.runtime.onInstalled.addListener(() => {
  // Context menu for links
  chrome.contextMenus.create({
    id: 'capture-link',
    title: 'Capture Link to WebCore',
    contexts: ['link'],
  });

  // Context menu for selected text
  chrome.contextMenus.create({
    id: 'capture-text',
    title: 'Capture to WebCore',
    contexts: ['selection'],
  });

  // Context menu for images
  chrome.contextMenus.create({
    id: 'capture-image',
    title: 'Capture Image to WebCore',
    contexts: ['image'],
  });

  // Context menu for page
  chrome.contextMenus.create({
    id: 'capture-page',
    title: 'Capture Page to WebCore',
    contexts: ['page'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const settings = await chrome.storage.sync.get(['serverUrl']);
  const serverUrl = settings.serverUrl || DEFAULT_SERVER;

  let data = {};

  switch (info.menuItemId) {
    case 'capture-link':
      data = {
        content: info.linkUrl,
        type: 'link',
        title: info.selectionText || null,
      };
      break;

    case 'capture-text':
      data = {
        content: info.selectionText,
        type: 'text',
      };
      break;

    case 'capture-image':
      data = {
        content: info.srcUrl,
        type: 'image',
      };
      break;

    case 'capture-page':
      data = {
        content: tab.url,
        type: 'link',
        title: tab.title,
      };
      break;

    default:
      return;
  }

  try {
    const response = await fetch(`${serverUrl}/api/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      // Show notification
      chrome.action.setBadgeText({ text: '✓', tabId: tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#22c55e' });
      setTimeout(() => {
        chrome.action.setBadgeText({ text: '', tabId: tab.id });
      }, 2000);
    } else {
      throw new Error('Failed to capture');
    }
  } catch (error) {
    console.error('Capture failed:', error);
    chrome.action.setBadgeText({ text: '!', tabId: tab.id });
    chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '', tabId: tab.id });
    }, 2000);
  }
});
