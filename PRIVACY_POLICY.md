# Privacy Policy for QuickPop Translator

*Last updated: October 2026*

**QuickPop Translator** ("we", "our", or "the extension") is committed to protecting your privacy. This Privacy Policy explains our data practices.

### 1. Data Collection and Usage
- **No Personal Data Collected**: QuickPop Translator does not collect, log, track, or share your personal information, name, email, IP address, browsing history, or keystrokes.
- **Translation Requests**: When you select text or right-click an element to translate, that specific text snippet is transmitted securely via HTTPS to Google's translation endpoint solely to perform the translation.
- **No Data Retention**: Translated snippets are processed in real time and are not stored, indexed, or shared by our extension.
- **Sensitive Field Protection**: The extension contains built-in safeguards to ignore password fields, credit card inputs, and hidden sensitive elements.

### 2. Permissions Justification
- `storage`: Used exclusively on your local device to remember your preferred target language (e.g. Ukrainian, Russian, English) and UI preferences. No settings are sent to external servers.
- `contextMenus`: Used exclusively to provide a right-click "Перевести" shortcut for links and buttons.
- `host_permissions` (`https://translate.googleapis.com/*`): Required to send selected text to the translation API and retrieve the translation over encrypted HTTPS.

### 3. Third-Party Services
Translation requests are processed via Google Translate. We do not sell or monetize user data in any form.

### 4. Contact
For any questions regarding this privacy policy or the extension, please open an issue in the official project repository.
