// QuickPop Translator - Universal & Shadow-DOM Ready Content Script (Manifest V3)

(() => {
  let rootContainer = null;
  let lastRightClickedElement = null;
  let cleanupTimer = null;

  // Кэш настроек в оперативной памяти (0ms задержка)
  const settings = {
    targetLang: 'uk',
    autoTranslate: false,
    replaceButtonText: false
  };

  const ICONS = {
    translate: `<svg viewBox="0 0 24 24"><path d="M12.87 15.07l-2.54-2.51.03-.08c1.37-1.53 2.33-3.29 2.89-5.18H16V5h-6V3H8v2H2v2.3h9.17c-.51 1.48-1.32 2.87-2.37 4.1-1.04-1.22-1.85-2.6-2.36-4.1H4.11c.64 2.11 1.76 4.02 3.29 5.62l-4.5 4.45 1.63 1.63 4.47-4.42 2.76 2.75 1.11-1.26zm6.88-6.07h-2.25l-4.75 12h2.25l1.12-3h5l1.13 3h2.25l-4.75-12zm-3.13 7l1.75-4.67L20.12 16h-3.5z"/></svg>`,
    copy: `<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`,
    copied: `<svg viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>`,
    volume: `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`,
    close: `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>`
  };

  // Безопасная инициализация настроек
  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    chrome.storage.sync.get(settings, (items) => {
      if (items && !chrome.runtime?.lastError) {
        Object.assign(settings, items);
      }
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync') {
        for (const [key, change] of Object.entries(changes)) {
          settings[key] = change.newValue;
        }
      }
    });
  }

  // Защита от перевода конфиденциальных полей
  function isSensitiveElement(el) {
    if (!el || typeof el.getAttribute !== 'function') return false;
    if (el.tagName === 'INPUT') {
      const type = (el.type || '').toLowerCase();
      if (type === 'password' || type === 'hidden') return true;
    }
    const autocomplete = (el.getAttribute('autocomplete') || '').toLowerCase();
    if (autocomplete.includes('password') || autocomplete.includes('cc-') || autocomplete.includes('cvc')) {
      return true;
    }
    return Boolean(el.closest && el.closest('input[type="password"], [data-sensitive]'));
  }

  function getRoot() {
    if (!rootContainer || !document.body.contains(rootContainer)) {
      rootContainer = document.createElement('div');
      rootContainer.id = 'quickpop-root';
      document.body.appendChild(rootContainer);
      attachModalListeners();
    }
    return rootContainer;
  }

  function clearPopups() {
    if (rootContainer) {
      detachModalListeners();
      rootContainer.remove();
      rootContainer = null;
    }
  }

  function onDocumentMouseDown(event) {
    if (rootContainer && !rootContainer.contains(event.target)) {
      clearPopups();
    }
  }

  function onDocumentKeyDown(event) {
    if (event.key === 'Escape') {
      clearPopups();
    }
  }

  function attachModalListeners() {
    document.addEventListener('mousedown', onDocumentMouseDown, { passive: true });
    document.addEventListener('keydown', onDocumentKeyDown, { passive: true });
  }

  function detachModalListeners() {
    document.removeEventListener('mousedown', onDocumentMouseDown);
    document.removeEventListener('keydown', onDocumentKeyDown);
  }

  // Сохранение элемента по ПКМ с поддержкой Shadow DOM (VirusTotal)
  document.addEventListener('contextmenu', (event) => {
    const path = event.composedPath ? event.composedPath() : [event.target];
    if (path.some(isSensitiveElement)) {
      lastRightClickedElement = null;
      return;
    }
    // Берем самый глубокий элемент внутри Shadow DOM
    lastRightClickedElement = path[0] || event.target;
    clearTimeout(cleanupTimer);
    cleanupTimer = setTimeout(() => {
      lastRightClickedElement = null;
    }, 4000);
  }, { passive: true });

  if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((request) => {
      if (request.action === 'context-menu-translate') {
        handleContextMenuTranslate(request.selectionText);
      }
    });
  }

  function handleContextMenuTranslate(selectionText) {
    let targetElement = null;
    let textToTranslate = '';

    if (lastRightClickedElement) {
      if (isSensitiveElement(lastRightClickedElement)) return;
      targetElement = (lastRightClickedElement.closest && lastRightClickedElement.closest('a, button, [role="button"], li, span, h1, h2, h3, h4, h5, h6, p, td, th')) || lastRightClickedElement;
      textToTranslate = (
        targetElement.innerText ||
        targetElement.textContent ||
        targetElement.getAttribute('title') ||
        targetElement.getAttribute('alt') ||
        targetElement.value ||
        ''
      ).trim();
    }

    if (!textToTranslate && selectionText) {
      textToTranslate = selectionText.trim();
    }

    if (!textToTranslate) return;

    const rect = targetElement && targetElement.getBoundingClientRect ? targetElement.getBoundingClientRect() : null;

    openTranslationCard(textToTranslate, settings.targetLang, rect, (translated) => {
      if (settings.replaceButtonText && targetElement) {
        replaceTextDirectly(targetElement, textToTranslate, translated);
      }
    });
  }

  function replaceTextDirectly(el, originalText, translatedText) {
    if (isSensitiveElement(el)) return;

    if (!el.dataset.quickpopOriginal) {
      el.dataset.quickpopOriginal = originalText;
    }
    el.title = `Оригинал: ${el.dataset.quickpopOriginal}`;

    if ('value' in el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
      el.value = translatedText;
    } else {
      let replaced = false;
      for (const node of el.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
          node.nodeValue = ` ${translatedText.trim()} `;
          replaced = true;
          break;
        }
      }
      if (!replaced) {
        el.textContent = translatedText;
      }
    }
  }

  // Универсальный обработчик выделения текста (работает в обычном DOM и в Shadow DOM / Web Components)
  document.addEventListener('mouseup', (event) => {
    if (event.button === 2) return; // Игнорируем ПКМ

    if (rootContainer && rootContainer.contains(event.target)) {
      return;
    }

    // Получаем выделенный текст
    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : '';

    // Если текста нет, скрываем попап
    if (!text || text.length > 4000) {
      if (rootContainer) clearPopups();
      return;
    }

    // Проверка на конфиденциальные поля через composedPath (пробивает Shadow DOM)
    const path = event.composedPath ? event.composedPath() : [event.target];
    if (path.some(isSensitiveElement)) {
      if (rootContainer) clearPopups();
      return;
    }

    // ВЫЧИСЛЕНИЕ КООРДИНАТ ДЛЯ КНОПКИ
    let rect = null;

    // 1. Стандартный DOM Range
    if (selection.rangeCount > 0) {
      try {
        const range = selection.getRangeAt(0);
        const r = range.getBoundingClientRect();
        if (r && (r.width > 0 || r.height > 0)) {
          rect = r;
        }
      } catch (e) {}
    }

    // 2. Поддержка Shadow DOM (VirusTotal, YouTube, Polymer/Lit)
    if (!rect && selection.getComposedRanges) {
      try {
        const shadowRoots = [];
        for (const el of path) {
          if (el.shadowRoot) shadowRoots.push(el.shadowRoot);
          if (el instanceof ShadowRoot) shadowRoots.push(el);
        }
        if (shadowRoots.length > 0) {
          const compRanges = selection.getComposedRanges({ shadowRoots });
          if (compRanges.length > 0) {
            const r = document.createRange();
            r.setStart(compRanges[0].startContainer, compRanges[0].startOffset);
            r.setEnd(compRanges[0].endContainer, compRanges[0].endOffset);
            const cr = r.getBoundingClientRect();
            if (cr && (cr.width > 0 || cr.height > 0)) {
              rect = cr;
            }
          }
        }
      } catch (e) {}
    }

    // 3. Абсолютно надежный резерв: если сайт спрятал координаты в Shadow Root, позиционируем по курсору мыши!
    if (!rect) {
      rect = {
        left: event.clientX - 15,
        right: event.clientX + 15,
        top: event.clientY - 15,
        bottom: event.clientY + 15,
        width: 30,
        height: 30
      };
    }

    if (settings.autoTranslate) {
      openTranslationCard(text, settings.targetLang, rect);
    } else {
      showFloatingButton(rect, text, settings.targetLang);
    }
  }, { passive: true });

  function showFloatingButton(rect, text, targetLang) {
    const root = getRoot();
    root.textContent = '';

    const btn = document.createElement('button');
    btn.className = 'quickpop-btn';
    btn.title = 'Перевести';
    btn.innerHTML = ICONS.translate;

    const btnSize = 34;
    let posX = window.scrollX + rect.left + (rect.width / 2) - (btnSize / 2);
    let posY = window.scrollY + rect.top - btnSize - 8;

    if (rect.top - btnSize - 8 < 0) {
      posY = window.scrollY + rect.bottom + 8;
    }

    const maxPosX = window.scrollX + window.innerWidth - btnSize - 10;
    posX = Math.max(window.scrollX + 10, Math.min(posX, maxPosX));

    root.style.left = `${posX}px`;
    root.style.top = `${posY}px`;
    root.appendChild(btn);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTranslationCard(text, targetLang, rect);
    });
  }

  function openTranslationCard(text, targetLang, rect, onTranslatedCallback) {
    const root = getRoot();
    root.textContent = '';

    const card = document.createElement('div');
    card.className = 'quickpop-card';

    const header = document.createElement('div');
    header.className = 'quickpop-header';

    const badge = document.createElement('span');
    badge.className = 'quickpop-lang-badge';
    badge.textContent = `... → ${targetLang.toUpperCase()}`;

    const actions = document.createElement('div');
    actions.className = 'quickpop-actions';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'quickpop-icon-btn close-btn';
    closeBtn.title = 'Закрыть';
    closeBtn.innerHTML = ICONS.close;
    closeBtn.addEventListener('click', clearPopups);

    actions.appendChild(closeBtn);
    header.appendChild(badge);
    header.appendChild(actions);

    const body = document.createElement('div');
    body.className = 'quickpop-body';

    const loading = document.createElement('div');
    loading.className = 'quickpop-loading';
    loading.innerHTML = `<div class="quickpop-spinner"></div><span>Переводим...</span>`;
    body.appendChild(loading);

    card.appendChild(header);
    card.appendChild(body);
    root.appendChild(card);

    if (rect) positionCard(rect);

    if (typeof chrome === 'undefined' || !chrome.runtime?.id) {
      renderError(body, 'Пожалуйста, обновите страницу (F5)');
      return;
    }

    chrome.runtime.sendMessage(
      { action: 'translate', text, targetLang },
      (response) => {
        if (chrome.runtime?.lastError || !response?.success) {
          renderError(body, response?.error || 'Не удалось получить перевод');
          return;
        }

        renderResult(card, response.data, rect);

        if (onTranslatedCallback && response.data.translatedText) {
          onTranslatedCallback(response.data.translatedText);
        }
      }
    );
  }

  function renderResult(card, data, rect) {
    const { originalText, translatedText, detectedLang, targetLang } = data;

    const badge = card.querySelector('.quickpop-lang-badge');
    if (badge) {
      badge.textContent = `${detectedLang.toUpperCase()} → ${targetLang.toUpperCase()}`;
    }

    const actions = card.querySelector('.quickpop-actions');
    if (actions) {
      actions.textContent = '';

      const speakBtn = document.createElement('button');
      speakBtn.className = 'quickpop-icon-btn speak-btn';
      speakBtn.title = 'Озвучить';
      speakBtn.innerHTML = ICONS.volume;
      speakBtn.addEventListener('click', () => speakText(originalText, detectedLang));

      const copyBtn = document.createElement('button');
      copyBtn.className = 'quickpop-icon-btn copy-btn';
      copyBtn.title = 'Скопировать';
      copyBtn.innerHTML = ICONS.copy;
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(translatedText).then(() => {
          copyBtn.innerHTML = ICONS.copied;
          copyBtn.style.color = '#10b981';
          setTimeout(() => {
            if (copyBtn) {
              copyBtn.innerHTML = ICONS.copy;
              copyBtn.style.color = '';
            }
          }, 1200);
        });
      });

      const closeBtn = document.createElement('button');
      closeBtn.className = 'quickpop-icon-btn close-btn';
      closeBtn.title = 'Закрыть';
      closeBtn.innerHTML = ICONS.close;
      closeBtn.addEventListener('click', clearPopups);

      actions.appendChild(speakBtn);
      actions.appendChild(copyBtn);
      actions.appendChild(closeBtn);
    }

    const body = card.querySelector('.quickpop-body');
    if (body) {
      body.textContent = '';

      const transElem = document.createElement('div');
      transElem.className = 'quickpop-translation';
      transElem.textContent = translatedText;

      const origElem = document.createElement('div');
      origElem.className = 'quickpop-original';
      origElem.title = originalText;
      origElem.textContent = originalText;

      body.appendChild(transElem);
      body.appendChild(origElem);
    }

    if (rect) positionCard(rect);
  }

  function renderError(body, message) {
    if (body) {
      body.textContent = '';
      const errElem = document.createElement('div');
      errElem.className = 'quickpop-error';
      errElem.textContent = `⚠️ ${message}`;
      body.appendChild(errElem);
    }
  }

  function positionCard(rect) {
    const root = getRoot();
    const cardWidth = 320;
    const cardHeight = 135;

    let posX = window.scrollX + rect.left + (rect.width / 2) - (cardWidth / 2);
    const maxPosX = window.scrollX + window.innerWidth - cardWidth - 15;
    posX = Math.max(window.scrollX + 15, Math.min(posX, maxPosX));

    let posY = window.scrollY + rect.top - cardHeight - 10;
    if (rect.top - cardHeight - 10 < 0) {
      posY = window.scrollY + rect.bottom + 10;
    }

    root.style.left = `${posX}px`;
    root.style.top = `${posY}px`;
  }

  function speakText(text, lang) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (lang && lang !== 'auto') {
      utterance.lang = lang;
    }
    window.speechSynthesis.speak(utterance);
  }
})();
