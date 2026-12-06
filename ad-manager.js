// =========================================================================
// Vial Video — Advertisement Manager (Monetag Direct Link, Popunder & Banners)
// =========================================================================

let currentSettings = {
  watchAdsCount: 2,
  downloadAdsCount: 3,
  watchAdsEnabled: true,
  downloadAdsEnabled: true,
  adTimerSeconds: 5,
  monetagDirectLink: "",
  monetagZoneScriptUrl: "",
  popunderEnabled: false,
  headerBannerEnabled: false,
  headerBannerCode: "",
  footerBannerEnabled: false,
  footerBannerCode: ""
};

let popunderInjected = false;
let adTimerInterval = null;

export function toBengaliDigits(num) {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

export function getAdSettings() {
  return currentSettings;
}

export function applyAdSettings(settings) {
  currentSettings = { ...currentSettings, ...settings };

  // Inject Popunder / Vignette Zone Script once if enabled
  if (
    currentSettings.popunderEnabled &&
    currentSettings.monetagZoneScriptUrl &&
    !popunderInjected
  ) {
    injectExternalScript(currentSettings.monetagZoneScriptUrl);
    popunderInjected = true;
  }

  // Render Header & Footer Banners
  renderBannerSlot(
    "headerBannerSlot",
    currentSettings.headerBannerEnabled,
    currentSettings.headerBannerCode
  );
  renderBannerSlot(
    "footerBannerSlot",
    currentSettings.footerBannerEnabled,
    currentSettings.footerBannerCode
  );
}

function injectExternalScript(scriptUrl) {
  try {
    const cleanUrl = scriptUrl.trim();
    if (!cleanUrl.startsWith("http")) return;
    const s = document.createElement("script");
    s.src = cleanUrl;
    s.async = true;
    s.setAttribute("data-cfasync", "false");
    document.head.appendChild(s);
  } catch (err) {
    console.warn("Popunder script injection failed:", err);
  }
}

function renderBannerSlot(elementId, enabled, htmlCode) {
  const slot = document.getElementById(elementId);
  if (!slot) return;

  if (!enabled || !htmlCode || !htmlCode.trim()) {
    slot.classList.add("hidden");
    slot.innerHTML = "";
    return;
  }

  slot.classList.remove("hidden");
  slot.innerHTML = "";

  // Safely create fragment so inline <script> tags execute if admin provided ad script
  const range = document.createRange();
  range.selectNode(slot);
  const fragment = range.createContextualFragment(htmlCode);
  slot.appendChild(fragment);
}

/**
 * Runs the ad-unlock workflow before Watch or Download.
 * @param {"watch"|"download"} mode
 * @param {string} videoId
 * @param {Function} onUnlocked
 */
export function startAdUnlockFlow(mode, videoId, onUnlocked) {
  const requiredAds =
    mode === "watch"
      ? currentSettings.watchAdsEnabled
        ? Number(currentSettings.watchAdsCount) || 0
        : 0
      : currentSettings.downloadAdsEnabled
      ? Number(currentSettings.downloadAdsCount) || 0
      : 0;

  // Check if already unlocked in this session
  const sessionKey = `vial_unlocked_${mode}_${videoId}`;
  if (requiredAds <= 0 || sessionStorage.getItem(sessionKey) === "true") {
    onUnlocked();
    return;
  }

  const modal = document.getElementById("adModal");
  const titleEl = document.getElementById("adModalTitle");
  const subtitleEl = document.getElementById("adModalSubtitle");
  const stepTextEl = document.getElementById("adStepText");
  const progressFillEl = document.getElementById("adProgressFill");
  const timerBoxEl = document.getElementById("adTimerBox");
  const timerSecEl = document.getElementById("adTimerSeconds");
  const actionBtn = document.getElementById("adActionBtn");
  const closeBtn = document.getElementById("closeAdModalBtn");

  let completedAds = 0;
  const waitSeconds = Math.max(1, Number(currentSettings.adTimerSeconds) || 5);

  titleEl.textContent =
    mode === "watch" ? "ভিডিও দেখতে আনলক করুন" : "ডাউনলোড করতে আনলক করুন";
  subtitleEl.textContent = `মোট ${toBengaliDigits(requiredAds)}টি বিজ্ঞাপন দেখে ${
    mode === "watch" ? "ভিডিওটি চালু" : "ডাউনলোড শুরু"
  } করুন।`;

  const updateUI = () => {
    stepTextEl.textContent = `বিজ্ঞাপন সম্পন্ন: ${toBengaliDigits(
      completedAds
    )} / ${toBengaliDigits(requiredAds)}`;
    const pct = Math.round((completedAds / requiredAds) * 100);
    progressFillEl.style.width = `${pct}%`;

    if (completedAds < requiredAds) {
      actionBtn.textContent = `বিজ্ঞাপন দেখুন (${toBengaliDigits(
        completedAds + 1
      )}/${toBengaliDigits(requiredAds)})`;
      actionBtn.disabled = false;
    } else {
      actionBtn.textContent =
        mode === "watch" ? "এখনই ভিডিও দেখুন" : "ডাউনলোড শুরু করুন";
      actionBtn.disabled = false;
    }
  };

  const cleanup = () => {
    if (adTimerInterval) {
      clearInterval(adTimerInterval);
      adTimerInterval = null;
    }
    timerBoxEl.classList.add("hidden");
    modal.classList.add("hidden");
  };

  closeBtn.onclick = cleanup;

  actionBtn.onclick = () => {
    if (completedAds >= requiredAds) {
      sessionStorage.setItem(sessionKey, "true");
      cleanup();
      onUnlocked();
      return;
    }

    // Open Monetag Direct Link / Smartlink in a new tab
    if (
      currentSettings.monetagDirectLink &&
      currentSettings.monetagDirectLink.trim().startsWith("http")
    ) {
      window.open(currentSettings.monetagDirectLink.trim(), "_blank", "noopener");
    }

    // Start countdown timer
    actionBtn.disabled = true;
    timerBoxEl.classList.remove("hidden");
    let remaining = waitSeconds;
    timerSecEl.textContent = toBengaliDigits(remaining);

    if (adTimerInterval) clearInterval(adTimerInterval);
    adTimerInterval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        timerSecEl.textContent = toBengaliDigits(remaining);
      } else {
        clearInterval(adTimerInterval);
        adTimerInterval = null;
        timerBoxEl.classList.add("hidden");
        completedAds += 1;
        updateUI();
      }
    }, 1000);
  };

  updateUI();
  modal.classList.remove("hidden");
}
