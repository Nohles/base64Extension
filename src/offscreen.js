chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "COPY_TO_CLIPBOARD") {
    return false;
  }

  navigator.clipboard
    .writeText(String(message.payload ?? ""))
    .then(() => sendResponse({ ok: true }))
    .catch(() => sendResponse({ ok: false }));

  return true;
});
