// FAQ page JS
// Shared header/cart/back-to-top/search/profile helpers live in js/shared.js.
(function () {
  "use strict";

  window.toggleAccordion = window.toggleAccordion || function toggleAccordion(button) {
    const item = button && button.closest ? button.closest(".accordion-item") : null;
    if (!item) return;

    const content = item.querySelector(".accordion-content");
    if (!content) return;

    // Close all others
    document.querySelectorAll(".accordion-item.active").forEach((openItem) => {
      if (openItem !== item) {
        openItem.classList.remove("active");
        const c = openItem.querySelector(".accordion-content");
        if (c) c.style.maxHeight = 0;
      }
    });

    item.classList.toggle("active");
    content.style.maxHeight = item.classList.contains("active") ? `${content.scrollHeight}px` : 0;
  };
})();
