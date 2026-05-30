// Content script: listens for the skip toggle and attempts to skip YouTube ads.

(() => {
  let enabled = false;
  let intervalId = null;
  let observer = null;
  let videoPlayHandler = null;

  function log(...args) {
    // small wrapper so users can remove logging easily
    console.debug('yut_ad_skip:', ...args);
  }

  function isAdShowing() {
    return !!(
      document.querySelector('.ad-showing') ||
      document.querySelector('.ytp-ad-player-overlay') ||
      document.querySelector('.ytp-ad-preview')
    );
  }

  function tryClickSkipButtons() {
    // Common YouTube skip/selectors
    const selectors = [
      '.ytp-ad-skip-button',
      '.ytp-ad-overlay-close-button',
      'button.ytp-ad-skip-button'
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (btn && btn.offsetParent !== null) {
        log('Found skip button:', sel, btn);
        btn.click();
        return true;
      }
    }
    return false;
  }

  function trySeekToEndIfAd(video) {
    if (!video || !video.duration || !isAdShowing()) return false;
    // Jump close to the end to bypass time-based skippable pre-rolls
    if (video.currentTime < video.duration - 0.5) {
      try {
        video.currentTime = Math.max(0, video.duration - 0.2);
        log('Seeked video to end to skip ad');
        return true;
      } catch (e) {
        // ignore
      }
    }
    return false;
  }

  function checkAndSkip() {
    if (!enabled) return;
    // try buttons first
    if (tryClickSkipButtons()) return;
    // try seeking
    const video = document.querySelector('video');
    if (video) {
      trySeekToEndIfAd(video);
    }
  }

  function startPolling() {
    if (intervalId) return;
    intervalId = setInterval(checkAndSkip, 800);
    log('Started polling for skip buttons');
    // React faster: observe DOM changes and trigger immediate checks
    try {
      if (!observer && document.body) {
        observer = new MutationObserver(() => checkAndSkip());
        observer.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {
      // ignore if MutationObserver not available
    }
    // Also trigger on video play/navigation events
    try {
      videoPlayHandler = () => checkAndSkip();
      const v = document.querySelector('video');
      if (v) v.addEventListener('play', videoPlayHandler, { passive: true });
      document.addEventListener('yt-navigate-finish', checkAndSkip);
    } catch (e) {
      // ignore
    }
  }

  function stopPolling() {
    if (!intervalId) return;
    clearInterval(intervalId);
    intervalId = null;
    log('Stopped polling');
    try {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    } catch (e) {}
    try {
      const v = document.querySelector('video');
      if (v && videoPlayHandler) v.removeEventListener('play', videoPlayHandler);
      document.removeEventListener('yt-navigate-finish', checkAndSkip);
      videoPlayHandler = null;
    } catch (e) {}
  }

  // Initialize from storage
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['skipEnabled'], (res) => {
      enabled = !!res.skipEnabled;
      if (enabled) startPolling();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.skipEnabled) {
        enabled = !!changes.skipEnabled.newValue;
        if (enabled) startPolling();
        else stopPolling();
      }
    });
  } else {
    // fallback when testing by opening index.html in a browser window
    try {
      enabled = !!localStorage.getItem('skipEnabled');
      if (enabled) startPolling();
      window.addEventListener('storage', (e) => {
        if (e.key === 'skipEnabled') {
          enabled = !!e.newValue;
          if (enabled) startPolling();
          else stopPolling();
        }
      });
    } catch (e) {
      // ignore
    }
  }

  // Expose for debugging
  window.__yut_ad_skip = { checkAndSkip };
})();
