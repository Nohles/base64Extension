const RESULT_KEY = "lastDecodeResult";
const output = document.querySelector("#decoded-output");

loadResult().catch(() => {
  output.textContent = "Unable to load decoded result.";
});

async function loadResult() {
  const data = await chrome.storage.session.get(RESULT_KEY);
  output.textContent = String(data[RESULT_KEY] ?? "");
}
