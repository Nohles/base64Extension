const DEFAULT_SETTINGS = {
  doubleDecode: false,
  copyToClipboard: false,
  openInNewTab: true
};

const form = document.querySelector("#settings-form");
const statusEl = document.querySelector("#status");
const doubleDecodeInput = document.querySelector("#doubleDecode");
const copyInput = document.querySelector("#copyToClipboard");
const newTabInput = document.querySelector("#openInNewTab");

init().catch(() => {
  statusEl.textContent = "Failed to load settings.";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nextSettings = {
    doubleDecode: doubleDecodeInput.checked,
    copyToClipboard: copyInput.checked,
    openInNewTab: newTabInput.checked
  };

  await chrome.storage.sync.set(nextSettings);
  statusEl.textContent = "Settings saved.";
  window.setTimeout(() => {
    statusEl.textContent = "";
  }, 1600);
});

async function init() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  doubleDecodeInput.checked = Boolean(settings.doubleDecode);
  copyInput.checked = Boolean(settings.copyToClipboard);
  newTabInput.checked = Boolean(settings.openInNewTab);
}
