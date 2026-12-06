// =========================================================================
// Vial Video — Main User Website Controller
// =========================================================================

import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  updateDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ADMIN_PANEL_URL } from "./firebase-config.js";
import {
  applyAdSettings,
  getAdSettings,
  startAdUnlockFlow,
  toBengaliDigits
} from "./ad-manager.js";
import { openVideoPlayer, triggerHighSpeedDownload } from "./video-player.js";

let allVideos = [];
let activeCategory = "সবগুলো";
let searchQuery = "";

const videoGrid = document.getElementById("videoGrid");
const searchInput = document.getElementById("searchInput");
const sectionTitle = document.getElementById("sectionTitle");
const sectionCount = document.getElementById("sectionCount");
const statWatchAds = document.getElementById("statWatchAds");
const statDownloadAds = document.getElementById("statDownloadAds");
const statTotalVideos = document.getElementById("statTotalVideos");
const adminNavBtn = document.getElementById("adminNavBtn");
const toastEl = document.getElementById("toastNotification");

// Set Admin Panel Link
if (adminNavBtn) {
  adminNavBtn.href = ADMIN_PANEL_URL;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 3000);
}

// Listen to real-time Ad Settings from Firestore
function subscribeAdSettings() {
  const settingsRef = doc(db, "settings", "ads");
  onSnapshot(
    settingsRef,
    (snap) => {
      if (snap.exists()) {
        applyAdSettings(snap.data());
      }
      updateWelcomeStats();
      renderVideos();
    },
    (err) => {
      console.error("Ad settings read error:", err);
    }
  );
}

// Listen to real-time Published Videos from Firestore
function subscribeVideos() {
  const videosRef = collection(db, "videos");
  const q = query(
    videosRef,
    where("published", "==", true),
    orderBy("createdAt", "desc")
  );

  onSnapshot(
    q,
    (snapshot) => {
      allVideos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      updateWelcomeStats();
      renderVideos();
    },
    (err) => {
      console.error("Videos read error:", err);
      videoGrid.innerHTML = `
        <div class="empty-state">
          <p>ভিডিও লোড করতে সমস্যা হয়েছে। Firebase কনফিগারেশন ও Rules যাচাই করুন।</p>
        </div>
      `;
    }
  );
}

function updateWelcomeStats() {
  const ads = getAdSettings();
  const watchCount = ads.watchAdsEnabled ? Number(ads.watchAdsCount) || 0 : 0;
  const downloadCount = ads.downloadAdsEnabled
    ? Number(ads.downloadAdsCount) || 0
    : 0;

  statWatchAds.textContent = `${toBengaliDigits(watchCount)}টি`;
  statDownloadAds.textContent = `${toBengaliDigits(downloadCount)}টি`;
  statTotalVideos.textContent = toBengaliDigits(allVideos.length);
}

function getFilteredVideos() {
  return allVideos.filter((video) => {
    const matchesCategory =
      activeCategory === "সবগুলো" || video.category === activeCategory;
    const matchesSearch =
      !searchQuery ||
      (video.title || "").toLowerCase().includes(searchQuery) ||
      (video.category || "").toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });
}

function renderVideos() {
  const filtered = getFilteredVideos();
  sectionTitle.textContent =
    activeCategory === "সবগুলো" ? "সকল ভিডিও" : `${activeCategory} ভিডিও`;
  sectionCount.textContent = `${toBengaliDigits(filtered.length)}টি ভিডিও`;

  if (filtered.length === 0) {
    videoGrid.innerHTML = `
      <div class="empty-state">
        <p>কোনো ভিডিও পাওয়া যায়নি।</p>
      </div>
    `;
    return;
  }

  const ads = getAdSettings();
  videoGrid.innerHTML = "";

  filtered.forEach((video) => {
    const isWatchUnlocked =
      !ads.watchAdsEnabled ||
      (Number(ads.watchAdsCount) || 0) <= 0 ||
      sessionStorage.getItem(`vial_unlocked_watch_${video.id}`) === "true";

    const card = document.createElement("article");
    card.className = "video-card";

    const fallbackThumb =
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="100%" height="100%" fill="#111424"/><text x="50%" y="50%" fill="#64748b" font-family="sans-serif" font-size="22" text-anchor="middle" dy=".3em">Vial Video</text></svg>`
      );

    card.innerHTML = `
      <div class="thumb-wrap">
        <img class="thumb-img" src="${escapeHtml(
          video.thumbnailUrl || fallbackThumb
        )}" alt="${escapeHtml(video.title || "Video")}" loading="lazy" />
        <span class="cat-badge">${escapeHtml(video.category || "ভিডিও")}</span>
        <div class="lock-circle ${isWatchUnlocked ? "unlocked" : ""}">
          ${
            isWatchUnlocked
              ? `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`
              : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`
          }
        </div>
        <span class="duration-badge">${escapeHtml(video.duration || "00:00")}</span>
      </div>
      <div class="card-body">
        <h3 class="video-title">${escapeHtml(video.title || "শিরোনামহীন ভিডিও")}</h3>
        <div class="video-meta">
          <span class="meta-item meta-views">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            ${toBengaliDigits(video.views || 0)}
          </span>
          <span class="meta-item meta-downloads">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            ${toBengaliDigits(video.downloads || 0)}
          </span>
        </div>
        <div class="card-actions">
          <button type="button" class="watch-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <circle cx="12" cy="12" r="10"></circle>
              <polygon points="10 8 16 12 10 16 10 8" fill="currentColor"></polygon>
            </svg>
            দেখুন
          </button>
          <button type="button" class="download-btn">ডাউনলোড</button>
        </div>
      </div>
    `;

    const watchBtn = card.querySelector(".watch-btn");
    const downloadBtn = card.querySelector(".download-btn");

    watchBtn.addEventListener("click", () => {
      startAdUnlockFlow("watch", video.id, () => {
        renderVideos();
        openVideoPlayer(video, incrementVideoViews, (v) =>
          triggerHighSpeedDownload(v, incrementVideoDownloads, showToast)
        );
      });
    });

    downloadBtn.addEventListener("click", () => {
      startAdUnlockFlow("download", video.id, () => {
        triggerHighSpeedDownload(video, incrementVideoDownloads, showToast);
      });
    });

    videoGrid.appendChild(card);
  });
}

async function incrementVideoViews(videoId) {
  try {
    await updateDoc(doc(db, "videos", videoId), {
      views: increment(1)
    });
  } catch (err) {
    console.warn("View increment skipped:", err);
  }
}

async function incrementVideoDownloads(videoId) {
  try {
    await updateDoc(doc(db, "videos", videoId), {
      downloads: increment(1)
    });
  } catch (err) {
    console.warn("Download increment skipped:", err);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Category Click Listeners
document.querySelectorAll(".category-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document
      .querySelectorAll(".category-pill")
      .forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeCategory = pill.dataset.category;
    renderVideos();
  });
});

// Search Input Listener
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderVideos();
});

// Start Subscriptions
subscribeAdSettings();
subscribeVideos();
