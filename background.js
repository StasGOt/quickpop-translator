// QuickPop Translator - Secure Background Service Worker (Manifest V3)

const ALLOWED_LANGS = ['uk', 'ru', 'en'];
const MAX_TEXT_LENGTH = 4000;
let lastRequestTime = 0;

function setupContextMenu() {
  if (typeof chrome === 'undefined' || !chrome.contextMenus) return;

  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'quickpop-context-translate',
      title: '🌐 Перевести',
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
      // Игнорируем ошибки отправки на недоступные страницы
    });
  }
});

// Безопасная обработка входящих сообщений
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    // Валидация входных данных
    if (typeof request.text !== 'string' || !request.text.trim()) {
      sendResponse({ success: false, error: 'Текст для перевода пуст' });
      return false;
    }

    const safeTargetLang = ALLOWED_LANGS.includes(request.targetLang) ? request.targetLang : 'uk';
    const safeText = request.text.trim().slice(0, MAX_TEXT_LENGTH);

    // Защита от спама/DoS (минимум 100мс между запросами)
    const now = Date.now();
    if (now - lastRequestTime < 100) {
      sendResponse({ success: false, error: 'Слишком много запросов. Подождите секунду.' });
      return false;
    }
    lastRequestTime = now;

    handleTranslation(safeText, safeTargetLang)
      .then((data) => sendResponse({ success: true, data }))
      .catch(() => sendResponse({ success: false, error: 'Не удалось получить перевод. Проверьте интернет.' }));

    return true; // Держим канал открытым для асинхронного ответа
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
    throw new Error('Пустой ответ перевода');
  }

  const detectedLang = typeof data[2] === 'string' ? data[2].slice(0, 10) : 'auto';

  return {
    originalText: text,
    translatedText: translatedText.trim(),
    detectedLang,
    targetLang
  };
}
