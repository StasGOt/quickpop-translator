# 🌐 QuickPop Translator

> A lightning-fast, privacy-first browser extension for instant inline translation of selected text and UI buttons.

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-indigo.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-green.svg)]()

---

## ✨ Features

- **Inline Floating Popover**: Select any text on any webpage — a clean, unobtrusive `🌐` button appears right above your selection. Click it to reveal an interactive translation card.
- **Context Menu for Buttons & Tags**: Easily translate links, buttons, and tags (e.g., game genres, product badges) via right-click $\rightarrow$ **"🌐 Translate"** without breaking page layout.
- **Text-to-Speech (TTS)**: Listen to the correct pronunciation of the original word or phrase using the native `Web Speech API`.
- **One-Click Copy**: Copy translated text directly to your clipboard with visual feedback.
- **Shadow DOM & Web Components Support**: Flawlessly works across modern web applications like VirusTotal, YouTube, and Polymer/Lit apps.
- **Ultra Lightweight & Fast**: Under 45 KB total bundle size, 0% CPU consumption when idle, with zero DOM pollution when closed.
- **100% Private & Secure**:
  - Direct encrypted HTTPS translation.
  - Zero telemetry, tracking, or analytics.
  - Automatic masking: password fields and payment inputs are never touched or transmitted.

---

## 🛠️ Tech Stack & Architecture

- **Extension Framework**: Chrome Extensions API (Manifest V3).
- **Background Engine**: Event-driven Service Worker with strict request sanitization, rate-limiting, and DoS protection.
- **DOM & Range Positioning**: Uses `getComposedRanges()` with mouse-coordinate fallback for pixel-perfect positioning across complex DOM trees.
- **Security**: Strict `textContent` data rendering (immune to XSS), Least Privilege permissions (`storage`, `contextMenus`).

---

## 🚀 Installation (Developer Mode)

Works in **Google Chrome**, **Brave**, **Microsoft Edge**, **Opera**, **Yandex Browser**, and any Chromium-based browser.

1. Clone or download this repository:
   ```bash
   git clone https://github.com/StasGOt/quickpop-translator.git
   ```
2. Open the extensions manager in your browser:
   * **Chrome**: `chrome://extensions/`
   * **Edge**: `edge://extensions/`
   * **Brave**: `brave://extensions/`
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** (*Загрузить распакованное расширение*).
5. Select the folder containing `manifest.json`.

---

## ⚙️ Configuration

Click the extension icon in your browser toolbar to configure:
- **Target Language**: Choose between **Українська (UK)**, **Русский (RU)**, or **English (EN)**.
- **Auto-translate mode**: Automatically open translations on selection without needing to click the floating button.
- **In-place button text replacement**: Optional toggle to translate button text directly within the page layout.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
