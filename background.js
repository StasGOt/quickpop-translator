// QuickPop Translator - Secure Background Service Worker (Manifest V3)

const ALLOWED_LANGS = ['uk', 'ru', 'en'];
const MAX_TEXT_LENGTH = 4000;
let lastRequestTime = 0;

function setupContextMenu() {
  if (typeof chrome === 'undefined' || !chrome.contextMenus) return;

  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'quickpop-context-translate',
      title: '🌐 Translate',
      contexts: ['all']
    }, () => {
      if (chrome.runtime.lastError) {
        // no-op
      }
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  setupContextMenu();
});

chrome.runtime.onStartup.addListener(() => {
  setupContextMenu();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'quickpop-context-translate' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, {
      action: 'context-menu-translate',
      selectionText: info.selectionText || null
    }).catch(() => {
      // Ignore errors on restricted pages
    });
  }
});

// Secure message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    if (typeof request.text !== 'string' || !request.text.trim()) {
      sendResponse({ success: false, error: 'Text to translate is empty' });
      return false;
    }

    const safeTargetLang = ALLOWED_LANGS.includes(request.targetLang) ? request.targetLang : 'uk';
    const safeText = request.text.trim().slice(0, MAX_TEXT_LENGTH);

    // Rate-limiting defense (minimum 100ms between calls)
    const now = Date.now();
    if (now - lastRequestTime < 100) {
      sendResponse({ success: false, error: 'Too many requests. Please wait a second.' });
      return false;
    }
    lastRequestTime = now;

    handleTranslation(safeText, safeTargetLang)
      .then((data) => sendResponse({ success: true, data }))
      .catch(() => sendResponse({ success: false, error: 'Could not fetch translation. Check internet connection.' }));

    return true; // Keep message channel open for async response
  }
});

async function handleTranslation(text, targetLang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
    targetLang
  )}&dt=t&q=${encodeURIComponent(text)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Service error: ${response.status}`);
  }

  const data = await response.json();

  let translatedText = '';
  if (Array.isArray(data[0])) {
    translatedText = data[0]
      .map((item) => (item && item[0] ? item[0] : ''))
      .filter(Boolean)
      .join('');
  }

  if (!translatedText.trim()) {
    throw new Error('Empty translation response');
  }

  const detectedLang = typeof data[2] === 'string' ? data[2].slice(0, 10) : 'auto';

  return {
    originalText: text,
    translatedText: translatedText.trim(),
    detectedLang,
    targetLang
  };
}
