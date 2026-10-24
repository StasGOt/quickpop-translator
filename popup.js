// QuickPop Translator - Popup Settings Logic

document.addEventListener('DOMContentLoaded', () => {
  const targetLangSelect = document.getElementById('targetLang');
  const autoTranslateCheckbox = document.getElementById('autoTranslate');
  const replaceButtonTextCheckbox = document.getElementById('replaceButtonText');
  const statusMsg = document.getElementById('saveStatus');

  const validLangs = ['uk', 'ru', 'en'];

  // Загрузка сохраненных настроек (по умолчанию 'uk')
  chrome.storage.sync.get(
    { targetLang: 'uk', autoTranslate: false, replaceButtonText: false },
    (items) => {
      targetLangSelect.value = validLangs.includes(items.targetLang) ? items.targetLang : 'uk';
      autoTranslateCheckbox.checked = items.autoTranslate;
      replaceButtonTextCheckbox.checked = items.replaceButtonText;
    }
  );

  // Функция сохранения
  function saveSettings() {
    const targetLang = targetLangSelect.value;
    const autoTranslate = autoTranslateCheckbox.checked;
    const replaceButtonText = replaceButtonTextCheckbox.checked;

    chrome.storage.sync.set({ targetLang, autoTranslate, replaceButtonText }, () => {
      statusMsg.textContent = '✓ Збережено / Сохранено';
      setTimeout(() => {
        statusMsg.textContent = '';
      }, 1500);
    });
  }

  targetLangSelect.addEventListener('change', saveSettings);
  autoTranslateCheckbox.addEventListener('change', saveSettings);
  replaceButtonTextCheckbox.addEventListener('change', saveSettings);
});
