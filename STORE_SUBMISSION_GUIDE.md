# 📦 Чек-лист и инструкция для публикации в Chrome Web Store

Этот документ содержит готовые ответы для формы публикации в **Chrome Web Store Developer Dashboard**, чтобы расширение прошло модерацию Google с первого раза без отклонений.

---

## 1. Готовые обоснования разрешений (Permission Justifications)

При загрузке модераторы Google потребуют объяснить каждое разрешение:

* **`storage`**:
  > *Justification:* Storing user language preferences (Ukrainian, Russian, English) and UI toggles locally in browser sync storage.
* **`contextMenus`**:
  > *Justification:* Providing a convenient right-click context menu item so users can translate buttons and links without manually selecting them.
* **`host_permissions` (`https://translate.googleapis.com/*`)**:
  > *Justification:* Necessary to send user-selected text snippets to the translation API via HTTPS and display the translated text in the popup.

---

## 2. Раздел «Privacy / User Data» в консоли Google

В анкете конфиденциальности выберите следующие пункты:

1. **Single Purpose Policy (Единая цель)**:
   > A lightweight tool for instant inline translation of selected text and buttons on web pages.
2. **Does your extension collect or use personal data?**
   * Отметьте **No** для всех типов данных (Location, Personal info, Health, Financial, Credentials).
   * Для пункта *«User activity / Web history»* или *«User Content»*:
     * Выберите галочку **User Content** (пользовательский контент).
     * Отметьте: **«Only for core functionality of the product (Translation)»**.
     * Отметьте: **«Data is not used for personalized ads, creditworthiness, or sold to data brokers»**.
3. **Privacy Policy Link**:
   * Ссылка на файл `PRIVACY_POLICY.md` (можно загрузить в GitHub репозиторий или в GitHub Gist / Notion).

---

## 3. Как упаковать расширение в ZIP для отправки

В Chrome Web Store загружается обычный `.zip` архив с содержимым папки (без вложенной лишней папки верхнего уровня):

### Команда для PowerShell:
```powershell
Compress-Archive -Path "C:\Users\stags\.gemini\antigravity\scratch\inline-translator\*" -DestinationPath "$HOME\Desktop\quickpop-translator-v1.3.zip" -Force
```
Архив появится на Рабочем столе и будет готов к отправке в [Chrome Web Store Developer Console](https://chrome.google.com/webstore/devconsole).
