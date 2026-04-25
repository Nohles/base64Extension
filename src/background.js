const MENU_PARENT_ID = "decode-base64-selection";
const MENU_DEFAULT_ID = "decode-default";
const MENU_COPY_ID = "decode-copy";
const MENU_URL_ID = "decode-open-url";
const MENU_DOUBLE_ID = "decode-double";
const MENU_DOUBLE_COPY_ID = "decode-double-copy";
const MENU_DOUBLE_URL_ID = "decode-double-open-url";

const DEFAULT_SETTINGS = {
  doubleDecode: false,
  copyToClipboard: false,
  openInNewTab: true
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_PARENT_ID,
    title: "Base64 Decoder",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_DEFAULT_ID,
    parentId: MENU_PARENT_ID,
    title: "Decode (Default Settings)",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_COPY_ID,
    parentId: MENU_PARENT_ID,
    title: "Decode + Copy",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_URL_ID,
    parentId: MENU_PARENT_ID,
    title: "Decode + Open URL",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_DOUBLE_ID,
    parentId: MENU_PARENT_ID,
    title: "Double Decode",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_DOUBLE_COPY_ID,
    parentId: MENU_PARENT_ID,
    title: "Double Decode + Copy",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: MENU_DOUBLE_URL_ID,
    parentId: MENU_PARENT_ID,
    title: "Double Decode + Open URL",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (!info.selectionText) {
    return;
  }

  const mode = await resolveMode(info.menuItemId);
  if (!mode) {
    return;
  }

  const decodedText = decodeSelection(info.selectionText, mode.doubleDecode);

  if (mode.copyToClipboard) {
    await copyToClipboard(decodedText);
  }

  if (mode.openInNewTab) {
    await openDecodedUrlTab(decodedText);
  }
});

async function resolveMode(menuItemId) {
  if (menuItemId === MENU_DEFAULT_ID) {
    const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
    return {
      doubleDecode: Boolean(stored.doubleDecode),
      copyToClipboard: Boolean(stored.copyToClipboard),
      openInNewTab: Boolean(stored.openInNewTab)
    };
  }

  if (menuItemId === MENU_COPY_ID) {
    return { doubleDecode: false, copyToClipboard: true, openInNewTab: false };
  }

  if (menuItemId === MENU_URL_ID) {
    return { doubleDecode: false, copyToClipboard: false, openInNewTab: true };
  }

  if (menuItemId === MENU_DOUBLE_ID) {
    return { doubleDecode: true, copyToClipboard: false, openInNewTab: false };
  }

  if (menuItemId === MENU_DOUBLE_COPY_ID) {
    return { doubleDecode: true, copyToClipboard: true, openInNewTab: false };
  }

  if (menuItemId === MENU_DOUBLE_URL_ID) {
    return { doubleDecode: true, copyToClipboard: false, openInNewTab: true };
  }

  return null;
}

function decodeSelection(selectedText, doubleDecode) {
  const firstPass = tryDecodeBase64(selectedText);
  if (!doubleDecode) {
    return firstPass;
  }

  return tryDecodeBase64(firstPass);
}

function tryDecodeBase64(value) {
  // Best-effort behavior: if decoding fails, return the original input.
  try {
    const normalized = value.replace(/\s+/g, "");
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch (_error) {
    return value;
  }
}

async function copyToClipboard(text) {
  try {
    await chrome.offscreen.createDocument({
      url: "offscreen.html",
      reasons: ["CLIPBOARD"],
      justification: "Copy decoded text to clipboard from service worker."
    });
  } catch (_error) {
    // Ignore if an offscreen document already exists.
  }

  await chrome.runtime.sendMessage({ type: "COPY_TO_CLIPBOARD", payload: text });

  if (chrome.offscreen && chrome.offscreen.hasDocument) {
    const exists = await chrome.offscreen.hasDocument();
    if (exists) {
      await chrome.offscreen.closeDocument();
    }
  }
}

async function openDecodedUrlTab(decodedText) {
  const normalizedUrl = normalizeUrl(decodedText);
  if (!normalizedUrl) {
    return;
  }

  await chrome.tabs.create({ url: normalizedUrl });
}

function normalizeUrl(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return null;
  }

  try {
    return new URL(trimmed).toString();
  } catch (_error) {
    try {
      return new URL(`https://${trimmed}`).toString();
    } catch (_nextError) {
      return null;
    }
  }
}
