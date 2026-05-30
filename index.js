(() => {
  const KEY = "skipEnabled";

  const storageGet = (cb) => {
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.get([KEY], (res) => cb(!!res[KEY]));
    } else {
      cb(!!localStorage.getItem(KEY));
    }
  };

  const storageSet = (val) => {
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      const obj = {};
      obj[KEY] = !!val;
      chrome.storage.local.set(obj);
    } else {
      if (val) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    }
  };

  const updateUI = (checked) => {
    const status = document.getElementById("toggleStatus");
    const switchRoot = document.getElementById("switchRoot");
    if (!status || !switchRoot) return;
    status.textContent = checked ? "Enabled" : "Disabled";
    // color: green when enabled, red when disabled
    status.style.color = checked ? "#10B981" : "#ef4444";
    if (checked) {
      switchRoot.classList.add("checked");
    } else {
      switchRoot.classList.remove("checked");
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const checkbox = document.getElementById("skipToggle");
    if (!checkbox) return;

    storageGet((val) => {
      checkbox.checked = val;
      checkbox.setAttribute("aria-checked", val ? "true" : "false");
      updateUI(val);
    });

    checkbox.addEventListener("change", () => {
      const checked = checkbox.checked;
      checkbox.setAttribute("aria-checked", checked ? "true" : "false");
      storageSet(checked);
      updateUI(checked);
      // TODO: broadcast to background script or content script if needed
    });
  });
})();
