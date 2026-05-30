# YouTube Ad Skip (yut_ad_Skip)

A small Chrome/Edge extension popup that lets you toggle an automatic ad-skip feature for YouTube.

Files
- `index.html` — extension popup UI (toggle switch).
- `index.js` — popup logic (stores `skipEnabled` in `chrome.storage.local` or `localStorage`).
- `content.js` — content script that runs on YouTube pages and attempts to skip ads when enabled.
- `manifest.json` — extension manifest and permissions.

Quick install (developer mode)
1. Open `chrome://extensions/` (or edge://extensions/).
2. Enable "Developer mode".
3. Click "Load unpacked" and select this project folder.
4. Grant site permissions if prompted (youtube.com).

Usage
- Click the extension icon to open the popup and toggle "Auto-skip ads".
- When enabled the content script polls the page and clicks common YouTube skip/close buttons or seeks the video near the end to bypass ads.

Testing
- Open any YouTube video that shows pre-roll or overlay ads.
- Open the extension popup and enable the toggle.
- Inspect the page console (DevTools) to see debug logs prefixed with `yut_ad_skip:` or manually call `window.__yut_ad_skip.checkAndSkip()` in the console to test.

Notes & caveats
- This uses simple selectors and heuristics; YouTube changes markup frequently — selectors may need updates.
- The extension uses `chrome.storage.local` for state persistence. When testing `index.html` directly, it falls back to `localStorage`.
- Remote scripts (CDNs) were removed to comply with extension Content Security Policy; Tailwind was intentionally not used.

Extending
- To improve reliability, refine selectors, use MutationObservers, or add a background script to coordinate actions across tabs.
- If you want Tailwind styling, build Tailwind locally and include the compiled CSS in the extension (do not use remote CDNs).

