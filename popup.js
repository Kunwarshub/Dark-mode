document.addEventListener("DOMContentLoaded", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url);
  const domain = url.hostname;
  const toggle = document.getElementById("toggleDark");

  // Load saved setting
  chrome.storage.local.get([domain], (data) => {
    toggle.checked = data[domain] || false;
  });

  // When user toggles
  toggle.addEventListener("change", async () => {
    const enabled = toggle.checked;
    chrome.storage.local.set({ [domain]: enabled });

    // Run script directly in the current tab
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (enabled) => {
        const id = "dark-toggle-style";
        let style = document.getElementById(id);

        if (enabled) {
          if (!style) {
            style = document.createElement("style");
            style.id = id;
            style.textContent = `
              html {
                filter: invert(1) hue-rotate(180deg) !important;
                background-color: #000 !important;
              }
              img, video, picture, canvas {
                filter: invert(1) hue-rotate(180deg) !important;
              }
            `;
            document.head.appendChild(style);
          }
        } else {
          if (style) style.remove();
        }
      },
      args: [enabled],
    });
  });
});
