// =========================================================================
// Vial Video — Video Player & High-Speed Download Handler
// =========================================================================

import { toBengaliDigits, startAdUnlockFlow } from "./ad-manager.js";

export function openVideoPlayer(video, onIncrementView, onRequestDownload) {
  const modal = document.getElementById("playerModal");
  const closeBtn = document.getElementById("closePlayerModalBtn");
  const titleEl = document.getElementById("playerVideoTitle");
  const catEl = document.getElementById("playerCategoryBadge");
  const viewsEl = document.getElementById("playerViews");
  const downloadsEl = document.getElementById("playerDownloads");
  const videoEl = document.getElementById("html5VideoPlayer");
  const dlBtn = document.getElementById("playerDownloadBtn");

  titleEl.textContent = video.title || "শিরোনামহীন ভিডিও";
  catEl.textContent = video.category || "ভিডিও";
  viewsEl.textContent = `${toBengaliDigits((video.views || 0) + 1)} ভিউ`;
  downloadsEl.textContent = `${toBengaliDigits(video.downloads || 0)} ডাউনলোড`;

  videoEl.src = video.videoUrl;
  videoEl.poster = video.thumbnailUrl || "";
  modal.classList.remove("hidden");
  videoEl.play().catch(() => {});

  if (typeof onIncrementView === "function") {
    onIncrementView(video.id);
  }

  const closePlayer = () => {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    modal.classList.add("hidden");
  };

  closeBtn.onclick = closePlayer;

  dlBtn.onclick = () => {
    closePlayer();
    startAdUnlockFlow("download", video.id, () => {
      onRequestDownload(video);
    });
  };
}

export async function triggerHighSpeedDownload(video, onIncrementDownload, showToast) {
  if (!video.videoUrl) return;

  if (typeof onIncrementDownload === "function") {
    onIncrementDownload(video.id);
  }

  const safeName = (video.title || "vial-video")
    .replace(/[^\w\u0980-\u09FF\s-]/g, "")
    .trim()
    .replace(/\s+/g, "_");

  let downloadUrl = video.videoUrl;
  // If hosted on Cloudinary, use fl_attachment for instant direct download
  if (downloadUrl.includes("res.cloudinary.com") && downloadUrl.includes("/upload/")) {
    downloadUrl = downloadUrl.replace("/upload/", "/upload/fl_attachment/");
  }

  showToast("ডাউনলোড শুরু হচ্ছে...");

  try {
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `${safeName || "video"}.mp4`;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (err) {
    window.open(downloadUrl, "_blank", "noopener");
  }
}
