// Community page JS
// Shared header/cart/back-to-top/sparkle/search/profile helpers live in js/shared.js.
(function () {
  "use strict";

  // Tab Switching Logic (single toggle button)
  let isPostsView = true;
  window.toggleFeed = window.toggleFeed || function toggleFeed() {
    const postsFeed = document.getElementById("postsFeed");
    const videosFeed = document.getElementById("videosFeed");
    const switchBtn = document.getElementById("switchBtn");
    const feedTitle = document.getElementById("feedTitle");

    if (!postsFeed || !videosFeed || !switchBtn || !feedTitle) return;

    if (isPostsView) {
      postsFeed.classList.add("hidden");
      videosFeed.classList.remove("hidden");
      switchBtn.innerHTML = '<i class="fa-solid fa-arrow-right-arrow-left"></i> Switch to Outfit Posts';
      feedTitle.textContent = "Glam Trends";
    } else {
      videosFeed.classList.add("hidden");
      postsFeed.classList.remove("hidden");
      switchBtn.innerHTML = '<i class="fa-solid fa-arrow-right-arrow-left"></i> Switch to Glam Trends';
      feedTitle.textContent = "Outfit Posts";
    }

    isPostsView = !isPostsView;
  };

  // Glam Like Button Logic
  window.toggleGlamLike = window.toggleGlamLike || function toggleGlamLike(buttonElement) {
    const btn = buttonElement;
    if (!btn || !btn.classList) return;

    const isLiked = btn.classList.toggle("liked");
    const isVideoCard = btn.closest && btn.closest(".video-overlay");

    // Find the associated like count element
    let likeCountElement;
    if (isVideoCard) likeCountElement = btn.nextElementSibling;
    else {
      const card = btn.closest && btn.closest(".p-4");
      likeCountElement = card ? card.querySelector(".font-semibold") : null;
    }
    if (!likeCountElement) return;

    const countText = likeCountElement.textContent.replace(/[^\d.,]/g, "");
    const numericCount = parseFloat(countText.replace(/,/g, ""));
    if (Number.isNaN(numericCount)) return;

    if (isLiked) {
      btn.classList.remove("liked");
      void btn.offsetWidth;
      btn.classList.add("liked");
    }

    // Update counter (simple UI simulation)
    const isK = likeCountElement.textContent.includes("K");
    const isFull = likeCountElement.textContent.includes("Glam Likes");

    if (isK && !isFull) {
      const next = isLiked ? numericCount + 0.1 : numericCount - 0.1;
      likeCountElement.textContent = `${next.toFixed(1)}K`;
      return;
    }

    if (isFull) {
      const next = isLiked ? Math.round(numericCount + 1) : Math.round(numericCount - 1);
      likeCountElement.textContent = `${next.toLocaleString()} Glam Likes`;
    }
  };
})();
