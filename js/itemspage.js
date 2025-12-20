// Items page JS
// Shared header/cart/back-to-top/search/profile helpers live in js/shared.js.
(function () {
  "use strict";

  // Collapsible Filter Sections
  window.toggleFilter = window.toggleFilter || function toggleFilter(id) {
    const content = document.getElementById(id);
    if (!content) return;

    const icon = content.previousElementSibling && content.previousElementSibling.querySelector
      ? content.previousElementSibling.querySelector('i')
      : null;

    content.classList.toggle('hidden');
    if (icon) {
      if (content.classList.contains('hidden')) {
        icon.classList.add('fa-chevron-down');
        icon.classList.remove('fa-chevron-up');
      } else {
        icon.classList.add('fa-chevron-up');
        icon.classList.remove('fa-chevron-down');
      }
    }
  };
})();
